from fastapi.testclient import TestClient


def test_get_categories_returns_four_categories_with_counts(client: TestClient) -> None:
    response = client.get("/api/v1/categories")

    assert response.status_code == 200
    data = response.json()
    assert [item["id"] for item in data] == ["desserts", "savory", "drinks", "combos"]
    assert [item["label"] for item in data] == ["Postres", "Salados", "Bebidas", "Combos"]
    assert sum(item["product_count"] for item in data) == 13


def test_get_products_returns_all_seeded_items(client: TestClient) -> None:
    response = client.get("/api/v1/products")

    assert response.status_code == 200
    items = response.json()
    assert len(items) == 13
    assert all(item["currency"] == "ARS" for item in items)
    assert any(not item["is_available"] for item in items)


def test_get_products_filters_by_combos_category(client: TestClient) -> None:
    response = client.get("/api/v1/products", params={"category": "combos"})

    assert response.status_code == 200
    items = response.json()
    assert len(items) == 3
    assert all(item["category"] == "combos" for item in items)


def test_get_products_accent_insensitive_search(client: TestClient) -> None:
    response = client.get("/api/v1/products", params={"search": "tequenos"})

    assert response.status_code == 200
    items = response.json()
    ids = {item["id"] for item in items}
    assert "tequenos-queso-6" in ids
    assert "malta-fria" in ids  # Matches 'tequeños' in description too


def test_get_products_available_only_excludes_sold_out(client: TestClient) -> None:
    response = client.get("/api/v1/products", params={"available_only": "true"})

    assert response.status_code == 200
    items = response.json()
    assert len(items) == 12
    assert all(item["is_available"] is True for item in items)


def test_get_products_rejects_invalid_category(client: TestClient) -> None:
    response = client.get("/api/v1/products", params={"category": "invalid"})

    assert response.status_code == 422


def test_get_product_detail_returns_200_or_404(client: TestClient) -> None:
    ok_response = client.get("/api/v1/products/combo-desayuno-cachitos")
    assert ok_response.status_code == 200
    product = ok_response.json()
    assert product["name"] == "Combo 2 Cachitos + Papelón con Limón"
    assert product["category"] == "combos"
    assert product["price"] == 8900.0

    missing_response = client.get("/api/v1/products/no-existe")
    assert missing_response.status_code == 404
    assert "detail" in missing_response.json()
