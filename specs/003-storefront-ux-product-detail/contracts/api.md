# API Contracts: Spec 003

All endpoints remain under `/api/v1`.

## 1. Product Schemas (Backwards-Compatible Extension)

### `GET /api/v1/products`, `GET /api/v1/products/{product_id}`, `GET /api/v1/admin/products`
Each product object includes `images: string[]` (1–8 ordered URLs, where `images[0] === image_url`) alongside existing `image_url`.

### `POST /api/v1/admin/products` & `PATCH /api/v1/admin/products/{product_id}`
- Request body accepts optional `images: list[str]` (1–8 non-empty URLs, max 500 chars each).
- On `POST`: at least one of `images` or `image_url` MUST be provided; if `images` is provided, `image_url` defaults/syncs to `images[0]`; if only `image_url` is provided, `images` defaults to `[image_url]`.
- On `PATCH`: if `images` is provided, replaces the product's ordered gallery and updates `image_url = images[0]`; if only `image_url` is provided, updates position 0 of the gallery while preserving additional photos.

## 2. Customer Order Self-Cancel

### `POST /api/v1/orders/{order_id}/cancel`
- **Auth**: Requires Bearer JWT (`require_current_user`).
- **200 OK**: Returns updated `OrderResponse` with `status: "cancelled"`.
- **401 Unauthorized**: Missing/invalid token (Spanish detail).
- **403 Forbidden**: Order does not belong to the authenticated user (`"No tenés permisos para cancelar este pedido."`).
- **404 Not Found**: Order ID does not exist (`"Pedido no encontrado: ..."`).
- **400 Bad Request**: Order is not in `pending_whatsapp` (`"Solo podés cancelar pedidos que estén pendientes de WhatsApp."`).

## 3. Dynamic Store WhatsApp Link on Pending Orders
- `GET /api/v1/orders/me` and `GET /api/v1/orders/{order_id}` return `whatsapp_url` built with the server's currently configured `WHATSAPP_PHONE` when `status == "pending_whatsapp"`.

## 4. Spanish Request Validation Errors (HTTP 422)
- Any Pydantic `RequestValidationError` returns `422 Unprocessable Entity` with a clear Spanish `detail` string (e.g., invalid email → `"Ingresá un correo electrónico válido."`, short password → `"La contraseña debe tener al menos 8 caracteres."`, missing field → `"Completá todos los campos obligatorios."`).
