from fastapi.testclient import TestClient

from app.core.config import Settings


def test_register_login_and_me_flow(client: TestClient) -> None:
    reg = client.post(
        "/api/v1/auth/register",
        json={
            "name": "Juan Pérez",
            "email": "Juan@Example.com",
            "phone": "+54 9 11 3333-2222",
            "password": "securepassword123",
        },
    )
    assert reg.status_code == 201
    data = reg.json()
    assert data["token_type"] == "bearer"
    assert data["user"]["email"] == "juan@example.com"
    assert data["user"]["role"] == "customer"
    assert data["user"]["phone"] == "+54 9 11 3333-2222"
    assert "password" not in data["user"]
    assert "password_hash" not in data["user"]

    # Duplicate email fails with 409
    dup = client.post(
        "/api/v1/auth/register",
        json={
            "name": "Otro Juan",
            "email": "juan@example.com",
            "password": "anotherpassword",
        },
    )
    assert dup.status_code == 409

    # Login succeeds case-insensitively
    login = client.post(
        "/api/v1/auth/login",
        json={"email": "JUAN@EXAMPLE.COM", "password": "securepassword123"},
    )
    assert login.status_code == 200
    token = login.json()["access_token"]

    # /auth/me returns profile
    me = client.get("/api/v1/auth/me", headers={"Authorization": f"Bearer {token}"})
    assert me.status_code == 200
    assert me.json()["email"] == "juan@example.com"


def test_login_invalid_credentials_and_role_guards(
    client: TestClient,
    test_settings: Settings,
    customer_headers: dict[str, str],
) -> None:
    bad_login = client.post(
        "/api/v1/auth/login",
        json={"email": test_settings.admin_email, "password": "wrong-password"},
    )
    assert bad_login.status_code == 401

    # Unauthenticated -> 401
    assert client.get("/api/v1/auth/me").status_code == 401
    assert client.get("/api/v1/admin/products").status_code == 401

    # Authenticated customer -> 403 on admin endpoints
    assert client.get("/api/v1/admin/products", headers=customer_headers).status_code == 403
    assert client.get("/api/v1/admin/orders", headers=customer_headers).status_code == 403
