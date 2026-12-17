# Phase 0 Research & Architectural Decisions: Phase 1 Storefront MVP

**Feature**: `001-phase1-storefront`
**Date**: 2026-12-17

## Decision 1: SQLite via Python Standard Library `sqlite3` Behind Repository Protocols

- **Decision**: Use Python's built-in `sqlite3` module inside `app/repositories/sqlite_product_repo.py` and `app/repositories/sqlite_order_repo.py`, implementing abstract `Protocol` interfaces defined in `app/repositories/base.py`.
- **Rationale**: Zero extra database dependencies in Phase 1 (Constitution Principle II: Simple over Clever), fast in-memory (`:memory:`) or temp-file SQLite testing in `pytest`, and clean boundary separation (Principle IV). In Phase 2, adding `PostgresProductRepository` and `PostgresOrderRepository` with SQLAlchemy + Alembic only requires updating repository wiring in `app/core/dependencies.py`.
- **Alternatives considered**:
  - *SQLAlchemy + Alembic in Phase 1*: Adds unnecessary ORM/migration complexity before PostgreSQL and Auth arrive in Phase 2.
  - *Static JSON file only*: Works for read-only catalog, but cannot safely persist orders with sequential Order IDs across concurrent requests.

## Decision 2: Monetary Precision & Currency Extensibility

- **Decision**: Store monetary amounts as exact `INTEGER` minor units (centavos) or normalized `Decimal` with 2 decimal places (`NUMERIC`/`TEXT` in SQLite, `Decimal` / `float` rounded to 2 decimals in API JSON) alongside an explicit `currency` field (`"ARS"` in Phase 1). Specifically, store `price_cents` (`INTEGER`, e.g. `850000` = `$ 8.500,00` ARS) in SQLite and serialize exact 2-decimal numbers (e.g. `8500.00` or integer-friendly `Decimal`) via Pydantic, paired with `currency: "ARS"`.
- **Rationale**: Storing integer cents in SQLite eliminates floating-point rounding bugs in line totals and order totals. Carrying `currency` on both `Product` and `Order` ensures future multi-currency support (`ARS`, `USD`, `VES`) can extend cleanly without breaking existing order records.
- **Alternatives considered**:
  - *SQLite `REAL` (float)*: Rejected due to IEEE-754 rounding drift on totals.

## Decision 3: Accent-Insensitive & Case-Insensitive Search

- **Decision**: Normalize query strings and product `name`/`description` using Unicode NFKD decomposition (stripping combining diacritical marks) + `.casefold()` inside `ProductService`.
- **Rationale**: SQLite's default `LIKE` is not accent-insensitive for Spanish characters (`ñ`, `á`, `é`, `í`, `ó`, `ú`). Normalizing in the service layer guarantees searching `"tequenos"` matches `"Tequeños"`, `"papelon"` matches `"Papelón con Limón"`, and `"jamon"` matches `"Pan de Jamón"` identically across SQLite and future PostgreSQL repositories.
- **Alternatives considered**:
  - *SQLite `LIKE` alone*: Fails accent-insensitive searches for Spanish words.

## Decision 4: Human-Readable Order IDs & WhatsApp Link Generation

- **Decision**: Generate Order IDs as `AB-YYYYMMDD-NNNN` (UTC or configured local date + zero-padded daily sequence persisted in SQLite, e.g., `AB-20261217-0001`). Format the Spanish WhatsApp message inside a dedicated `WhatsAppService` and encode it with `urllib.parse.quote(message, safe="")` into `https://wa.me/{digits_only_phone}?text={encoded}`.
- **Rationale**: Easy for customers and store staff to read aloud or reference in WhatsApp chats. Isolating message formatting in `WhatsAppService` keeps `OrderService` focused on validation, pricing, and persistence, and makes Phase 2/3 localization (`es`/`en`) and multi-currency (`ARS`/`USD`/`VES`) message formatting trivial.
- **Alternatives considered**:
  - *UUID v4 as customer-facing Order ID*: Too long and unfriendly for manual WhatsApp orders.
  - *Building WhatsApp messages in the frontend*: Violates server-side price/order integrity (Principle III).

## Decision 5: Frontend Localization, Currency Formatting & State Architecture

- **Decision**: Centralize all Spanish UI copy in `frontend/src/i18n/es.ts` behind a lightweight `t` / dictionary helper, format all prices through `frontend/src/utils/currency.ts` (`Intl.NumberFormat('es-AR', { style: 'currency', currency })`), and manage cart state in a React Context persisted to `localStorage` (`alons_bakery_cart_v1`).
- **Rationale**: Zero heavy i18n or state-management dependencies (Principle II). Adding English (`en.ts`) and `USD`/`VES` formatting in Phase 2 only requires adding new dictionary files and a switcher control—zero rewrites of catalog, cart, or checkout components.
- **Alternatives considered**:
  - *`react-i18next` + Redux Toolkit*: Overkill for Phase 1 MVP; adds bundle weight and boilerplate without immediate benefit.

## Decision 6: Local Static Product Artwork

- **Decision**: Serve clean, custom-designed local SVG illustrations from `frontend/public/images/products/*.svg` (referenced via `/images/products/<slug>.svg`) so every Venezuelan dish, dessert, drink, and combo looks appetizing and works 100% offline with zero broken external image URLs.
- **Rationale**: Portfolio projects break easily when hotlinking external stock photos. Local static assets load instantly, pass CI reliably, and can later be swapped 1-for-1 with real photography via the exact same `image_url` field.
