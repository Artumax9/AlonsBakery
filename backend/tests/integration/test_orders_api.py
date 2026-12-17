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
