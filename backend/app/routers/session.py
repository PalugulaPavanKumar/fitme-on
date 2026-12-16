from fastapi import APIRouter, Depends
from app.dependencies import get_current_session
from app.services.session_manager import Session, session_manager
from app.services.storage_service import storage_service
from app.schemas.session import SessionInfo, SessionPurgeResponse

router = APIRouter(prefix="/api/session", tags=["Session"])

@router.post("", response_model=SessionInfo)
async def init_or_get_session(session: Session = Depends(get_current_session)):
    """
    Initializes or refreshes an isolated guest session.
    Returns session identifier and expiration timestamp.
    """
    return SessionInfo(
        session_id=session.session_id,
        created_at=session.created_at,
        expires_at=session.expires_at,
    )

@router.delete("", response_model=SessionPurgeResponse)
async def purge_session(session: Session = Depends(get_current_session)):
    """
    Verified Deletion: Permanently purges all customer photos,
    intermediate try-on files, results, and session records immediately.
    """
    # 1. Physically delete temporary image files
    storage_service.delete_session_data(session.session_id)

    # 2. Delete session metadata from memory
    session_manager.purge_session(session.session_id)

    return SessionPurgeResponse(
        success=True,
        message="All personal photos, try-on results, and session data have been permanently erased."
    )
