import pytest
from app.config import settings
from app.services.session_manager import session_manager
from app.services.storage_service import storage_service
from app.routers.try_on import jobs_registry, InProcessJob

@pytest.mark.asyncio
async def test_consent_validation(async_client, valid_png_bytes):
    """Submitting try-on without explicit consent must be rejected."""
    files = {
        "person_image": ("person.png", valid_png_bytes, "image/png"),
        "garment_image": ("garment.png", valid_png_bytes, "image/png"),
    }
    data = {
        "consent": "false",
    }
    res = await async_client.post("/api/try-on", files=files, data=data)
    assert res.status_code == 400
    assert "Explicit consent is required" in res.json()["detail"]

@pytest.mark.asyncio
async def test_missing_inputs(async_client, valid_png_bytes):
    """Missing either person photo or garment must return 400 or 422."""
    # Missing garment
    files = {
        "person_image": ("person.png", valid_png_bytes, "image/png"),
    }
    data = {"consent": "true"}
    res = await async_client.post("/api/try-on", files=files, data=data)
    assert res.status_code == 400

@pytest.mark.asyncio
async def test_invalid_image_format(async_client, invalid_image_bytes, valid_png_bytes):
    """Corrupt or non-image files must be rejected by server-side image validation."""
    files = {
        "person_image": ("person.png", invalid_image_bytes, "image/png"),
        "garment_image": ("garment.png", valid_png_bytes, "image/png"),
    }
    data = {"consent": "true"}
    res = await async_client.post("/api/try-on", files=files, data=data)
    assert res.status_code == 400
    assert "image error" in res.json()["detail"].lower()

@pytest.mark.asyncio
async def test_missing_ai_credentials_handling(async_client, valid_png_bytes, monkeypatch):
    """When AI provider credentials are empty, return clear setup instructions without returning a fake mock."""
    monkeypatch.setattr(settings, "FASHN_API_KEY", "")
    monkeypatch.setattr(settings, "VTO_PROVIDER", "fashn")

    files = {
        "person_image": ("person.png", valid_png_bytes, "image/png"),
        "garment_image": ("garment.png", valid_png_bytes, "image/png"),
    }
    data = {"consent": "true"}
    res = await async_client.post("/api/try-on", files=files, data=data)

    assert res.status_code == 422
    err_detail = res.json()["detail"]
    assert err_detail["setup_required"] is True
    assert "missing" in err_detail["message"].lower()

@pytest.mark.asyncio
async def test_job_ownership_and_unauthorized_access(async_client, valid_png_bytes):
    """User B must not be able to retrieve or delete User A's job."""
    # 1. Setup session A and manual job
    sess_a = session_manager.get_or_create_session()
    sess_b = session_manager.get_or_create_session()

    job_id = "test_job_secure_abc123"
    sess_a.register_job(job_id)

    dummy_job = InProcessJob(job_id=job_id, session_id=sess_a.session_id)
    dummy_job.status = "completed"
    dummy_job.progress = 100
    jobs_registry[job_id] = dummy_job
    storage_service.store_result_image(sess_a.session_id, job_id, valid_png_bytes)

    # 2. User A queries the job -> 200 OK
    res_a = await async_client.get(f"/api/try-on/{job_id}", headers={"X-Session-Token": sess_a.session_id})
    assert res_a.status_code == 200
    assert res_a.json()["job_id"] == job_id

    # 3. User B queries User A's job -> 404 Not Found (Unauthorized)
    res_b = await async_client.get(f"/api/try-on/{job_id}", headers={"X-Session-Token": sess_b.session_id})
    assert res_b.status_code == 404

    # 4. User B attempts to fetch User A's result image -> 404 Not Found
    img_b = await async_client.get(f"/api/try-on/{job_id}/result", headers={"X-Session-Token": sess_b.session_id})
    assert img_b.status_code == 404

    # 5. User A fetches result image -> 200 OK
    img_a = await async_client.get(f"/api/try-on/{job_id}/result", headers={"X-Session-Token": sess_a.session_id})
    assert img_a.status_code == 200
    assert img_a.headers["content-type"] == "image/png"

    # 6. User B attempts to delete User A's job -> 404 Not Found
    del_b = await async_client.delete(f"/api/try-on/{job_id}", headers={"X-Session-Token": sess_b.session_id})
    assert del_b.status_code == 404

    # 7. User A deletes their own job -> 200 OK
    del_a = await async_client.delete(f"/api/try-on/{job_id}", headers={"X-Session-Token": sess_a.session_id})
    assert del_a.status_code == 200
    assert del_a.json()["success"] is True

    # 8. Subsequent query returns 404
    res_after = await async_client.get(f"/api/try-on/{job_id}", headers={"X-Session-Token": sess_a.session_id})
    assert res_after.status_code == 404
