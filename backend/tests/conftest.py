from pathlib import Path

import pytest
from fastapi.testclient import TestClient

from app.core.config import Settings
from app.main import create_app


@pytest.fixture
def test_settings(tmp_path: Path) -> Settings:
    """Return isolated application settings backed by a temporary SQLite file."""
    db_file = tmp_path / "test_alons_bakery.db"
    return Settings(
        app_env="test",
        debug=False,
        store_name="Alon's Bakery",
        database_url=f"sqlite:///{db_file}",
        cors_origins="http://localhost:5173",
        whatsapp_phone="5491155550000",
        default_language="es",
        default_currency="ARS",
    )


@pytest.fixture
def client(test_settings: Settings) -> TestClient:
    """Return a FastAPI TestClient wired to an isolated seeded SQLite database."""
    app = create_app(settings=test_settings)
    with TestClient(app) as test_client:
        yield test_client
