# API Contracts: Phase 1 Storefront MVP

**Base Path**: `/api/v1`
**OpenAPI Docs**: `/docs` (Swagger UI), `/openapi.json` (Schema)

## 1. `GET /api/v1/health`

Liveness check.

**Response `200 OK`**:
```json
{
  "status": "ok"
}
```

---

## 2. `GET /api/v1/categories`

Returns the four storefront categories in display order with Spanish labels and counts of products in each category.

**Response `200 OK`**:
```json
[
  { "id": "desserts", "label": "Postres", "product_count": 4 },
  { "id": "savory", "label": "Salados", "product_count": 3 },
  { "id": "drinks", "label": "Bebidas", "product_count": 3 },
  { "id": "combos", "label": "Combos", "product_count": 3 }
]
```

---

## 3. `GET /api/v1/products`

Lists catalog products with optional filtering and accent-insensitive search.

**Query Parameters**:
- `category` *(optional)*: `"desserts" | "savory" | "drinks" | "combos"`
- `search` *(optional)*: free-text query matched case-insensitively and accent-insensitively against `name` and `description`
- `available_only` *(optional, default `false`)*: boolean; when `true`, excludes unavailable (`is_available: false`) items

**Response `200 OK`**:
```json
[
  {
    "id": "quesillo-tradicional",
    "name": "Quesillo Tradicional",
    "description": "Clásico quesillo venezolano de leche condensada con caramelo artesanal.",
    "category": "desserts",
    "price": 6500.0,
    "currency": "ARS",
    "image_url": "/images/products/quesillo-tradicional.svg",
    "is_available": true
  }
]
```

**Error `422 Unprocessable Entity`**: Returned automatically by FastAPI when `category` is not one of the four allowed values.

---

## 4. `GET /api/v1/products/{product_id}`

Returns full details for a single product or combo.

**Response `200 OK`**: Single `ProductSchema` object (same shape as items in `GET /api/v1/products`).

**Error `404 Not Found`**:
```json
{
  "detail": "Producto no encontrado: unknown-id"
}
```

---

## 5. `POST /api/v1/orders`

Validates customer input and cart items against the SQLite catalog, calculates all line totals and order total server-side in `ARS`, persists the order with a unique `order_id`, and returns the formatted Spanish WhatsApp message and link.

**Request Body (`application/json`)**:
```json
{
  "customer_name": "María González",
  "customer_phone": "+54 9 11 5555-1234",
  "notes": "Retiro hoy a las 18hs",
  "items": [
    { "product_id": "combo-desayuno-cachitos", "quantity": 1 },
    { "product_id": "quesillo-tradicional", "quantity": 2 }
  ]
}
```

**Response `201 Created`**:
```json
{
  "order_id": "AB-20261217-0001",
  "status": "pending_whatsapp",
  "customer_name": "María González",
  "customer_phone": "+54 9 11 5555-1234",
  "notes": "Retiro hoy a las 18hs",
  "currency": "ARS",
  "items": [
    {
      "product_id": "combo-desayuno-cachitos",
      "product_name": "Combo 2 Cachitos + Papelón con Limón",
      "unit_price": 8900.0,
      "quantity": 1,
      "line_total": 8900.0
    },
    {
      "product_id": "quesillo-tradicional",
      "product_name": "Quesillo Tradicional",
      "unit_price": 6500.0,
      "quantity": 2,
      "line_total": 13000.0
    }
  ],
  "subtotal": 21900.0,
  "total": 21900.0,
  "created_at": "2026-12-17T16:30:00Z",
  "whatsapp_message": "¡Hola! Quiero realizar un pedido en Alon's Bakery:\n...",
  "whatsapp_url": "https://wa.me/5491100000000?text=..."
}
```

**Error Responses**:
- `400 Bad Request` — Product in `items` is currently unavailable (`is_available: false`) or combined duplicate quantity exceeds 99:
  ```json
  { "detail": "El producto no está disponible en este momento: Marquesa de Chocolate" }
  ```
- `404 Not Found` — Product in `items` does not exist in catalog:
  ```json
  { "detail": "Producto no encontrado: invalid-id" }
  ```
- `422 Unprocessable Entity` — Validation error (empty cart, invalid name/phone, notes > 300 chars, extra forbidden fields like tampered `price`/`total`).

---

## 6. `GET /api/v1/orders/{order_id}`

Fetches a previously created order by its `order_id` (useful for confirmation verification and future Phase 2 order tracking).

**Response `200 OK`**: Same `OrderResponse` shape as `POST /api/v1/orders`.
**Error `404 Not Found`**: `{ "detail": "Pedido no encontrado: AB-..." }`
