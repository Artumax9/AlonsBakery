# Data Model: Phase 1 Storefront MVP

**Feature**: `001-phase1-storefront`
**Date**: 2026-12-17

## 1. Domain Enums & Constants

- **`ProductCategory`** (`str` Enum):
  - `"desserts"` → Display label (`es`): `"Postres"`
  - `"savory"` → Display label (`es`): `"Salados"`
  - `"drinks"` → Display label (`es`): `"Bebidas"`
  - `"combos"` → Display label (`es`): `"Combos"`
- **`CurrencyCode`** (`str` Enum — Phase 1 active: `"ARS"`; designed to expand to `"USD"`, `"VES"` in future phases):
  - `"ARS"`
- **`OrderStatus`** (`str` Enum):
  - Phase 1: `"pending_whatsapp"`
  - Future Phase 2/3 transition path: `"pending_whatsapp"` → `"confirmed"` / `"paid"` → `"preparing"` → `"completed"` | `"cancelled"`

## 2. SQLite Schema (`backend/app/repositories/sqlite_db.py`)

### Table: `products`
| Column | Type | Constraints | Notes |
|---|---|---|---|
| `id` | `TEXT` | `PRIMARY KEY` | Stable slug ID (e.g., `quesillo-tradicional`, `combo-2-cachitos-papelon`) |
| `name` | `TEXT` | `NOT NULL` | Spanish display name |
| `description` | `TEXT` | `NOT NULL` | Full Spanish description (includes combo contents for combos) |
| `category` | `TEXT` | `NOT NULL CHECK (category IN ('desserts', 'savory', 'drinks', 'combos'))` | Menu category |
| `price_cents` | `INTEGER` | `NOT NULL CHECK (price_cents > 0)` | Authoritative price in ARS centavos |
| `currency` | `TEXT` | `NOT NULL DEFAULT 'ARS'` | ISO currency code |
| `image_url` | `TEXT` | `NOT NULL` | Relative image path (e.g., `/images/products/quesillo.svg`) |
| `is_available` | `INTEGER` | `NOT NULL DEFAULT 1 CHECK (is_available IN (0, 1))` | Boolean flag (`1` available, `0` sold out) |
| `sort_order` | `INTEGER` | `NOT NULL DEFAULT 0` | Deterministic display ordering |

### Table: `orders`
| Column | Type | Constraints | Notes |
|---|---|---|---|
| `order_id` | `TEXT` | `PRIMARY KEY` | Human-readable ID (`AB-YYYYMMDD-NNNN`) |
| `status` | `TEXT` | `NOT NULL DEFAULT 'pending_whatsapp'` | Order lifecycle status |
| `customer_name` | `TEXT` | `NOT NULL` | Validated length 2–100 chars |
| `customer_phone` | `TEXT` | `NOT NULL` | Validated phone (7–20 digits with optional `+`, spaces, hyphens) |
| `notes` | `TEXT` | `NULL` | Optional delivery/pickup note (max 300 chars) |
| `currency` | `TEXT` | `NOT NULL DEFAULT 'ARS'` | ISO currency code |
| `subtotal_cents` | `INTEGER` | `NOT NULL CHECK (subtotal_cents > 0)` | Server-calculated subtotal in centavos |
| `total_cents` | `INTEGER` | `NOT NULL CHECK (total_cents > 0)` | Server-calculated total in centavos |
| `whatsapp_message` | `TEXT` | `NOT NULL` | Generated Spanish WhatsApp order message |
| `whatsapp_url` | `TEXT` | `NOT NULL` | URL-encoded `https://wa.me/...` link |
| `created_at` | `TEXT` | `NOT NULL` | ISO-8601 UTC timestamp |

### Table: `order_items`
| Column | Type | Constraints | Notes |
|---|---|---|---|
| `id` | `INTEGER` | `PRIMARY KEY AUTOINCREMENT` | Row ID |
| `order_id` | `TEXT` | `NOT NULL REFERENCES orders(order_id) ON DELETE CASCADE` | Parent order |
| `product_id` | `TEXT` | `NOT NULL` | Snapshot reference to product ID |
| `product_name` | `TEXT` | `NOT NULL` | Snapshot name at time of purchase |
| `unit_price_cents` | `INTEGER` | `NOT NULL CHECK (unit_price_cents > 0)` | Authoritative unit price at time of purchase |
| `quantity` | `INTEGER` | `NOT NULL CHECK (quantity BETWEEN 1 AND 99)` | Ordered units |
| `line_total_cents` | `INTEGER` | `NOT NULL CHECK (line_total_cents > 0)` | `unit_price_cents * quantity` |

## 3. Pydantic API Schemas & Validation Rules (`backend/app/schemas/`)

- **`CategorySchema`**:
  - `id: ProductCategory`
  - `label: str`
  - `product_count: int` (`>= 0`)
- **`ProductSchema`**:
  - `id: str`
  - `name: str`
  - `description: str`
  - `category: ProductCategory`
  - `price: Decimal` (2 decimal places, serialized cleanly as number/float with 2 decimals, e.g. `8500.0`)
  - `currency: CurrencyCode` (`"ARS"`)
  - `image_url: str`
  - `is_available: bool`
- **`CartItemCreate`**:
  - `product_id: str` (non-empty, stripped)
  - `quantity: int` (`ge=1`, `le=99`)
- **`OrderCreate`**:
  - `customer_name: str` (trimmed, `min_length=2`, `max_length=100`)
  - `customer_phone: str` (trimmed, must contain between 7 and 20 numeric digits, allowed characters: digits, spaces, `-`, `(`, `)`, optional leading `+`)
  - `notes: str | None = None` (trimmed; if empty string -> `None`; `max_length=300`)
  - `items: list[CartItemCreate]` (`min_length=1`; duplicate `product_id` entries are merged by summing quantities and validating combined quantity `<= 99`)
  - *Note*: Extra/unknown fields such as client-sent `price` or `total` are ignored or forbidden (`extra="forbid"` rejected cleanly) so client prices can never influence totals.
- **`OrderItemSchema`**:
  - `product_id: str`
  - `product_name: str`
  - `unit_price: Decimal`
  - `quantity: int`
  - `line_total: Decimal`
- **`OrderResponse`**:
  - `order_id: str`
  - `status: OrderStatus`
  - `customer_name: str`
  - `customer_phone: str`
  - `notes: str | None`
  - `currency: CurrencyCode`
  - `items: list[OrderItemSchema]`
  - `subtotal: Decimal`
  - `total: Decimal`
  - `created_at: datetime`
  - `whatsapp_message: str`
  - `whatsapp_url: str`

## 4. Seed Catalog Plan (13 Authentic Venezuelan Items)

Seeded idempotently (`INSERT OR IGNORE`) when SQLite initializes:
- **Postres (`desserts`) — 4 items (1 unavailable for sold-out demo):**
  1. `quesillo-tradicional` — Quesillo Tradicional (porción generosa) — ARS 6.500
  2. `torta-tres-leches` — Torta Tres Leches — ARS 7.200
  3. `golfeados-con-queso` — Golfeados con Queso de Mano (2 uds) — ARS 6.800
  4. `torta-marquesa-chocolate` — Marquesa de Chocolate *(Agotado / `is_available: false`)* — ARS 6.900
- **Salados (`savory`) — 3 items:**
  5. `tequenos-queso-6` — Tequeños de Queso Blanco (6 uds) — ARS 7.500
  6. `cachitos-jamon-2` — Cachitos de Jamón (2 uds) — ARS 6.400
  7. `pan-de-jamon-entero` — Pan de Jamón Tradicional — ARS 22.000
- **Bebidas (`drinks`) — 3 items:**
  8. `papelon-con-limon` — Papelón con Limón (500 ml) — ARS 3.500
  9. `chicha-venezolana` — Chicha Venezolana Cremosa (400 ml) — ARS 4.500
  10. `malta-fria` — Malta Bien Fría (355 ml) — ARS 3.200
- **Combos (`combos`) — 3 items:**
  11. `combo-desayuno-cachitos` — Combo 2 Cachitos + Papelón con Limón — ARS 8.900
  12. `combo-navideno-panes` — Combo 2 Panes de Jamón — ARS 40.000
  13. `combo-dulce-quesillo-bebidas` — Combo Torta Quesillo Entera + 2 Bebidas — ARS 28.500
