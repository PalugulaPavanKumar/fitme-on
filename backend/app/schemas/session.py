from datetime import datetime
from pydantic import BaseModel

class SessionInfo(BaseModel):
    session_id: str
    created_at: datetime
    expires_at: datetime

class SessionPurgeResponse(BaseModel):
    success: bool
    message: str
