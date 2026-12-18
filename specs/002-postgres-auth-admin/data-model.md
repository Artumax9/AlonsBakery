# Data Model: Phase 2 Persistent Database, User Accounts & Admin Dashboard

**Feature**: `002-postgres-auth-admin`
**Date**: 2026-12-17

## 1. Enums

- **`UserRole`**: `"customer"` | `"admin"`
- **`ProductCategory`**: `"desserts"` | `"savory"` | `"drinks"` | `"combos"`
- **`CurrencyCode`**: `"ARS"`
- **`OrderStatus`**: `"pending_whatsapp"` | `"confirmed"` | `"preparing"` | `"completed"` | `"cancelled"`
  - Terminal states: `{"completed", "cancelled"}`

## 2. Relational Tables (`backend/app/db/models.py` + Alembic `0001_phase2_schema.py`)

### Table: `users`
| Column | Type | Constraints |
|---|---|---|
| `id` | `VARCHAR(36)` | `PRIMARY KEY` (UUID string) |
| `name` | `VARCHAR(100)` | `NOT NULL` |
| `email` | `VARCHAR(255)` | `NOT NULL UNIQUE`, indexed, lowercase |
| `phone` | `VARCHAR(30)` | `NULL` (optional saved phone for checkout pre-fill) |
| `password_hash` | `VARCHAR(255)` | `NOT NULL` (Argon2id hash) |
| `role` | `VARCHAR(20)` | `NOT NULL DEFAULT 'customer' CHECK (role IN ('customer', 'admin'))` |
| `is_active` | `BOOLEAN` | `NOT NULL DEFAULT TRUE` |
| `created_at` | `TIMESTAMP(timezone=True)` | `NOT NULL` |

### Table: `products`
| Column | Type | Constraints |
|---|---|---|
| `id` | `VARCHAR(100)` | `PRIMARY KEY` (slug ID) |
| `name` | `VARCHAR(120)` | `NOT NULL` |
| `description` | `TEXT` | `NOT NULL` |
| `category` | `VARCHAR(20)` | `NOT NULL CHECK (category IN ('desserts', 'savory', 'drinks', 'combos'))` |
| `price_cents` | `INTEGER` | `NOT NULL CHECK (price_cents > 0)` |
| `currency` | `VARCHAR(10)` | `NOT NULL DEFAULT 'ARS'` |
| `image_url` | `VARCHAR(500)` | `NOT NULL` |
| `is_available` | `BOOLEAN` | `NOT NULL DEFAULT TRUE` |
| `sort_order` | `INTEGER` | `NOT NULL DEFAULT 0` |
| `deleted_at` | `TIMESTAMP(timezone=True)` | `NULL` (soft delete marker) |
| `created_at` | `TIMESTAMP(timezone=True)` | `NOT NULL` |
| `updated_at` | `TIMESTAMP(timezone=True)` | `NOT NULL` |

### Table: `daily_order_sequences`
| Column | Type | Constraints |
|---|---|---|
| `order_date` | `VARCHAR(8)` | `PRIMARY KEY` (`YYYYMMDD`) |
| `last_seq` | `INTEGER` | `NOT NULL` |

### Table: `orders`
| Column | Type | Constraints |
|---|---|---|
| `order_id` | `VARCHAR(32)` | `PRIMARY KEY` (`AB-YYYYMMDD-NNNN`) |
| `user_id` | `VARCHAR(36)` | `NULL REFERENCES users(id) ON DELETE SET NULL`, indexed |
| `status` | `VARCHAR(30)` | `NOT NULL DEFAULT 'pending_whatsapp'` |
| `customer_name` | `VARCHAR(100)` | `NOT NULL` |
| `customer_phone` | `VARCHAR(30)` | `NOT NULL` |
| `notes` | `TEXT` | `NULL` |
| `currency` | `VARCHAR(10)` | `NOT NULL DEFAULT 'ARS'` |
| `subtotal_cents` | `INTEGER` | `NOT NULL CHECK (subtotal_cents > 0)` |
| `total_cents` | `INTEGER` | `NOT NULL CHECK (total_cents > 0)` |
| `whatsapp_message` | `TEXT` | `NOT NULL` |
| `whatsapp_url` | `TEXT` | `NOT NULL` |
| `created_at` | `TIMESTAMP(timezone=True)` | `NOT NULL` |
| `updated_at` | `TIMESTAMP(timezone=True)` | `NOT NULL` |

### Table: `order_items`
| Column | Type | Constraints |
|---|---|---|
| `id` | `INTEGER` | `PRIMARY KEY AUTOINCREMENT` |
| `order_id` | `VARCHAR(32)` | `NOT NULL REFERENCES orders(order_id) ON DELETE CASCADE` |
| `product_id` | `VARCHAR(100)` | `NOT NULL` |
| `product_name` | `VARCHAR(120)` | `NOT NULL` |
| `unit_price_cents` | `INTEGER` | `NOT NULL CHECK (unit_price_cents > 0)` |
| `quantity` | `INTEGER` | `NOT NULL CHECK (quantity BETWEEN 1 AND 30)` |
| `line_total_cents` | `INTEGER` | `NOT NULL CHECK (line_total_cents > 0)` |

## 3. Paginated Envelope (`PaginatedResponse[T]`)

```json
{
  "items": [],
  "total": 25,
  "page": 1,
  "page_size": 20,
  "total_pages": 2
}
```
