from fastapi.testclient import TestClient

# Minimal valid 1x1 PNG header bytes
VALID_PNG_BYTES = (
    b"\x89PNG\r\n\x1a\n"
    b"\x00\x00\x00\rIHDR\x00\x00\x00\x01\x00\x00\x00\x01\x08\x02\x00\x00\x00\x90wS\xde"
)


def test_admin_product_crud_soft_delete_restore_and_price_snapshot(
    client: TestClient,
    admin_headers: dict[str, str],
) -> None:
    # Create a new combo
    create_resp = client.post(
        "/api/v1/admin/products",
        headers=admin_headers,
        json={
            "name": "Combo Empanadas + Malta",
            "description": "Tres empanadas criollas recién hechas con una malta bien fría.",
            "category": "combos",
            "price": 9500.0,
            "image_url": "/images/products/combo-desayuno-cachitos.svg",
            "is_available": True,
        },
    )
    assert create_resp.status_code == 201
    created = create_resp.json()
    product_id = created["id"]
    assert created["deleted_at"] is None
    assert created["price"] == 9500.0

    # Place a guest order at 9500 ARS to verify historical snapshot preservation
    order_resp = client.post(
        "/api/v1/orders",
        json={
            "customer_name": "Carlos Ruiz",
            "customer_phone": "+54 9 11 5555-7777",
            "items": [{"product_id": product_id, "quantity": 2}],
        },
    )
    assert order_resp.status_code == 201
    order_id = order_resp.json()["order_id"]
    assert order_resp.json()["total"] == 19000.0

    # Admin updates price to 11000 and toggles availability off
    patch_resp = client.patch(
        f"/api/v1/admin/products/{product_id}",
        headers=admin_headers,
        json={"price": 11000.0, "is_available": False},
    )
    assert patch_resp.status_code == 200
    assert patch_resp.json()["price"] == 11000.0
    assert patch_resp.json()["is_available"] is False

    # Past order still reflects 9500/19000!
    past_order = client.get(f"/api/v1/orders/{order_id}").json()
    assert past_order["total"] == 19000.0
    assert past_order["items"][0]["unit_price"] == 9500.0

    # Admin soft-deletes the product -> disappears from storefront & checkout returns 404
    del_resp = client.delete(f"/api/v1/admin/products/{product_id}", headers=admin_headers)
    assert del_resp.status_code == 200
    assert del_resp.json()["deleted_at"] is not None

    assert client.get(f"/api/v1/products/{product_id}").status_code == 404
    blocked_order = client.post(
        "/api/v1/orders",
        json={
            "customer_name": "Carlos Ruiz",
            "customer_phone": "+54 9 11 5555-7777",
            "items": [{"product_id": product_id, "quantity": 1}],
        },
    )
    assert blocked_order.status_code == 404

    # Visible when include_deleted=true, then restore brings it back
    deleted_list = client.get(
        "/api/v1/admin/products",
        headers=admin_headers,
        params={"include_deleted": "true"},
    )
    assert deleted_list.status_code == 200
    assert any(item["id"] == product_id for item in deleted_list.json()["items"])

    restore_resp = client.post(
        f"/api/v1/admin/products/{product_id}/restore",
        headers=admin_headers,
    )
    assert restore_resp.status_code == 200
    assert restore_resp.json()["deleted_at"] is None
    assert client.get(f"/api/v1/products/{product_id}").status_code == 200


def test_admin_image_upload_validates_type_and_size(
    client: TestClient,
    admin_headers: dict[str, str],
) -> None:
    ok_upload = client.post(
        "/api/v1/admin/uploads/product-image",
        headers=admin_headers,
        files={"file": ("combo.png", VALID_PNG_BYTES, "image/png")},
    )
    assert ok_upload.status_code == 201
    image_url = ok_upload.json()["image_url"]
    assert image_url.startswith("/uploads/products/")
    assert image_url.endswith(".png")

    # Uploaded file is immediately downloadable from /uploads
    served = client.get(image_url)
    assert served.status_code == 200
    assert served.content == VALID_PNG_BYTES

    # Reject non-image script/text payload
    bad_upload = client.post(
        "/api/v1/admin/uploads/product-image",
        headers=admin_headers,
        files={"file": ("evil.svg", b"<svg><script>alert(1)</script></svg>", "image/svg+xml")},
    )
    assert bad_upload.status_code == 400

    # Reject > 5 MB upload
    huge_payload = VALID_PNG_BYTES + (b"\x00" * (5 * 1024 * 1024 + 10))
    big_upload = client.post(
        "/api/v1/admin/uploads/product-image",
        headers=admin_headers,
        files={"file": ("huge.png", huge_payload, "image/png")},
    )
    assert big_upload.status_code == 413


def test_admin_orders_list_and_status_lifecycle(
    client: TestClient,
    admin_headers: dict[str, str],
) -> None:
    order_id = client.post(
        "/api/v1/orders",
        json={
            "customer_name": "Elena Díaz",
            "customer_phone": "+54 9 11 5555-8888",
            "items": [{"product_id": "quesillo-tradicional", "quantity": 1}],
        },
    ).json()["order_id"]

    # List orders paginated
    orders_resp = client.get("/api/v1/admin/orders", headers=admin_headers)
    assert orders_resp.status_code == 200
    assert orders_resp.json()["total"] == 1
    assert orders_resp.json()["items"][0]["order_id"] == order_id

    # Update pending_whatsapp -> confirmed -> completed
    confirm_resp = client.patch(
        f"/api/v1/admin/orders/{order_id}/status",
        headers=admin_headers,
        json={"status": "confirmed"},
    )
    assert confirm_resp.status_code == 200
    assert confirm_resp.json()["status"] == "confirmed"

    complete_resp = client.patch(
        f"/api/v1/admin/orders/{order_id}/status",
        headers=admin_headers,
        json={"status": "completed"},
    )
    assert complete_resp.status_code == 200
    assert complete_resp.json()["status"] == "completed"

    # Terminal state cannot transition further
    invalid_resp = client.patch(
        f"/api/v1/admin/orders/{order_id}/status",
        headers=admin_headers,
        json={"status": "preparing"},
    )
    assert invalid_resp.status_code == 400


def test_admin_multi_image_product_gallery_and_bounds(
    client: TestClient,
    admin_headers: dict[str, str],
) -> None:
    # Existing seeded single-image product returns single-item images list
    seeded = client.get("/api/v1/products/quesillo-tradicional")
    assert seeded.status_code == 200
    assert seeded.json()["images"] == [seeded.json()["image_url"]]

    # Create product with 3 ordered images
    gallery = [
        "/images/products/quesillo-tradicional.svg",
        "/images/products/torta-tres-leches.svg",
        "/images/products/golfeados-queso.svg",
    ]
    create_resp = client.post(
        "/api/v1/admin/products",
        headers=admin_headers,
        json={
            "name": "Box Degustación Dulce",
            "description": "Selección artesanal con quesillo, tres leches y golfeados.",
            "category": "combos",
            "price": 15900.0,
            "images": gallery,
            "is_available": True,
        },
    )
    assert create_resp.status_code == 201
    created = create_resp.json()
    product_id = created["id"]
    assert created["image_url"] == gallery[0]
    assert created["images"] == gallery

    # Reorder gallery (promote image #2 to primary cover) and remove one image
    reordered = [gallery[1], gallery[0]]
    patch_resp = client.patch(
        f"/api/v1/admin/products/{product_id}",
        headers=admin_headers,
        json={"images": reordered},
    )
    assert patch_resp.status_code == 200
    assert patch_resp.json()["image_url"] == reordered[0]
    assert patch_resp.json()["images"] == reordered

    public_detail = client.get(f"/api/v1/products/{product_id}")
    assert public_detail.status_code == 200
    assert public_detail.json()["image_url"] == reordered[0]
    assert public_detail.json()["images"] == reordered

    # Reject empty images list and > 8 images
    empty_resp = client.patch(
        f"/api/v1/admin/products/{product_id}",
        headers=admin_headers,
        json={"images": []},
    )
    assert empty_resp.status_code == 422

    too_many_resp = client.patch(
        f"/api/v1/admin/products/{product_id}",
        headers=admin_headers,
        json={"images": [f"/images/products/img-{idx}.svg" for idx in range(9)]},
    )
    assert too_many_resp.status_code == 422
