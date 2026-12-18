# Data Model: Spec 003

## New Entity: `product_images`

| Column | Type | Constraints | Notes |
|---|---|---|---|
| `id` | `Integer` | `PRIMARY KEY`, autoincrement | Surrogate key |
| `product_id` | `String(100)` | `FOREIGN KEY (products.id) ON DELETE CASCADE`, `NOT NULL`, indexed | Owning product |
| `image_url` | `String(500)` | `NOT NULL` | Relative `/images/...`, `/uploads/...`, or absolute URL |
| `position` | `Integer` | `NOT NULL`, `>= 0` | Display order (`0` = primary cover image) |
| `created_at` | `DateTime(timezone=True)` | `NOT NULL` | UTC timestamp |

### Constraints & Invariants
- Every active/created product MUST have between **1 and 8** gallery images.
- `products.image_url` is always synchronized with `images[0]` (the image at `position = 0`) for backwards compatibility.
- Migration `0002_product_images.py` backfills one row (`position = 0`) per existing product in `products` from `products.image_url`.

## Updated Domain Representation: `ProductRecord`
- Existing fields preserved (`id`, `name`, `description`, `category`, `price_cents`, `currency`, `image_url`, `is_available`, `sort_order`, `deleted_at`).
- Added `images: tuple[str, ...] = ()` (repository loads ordered URLs from `product_images`, falling back to `(model.image_url,)` if empty).

## Order Status State Transitions (Clarified)
- `pending_whatsapp` → `cancelled`: Allowed by **order owner** (new `POST /api/v1/orders/{order_id}/cancel`) OR **admin**.
- `pending_whatsapp` → `confirmed` / `preparing` / `completed` / `cancelled`: Allowed by **admin** (`PATCH /api/v1/admin/orders/{order_id}/status`).
- `confirmed` / `preparing` → `preparing` / `completed` / `cancelled`: Allowed by **admin** only (customer self-cancel rejected with `400`).
- `completed` / `cancelled`: Terminal states (cannot transition).
