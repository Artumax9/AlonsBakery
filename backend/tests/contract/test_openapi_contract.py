from fastapi.testclient import TestClient


def test_openapi_documents_all_phase1_endpoints(client: TestClient) -> None:
    response = client.get("/openapi.json")

    assert response.status_code == 200
    spec = response.json()
    paths = spec["paths"]

    expected_routes = {
        "/api/v1/health": {"get"},
        "/api/v1/categories": {"get"},
        "/api/v1/products": {"get"},
        "/api/v1/products/{product_id}": {"get"},
        "/api/v1/orders": {"post"},
        "/api/v1/orders/{order_id}": {"get"},
    }

    for path, methods in expected_routes.items():
        assert path in paths, f"Missing route in OpenAPI schema: {path}"
        for method in methods:
            assert method in paths[path], f"Missing method {method.upper()} on {path}"
