from fastapi.testclient import TestClient


def test_post_order_creates_sequential_orders_and_get_retrieves_them(client: TestClient) -> None:
    payload = {
        "customer_name": "María González",
        "customer_phone": "+54 9 11 5555-1234",
        "notes": "Retiro hoy a las 18hs",
        "items": [
            {"product_id": "combo-desayuno-cachitos", "quantity": 1},
            {"product_id": "quesillo-tradicional", "quantity": 2},
        ],
    }

    first = client.post("/api/v1/orders", json=payload)
    assert first.status_code == 201
    order1 = first.json()
    assert order1["order_id"].endswith("-0001")
    assert order1["status"] == "pending_whatsapp"
    assert order1["currency"] == "ARS"
    assert order1["subtotal"] == 21900.0
    assert order1["total"] == 21900.0
    assert order1["order_id"] in order1["whatsapp_message"]
    assert order1["whatsapp_url"].startswith("https://wa.me/5491155550000?text=")

    second = client.post("/api/v1/orders", json=payload)
    assert second.status_code == 201
    assert second.json()["order_id"].endswith("-0002")

    fetched = client.get(f"/api/v1/orders/{order1['order_id']}")
    assert fetched.status_code == 200
    assert fetched.json()["order_id"] == order1["order_id"]
    assert len(fetched.json()["items"]) == 2


def test_post_order_rejects_unavailable_and_unknown_products(client: TestClient) -> None:
    unavailable_resp = client.post(
        "/api/v1/orders",
        json={
            "customer_name": "María González",
            "customer_phone": "+54 9 11 5555-1234",
            "items": [{"product_id": "torta-marquesa-chocolate", "quantity": 1}],
        },
    )
    assert unavailable_resp.status_code == 400
    assert "Marquesa de Chocolate" in unavailable_resp.json()["detail"]

    unknown_resp = client.post(
        "/api/v1/orders",
        json={
            "customer_name": "María González",
            "customer_phone": "+54 9 11 5555-1234",
            "items": [{"product_id": "producto-inventado", "quantity": 1}],
        },
    )
    assert unknown_resp.status_code == 404


def test_post_order_rejects_invalid_inputs_and_client_price_tampering(client: TestClient) -> None:
    # Tampered total/price fields must be rejected (extra="forbid")
    tampered_resp = client.post(
        "/api/v1/orders",
        json={
            "customer_name": "María González",
            "customer_phone": "+54 9 11 5555-1234",
            "total": 1.0,
            "items": [{"product_id": "quesillo-tradicional", "quantity": 1}],
        },
    )
    assert tampered_resp.status_code == 422

    # Empty cart
    empty_resp = client.post(
        "/api/v1/orders",
        json={
            "customer_name": "María González",
            "customer_phone": "+54 9 11 5555-1234",
            "items": [],
        },
    )
    assert empty_resp.status_code == 422

    # Invalid phone
    bad_phone_resp = client.post(
        "/api/v1/orders",
        json={
            "customer_name": "María González",
            "customer_phone": "123",
            "items": [{"product_id": "quesillo-tradicional", "quantity": 1}],
        },
    )
    assert bad_phone_resp.status_code == 422

    # Quantity above per-item max (30) must be rejected
    too_many_resp = client.post(
        "/api/v1/orders",
        json={
            "customer_name": "María González",
            "customer_phone": "+54 9 11 5555-1234",
            "items": [{"product_id": "quesillo-tradicional", "quantity": 31}],
        },
    )
    assert too_many_resp.status_code == 422

    # Missing order GET
    missing_order = client.get("/api/v1/orders/AB-20261217-9999")
    assert missing_order.status_code == 404


def test_authenticated_customer_order_history_and_isolation(
    client: TestClient,
    customer_headers: dict[str, str],
    admin_headers: dict[str, str],
) -> None:
    # Logged-in customer places an order -> linked to their account
    created = client.post(
        "/api/v1/orders",
        headers=customer_headers,
        json={
            "customer_name": "Lucía Méndez",
            "customer_phone": "+54 9 11 4444-5555",
            "items": [{"product_id": "quesillo-tradicional", "quantity": 1}],
        },
    )
    assert created.status_code == 201
    order_id = created.json()["order_id"]
    assert created.json()["user_id"] is not None

    # Second customer registers and sees 0 orders (strict isolation)
    other_reg = client.post(
        "/api/v1/auth/register",
        json={
            "name": "Pedro Torres",
            "email": "pedro@example.com",
            "password": "password123",
        },
    )
    other_headers = {"Authorization": f"Bearer {other_reg.json()['access_token']}"}
    other_orders = client.get("/api/v1/orders/me", headers=other_headers)
    assert other_orders.status_code == 200
    assert other_orders.json()["total"] == 0

    # Admin marks Lucía's order as completed -> appears under ?status=completed
    client.patch(
        f"/api/v1/admin/orders/{order_id}/status",
        headers=admin_headers,
        json={"status": "completed"},
    )
    my_completed = client.get(
        "/api/v1/orders/me",
        headers=customer_headers,
        params={"status": "completed"},
    )
    assert my_completed.status_code == 200
    assert my_completed.json()["total"] == 1
    assert my_completed.json()["items"][0]["order_id"] == order_id


def test_customer_can_cancel_own_pending_whatsapp_order_only(
    client: TestClient,
    customer_headers: dict[str, str],
    admin_headers: dict[str, str],
) -> None:
    created = client.post(
        "/api/v1/orders",
        headers=customer_headers,
        json={
            "customer_name": "Lucía Méndez",
            "customer_phone": "+54 9 11 4444-5555",
            "items": [{"product_id": "quesillo-tradicional", "quantity": 1}],
        },
    )
    assert created.status_code == 201
    order_id = created.json()["order_id"]

    # Unauthenticated cannot cancel -> 401
    assert client.post(f"/api/v1/orders/{order_id}/cancel").status_code == 401

    # Different customer cannot cancel someone else's order -> 403
    other_reg = client.post(
        "/api/v1/auth/register",
        json={
            "name": "Otro Cliente",
            "email": "otro-cancel@example.com",
            "password": "password123",
        },
    )
    other_headers = {"Authorization": f"Bearer {other_reg.json()['access_token']}"}
    forbidden = client.post(f"/api/v1/orders/{order_id}/cancel", headers=other_headers)
    assert forbidden.status_code == 403

    # Owner cancels while pending_whatsapp -> 200 cancelled
    cancelled = client.post(f"/api/v1/orders/{order_id}/cancel", headers=customer_headers)
    assert cancelled.status_code == 200
    assert cancelled.json()["status"] == "cancelled"

    # Second cancel fails -> 400
    repeat = client.post(f"/api/v1/orders/{order_id}/cancel", headers=customer_headers)
    assert repeat.status_code == 400

    # Once confirmed by admin, customer cannot self-cancel -> 400
    second = client.post(
        "/api/v1/orders",
        headers=customer_headers,
        json={
            "customer_name": "Lucía Méndez",
            "customer_phone": "+54 9 11 4444-5555",
            "items": [{"product_id": "quesillo-tradicional", "quantity": 1}],
        },
    ).json()["order_id"]
    client.patch(
        f"/api/v1/admin/orders/{second}/status",
        headers=admin_headers,
        json={"status": "confirmed"},
    )
    blocked = client.post(f"/api/v1/orders/{second}/cancel", headers=customer_headers)
    assert blocked.status_code == 400


def test_pending_order_whatsapp_url_reflects_current_store_phone(
    client: TestClient,
    customer_headers: dict[str, str],
) -> None:
    created = client.post(
        "/api/v1/orders",
        headers=customer_headers,
        json={
            "customer_name": "Lucía Méndez",
            "customer_phone": "+54 9 11 4444-5555",
            "items": [{"product_id": "quesillo-tradicional", "quantity": 1}],
        },
    )
    assert created.status_code == 201
    order_id = created.json()["order_id"]

    # Simulate store updating WHATSAPP_PHONE in runtime settings
    client.app.state.settings.whatsapp_phone = "5493516691793"  # type: ignore[attr-defined]
    my_orders = client.get("/api/v1/orders/me", headers=customer_headers)
    assert my_orders.status_code == 200
    refreshed = next(o for o in my_orders.json()["items"] if o["order_id"] == order_id)
    assert refreshed["whatsapp_url"].startswith("https://wa.me/5493516691793?text=")
