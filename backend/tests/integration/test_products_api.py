from fastapi.testclient import TestClient


def test_get_categories_returns_four_categories_with_counts(client: TestClient) -> None:
    response = client.get("/api/v1/categories")

    assert response.status_code == 200
    data = response.json()
    assert [item["id"] for item in data] == ["desserts", "savory", "drinks", "combos"]
    assert [item["label"] for item in data] == ["Postres", "Salados", "Bebidas", "Combos"]
    assert sum(item["product_count"] for item in data) == 13


def test_get_products_returns_paginated_seeded_items(client: TestClient) -> None:
    response = client.get("/api/v1/products")

    assert response.status_code == 200
    body = response.json()
    assert body["total"] == 13
    assert body["page"] == 1
    assert body["page_size"] == 20
    assert body["total_pages"] == 1
    items = body["items"]
    assert len(items) == 13
    assert all(item["currency"] == "ARS" for item in items)
    assert any(not item["is_available"] for item in items)


def test_get_products_supports_pagination_slices(client: TestClient) -> None:
    page1 = client.get("/api/v1/products", params={"page": 1, "page_size": 5})
    page2 = client.get("/api/v1/products", params={"page": 2, "page_size": 5})
    page3 = client.get("/api/v1/products", params={"page": 3, "page_size": 5})

    assert page1.status_code == 200
    assert page1.json()["total"] == 13
    assert page1.json()["total_pages"] == 3
    assert len(page1.json()["items"]) == 5
    assert len(page2.json()["items"]) == 5
    assert len(page3.json()["items"]) == 3

    ids_page1 = {item["id"] for item in page1.json()["items"]}
    ids_page2 = {item["id"] for item in page2.json()["items"]}
    assert ids_page1.isdisjoint(ids_page2)


def test_get_products_filters_by_combos_category(client: TestClient) -> None:
    response = client.get("/api/v1/products", params={"category": "combos"})

    assert response.status_code == 200
    items = response.json()["items"]
    assert len(items) == 3
    assert all(item["category"] == "combos" for item in items)


def test_get_products_accent_insensitive_search(client: TestClient) -> None:
    response = client.get("/api/v1/products", params={"search": "tequenos"})

    assert response.status_code == 200
    items = response.json()["items"]
    ids = {item["id"] for item in items}
    assert "tequenos-queso-6" in ids
    assert "malta-fria" in ids


def test_get_products_available_only_excludes_sold_out(client: TestClient) -> None:
    response = client.get("/api/v1/products", params={"available_only": "true"})

    assert response.status_code == 200
    items = response.json()["items"]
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
