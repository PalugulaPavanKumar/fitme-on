import os
import shutil
import time
import uuid
import io
import asyncio
from typing import Tuple, Optional, Dict
from PIL import Image
from app.config import settings

ALLOWED_FORMATS = {"JPEG", "PNG", "WEBP"}
ALLOWED_MIMETYPES = {"image/jpeg", "image/png", "image/webp"}

class StorageService:
    def __init__(self, base_dir: Optional[str] = None, ttl_minutes: int = 30):
        self.base_dir = os.path.abspath(base_dir or settings.STORAGE_DIR)
        self.ttl_seconds = ttl_minutes * 60
        os.makedirs(self.base_dir, exist_ok=True)
        # In-memory storage for active job images when preferred
        self._in_memory_images: Dict[str, bytes] = {}

    def _get_session_dir(self, session_id: str) -> str:
        # Sanitize session_id to prevent path traversal
        clean_id = "".join(c for c in session_id if c.isalnum() or c in ("-", "_"))
        path = os.path.join(self.base_dir, clean_id)
        os.makedirs(path, exist_ok=True)
        return path

    def validate_image_bytes(self, data: bytes, max_mb: int = 10) -> Tuple[bool, str, str]:
        """
        Validates image content using Pillow.
        Returns (is_valid, format, error_message).
        """
        if len(data) == 0:
            return False, "", "File is empty."

        if len(data) > max_mb * 1024 * 1024:
            return False, "", f"Image exceeds the {max_mb} MB limit."

        try:
            with Image.open(io.BytesIO(data)) as img:
                img_format = img.format
                if not img_format or img_format.upper() not in ALLOWED_FORMATS:
                    return False, "", f"Unsupported image format: {img_format}. Allowed: JPG, PNG, WebP."

                # Verify image can be parsed/decoded safely
                img.verify()
                return True, img_format.lower(), ""
        except Exception as e:
            return False, "", f"Corrupted or invalid image file: {str(e)}"

    def save_image_bytes(self, session_id: str, data: bytes, prefix: str = "img") -> Tuple[str, str]:
        """
        Saves validated image data to private session directory with random UUID.
        Returns (file_path, file_id).
        """
        is_valid, ext, err = self.validate_image_bytes(data, settings.MAX_UPLOAD_SIZE_MB)
        if not is_valid:
            raise ValueError(err)

        session_dir = self._get_session_dir(session_id)
        file_id = f"{prefix}_{uuid.uuid4().hex}"
        filename = f"{file_id}.{ext}"
        filepath = os.path.join(session_dir, filename)

        with open(filepath, "wb") as f:
            f.write(data)

        # Cache in memory
        self._in_memory_images[f"{session_id}:{file_id}"] = data

        return filepath, file_id

    def get_image_bytes(self, session_id: str, file_id: str) -> Optional[bytes]:
        """
        Retrieves image bytes from memory cache or session disk storage.
        """
        cache_key = f"{session_id}:{file_id}"
        if cache_key in self._in_memory_images:
            return self._in_memory_images[cache_key]

        session_dir = self._get_session_dir(session_id)
        for fname in os.listdir(session_dir):
            if fname.startswith(file_id):
                with open(os.path.join(session_dir, fname), "rb") as f:
                    data = f.read()
                    self._in_memory_images[cache_key] = data
                    return data
        return None

    def store_result_image(self, session_id: str, job_id: str, data: bytes) -> str:
        """
        Stores the synthesized try-on result image for the session.
        """
        session_dir = self._get_session_dir(session_id)
        filename = f"result_{job_id}.png"
        filepath = os.path.join(session_dir, filename)

        with open(filepath, "wb") as f:
            f.write(data)

        self._in_memory_images[f"{session_id}:result_{job_id}"] = data
        return filepath

    def get_result_image(self, session_id: str, job_id: str) -> Optional[bytes]:
        return self.get_image_bytes(session_id, f"result_{job_id}")

    def delete_session_data(self, session_id: str):
        """
        Physically deletes all uploaded images, results, and directory for the given session.
        """
        # Clear in-memory entries
        keys_to_del = [k for k in self._in_memory_images.keys() if k.startswith(f"{session_id}:")]
        for k in keys_to_del:
            self._in_memory_images.pop(k, None)

        session_dir = self._get_session_dir(session_id)
        if os.path.exists(session_dir):
            try:
                shutil.rmtree(session_dir, ignore_errors=True)
            except Exception:
                pass

    def delete_job_data(self, session_id: str, job_id: str):
        """
        Deletes files associated with a specific job.
        """
        session_dir = self._get_session_dir(session_id)
        if not os.path.exists(session_dir):
            return

        for fname in os.listdir(session_dir):
            if job_id in fname:
                try:
                    os.remove(os.path.join(session_dir, fname))
                except Exception:
                    pass

        keys_to_del = [k for k in self._in_memory_images.keys() if job_id in k and k.startswith(f"{session_id}:")]
        for k in keys_to_del:
            self._in_memory_images.pop(k, None)

    def cleanup_expired_files(self):
        """
        Sweeps directories and removes files older than ttl_seconds.
        """
        now = time.time()
        if not os.path.exists(self.base_dir):
            return

        for entry in os.listdir(self.base_dir):
            full_path = os.path.join(self.base_dir, entry)
            try:
                mtime = os.path.getmtime(full_path)
                if (now - mtime) > self.ttl_seconds:
                    if os.path.isdir(full_path):
                        shutil.rmtree(full_path, ignore_errors=True)
                    else:
                        os.remove(full_path)
            except Exception:
                continue

async def start_periodic_cleanup(storage: StorageService, interval_seconds: int = 300):
    """
    Background worker task running periodic cleanup.
    """
    while True:
        try:
            await asyncio.sleep(interval_seconds)
            storage.cleanup_expired_files()
        except asyncio.CancelledError:
            break
        except Exception:
            pass

storage_service = StorageService(ttl_minutes=settings.TEMP_FILE_TTL_MINUTES)
