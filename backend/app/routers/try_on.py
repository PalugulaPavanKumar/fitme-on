import os
import secrets
import asyncio
from datetime import datetime, timedelta, timezone
from typing import Optional, Dict
from fastapi import APIRouter, UploadFile, File, Form, Depends, HTTPException, status, Response
import httpx
from app.dependencies import get_current_session, require_existing_session
from app.services.session_manager import Session
from app.services.storage_service import storage_service
from app.services.ssrf_validator import validate_url_and_resolve_ips, SSRFSecurityException
from app.services.ai_provider import (
    get_vto_provider,
    MissingCredentialsException,
    VirtualTryOnProvider,
)
from app.schemas.try_on import TryOnJobResponse, DeleteJobResponse
from app.config import settings

router = APIRouter(prefix="/api/try-on", tags=["Virtual Try-On"])

class InProcessJob:
    def __init__(self, job_id: str, session_id: str, ttl_minutes: int = 30):
        self.job_id = job_id
        self.session_id = session_id
        self.status = "pending"
        self.progress = 10
        self.message = "Initializing virtual fitting pipeline..."
        self.result_image_url: Optional[str] = None
        self.created_at = datetime.now(timezone.utc)
        self.expires_at = self.created_at + timedelta(minutes=ttl_minutes)
        self.error: Optional[str] = None
        self.setup_required: bool = False
        self.external_id: Optional[str] = None

    def is_expired(self) -> bool:
        return datetime.now(timezone.utc) > self.expires_at

# Memory registry for in-flight jobs
jobs_registry: Dict[str, InProcessJob] = {}

async def run_try_on_pipeline(job_id: str, session_id: str, external_id: str, provider: VirtualTryOnProvider):
    """
    Background worker that monitors external AI provider status and downloads the result.
    """
    job = jobs_registry.get(job_id)
    if not job:
        return

    max_polls = 60
    poll_count = 0

    while poll_count < max_polls:
        await asyncio.sleep(2.0)
        poll_count += 1

        if job_id not in jobs_registry:
            break

        try:
            status_res = await provider.check_status(external_id)
            job.status = status_res.status
            job.message = status_res.message
            job.progress = max(job.progress, status_res.progress)

            if status_res.status == "completed":
                if status_res.result_bytes:
                    storage_service.store_result_image(session_id, job_id, status_res.result_bytes)
                    job.result_image_url = f"/api/try-on/{job_id}/result"
                    job.progress = 100
                    job.message = "Virtual try-on completed successfully!"
                else:
                    job.status = "failed"
                    job.error = "AI provider returned no image bytes."
                break
            elif status_res.status == "failed":
                job.error = status_res.error or "Virtual try-on generation failed."
                break
        except MissingCredentialsException as e:
            job.status = "failed"
            job.setup_required = True
            job.error = str(e)
            break
        except Exception as e:
            # Continue polling unless persistent error
            if poll_count >= max_polls - 1:
                job.status = "failed"
                job.error = f"Pipeline execution timed out: {str(e)}"
                break

    if poll_count >= max_polls and job.status == "processing":
        job.status = "failed"
        job.error = "Generation timed out waiting for AI provider response."

@router.post("", response_model=TryOnJobResponse)
async def create_try_on_job(
    person_image: UploadFile = File(...),
    garment_image: Optional[UploadFile] = File(None),
    garment_url: Optional[str] = Form(None),
    consent: bool = Form(...),
    session: Session = Depends(get_current_session)
):
    """
    Submits person and garment images for AI virtual try-on.
    Requires explicit user consent and validates all inputs.
    """
    # 1. Validate explicit consent
    if not consent:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Explicit consent is required to process customer photos for virtual try-on."
        )

    # 2. Validate person image
    try:
        person_bytes = await person_image.read()
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Failed to read person photo: {str(e)}")

    is_valid_person, _, p_err = storage_service.validate_image_bytes(person_bytes, settings.MAX_UPLOAD_SIZE_MB)
    if not is_valid_person:
        raise HTTPException(status_code=400, detail=f"Person image error: {p_err}")

    # 3. Validate garment image (either file upload or safe URL)
    garment_bytes: Optional[bytes] = None
    if garment_image and garment_image.filename:
        try:
            garment_bytes = await garment_image.read()
        except Exception as e:
            raise HTTPException(status_code=400, detail=f"Failed to read garment photo: {str(e)}")
    elif garment_url and garment_url.strip():
        clean_url = garment_url.strip()
        # Handle built-in sample assets safely
        if clean_url.startswith("/samples/") or "public/samples" in clean_url:
            sample_rel = clean_url.split("samples/")[-1].lstrip("/\\")
            project_root = os.path.dirname(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
            sample_path = os.path.abspath(os.path.join(
                project_root, "frontend", "public", "samples", sample_rel
            ))
            if os.path.exists(sample_path):
                with open(sample_path, "rb") as f:
                    garment_bytes = f.read()
            else:
                raise HTTPException(status_code=400, detail="Sample garment asset not found.")
        else:
            # Validate garment URL against SSRF
            try:
                validate_url_and_resolve_ips(clean_url)
            except SSRFSecurityException as e:
                raise HTTPException(
                    status_code=status.HTTP_403_FORBIDDEN,
                    detail=f"Security restriction on garment image URL: {str(e)}"
                )

            async with httpx.AsyncClient(timeout=settings.SSRF_TIMEOUT_SECONDS) as client:
                try:
                    img_res = await client.get(clean_url)
                    if img_res.status_code == 200:
                        garment_bytes = img_res.content
                    else:
                        raise HTTPException(status_code=400, detail=f"Could not download garment image (HTTP {img_res.status_code})")
                except Exception as e:
                    raise HTTPException(status_code=400, detail=f"Failed to fetch garment image: {str(e)}")
    else:
        raise HTTPException(status_code=400, detail="Please provide a garment image file or clothing product link.")

    if not garment_bytes:
        raise HTTPException(status_code=400, detail="Garment image could not be loaded.")

    is_valid_garment, _, g_err = storage_service.validate_image_bytes(garment_bytes, settings.MAX_UPLOAD_SIZE_MB)
    if not is_valid_garment:
        raise HTTPException(status_code=400, detail=f"Garment image error: {g_err}")

    # 4. Generate unique, unpredictable job ID
    job_id = secrets.token_hex(16)

    # 5. Save input images to session's private storage
    storage_service.save_image_bytes(session.session_id, person_bytes, prefix=f"person_{job_id}")
    storage_service.save_image_bytes(session.session_id, garment_bytes, prefix=f"garment_{job_id}")

    # 6. Register job ownership in session
    session.register_job(job_id)

    # 7. Initialize job in registry
    job = InProcessJob(job_id=job_id, session_id=session.session_id, ttl_minutes=settings.TEMP_FILE_TTL_MINUTES)
    jobs_registry[job_id] = job

    # 8. Submit to configured AI Provider
    provider = get_vto_provider()
    try:
        external_id = await provider.submit_try_on(person_bytes, garment_bytes)
        job.external_id = external_id
        job.status = "processing"
        job.progress = 25
        job.message = f"Draping outfit with {provider.name} AI..."
        # Launch background polling worker
        asyncio.create_task(run_try_on_pipeline(job_id, session.session_id, external_id, provider))
    except MissingCredentialsException as e:
        job.status = "failed"
        job.setup_required = True
        job.error = str(e)
        raise HTTPException(
            status_code=422,
            detail={
                "message": str(e),
                "setup_required": True,
                "provider": provider.name,
            }
        )
    except Exception as e:
        job.status = "failed"
        job.error = f"AI Provider submission failed: {str(e)}"
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail=f"Virtual try-on service encountered an error: {str(e)}"
        )

    return TryOnJobResponse(
        job_id=job.job_id,
        status=job.status,
        progress=job.progress,
        message=job.message,
        result_image_url=None,
        created_at=job.created_at,
        expires_at=job.expires_at,
        error=job.error,
        setup_required=job.setup_required,
    )

@router.get("/{job_id}", response_model=TryOnJobResponse)
async def get_job_status(job_id: str, session: Session = Depends(require_existing_session)):
    """
    Returns the real-time status and progress of a try-on job.
    Enforces session ownership checks.
    """
    if not session.owns_job(job_id):
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Job not found.")

    job = jobs_registry.get(job_id)
    if not job:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Job not found or expired.")

    if job.is_expired():
        job.status = "expired"
        job.message = "This try-on job has expired according to our 30-minute privacy retention policy."

    return TryOnJobResponse(
        job_id=job.job_id,
        status=job.status,
        progress=job.progress,
        message=job.message,
        result_image_url=job.result_image_url,
        created_at=job.created_at,
        expires_at=job.expires_at,
        error=job.error,
        setup_required=job.setup_required,
    )

@router.get("/{job_id}/result")
async def get_job_result_image(job_id: str, session: Session = Depends(require_existing_session)):
    """
    Securely streams the synthesized try-on result image.
    Enforces session ownership checks and prevents public discovery.
    """
    if not session.owns_job(job_id):
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Image not found.")

    image_bytes = storage_service.get_result_image(session.session_id, job_id)
    if not image_bytes:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Result image not ready or purged.")

    return Response(
        content=image_bytes,
        media_type="image/png",
        headers={
            "Cache-Control": "private, no-cache, no-store, must-revalidate",
            "Content-Disposition": f"inline; filename=fitme-tryon-{job_id}.png",
        }
    )

@router.delete("/{job_id}", response_model=DeleteJobResponse)
async def delete_job(job_id: str, session: Session = Depends(require_existing_session)):
    """
    Deletes a specific try-on job, its source photos, and generated outputs.
    """
    if not session.owns_job(job_id):
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Job not found.")

    # 1. Delete files from storage
    storage_service.delete_job_data(session.session_id, job_id)

    # 2. Unregister job
    session.remove_job(job_id)
    jobs_registry.pop(job_id, None)

    return DeleteJobResponse(
        success=True,
        job_id=job_id,
        message="Try-on job artifacts and temporary images deleted successfully."
    )
