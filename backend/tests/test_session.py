import pytest
from app.services.session_manager import SessionManager, Session
from app.services.storage_service import StorageService

def test_session_manager_creation():
    mgr = SessionManager(default_ttl_minutes=15)
    sess = mgr.get_or_create_session()
    assert sess.session_id is not None
    assert len(sess.session_id) >= 32
    assert not sess.is_expired()

    # Re-fetching with same token
    fetched = mgr.get_session(sess.session_id)
    assert fetched is not None
    assert fetched.session_id == sess.session_id

def test_session_job_ownership():
    mgr = SessionManager(default_ttl_minutes=30)
    sess1 = mgr.get_or_create_session()
    sess2 = mgr.get_or_create_session()

    sess1.register_job("job_123")
    assert sess1.owns_job("job_123") is True
    assert sess2.owns_job("job_123") is False

@pytest.mark.asyncio
async def test_session_api_flow(async_client):
    # 1. Initialize session
    res = await async_client.post("/api/session")
    assert res.status_code == 200
    data = res.json()
    token = data["session_id"]
    assert token is not None

    # 2. Call purge session with token
    purge_res = await async_client.delete("/api/session", headers={"X-Session-Token": token})
    assert purge_res.status_code == 200
    purge_data = purge_res.json()
    assert purge_data["success"] is True
