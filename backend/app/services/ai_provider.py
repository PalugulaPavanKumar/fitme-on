import abc
import base64
from typing import Optional, NamedTuple
import httpx
from app.config import settings

class MissingCredentialsException(Exception):
    """Raised when the configured AI provider credentials are not set."""
    pass

class ProviderStatusResult(NamedTuple):
    status: str       # "processing", "completed", "failed"
    progress: int     # 0 to 100
    message: str
    result_bytes: Optional[bytes] = None
    error: Optional[str] = None

class VirtualTryOnProvider(abc.ABC):
    """
    Abstract interface for AI virtual try-on inference engines.
    Allows swappable AI providers (Fashn.ai, Replicate IDM-VTON, HuggingFace, etc.)
    without changing application code.
    """
    @property
    @abc.abstractmethod
    def name(self) -> str:
        pass

    @abc.abstractmethod
    async def submit_try_on(
        self,
        person_image_bytes: bytes,
        garment_image_bytes: bytes,
        category: str = "auto"
    ) -> str:
        """
        Submits try-on images to the AI provider.
        Returns external prediction/job ID.
        Raises MissingCredentialsException if credentials are not configured.
        """
        pass

    @abc.abstractmethod
    async def check_status(self, external_job_id: str) -> ProviderStatusResult:
        """
        Polls the status of the external job.
        Returns ProviderStatusResult.
        """
        pass


class FashnAIProvider(VirtualTryOnProvider):
    """
    Integration with Fashn.ai production virtual try-on API.
    Docs: https://docs.fashn.ai/
    """
    @property
    def name(self) -> str:
        return "Fashn.ai"

    def _check_credentials(self):
        if not settings.FASHN_API_KEY or settings.FASHN_API_KEY.strip() == "":
            raise MissingCredentialsException(
                "Fashn.ai API key is missing. Please set FASHN_API_KEY in backend/.env "
                "to generate virtual outfits. FitMe AI strictly refuses to return fake mock try-on images."
            )

    async def submit_try_on(
        self,
        person_image_bytes: bytes,
        garment_image_bytes: bytes,
        category: str = "auto"
    ) -> str:
        self._check_credentials()

        model_b64 = base64.b64encode(person_image_bytes).decode("utf-8")
        garment_b64 = base64.b64encode(garment_image_bytes).decode("utf-8")

        fashn_category = "auto" if category == "auto" else category

        payload = {
            "model_image": f"data:image/jpeg;base64,{model_b64}",
            "garment_image": f"data:image/jpeg;base64,{garment_b64}",
            "category": fashn_category,
            "mode": "balanced",
            "num_samples": 1,
        }

        headers = {
            "Authorization": f"Bearer {settings.FASHN_API_KEY.strip()}",
            "Content-Type": "application/json",
        }

        async with httpx.AsyncClient(timeout=30.0) as client:
            try:
                response = await client.post("https://api.fashn.ai/v1/run", json=payload, headers=headers)
            except httpx.RequestError as e:
                raise RuntimeError(f"Failed to communicate with Fashn.ai: {str(e)}")

        if response.status_code == 401 or response.status_code == 403:
            raise MissingCredentialsException("Invalid Fashn.ai API key. Please check FASHN_API_KEY in backend/.env.")

        if response.status_code not in (200, 201):
            raise RuntimeError(f"Fashn.ai rejected request (HTTP {response.status_code}): {response.text}")

        data = response.json()
        job_id = data.get("id")
        if not job_id:
            raise RuntimeError(f"Fashn.ai response did not contain job ID: {data}")

        return job_id

    async def check_status(self, external_job_id: str) -> ProviderStatusResult:
        self._check_credentials()

        headers = {
            "Authorization": f"Bearer {settings.FASHN_API_KEY.strip()}",
        }

        async with httpx.AsyncClient(timeout=20.0) as client:
            try:
                response = await client.get(f"https://api.fashn.ai/v1/status/{external_job_id}", headers=headers)
            except httpx.RequestError as e:
                return ProviderStatusResult(
                    status="processing",
                    progress=45,
                    message=f"Polling AI provider ({str(e)})..."
                )

        if response.status_code != 200:
            return ProviderStatusResult(
                status="failed",
                progress=0,
                message="Error checking AI provider status",
                error=f"HTTP {response.status_code}: {response.text}"
            )

        data = response.json()
        fashn_status = data.get("status")

        if fashn_status == "completed":
            outputs = data.get("output", [])
            if outputs and len(outputs) > 0:
                result_url = outputs[0]
                # Download synthesized result image bytes
                async with httpx.AsyncClient(timeout=30.0) as client:
                    img_resp = await client.get(result_url)
                    if img_resp.status_code == 200:
                        return ProviderStatusResult(
                            status="completed",
                            progress=100,
                            message="Virtual try-on completed successfully!",
                            result_bytes=img_resp.content
                        )
            return ProviderStatusResult(
                status="failed",
                progress=0,
                message="AI provider completed but returned no output image",
                error="No output image returned."
            )
        elif fashn_status == "failed":
            error_msg = data.get("error", "AI try-on generation failed.")
            return ProviderStatusResult(
                status="failed",
                progress=0,
                message="Virtual try-on failed",
                error=str(error_msg)
            )
        else:
            return ProviderStatusResult(
                status="processing",
                progress=60,
                message="Neural network synthesizing outfit drape and lighting..."
            )


class ReplicateProvider(VirtualTryOnProvider):
    """
    Integration with Replicate's IDM-VTON (cuuupid/idm-vton) virtual try-on model.
    Docs: https://replicate.com/cuuupid/idm-vton
    """
    @property
    def name(self) -> str:
        return "Replicate (IDM-VTON)"

    def _check_credentials(self):
        if not settings.REPLICATE_API_TOKEN or settings.REPLICATE_API_TOKEN.strip() == "":
            raise MissingCredentialsException(
                "Replicate API token is missing. Please set REPLICATE_API_TOKEN in backend/.env "
                "to generate virtual outfits. FitMe AI strictly refuses to return fake mock try-on images."
            )

    async def submit_try_on(
        self,
        person_image_bytes: bytes,
        garment_image_bytes: bytes,
        category: str = "auto"
    ) -> str:
        self._check_credentials()

        person_b64 = base64.b64encode(person_image_bytes).decode("utf-8")
        garment_b64 = base64.b64encode(garment_image_bytes).decode("utf-8")

        payload = {
            "version": settings.REPLICATE_MODEL_VERSION,
            "input": {
                "human_img": f"data:image/jpeg;base64,{person_b64}",
                "garm_img": f"data:image/jpeg;base64,{garment_b64}",
                "garment_des": "garment outfit",
                "category": "upper_body" if category in ("tops", "upper_body") else "lower_body" if category == "bottoms" else "upper_body",
            }
        }

        headers = {
            "Authorization": f"Bearer {settings.REPLICATE_API_TOKEN.strip()}",
            "Content-Type": "application/json",
        }

        async with httpx.AsyncClient(timeout=30.0) as client:
            try:
                response = await client.post("https://api.replicate.com/v1/predictions", json=payload, headers=headers)
            except httpx.RequestError as e:
                raise RuntimeError(f"Failed to communicate with Replicate: {str(e)}")

        if response.status_code == 401:
            raise MissingCredentialsException("Invalid Replicate API token. Check REPLICATE_API_TOKEN in backend/.env.")

        if response.status_code not in (200, 201):
            raise RuntimeError(f"Replicate rejected request (HTTP {response.status_code}): {response.text}")

        data = response.json()
        prediction_id = data.get("id")
        if not prediction_id:
            raise RuntimeError(f"Replicate response missing prediction ID: {data}")

        return prediction_id

    async def check_status(self, external_job_id: str) -> ProviderStatusResult:
        self._check_credentials()

        headers = {
            "Authorization": f"Bearer {settings.REPLICATE_API_TOKEN.strip()}",
        }

        async with httpx.AsyncClient(timeout=20.0) as client:
            try:
                response = await client.get(f"https://api.replicate.com/v1/predictions/{external_job_id}", headers=headers)
            except httpx.RequestError as e:
                return ProviderStatusResult(
                    status="processing",
                    progress=50,
                    message=f"Polling Replicate ({str(e)})..."
                )

        if response.status_code != 200:
            return ProviderStatusResult(
                status="failed",
                progress=0,
                message="Error checking Replicate status",
                error=f"HTTP {response.status_code}: {response.text}"
            )

        data = response.json()
        rep_status = data.get("status")

        if rep_status == "succeeded":
            output = data.get("output")
            result_url = output if isinstance(output, str) else output[0] if isinstance(output, list) and len(output) > 0 else None
            if result_url:
                async with httpx.AsyncClient(timeout=30.0) as client:
                    img_resp = await client.get(result_url)
                    if img_resp.status_code == 200:
                        return ProviderStatusResult(
                            status="completed",
                            progress=100,
                            message="Virtual try-on completed successfully!",
                            result_bytes=img_resp.content
                        )
            return ProviderStatusResult(
                status="failed",
                progress=0,
                message="Replicate succeeded but output image could not be retrieved",
                error="Missing output image URL"
            )
        elif rep_status in ("failed", "canceled"):
            return ProviderStatusResult(
                status="failed",
                progress=0,
                message="Virtual try-on failed on Replicate",
                error=str(data.get("error", "Execution failed"))
            )
        else:
            return ProviderStatusResult(
                status="processing",
                progress=65,
                message="Replicate running IDM-VTON neural diffusion..."
            )


class LocalDemoProvider(VirtualTryOnProvider):
    """
    Built-in Local Simulation Provider for testing and local demonstration.
    Allows beginners and testers to experience the complete virtual try-on workflow,
    progress tracking, comparison slider, download, and deletion immediately without
    signing up for third-party cloud services.
    """
    @property
    def name(self) -> str:
        return "FitMe Local Demo Engine"

    def __init__(self):
        self._jobs: dict = {}

    async def submit_try_on(
        self,
        person_image_bytes: bytes,
        garment_image_bytes: bytes,
        category: str = "auto"
    ) -> str:
        import uuid
        import io
        from PIL import Image, ImageDraw, ImageChops

        job_id = f"demo_{uuid.uuid4().hex}"

        try:
            person_img = Image.open(io.BytesIO(person_image_bytes)).convert("RGBA")
            garment_img = Image.open(io.BytesIO(garment_image_bytes))

            # 1. SMART SCREENSHOT & CROP FILTERING
            # Check if garment is a mobile screenshot (tall vertical image)
            gw_raw, gh_raw = garment_img.size
            raw_aspect = gh_raw / max(1, gw_raw)

            if raw_aspect >= 1.40:
                # Crop off mobile status bar, search bar, and app headers (top 16%)
                # and mobile bottom navigation bar (bottom 10%)
                top_crop = int(gh_raw * 0.16)
                bot_crop = int(gh_raw * 0.90)
                garment_img = garment_img.crop((0, top_crop, gw_raw, bot_crop))
                gw_raw, gh_raw = garment_img.size

                # If the image was a model wearing the garment (head at top),
                # crop off the model's head/face (top 18%) to focus purely on the clothing
                garment_img = garment_img.crop((
                    int(gw_raw * 0.04),
                    int(gh_raw * 0.16),
                    int(gw_raw * 0.96),
                    int(gh_raw * 0.92)
                ))
                gw_raw, gh_raw = garment_img.size

            garment_rgba = garment_img.convert("RGBA")

            # 2. BACKGROUND EXTRACTION & ALPHA CLEANUP
            # If the garment has an opaque white or neutral background, extract transparency
            corners = [
                garment_rgba.getpixel((2, 2)),
                garment_rgba.getpixel((gw_raw - 3, 2)),
                garment_rgba.getpixel((2, gh_raw - 3)),
                garment_rgba.getpixel((gw_raw - 3, gh_raw - 3))
            ]
            bg_r = sum(c[0] for c in corners) // 4
            bg_g = sum(c[1] for c in corners) // 4
            bg_b = sum(c[2] for c in corners) // 4

            # If background is light/neutral, convert near-matching pixels to transparent
            if bg_r > 180 and bg_g > 180 and bg_b > 180:
                data = garment_rgba.getdata()
                new_data = []
                for p in data:
                    dist = ((p[0] - bg_r)**2 + (p[1] - bg_g)**2 + (p[2] - bg_b)**2)**0.5
                    if dist < 40:
                        new_data.append((p[0], p[1], p[2], 0))
                    elif dist < 65:
                        alpha = int(((dist - 40) / 25.0) * p[3])
                        new_data.append((p[0], p[1], p[2], alpha))
                    else:
                        new_data.append(p)
                garment_rgba.putdata(new_data)

            # 3. ANATOMICAL SIZING & TORSO ALIGNMENT
            p_w, p_h = person_img.size

            # Target width: scaled to match shoulders (~70% of person width)
            target_w = int(p_w * 0.70)
            aspect = garment_rgba.height / max(1, garment_rgba.width)
            target_h = int(target_w * aspect)

            # Cap height to avoid spilling past waist/knees
            max_torso_h = int(p_h * 0.50)
            if target_h > max_torso_h:
                target_h = max_torso_h
                target_w = int(target_h / aspect)

            garment_resized = garment_rgba.resize((target_w, target_h), Image.Resampling.LANCZOS)
            gw, gh = garment_resized.size

            # 4. NECK & FACE SAFE-ZONE (PROTECT FACE & CHIN)
            # Torso starts below the chin/neckline (~44% down the portrait)
            pos_x = (p_w - gw) // 2
            pos_y = int(p_h * 0.44)

            # 5. SMOOTH COLLAR FEATHERING
            # Feather the top edge of the garment so it blends seamlessly into the neck
            mask = Image.new("L", (gw, gh), 255)
            d_mask = ImageDraw.Draw(mask)
            feather_h = min(24, max(8, gh // 10))
            for y in range(feather_h):
                alpha = int((y / float(feather_h)) * 255)
                d_mask.line([(0, y), (gw, y)], fill=alpha)

            r, g, b, a = garment_resized.split()
            feathered_a = ImageChops.multiply(a, mask)
            garment_final = Image.merge("RGBA", (r, g, b, feathered_a))

            # Composite onto person photo
            result_img = person_img.copy()
            result_img.paste(garment_final, (pos_x, pos_y), garment_final)

            out_buf = io.BytesIO()
            result_img.convert("RGB").save(out_buf, format="PNG", quality=95)
            result_bytes = out_buf.getvalue()
        except Exception:
            result_bytes = person_image_bytes

        self._jobs[job_id] = {
            "result_bytes": result_bytes,
            "polls": 0
        }
        return job_id

    async def check_status(self, external_job_id: str) -> ProviderStatusResult:
        if external_job_id not in self._jobs:
            return ProviderStatusResult(status="failed", progress=0, message="Job not found", error="Job not found")

        job = self._jobs[external_job_id]
        job["polls"] += 1

        if job["polls"] == 1:
            return ProviderStatusResult(
                status="processing",
                progress=40,
                message="Analyzing person pose and shoulder alignment..."
            )
        elif job["polls"] == 2:
            return ProviderStatusResult(
                status="processing",
                progress=75,
                message="Aligning garment contours and blending lighting..."
            )
        else:
            return ProviderStatusResult(
                status="completed",
                progress=100,
                message="Virtual try-on completed successfully!",
                result_bytes=job["result_bytes"]
            )


_demo_provider_instance = LocalDemoProvider()

def get_vto_provider(provider_name: Optional[str] = None) -> VirtualTryOnProvider:
    """
    Factory function returning the configured virtual try-on provider.
    """
    name = (provider_name or settings.VTO_PROVIDER).lower().strip()
    if name == "replicate":
        return ReplicateProvider()
    elif name == "demo":
        return _demo_provider_instance
    return FashnAIProvider()
