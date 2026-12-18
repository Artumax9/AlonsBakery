from collections.abc import Iterator
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

from app.core.config import Settings
from app.main import create_app


@pytest.fixture
def test_settings(tmp_path: Path) -> Settings:
    """Return isolated application settings backed by temporary DB and upload dirs."""
    db_file = tmp_path / "test_alons_bakery.db"
    upload_dir = tmp_path / "uploads"
    return Settings(
        app_env="test",
        debug=False,
        store_name="Alon's Bakery",
        database_url=f"sqlite:///{db_file}",
        cors_origins="http://localhost:5173",
        whatsapp_phone="5491155550000",
        default_language="es",
        default_currency="ARS",
        jwt_secret_key="test-secret-key-at-least-32-characters-long",
        jwt_expire_minutes=60,
        admin_email="admin@alonsbakery.com",
        admin_password="admin-password-123",
        admin_name="Admin Alon",
        upload_dir=str(upload_dir),
    )


@pytest.fixture
def client(test_settings: Settings) -> Iterator[TestClient]:
    """Return a FastAPI TestClient wired to an isolated seeded database."""
    app = create_app(settings=test_settings)
    with TestClient(app) as test_client:
        yield test_client


@pytest.fixture
def admin_headers(client: TestClient, test_settings: Settings) -> dict[str, str]:
    """Authenticate as the bootstrapped admin user and return Authorization headers."""
    response = client.post(
        "/api/v1/auth/login",
        json={
            "email": test_settings.admin_email,
            "password": test_settings.admin_password,
        },
    )
    assert response.status_code == 200
    token = response.json()["access_token"]
    return {"Authorization": f"Bearer {token}"}


@pytest.fixture
def customer_headers(client: TestClient) -> dict[str, str]:
    """Register a customer user and return Authorization headers."""
    response = client.post(
        "/api/v1/auth/register",
        json={
            "name": "Lucía Méndez",
            "email": "lucia@example.com",
            "phone": "+54 9 11 4444-5555",
            "password": "password123",
        },
    )
    assert response.status_code == 201
    token = response.json()["access_token"]
    return {"Authorization": f"Bearer {token}"}
