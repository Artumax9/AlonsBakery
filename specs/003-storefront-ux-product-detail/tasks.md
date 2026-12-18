# Tasks: Storefront Accessibility Redesign, Header Account Menu & Product Detail Carousel

**Input**: Design documents from `/specs/003-storefront-ux-product-detail/`
**Prerequisites**: `plan.md`, `spec.md` (Approved), `research.md`, `data-model.md`, `contracts/api.md`

**Tests**: Mandatory per Constitution Principle I (Red-Green-Refactor TDD across backend `pytest` and frontend `vitest`).

## Phase 1: Setup & Shared Infrastructure

- [X] T001 Install approved dependency `react-router-dom` in `frontend/package.json`
- [X] T002 [P] Update centralized Spanish copy dictionary for new UX, carousel, hover preview, account menu, order actions, and Spanish auth validation in `frontend/src/i18n/es.ts`
- [X] T003 [P] Update shared frontend TypeScript models (`images: string[]` on `Product` / `AdminProduct`) and API clients (`cancelMyOrder`, multi-image admin payloads) in `frontend/src/types/storefront.ts`, `frontend/src/api/orders.ts`, and `frontend/src/api/admin.ts`

---

## Phase 2: Backend — Multi-Image Gallery, Order Self-Cancel, Dynamic WhatsApp URL & Spanish Validation Errors (US5, US6)

> **NOTE: Write failing backend tests FIRST before implementing backend code.**

- [X] T004 [P] [US5] Add failing integration/unit tests for multi-image product creation, gallery ordering, primary sync, max-8 validation, and legacy single-image fallback in `backend/tests/integration/test_admin_api.py` and `backend/tests/integration/test_products_api.py`
- [X] T005 [P] [US6] Add failing integration tests for customer order self-cancel (`POST /api/v1/orders/{order_id}/cancel` owner/non-owner/non-pending), dynamic store `WHATSAPP_PHONE` URL on pending orders, and Spanish 422 validation errors in `backend/tests/integration/test_orders_api.py` and `backend/tests/integration/test_auth_api.py`
- [X] T006 [US5] Add `ProductImageModel` (`product_images` table, FK cascade, `position >= 0`) and `ProductModel.images` relationship in `backend/app/db/models.py` and create Alembic migration with backfill in `backend/alembic/versions/0002_product_images.py`
- [X] T007 [US5] Extend `ProductRecord` and `SQLAlchemyProductRepository` to persist and load ordered `images` (backwards-compatible fallback to `(image_url,)`) in `backend/app/repositories/base.py` and `backend/app/repositories/sqlalchemy_product_repo.py`
- [X] T008 [US5] Extend `ProductSchema`, `ProductCreate`, `ProductUpdate` (1–8 images, synced with `image_url`) and `ProductService` gallery sync in `backend/app/schemas/product.py` and `backend/app/services/product_service.py`
- [X] T009 [P] [US6] Add `WhatsAppService.build_whatsapp_url(message)` in `backend/app/services/whatsapp_service.py`, `OrderService.cancel_own_order(order_id, user_id)` + dynamic pending `whatsapp_url` refresh in `backend/app/services/order_service.py`, and `POST /api/v1/orders/{order_id}/cancel` in `backend/app/routers/orders.py`
- [X] T010 [P] [US6] Register Spanish `RequestValidationError` exception handler in `backend/app/core/exceptions.py` and update OpenAPI contract test in `backend/tests/contract/test_openapi_contract.py`

**Checkpoint**: `cd backend && uv run pytest && uv run ruff check . && uv run ruff format --check .` passes completely.

---

## Phase 3: User Story 1 & 2 — Accessible Colorblind-Safe Design System, Header Cart Icon & Account Submenu (Priority: P1)

- [X] T011 [P] [US1] [US2] Add failing frontend tests for skip link, high-contrast header cart icon, logged-in user name account submenu (`Mis pedidos`, `Panel Admin` for admins only, `Cerrar sesión`, Escape/outside-click close) in `frontend/tests/auth_and_orders.test.tsx` and `frontend/tests/App.smoke.test.tsx`
- [X] T012 [US1] Load `Fraunces` & `Plus Jakarta Sans` in `frontend/index.html` and establish accessible colorblind-safe tokens, ≥16px readable typography, `tabular-nums`, visible `:focus-visible` rings, and `prefers-reduced-motion` rules in `frontend/src/index.css`
- [X] T013 [US2] Upgrade `StoreLayout` with skip link, polished `ShoppingCart` button + badge, and accessible `AccountMenu` dropdown showing the signed-in user's name in `frontend/src/layouts/StoreLayout.tsx`
- [X] T014 [US1] Update storefront hero, `CategoryTabs`, `SearchBar`, `Pagination`, `CartDrawer`, `CartStickyBar`, `CheckoutModal`, `OrderConfirmationModal`, and `Toast` to use the accessible colorblind-safe palette, larger readable typography, and icon+label indicators across `frontend/src/`

---

## Phase 4: User Story 3 & 4 — Dedicated Product Detail Page, Image Carousel & Hover Quick Preview (Priority: P1/P2)

- [X] T015 [P] [US3] Add failing frontend tests for `<Link to="/products/:id">` navigation (no legacy click modal), `/products/:productId` detail page, multi-image `ImageCarousel` (next/prev, thumbnails, keyboard arrows, single-image control hiding), add-to-cart, **"Volver al menú"**, and 404 product state in `frontend/tests/product_detail.test.tsx`
- [X] T016 [P] [US4] Add failing frontend tests for desktop debounced hover quick preview (show on hover, hide on leave/`Escape`, click navigates) and mobile **"Vista rápida"** quick-preview sheet in `frontend/tests/catalog.test.tsx`
- [X] T017 [US3] Implement accessible `ImageCarousel` (arrows, thumbnails, slide counter, keyboard arrows, swipe gestures, single-image clean mode) in `frontend/src/features/catalog/ImageCarousel.tsx`
- [X] T018 [US3] Implement dedicated `ProductDetailPage` (`/products/:productId`) in `frontend/src/features/catalog/ProductDetailPage.tsx` and wire `BrowserRouter` in `frontend/src/main.tsx` + `<Routes>` in `frontend/src/App.tsx`
- [X] T019 [US4] Implement `ProductHoverPreview` (debounced desktop popover + dismissible mobile **"Vista rápida"** sheet) in `frontend/src/features/catalog/ProductHoverPreview.tsx`, refactor `frontend/src/features/catalog/ProductCard.tsx` to navigate via `<Link>` without opening modal, and remove legacy `frontend/src/features/catalog/ProductDetailModal.tsx`

---

## Phase 5: User Story 5 & 6 — Frontend Admin Multi-Image Gallery, Resumable My Orders & Spanish Auth Validation (Priority: P1/P2)

- [X] T020 [P] [US6] Add failing frontend tests for **"Mis pedidos"** pending actions (**Enviar por WhatsApp**, **Copiar mensaje**, **Cancelar pedido** with confirmation), Spanish status explanations, Spanish `AuthModal` validation errors, and Admin **"Responder por WhatsApp"** link in `frontend/tests/auth_and_orders.test.tsx` and `frontend/tests/admin.test.tsx`
- [X] T021 [P] [US5] Add failing frontend tests for Admin multi-image upload, reorder/set-primary, remove image, and min-1 / max-8 enforcement in `frontend/tests/admin.test.tsx`
- [X] T022 [US6] Upgrade `frontend/src/features/orders/MyOrdersDrawer.tsx` with accessible icon-paired status badges, Spanish explanations, **Enviar por WhatsApp**, **Copiar mensaje**, and **Cancelar pedido** (with confirmation) for `pending_whatsapp` orders
- [X] T023 [US6] Upgrade `frontend/src/features/auth/AuthModal.tsx` with `noValidate` + explicit Spanish client-side validation messages and accessible error presentation
- [X] T024 [US5] [US6] Upgrade `frontend/src/features/admin/ProductFormModal.tsx` for multi-image gallery upload/reorder/set-primary/remove (1–8 images) and `frontend/src/features/admin/AdminDashboardModal.tsx` with colorblind-safe status badges + **Responder por WhatsApp** customer link

---

## Phase 6: Polish, Audit & Full Verification

- [X] T025 Review changed frontend components against `.agents/skills/web-design-guidelines/references/command.md` and `.agents/skills/vercel-react-best-practices/SKILL.md` (focus rings, `alt`, `aria-label`, `overscroll-behavior: contain`, `width`/`height`, no waterfalls)
- [X] T026 Apply Alembic migration (`uv run alembic upgrade head`) if local DB is running, run full backend (`pytest`, `ruff check`, `ruff format --check`) and frontend (`npm test`, `npm run lint`, `npm run typecheck`, `npm run build`) verification suites
- [X] T027 Update `PROGRESS.md` and mark `specs/003-storefront-ux-product-detail/spec.md` as `Implemented` (no commits until owner approves)
