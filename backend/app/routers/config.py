import os
import re
from fastapi import APIRouter, HTTPException, status
from pydantic import BaseModel
from app.config import settings

router = APIRouter(prefix="/api/config", tags=["Configuration"])

class ProviderConfigRequest(BaseModel):
    provider: str # "fashn" or "replicate"
    api_key: str

class ProviderConfigResponse(BaseModel):
    success: bool
    provider: str
    is_configured: bool
    message: str

def update_env_file(key_name: str, new_value: str):
    """
    Safely updates or appends key_name in backend/.env.
    """
    env_path = os.path.abspath(os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), ".env"))
    lines = []
    found = False

    if os.path.exists(env_path):
        with open(env_path, "r", encoding="utf-8") as f:
            lines = f.readlines()

    new_lines = []
    pattern = re.compile(rf"^\s*{re.escape(key_name)}\s*=.*$")

    for line in lines:
        if pattern.match(line):
            new_lines.append(f"{key_name}={new_value.strip()}\n")
            found = True
        else:
            new_lines.append(line)

    if not found:
        new_lines.append(f"\n{key_name}={new_value.strip()}\n")

    with open(env_path, "w", encoding="utf-8") as f:
        f.writelines(new_lines)

@router.get("/provider")
async def get_provider_status():
    """
    Returns active AI provider status without exposing secrets.
    """
    is_fashn = bool(settings.FASHN_API_KEY and settings.FASHN_API_KEY.strip())
    is_replicate = bool(settings.REPLICATE_API_TOKEN and settings.REPLICATE_API_TOKEN.strip())

    active = settings.VTO_PROVIDER
    if active == "demo":
        configured = True
    elif active == "replicate":
        configured = is_replicate
    else:
        configured = is_fashn

    return {
        "active_provider": active,
        "is_configured": configured,
        "fashn_configured": is_fashn,
        "replicate_configured": is_replicate,
    }

@router.post("/provider", response_model=ProviderConfigResponse)
async def set_provider_key(req: ProviderConfigRequest):
    """
    Saves and updates the AI provider API key in memory and .env file.
    """
    provider = req.provider.lower().strip()
    key = req.api_key.strip()

    if provider == "demo":
        settings.VTO_PROVIDER = "demo"
        update_env_file("VTO_PROVIDER", "demo")
        return ProviderConfigResponse(
            success=True,
            provider="demo",
            is_configured=True,
            message="Switched to Local Demo Engine! You can now generate outfits immediately."
        )

    if not key:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="API key cannot be empty."
        )

    if provider == "fashn":
        settings.VTO_PROVIDER = "fashn"
        settings.FASHN_API_KEY = key
        update_env_file("VTO_PROVIDER", "fashn")
        update_env_file("FASHN_API_KEY", key)
    elif provider == "replicate":
        settings.VTO_PROVIDER = "replicate"
        settings.REPLICATE_API_TOKEN = key
        update_env_file("VTO_PROVIDER", "replicate")
        update_env_file("REPLICATE_API_TOKEN", key)
    else:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid provider. Must be 'demo', 'fashn', or 'replicate'."
        )

    return ProviderConfigResponse(
        success=True,
        provider=provider,
        is_configured=True,
        message=f"{provider.capitalize()} API key configured successfully! You can now generate outfits."
    )
