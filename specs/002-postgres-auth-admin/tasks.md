---
description: "TDD-ordered task list for Phase 2 Persistent Database, Auth & Admin Dashboard"
---

# Tasks: Phase 2 Persistent Database, User Accounts & Admin Dashboard

**Input**: `specs/002-postgres-auth-admin/` (`spec.md`, `plan.md`, `research.md`, `data-model.md`, `contracts/api.md`)

## Phase 1: Dependencies, PostgreSQL & Migrations Setup

- [x] T001 Add approved backend dependencies (`sqlalchemy>=2.0`, `psycopg[binary]`, `alembic`, `pyjwt`, `pwdlib[argon2]`, `email-validator`, `python-multipart`) to `backend/pyproject.toml` and sync lockfile
- [x] T002 Create `docker-compose.yml` (PostgreSQL 17), update `.env.example`, `.gitignore` (`backend/uploads/`), and `.github/workflows/ci.yml` (Postgres 17 service + Alembic migrations + tests)
- [x] T003 Create SQLAlchemy 2.0 ORM models (`UserModel`, `ProductModel`, `OrderModel`, `OrderItemModel`, `DailyOrderSequenceModel`) in `backend/app/db/base.py` and `backend/app/db/models.py`, plus engine/session factory and idempotent seeding/bootstrap in `backend/app/db/session.py`
- [x] T004 Configure Alembic (`backend/alembic.ini`, `backend/alembic/env.py`) and initial migration `backend/alembic/versions/0001_phase2_schema.py`
- [x] T005 Implement security utilities (`hash_password`, `verify_password`, `create_access_token`, `decode_access_token`) in `backend/app/core/security.py`, update `config.py` and `exceptions.py` (`401`, `403`, `409`, `413`)
- [x] T006 Implement `MediaStorage` `Protocol` and `LocalMediaStorage` in `backend/app/storage/base.py` and `backend/app/storage/local_storage.py`, and mount `/uploads` static directory in `backend/app/main.py`

## Phase 2: Backend US1–US5 (TDD — Write Failing Tests First)

- [x] T007 Update existing backend unit/integration/contract tests for paginated `GET /api/v1/products` (`items`, `total`, `page`, `page_size`, `total_pages`) and add pagination tests (`> 20` products) in `backend/tests/integration/test_products_api.py` and `backend/tests/unit/test_product_service.py`
- [x] T008 Write failing auth tests (register customer, duplicate email `409`, login success/fail `401`, `/auth/me`, bootstrapped admin login, non-admin `403` guard) in `backend/tests/integration/test_auth_api.py`
- [x] T009 Write failing admin catalog, soft-delete, restore, image upload (`JPEG`/`PNG`/`WebP`, invalid file `400`, >5MB `413`), and admin order status lifecycle (`completed`/`cancelled` terminal lock `400`) tests in `backend/tests/integration/test_admin_api.py`
- [x] T010 Write failing customer order history tests (`POST /api/v1/orders` with Bearer token links `user_id`, `GET /api/v1/orders/me` isolation & status filter, historical price snapshot preserved after admin price edit/soft-delete) in `backend/tests/integration/test_orders_api.py`
- [x] T011 Implement updated `Protocol`s and SQLAlchemy repositories (`sqlalchemy_user_repo.py`, `sqlalchemy_product_repo.py`, `sqlalchemy_order_repo.py`) in `backend/app/repositories/`
- [x] T012 Implement Phase 2 schemas (`common.py`, `auth.py`, `product.py`, `order.py`) and services (`auth_service.py`, `media_service.py`, updated `product_service.py`, updated `order_service.py`)
- [x] T013 Implement routers (`auth.py`, `admin.py`, updated `products.py`, updated `orders.py`), wire DI & auth guards (`get_optional_current_user`, `require_current_user`, `require_admin`) in `backend/app/core/dependencies.py`, and update `backend/app/main.py` + `backend/tests/contract/test_openapi_contract.py`
- [x] T014 Run backend verification (`uv run pytest`, `uv run ruff check .`, `uv run ruff format --check .`)

## Phase 3: Frontend US1–US5 (TDD — Write Failing Tests First)

- [x] T015 Update existing frontend tests (`catalog.test.tsx`, `cart.test.tsx`, `cart_ux.test.tsx`, `checkout.test.tsx`) for paginated product responses and write new TDD tests in `frontend/tests/auth_and_orders.test.tsx` (register/login, pre-filled checkout, `"Mis pedidos"`, pagination > 20) and `frontend/tests/admin.test.tsx` (admin dashboard product create/edit/upload/toggle/soft-delete/restore + orders status update)
- [x] T016 Update `frontend/src/types/storefront.ts`, `frontend/src/i18n/es.ts`, `frontend/src/api/client.ts` (Bearer token + 401 handler), `products.ts`, `orders.ts`, and create `auth.ts` and `admin.ts`
- [x] T017 Build `frontend/src/components/ui/Pagination.tsx`, `frontend/src/features/auth/` (`useAuth.ts`, `AuthContext.tsx`, `AuthModal.tsx`), and `frontend/src/features/orders/MyOrdersDrawer.tsx`
- [x] T018 Build `frontend/src/features/admin/` (`AdminDashboardModal.tsx`, `ProductFormModal.tsx`) with image upload, soft-delete + restore, availability toggle, and paginated order management
- [x] T019 Wire Auth, Pagination, `"Mis pedidos"`, Checkout pre-fill, and `"Panel Admin"` into `StoreLayout.tsx`, `CheckoutModal.tsx`, and `App.tsx`
- [x] T020 Run full frontend verification (`npm run lint`, `npm run typecheck`, `npm test`, `npm run build`), verify backend tests again, and update `PROGRESS.md`
