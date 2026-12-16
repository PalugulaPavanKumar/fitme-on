from typing import Optional
from fastapi import Header, Query, HTTPException, status
from app.services.session_manager import session_manager, Session

async def get_current_session(
    x_session_token: Optional[str] = Header(None, alias="X-Session-Token"),
    token: Optional[str] = Query(None)
) -> Session:
    """
    Validates the caller's session token from the header or query parameter.
    If neither is supplied, creates or rejects appropriately.
    """
    effective_token = x_session_token or token

    if not effective_token:
        # If no token provided, create a fresh guest session
        return session_manager.get_or_create_session()

    sess = session_manager.get_session(effective_token)
    if not sess:
        # If token was provided but not found or expired, initialize a fresh one
        return session_manager.get_or_create_session(effective_token)

    return sess

async def require_existing_session(
    x_session_token: Optional[str] = Header(None, alias="X-Session-Token"),
    token: Optional[str] = Query(None)
) -> Session:
    """
    Requires an active existing session. Used for retrieving or deleting private results.
    """
    effective_token = x_session_token or token
    if not effective_token:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Session token required. Please provide X-Session-Token header."
        )

    sess = session_manager.get_session(effective_token)
    if not sess:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Session not found or expired."
        )

    return sess
