---

description: "Actionable, TDD-ordered task list for Phase 1 Storefront MVP"
---

# Tasks: Phase 1 Storefront MVP

**Input**: Design documents from `specs/001-phase1-storefront/`

**Prerequisites**: `plan.md`, `spec.md`, `research.md`, `data-model.md`, `contracts/api.md`, `quickstart.md`

**Tests**: MANDATORY (Constitution Principle I — Test-First / TDD is NON-NEGOTIABLE). Write failing tests first for every user story before writing implementation code.

**Organization**: Tasks are grouped by user story (`US1`–`US4`) so each increment is independently testable and follows strict 4-layer backend separation (`routers` → `schemas` → `services` → `repositories`).

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: User story label (`US1`, `US2`, `US3`, `US4`)
- Exact file paths included in every task description

---

## Phase 1: Setup (Already Completed in Phase 0)

**Purpose**: Base repository, governance, backend/frontend scaffolding, and smoke tests

- [x] T001 Initialize `backend/` FastAPI skeleton, `pyproject.toml`, `ruff`, `pytest`, and smoke test in `backend/tests/test_smoke.py`
- [x] T002 [P] Initialize `frontend/` React + TypeScript + Vite + Tailwind CSS + Vitest skeleton and smoke test in `frontend/tests/App.smoke.test.tsx`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core shared backend/frontend infrastructure that MUST be complete before any user story can be implemented

**⚠️ CRITICAL**: No user story work begins until this phase is complete

- [x] T003 Create domain enums (`ProductCategory`: `desserts | savory | drinks | combos`, `CurrencyCode`: `ARS`, `OrderStatus`: `pending_whatsapp`) and category display labels (`Postres`, `Salados`, `Bebidas`, `Combos`) in `backend/app/schemas/common.py`
- [x] T004 [P] Create domain exceptions (`ProductNotFoundError`, `ProductUnavailableError`, `OrderNotFoundError`, `InvalidOrderError`) and FastAPI exception handlers (`404`, `400`) in `backend/app/core/exceptions.py`
- [x] T005 [P] Define abstract `ProductRepository` and `OrderRepository` `Protocol` interfaces and internal record dataclasses in `backend/app/repositories/base.py`
- [x] T006 Create SQLite schema initializer (`products`, `orders`, `order_items` tables with `CHECK` constraints) and idempotent 13-item Venezuelan seed catalog (4 `desserts` incl. 1 unavailable `torta-marquesa-chocolate`, 3 `savory`, 3 `drinks`, 3 `combos`) in `backend/app/repositories/seed_data.py` and `backend/app/repositories/sqlite_db.py`
- [x] T007 Configure FastAPI dependency injection container (`get_product_repository`, `get_order_repository`, `get_product_service`, `get_whatsapp_service`, `get_order_service`) in `backend/app/core/dependencies.py` and register lifespan DB initialization + exception handlers in `backend/app/main.py`
- [x] T008 Create shared isolated temporary-SQLite pytest fixtures and `TestClient` factory in `backend/tests/conftest.py`
- [x] T009 [P] Create centralized Spanish UI copy dictionary in `frontend/src/i18n/es.ts` (extensible for future `en.ts`), currency formatter (`ARS`, extensible to `USD`/`VES`) in `frontend/src/utils/currency.ts`, and accent-insensitive text normalizer in `frontend/src/utils/text.ts`
- [x] T010 [P] Define TypeScript API/domain interfaces (`Category`, `Product`, `CartItem`, `OrderCreate`, `OrderItem`, `OrderResponse`) in `frontend/src/types/storefront.ts` and typed HTTP client wrapper in `frontend/src/api/client.ts`
- [x] T011 [P] Create local static SVG product illustrations for all 13 seeded items in `frontend/public/images/products/`

**Checkpoint**: Foundation ready — backend SQLite + DI + exceptions and frontend i18n/currency/API client are in place.

---

## Phase 3: User Story 1 - Browse, Filter, and Search the Menu (Priority: P1) 🎯 MVP

**Goal**: Customers browse the mobile-first Spanish/`ARS` menu, filter by `Todos`, `Postres`, `Salados`, `Bebidas`, or `Combos`, and search accent-insensitively by keyword.

**Independent Test**: Run backend unit + integration tests for `/api/v1/categories` and `/api/v1/products` (`category`, `search`, `available_only`), and run frontend catalog tests verifying category pills, accent-insensitive search (`"tequenos"` → `"Tequeños"`), combined filter+search, and Spanish empty-state reset.

### Tests for User Story 1 (TDD — Write FIRST, ensure they FAIL) ⚠️

- [x] T012 [P] [US1] Write unit tests for `ProductService` (category counts, category filtering, case/accent-insensitive search across name & description, combined category+search, `available_only`) using a fake repository in `backend/tests/unit/test_product_service.py`
- [x] T013 [P] [US1] Write API integration tests for `GET /api/v1/categories` and `GET /api/v1/products` (all items, `?category=combos`, `?search=tequenos`, `?search=jamon`, `?available_only=true`, invalid category `422`) in `backend/tests/integration/test_products_api.py`
- [x] T014 [P] [US1] Write frontend tests for menu rendering, category filtering (including `Combos`), search, combined filters, and empty-state reset in `frontend/tests/catalog.test.tsx`

### Implementation for User Story 1

- [x] T015 [P] [US1] Create `CategorySchema` (`id`, `label`, `product_count >= 0`) and `ProductSchema` (`id`, `name`, `description`, `category`, `price`, `currency`, `image_url`, `is_available`) in `backend/app/schemas/product.py`
- [x] T016 [US1] Implement `SQLiteProductRepository` (`list_all`, `get_by_id`) in `backend/app/repositories/sqlite_product_repo.py`
- [x] T017 [US1] Implement `ProductService` (`list_categories`, `list_products` with NFKD accent-insensitive + case-insensitive search and category/availability filters) in `backend/app/services/product_service.py`
- [x] T018 [US1] Implement `GET /api/v1/categories` and `GET /api/v1/products` endpoints in `backend/app/routers/products.py` and mount router in `backend/app/main.py`
- [x] T019 [P] [US1] Implement `fetchCategories` and `fetchProducts` API helpers in `frontend/src/api/products.ts`
- [x] T020 [US1] Build mobile-first catalog UI components (`SearchBar.tsx`, `CategoryTabs.tsx`, `ProductCard.tsx`, `ProductGrid.tsx`) in `frontend/src/features/catalog/` and layout shell in `frontend/src/layouts/StoreLayout.tsx`, wired into `frontend/src/App.tsx`

**Checkpoint**: User Story 1 fully functional and green across backend and frontend tests.

---

## Phase 4: User Story 2 - View Product and Combo Details (Priority: P1)

**Goal**: Customers tap any product or combo to view full photo, full description (including combo contents), category badge, `ARS` price, availability status (`Agotado` disables add), and a quantity selector (`1–99`) to add directly to the cart.

**Independent Test**: Verify `GET /api/v1/products/{product_id}` (`200` and `404`) via integration tests, and verify in frontend tests that opening a combo shows its full description, quantity selector adds chosen units, and an unavailable item displays `"Agotado"` with disabled add button.

### Tests for User Story 2 (TDD — Write FIRST, ensure they FAIL) ⚠️

- [x] T021 [P] [US2] Add unit test for `ProductService.get_product` (found + `ProductNotFoundError`) in `backend/tests/unit/test_product_service.py` and integration tests for `GET /api/v1/products/{product_id}` (`200` + `404`) in `backend/tests/integration/test_products_api.py`
- [x] T022 [P] [US2] Add frontend tests for opening product/combo detail modal, selecting quantity, and disabling add-to-cart on unavailable items (`Agotado`) in `frontend/tests/catalog.test.tsx`

### Implementation for User Story 2

- [x] T023 [US2] Add `get_product` to `backend/app/services/product_service.py` and `GET /api/v1/products/{product_id}` endpoint to `backend/app/routers/products.py`
- [x] T024 [P] [US2] Add `fetchProductById` to `frontend/src/api/products.ts`
- [x] T025 [US2] Build mobile-first bottom-sheet/modal `ProductDetailModal.tsx` with quantity selector (`1–99`), `"Agotado"` state, and accessible close handling in `frontend/src/features/catalog/ProductDetailModal.tsx` and connect it in `frontend/src/App.tsx`

**Checkpoint**: User Stories 1 and 2 work cleanly and independently.

---

## Phase 5: User Story 3 - Manage Shopping Cart (Priority: P1)

**Goal**: Customers add available products/combos to a cart persisted in `localStorage`, view a sticky mobile cart bar, and edit quantities or remove items inside a slide-over cart drawer with live `ARS` subtotals and total.

**Independent Test**: Run `frontend/tests/cart.test.tsx` verifying adding items, incrementing/decrementing quantities, removing at 0, blocking unavailable items, empty-cart disabled checkout, and restoring cart items from `localStorage` across remounts.

### Tests for User Story 3 (TDD — Write FIRST, ensure they FAIL) ⚠️

- [x] T026 [US3] Write frontend cart tests covering add/increment/decrement/remove, max 99 quantity cap, live `ARS` subtotals & total, `localStorage` persistence across remount, and disabled checkout on empty cart in `frontend/tests/cart.test.tsx`

### Implementation for User Story 3

- [x] T027 [US3] Implement `CartContext.tsx` with `localStorage` persistence (`alons_bakery_cart_v1`), add/update/remove/clear actions, and computed item count & `ARS` total in `frontend/src/features/cart/CartContext.tsx`
- [x] T028 [US3] Build `CartStickyBar.tsx` (mobile sticky bottom bar) and `CartDrawer.tsx` (itemized list, quantity controls, remove action, empty state, checkout trigger) in `frontend/src/features/cart/` and integrate into `frontend/src/App.tsx`

**Checkpoint**: Customers can browse, inspect, and manage a persistent cart seamlessly on mobile and desktop.

---

## Phase 6: User Story 4 - Manual Checkout & WhatsApp Order Message (Priority: P1)

**Goal**: Customers enter name, phone, and optional note; the backend validates catalog items & availability, calculates authoritative `ARS` totals, persists the order with unique `AB-YYYYMMDD-NNNN` ID, and returns a Spanish WhatsApp message + `wa.me` link; the frontend displays the confirmation screen with "Enviar pedido por WhatsApp" and "Copiar mensaje" and clears the cart.

**Independent Test**: Run backend unit tests (`test_whatsapp_service.py`, `test_order_service.py`), integration tests (`test_orders_api.py` covering `201`, `400` unavailable, `404` unknown, `422` validation & tampered extra fields, `GET /api/v1/orders/{order_id}`), and frontend checkout flow tests (`frontend/tests/checkout.test.tsx`).

### Tests for User Story 4 (TDD — Write FIRST, ensure they FAIL) ⚠️

- [x] T029 [P] [US4] Write unit tests for `WhatsAppService` (Spanish message format containing Order ID, customer name, phone, optional notes, itemized quantities & `ARS` line totals, final `ARS` total, proper URL-encoding of `ñ`/accents/`$`/newlines, clean digits-only `wa.me` URL, and error when `whatsapp_phone` is unconfigured) in `backend/tests/unit/test_whatsapp_service.py`
- [x] T030 [P] [US4] Write unit tests for `OrderService` (server-side total calculation, merging duplicate `product_id` entries, rejecting unknown product `ProductNotFoundError`, rejecting unavailable product `ProductUnavailableError`, rejecting merged quantity > 99) using fake repos in `backend/tests/unit/test_order_service.py`
- [x] T031 [P] [US4] Write API integration tests for `POST /api/v1/orders` and `GET /api/v1/orders/{order_id}` (happy path `201`, sequential `AB-YYYYMMDD-NNNN` IDs, `400` unavailable item, `404` missing item/order, `422` invalid name/phone/empty cart/notes > 300 chars/extra tampered `price` or `total` fields) in `backend/tests/integration/test_orders_api.py`
- [x] T032 [P] [US4] Write frontend checkout & confirmation tests (Spanish form validation, submitting valid order, rendering Order ID + `ARS` total + `wa.me` link + copy-to-clipboard button, clearing cart on success, displaying server error on unavailable item) in `frontend/tests/checkout.test.tsx`

### Implementation for User Story 4

- [x] T033 [P] [US4] Create Pydantic order schemas (`CartItemCreate`: `product_id` stripped non-empty, `quantity` 1–99; `OrderCreate`: `extra="forbid"`, `customer_name` 2–100 chars, `customer_phone` 7–20 digits with optional `+`/spaces/hyphens, `notes` max 300 chars, `items` min 1; `OrderItemSchema`; `OrderResponse`) in `backend/app/schemas/order.py`
- [x] T034 [P] [US4] Implement `WhatsAppService` (Spanish order message template, `ARS` formatting, `urllib.parse.quote` URL builder) in `backend/app/services/whatsapp_service.py`
- [x] T035 [US4] Implement `SQLiteOrderRepository` (atomic sequential daily `AB-YYYYMMDD-NNNN` ID generation, `orders` + `order_items` persistence, `get_by_order_id`) in `backend/app/repositories/sqlite_order_repo.py`
- [x] T036 [US4] Implement `OrderService` (merge duplicate items, validate catalog existence/availability, compute server-side centavos totals, call `WhatsAppService`, persist order, retrieve order by ID) in `backend/app/services/order_service.py`
- [x] T037 [US4] Implement `POST /api/v1/orders` (`201 Created`) and `GET /api/v1/orders/{order_id}` (`200 OK`) in `backend/app/routers/orders.py` and mount router in `backend/app/main.py`
- [x] T038 [P] [US4] Implement `createOrder` and `fetchOrderById` in `frontend/src/api/orders.ts`
- [x] T039 [US4] Build `CheckoutModal.tsx` (Spanish customer form, validation, order summary, server error banner) and `OrderConfirmationView.tsx` (Order ID, itemized `ARS` breakdown, "Enviar pedido por WhatsApp" primary link, "Copiar mensaje" button with feedback) in `frontend/src/features/checkout/` and wire into `frontend/src/App.tsx`

**Checkpoint**: Full end-to-end Phase 1 Storefront MVP works from menu discovery through WhatsApp order confirmation.

---

## Phase 7: Polish, OpenAPI Contract Verification & Final Checks

**Purpose**: Contract verification, full test/lint/typecheck/build sweep, and progress update

- [x] T040 [P] Write OpenAPI contract test verifying `/api/v1/health`, `/api/v1/categories`, `/api/v1/products`, `/api/v1/products/{product_id}`, `/api/v1/orders`, and `/api/v1/orders/{order_id}` are cleanly documented in `/openapi.json` in `backend/tests/contract/test_openapi_contract.py`
- [x] T041 Run full backend verification (`uv run pytest`, `uv run ruff check .`, `uv run ruff format --check .`) and full frontend verification (`npm run lint`, `npm run typecheck`, `npm test`, `npm run build`) and verify zero warnings/errors
- [x] T042 Update `PROGRESS.md` with completed Phase 1 status and propose Conventional Commit(s) to the project owner

---

## Phase 8: Cart & Catalog Interactive UX Polish (Approved Iteration)

**Purpose**: Inline card quantity stepper (1–30), responsive side cart drawer vs. mobile toast feedback, backdrop/Esc close + scroll lock across all overlays, and consistent max-30 validation.

- [x] T043 [P] Update backend order tests to enforce max 30 units per product (`422` single item > 30, `400` merged > 30) in `backend/tests/unit/test_order_service.py` and `backend/tests/integration/test_orders_api.py`
- [x] T044 Update backend per-item max quantity to `30` in `backend/app/schemas/order.py`, `backend/app/services/order_service.py`, and `backend/app/repositories/sqlite_db.py`
- [x] T045 [P] Add frontend TDD tests for inline card stepper (1–30 + direct input + `"En carrito: X"` badge + max-30 WhatsApp notice), desktop auto-open Cart Drawer vs. mobile Toast with `"Ver carrito"`, backdrop click + `Esc` close + `"Seguir comprando"` + body scroll lock across overlays in `frontend/tests/catalog.test.tsx`, `frontend/tests/cart.test.tsx`, and `frontend/tests/checkout.test.tsx`
- [x] T046 Implement reusable overlay accessibility hook (`Esc` + scroll lock) in `frontend/src/hooks/useOverlayControls.ts`, non-blocking `Toast.tsx` in `frontend/src/components/ui/Toast.tsx`, updated Spanish copy in `frontend/src/i18n/es.ts`, inline stepper & in-cart badge in `frontend/src/features/catalog/ProductCard.tsx`, responsive hybrid Drawer/Toast + backdrop/Esc/scroll-lock across `ProductDetailModal.tsx`, `CartDrawer.tsx`, `CheckoutModal.tsx`, `OrderConfirmationModal.tsx`, `CartContext.tsx`, and `App.tsx`
- [x] T047 Run full backend and frontend verification suites and update `PROGRESS.md`

---

## Dependencies & Execution Order

- **Phase 1 (Setup)**: Complete (`T001`–`T002`).
- **Phase 2 (Foundational)**: `T003`–`T011` block all user stories; `T004`, `T005`, `T009`, `T010`, `T011` can run in parallel.
- **Phase 3 (US1 — Menu, Categories, Search)**: `T012`–`T014` (failing tests) → `T015`–`T020` (implementation).
- **Phase 4 (US2 — Product & Combo Details)**: `T021`–`T022` (failing tests) → `T023`–`T025` (implementation).
- **Phase 5 (US3 — Shopping Cart)**: `T026` (failing tests) → `T027`–`T028` (implementation).
- **Phase 6 (US4 — Checkout & WhatsApp)**: `T029`–`T032` (failing tests) → `T033`–`T039` (implementation).
- **Phase 7 (Polish & Verification)**: `T040`–`T042`.
