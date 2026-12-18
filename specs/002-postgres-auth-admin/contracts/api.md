# API Contracts: Phase 2 Persistent Database, Auth & Admin Dashboard

**Base Path**: `/api/v1` · **Uploads Static Path**: `/uploads/products/{filename}`

## Public Storefront Endpoints
- `GET /api/v1/health` → `200 {"status": "ok"}`
- `GET /api/v1/categories` → `200 list[CategorySchema]` (counts active non-deleted products only)
- `GET /api/v1/products?category=&search=&available_only=false&page=1&page_size=20` → `200 PaginatedResponse[ProductSchema]` (excludes soft-deleted products)
- `GET /api/v1/products/{product_id}` → `200 ProductSchema` (`404` if missing or soft-deleted)
- `POST /api/v1/orders` *(optional `Authorization: Bearer <token>`)* → `201 OrderResponse` (links `user_id` if authenticated; still open to guests; rejects soft-deleted/unavailable products)
- `GET /api/v1/orders/{order_id}` → `200 OrderResponse` (`404` if missing)

## Authentication Endpoints
- `POST /api/v1/auth/register` → `201 TokenResponse` (`access_token`, `token_type: "bearer"`, `user: UserOut`)
  - Body: `{ name (2–100), email, phone? (7–20 digits), password (min 8) }` → always creates role `"customer"`; `409` on duplicate email
- `POST /api/v1/auth/login` → `200 TokenResponse` (`401` with generic Spanish message on invalid credentials)
- `GET /api/v1/auth/me` *(requires auth)* → `200 UserOut` (`401` if missing/invalid/expired token)

## Authenticated Customer Endpoints
- `GET /api/v1/orders/me?status=&page=1&page_size=20` *(requires auth)* → `200 PaginatedResponse[OrderResponse]` (newest first, strictly scoped to `current_user.id`)

## Admin Endpoints (requires `role == "admin"` → `401` unauthenticated, `403` non-admin)
- `GET /api/v1/admin/products?category=&search=&include_deleted=false&page=1&page_size=20` → `200 PaginatedResponse[AdminProductSchema]` (includes `deleted_at`)
- `POST /api/v1/admin/products` → `201 AdminProductSchema`
  - Body: `{ name (2–120), description (5–1000), category, price (> 0, ARS), image_url, is_available=true, id? }` (`409` on duplicate ID)
- `PATCH /api/v1/admin/products/{product_id}` → `200 AdminProductSchema` (partial update of `name`, `description`, `category`, `price`, `image_url`, `is_available`)
- `DELETE /api/v1/admin/products/{product_id}` → `200 AdminProductSchema` (soft delete sets `deleted_at`)
- `POST /api/v1/admin/products/{product_id}/restore` → `200 AdminProductSchema` (clears `deleted_at`)
- `POST /api/v1/admin/uploads/product-image` (`multipart/form-data`, field `file`) → `201 {"image_url": "/uploads/products/<uuid>.<ext>"}` (`400` invalid type/magic bytes, `413` > 5 MB)
- `GET /api/v1/admin/orders?status=&page=1&page_size=20` → `200 PaginatedResponse[OrderResponse]` (newest first)
- `PATCH /api/v1/admin/orders/{order_id}/status` → `200 OrderResponse` (`400` if order is already `completed` or `cancelled`)
