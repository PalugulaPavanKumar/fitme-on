from typing import Optional, Literal
from datetime import datetime
from pydantic import BaseModel

TryOnStatus = Literal["pending", "processing", "completed", "failed", "expired"]

class TryOnJobResponse(BaseModel):
    job_id: str
    status: TryOnStatus
    progress: int
    message: str
    result_image_url: Optional[str] = None
    created_at: datetime
    expires_at: datetime
    error: Optional[str] = None
    setup_required: Optional[bool] = False

class DeleteJobResponse(BaseModel):
    success: bool
    job_id: str
    message: str
