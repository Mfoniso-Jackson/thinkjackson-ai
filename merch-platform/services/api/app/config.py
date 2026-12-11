"""Application configuration, loaded from environment variables.

Secrets are only ever read here, server-side. Nothing in this module is exposed
to the browser.
"""

from functools import lru_cache
from typing import Literal

from pydantic import model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    app_env: Literal["development", "test", "staging", "production"] = "development"
    app_secret: str = "change-me-in-development-only"  # noqa: S105 (refused in prod)
    database_url: str = "postgresql+psycopg://postgres:postgres@localhost:5432/merch_dev"
    cors_origins: str = "http://localhost:3001"
    public_api_url: str = "http://localhost:8000"

    # Authentication. Tokens are issued by Supabase Auth and verified here.
    supabase_url: str = ""
    supabase_jwt_secret: str = ""
    auth_jwt_audience: str = "authenticated"
    # Dev-only shortcut: trust an X-Dev-User header. Refused outside development/test.
    auth_dev_mode: bool = False

    # AI generation
    image_provider: Literal["mock", "openai"] = "mock"
    openai_api_key: str = ""
    openai_image_model: str = "gpt-image-1"
    openai_image_quality: Literal["low", "medium", "high"] = "medium"
    # Estimated cost per image in pence, used for AI cost allocation (FR-017).
    # Check against the provider's current price list; reconcile with invoices.
    openai_image_cost_minor: int = 4
    generation_daily_image_limit: int = 40
    generation_max_variations: int = 4

    # Storage
    storage_backend: Literal["local", "s3"] = "local"
    local_storage_dir: str = "./.storage"
    r2_account_id: str = ""
    r2_access_key_id: str = ""
    r2_secret_access_key: str = ""
    r2_bucket_name: str = ""
    signed_url_ttl_seconds: int = 900

    # Uploads
    upload_max_bytes: int = 25 * 1024 * 1024
    upload_max_pixels: int = 8000 * 8000

    # Worker
    job_max_attempts: int = 3
    job_poll_interval_seconds: float = 1.0

    @model_validator(mode="after")
    def _guard_production(self) -> "Settings":
        if self.app_env in ("staging", "production"):
            if self.auth_dev_mode:
                raise ValueError("AUTH_DEV_MODE must never be enabled outside development/test")
            if self.app_secret.startswith("change-me"):
                raise ValueError("APP_SECRET must be set outside development/test")
            if not (self.supabase_jwt_secret or self.supabase_url):
                raise ValueError(
                    "SUPABASE_JWT_SECRET or SUPABASE_URL (for JWKS) is required "
                    "outside development/test"
                )
        return self

    @property
    def cors_origin_list(self) -> list[str]:
        return [o.strip() for o in self.cors_origins.split(",") if o.strip()]


@lru_cache
def get_settings() -> Settings:
    return Settings()
