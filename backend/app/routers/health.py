from fastapi import APIRouter
from app.config import settings

router = APIRouter(prefix="/api", tags=["Health"])

@router.get("/health")
async def health_check():
    """
    Returns API health status, active provider, and privacy configuration.
    Never exposes API keys.
    """
    is_fashn_configured = bool(settings.FASHN_API_KEY and settings.FASHN_API_KEY.strip())
    is_replicate_configured = bool(settings.REPLICATE_API_TOKEN and settings.REPLICATE_API_TOKEN.strip())

    active_provider = settings.VTO_PROVIDER
    if active_provider == "demo":
        is_active_configured = True
    elif active_provider == "replicate":
        is_active_configured = is_replicate_configured
    else:
        is_active_configured = is_fashn_configured

    return {
        "status": "healthy",
        "service": "FitMe AI API",
        "environment": settings.ENVIRONMENT,
        "active_provider": active_provider,
        "provider_configured": is_active_configured,
        "privacy": {
            "ttl_minutes": settings.TEMP_FILE_TTL_MINUTES,
            "max_upload_mb": settings.MAX_UPLOAD_SIZE_MB,
            "training_prohibited": True,
            "public_galleries": False,
        }
    }
