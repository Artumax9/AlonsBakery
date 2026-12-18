from functools import lru_cache

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Application settings loaded from environment variables or .env."""

    model_config = SettingsConfigDict(
        env_file="../.env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    app_env: str = "development"
    debug: bool = True
    store_name: str = "Alon's Bakery"
    database_url: str = "sqlite:///./data/alons_bakery.db"
    cors_origins: str = "http://localhost:5173"
    whatsapp_phone: str = "5491100000000"
    default_language: str = "es"
    default_currency: str = "ARS"

    jwt_secret_key: str = "dev-only-insecure-secret-change-in-env-32bytes"
    jwt_expire_minutes: int = 1440
    admin_email: str = "admin@alonsbakery.com"
    admin_password: str = "admin12345"
    admin_name: str = "Administrador"

    upload_dir: str = "./uploads"

    @property
    def cors_origins_list(self) -> list[str]:
        return [origin.strip() for origin in self.cors_origins.split(",") if origin.strip()]


@lru_cache
def get_settings() -> Settings:
    """Return cached application settings."""
    return Settings()
