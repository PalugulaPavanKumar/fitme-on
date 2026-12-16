import os
from typing import List
from pydantic_settings import BaseSettings, SettingsConfigDict
from pydantic import Field

_backend_env = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), ".env")

class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=(_backend_env, ".env", "backend/.env"),
        env_file_encoding="utf-8",
        extra="ignore"
    )

    # Server settings
    HOST: str = "127.0.0.1"
    PORT: int = 8000
    ENVIRONMENT: str = "development"
    ALLOWED_ORIGINS: str = "http://localhost:5173,http://127.0.0.1:5173"

    # Virtual Try-On Provider
    # Options: "demo" (default out-of-the-box), "fashn", or "replicate"
    VTO_PROVIDER: str = "demo"

    # Fashn.ai credentials
    FASHN_API_KEY: str = Field(default="", validation_alias="FASHN_API_KEY")

    # Replicate credentials
    REPLICATE_API_TOKEN: str = Field(default="", validation_alias="REPLICATE_API_TOKEN")
    REPLICATE_MODEL_VERSION: str = Field(
        default="c871bb9b046607b680449ecbae55fd8c6d945e0a1948644bf2361b3d05e1330f",
        validation_alias="REPLICATE_MODEL_VERSION"
    )

    # Storage and Privacy
    MAX_UPLOAD_SIZE_MB: int = 10
    TEMP_FILE_TTL_MINUTES: int = 30
    STORAGE_DIR: str = "storage/temp"

    # Rate Limiting & SSRF
    MAX_REQUESTS_PER_MINUTE: int = 20
    SSRF_MAX_RESPONSE_SIZE_BYTES: int = 5 * 1024 * 1024 # 5 MB
    SSRF_TIMEOUT_SECONDS: float = 7.0

    @property
    def cors_origins(self) -> List[str]:
        return [origin.strip() for origin in self.ALLOWED_ORIGINS.split(",") if origin.strip()]

settings = Settings()
