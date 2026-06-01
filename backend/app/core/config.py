from dataclasses import dataclass
import os
from pathlib import Path


@dataclass(frozen=True)
class Settings:
    app_name: str = "AI Retail Intelligence API"
    api_prefix: str = "/api/v1"
    environment: str = os.getenv("APP_ENV", "development")
    jwt_secret: str = os.getenv("JWT_SECRET", "dev-retail-intelligence-secret")
    access_token_minutes: int = int(os.getenv("ACCESS_TOKEN_MINUTES", "120"))
    database_url: str | None = os.getenv("DATABASE_URL")
    source_database_type: str = os.getenv("SOURCE_DATABASE_TYPE", "postgresql")
    source_schema_mapping_path: str = os.getenv(
        "SOURCE_SCHEMA_MAPPING_PATH",
        str(Path("config") / "source_mappings.yaml"),
    )
    cors_origins: tuple[str, ...] = tuple(
        origin.strip()
        for origin in os.getenv(
            "CORS_ORIGINS",
            "http://localhost:3000,http://127.0.0.1:3000",
        ).split(",")
        if origin.strip()
    )


settings = Settings()
