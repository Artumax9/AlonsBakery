# Implementation Plan: Phase 1 Storefront MVP

**Branch**: `001-phase1-storefront` | **Date**: 2026-12-17 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `specs/001-phase1-storefront/spec.md`

## Summary

Build the Phase 1 mobile-first storefront for **Alon's Bakery** (Venezuelan food, desserts, drinks, and combos) in Spanish (`es`) with Argentine Pesos (`ARS`), using a decoupled FastAPI backend (strict 4-layer architecture backed by SQLite behind repository interfaces) and a React + TypeScript + Vite + Tailwind CSS frontend. Customers can browse, filter by four categories (`Postres`, `Salados`, `Bebidas`, `Combos`), search accent-insensitively, inspect product/combo details, manage a persistent cart, and complete manual checkout generating a server-verified Order ID and formatted Spanish WhatsApp order message.

## Technical Context

**Language/Version**: Python 3.10+ (backend via `uv`, running 3.13 locally), TypeScript 5.8 / React 19 (frontend via `npm`, Node 20)

**Primary Dependencies**:
- Backend: `fastapi`, `uvicorn[standard]`, `pydantic-settings`, built-in `sqlite3`; dev: `pytest`, `httpx`, `ruff`
- Frontend: `react`, `react-dom`, `lucide-react`, `tailwindcss` v4 (`@tailwindcss/vite`), `vite`; dev: `typescript`, `vitest`, `@testing-library/react`, `@testing-library/jest-dom`, `jsdom`, `eslint`

**Storage**: SQLite (`backend/data/alons_bakery.db`) accessed exclusively through abstract Repository `Protocol` interfaces so Phase 2 can swap to PostgreSQL in `app/core/dependencies.py`.

**Testing**: `pytest` (backend unit, integration, contract tests) and `vitest` + React Testing Library (frontend unit & user-flow tests), following strict TDD (failing test first).

**Target Platform**: Mobile-first web browsers (360px+ phones up to desktop) + Linux/macOS/Windows backend API server.

**Project Type**: Decoupled web application (`backend/` REST API + `frontend/` SPA).

**Performance Goals**: Instant client-side interactions, fast catalog queries (<100ms local SQLite), zero layout shift on mobile viewports.

**Constraints**: No auth/Admin UI in Phase 1; no live currency API; zero client-trusted prices; Spanish (`es`) + `ARS` active in Phase 1 while keeping copy dictionaries and currency formatting extensible for future `en` + `USD`/`VES`.

**Scale/Scope**: Portfolio-grade MVP supporting 13 seeded Venezuelan catalog items across 4 categories, persistent local orders, and clean Phase 2/3 extension points.

## Constitution Check

*GATE: Evaluated before design and re-verified post-design against `.specify/memory/constitution.md` v1.0.0.*

- **I. Test-First (NON-NEGOTIABLE)**: PASS — Every user story in `tasks.md` schedules failing unit/integration/component tests before implementation tasks.
- **II. Simple over Clever**: PASS — Uses built-in `sqlite3`, plain React Context + `localStorage`, and lightweight copy/currency modules; zero unnecessary libraries.
- **III. Secure by Default**: PASS — Config (`WHATSAPP_PHONE`, `DATABASE_URL`, `CORS_ORIGINS`) comes from `.env`; `OrderCreate` forbids/ignores client prices and computes all totals strictly server-side from catalog rows; customer data limited to name, phone, and optional note.
- **IV. Strict Four-Layer Backend Separation**: PASS — `routers/` (HTTP only) → `schemas/` (Pydantic DTOs) → `services/` (business logic) → `repositories/` (SQLite behind `Protocol` interfaces).
- **V. Mobile-First & Extensible Localization/Currency Architecture**: PASS — Tailwind mobile-first layout starting at 360px; all Spanish UI strings centralized in `frontend/src/i18n/es.ts` and all prices formatted via `frontend/src/utils/currency.ts`, with `currency` stored explicitly on `products` and `orders`.

No Constitution violations exist.

## Project Structure

### Documentation (this feature)

```text
specs/001-phase1-storefront/
├── spec.md              # Approved feature specification
├── plan.md              # This implementation plan
├── research.md          # Phase 0 technical decisions
├── data-model.md        # SQLite tables, Pydantic rules, seed catalog
├── quickstart.md        # Validation and local run guide
├── contracts/
│   └── api.md           # REST API contracts under /api/v1
├── checklists/
│   └── requirements.md  # Spec quality checklist
└── tasks.md             # Dependency-ordered TDD task list
```

### Source Code (repository root)

```text
backend/
├── pyproject.toml
├── app/
│   ├── main.py                        # FastAPI app factory, lifespan DB init, exception handlers
│   ├── core/
│   │   ├── config.py                  # pydantic-settings from .env
│   │   ├── dependencies.py            # FastAPI Depends() wiring (repos -> services)
│   │   └── exceptions.py              # Domain exceptions -> HTTP status mapping
│   ├── routers/                       # Layer 1: HTTP only
│   │   ├── health.py
│   │   ├── products.py                # GET /categories, GET /products, GET /products/{id}
│   │   └── orders.py                  # POST /orders, GET /orders/{order_id}
│   ├── schemas/                       # Layer 2: Pydantic DTOs & OpenAPI models
│   │   ├── common.py                  # ProductCategory, CurrencyCode, OrderStatus enums
│   │   ├── product.py                 # CategorySchema, ProductSchema
│   │   └── order.py                   # CartItemCreate, OrderCreate, OrderItemSchema, OrderResponse
│   ├── services/                      # Layer 3: Business logic
│   │   ├── product_service.py         # Category listing, accent-insensitive search, product detail
│   │   ├── whatsapp_service.py        # Spanish order message builder & wa.me URL encoder
│   │   └── order_service.py           # Catalog validation, server-side totals, order creation
│   └── repositories/                  # Layer 4: Data access
│       ├── base.py                    # ProductRepository & OrderRepository Protocols
│       ├── seed_data.py               # 13 Venezuelan catalog items (4 categories)
│       ├── sqlite_db.py               # SQLite connection, schema init, idempotent seeding
│       ├── sqlite_product_repo.py     # SQLiteProductRepository
│       └── sqlite_order_repo.py       # SQLiteOrderRepository (sequential Order ID + persistence)
└── tests/
    ├── conftest.py                    # Shared isolated SQLite test fixtures & TestClient
    ├── test_smoke.py
    ├── unit/
    │   ├── test_product_service.py
    │   ├── test_whatsapp_service.py
    │   └── test_order_service.py
    ├── integration/
    │   ├── test_products_api.py
    │   └── test_orders_api.py
    └── contract/
        └── test_openapi_contract.py

frontend/
├── public/
│   └── images/products/               # Local SVG artwork for all 13 seeded items
├── src/
│   ├── main.tsx
│   ├── App.tsx
│   ├── index.css
│   ├── i18n/
│   │   └── es.ts                      # Centralized Spanish copy dictionary (future-ready for en.ts)
│   ├── utils/
│   │   ├── currency.ts                # ARS currency formatter (extensible to USD/VES)
│   │   └── text.ts                    # Accent-insensitive normalization helper
│   ├── types/
│   │   └── storefront.ts              # Shared TypeScript interfaces matching Pydantic schemas
│   ├── api/
│   │   ├── client.ts                  # Typed fetch wrapper + localized error handling
│   │   ├── products.ts                # fetchCategories, fetchProducts, fetchProductById
│   │   └── orders.ts                  # createOrder, fetchOrderById
│   ├── components/ui/                 # Button, Badge, Modal/Drawer primitives
│   ├── layouts/
│   │   └── StoreLayout.tsx            # Mobile-first header + sticky bottom cart bar
│   └── features/
│       ├── catalog/                   # CategoryTabs, SearchBar, ProductCard, ProductGrid, ProductDetailModal
│       ├── cart/                      # CartContext (localStorage), CartDrawer, CartStickyBar
│       └── checkout/                  # CheckoutModal/View, OrderConfirmationView (WhatsApp + Copy)
└── tests/
    ├── App.smoke.test.tsx
    ├── catalog.test.tsx
    ├── cart.test.tsx
    └── checkout.test.tsx
```

**Structure Decision**: Selected decoupled web application (`backend/` + `frontend/`) matching the SDD template Option 2, preserving strict 4-layer separation on the backend and feature-sliced modules on the frontend so Phase 2 (`auth/`, `admin/`, PostgreSQL repos) and Phase 3 (`payments/`, `discounts/`, `raffles/`) plug in cleanly without rewriting Phase 1.

## Complexity Tracking

No Constitution violations; table intentionally omitted.
