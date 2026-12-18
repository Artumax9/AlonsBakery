# Implementation Plan: Phase 2 Persistent Database, User Accounts & Admin Dashboard

**Branch**: `002-postgres-auth-admin` | **Date**: 2026-12-17 | **Spec**: [spec.md](spec.md)

## Summary

Upgrade Alon's Bakery from local Phase 1 SQLite storage to a PostgreSQL-ready SQLAlchemy 2.0 + Alembic architecture behind our existing abstract Repository `Protocol`s, add Argon2 + JWT authentication with `admin` and `customer` roles, introduce a swappable `MediaStorage` abstraction for admin product image uploads, add soft delete (`deleted_at`) + restore and 20-per-page pagination across catalogs and orders, and ship a mobile-responsive Spanish Admin Dashboard + customer **"Mis pedidos"** order history while preserving 100% of Phase 1 guest WhatsApp checkout behavior.

## Technical Context

**Language/Version**: Python 3.10+ (`uv`, running 3.13 locally), TypeScript 5.8 / React 19 (`npm`, Node 20)

**Primary Dependencies**:
- Backend: `fastapi`, `uvicorn[standard]`, `pydantic-settings`, `sqlalchemy>=2.0`, `psycopg[binary]`, `alembic`, `pyjwt`, `pwdlib[argon2]`, `email-validator`, `python-multipart`; dev: `pytest`, `httpx`, `ruff`
- Frontend: Zero new packages (`react`, `react-dom`, `lucide-react`, `tailwindcss` v4, `vite`, `typescript`, `vitest`, `@testing-library/react`, `eslint`)

**Storage**: PostgreSQL 17 (via `docker-compose.yml` locally and GitHub Actions service in CI) accessed through SQLAlchemy 2.0 repositories (`SQLAlchemyProductRepository`, `SQLAlchemyOrderRepository`, `SQLAlchemyUserRepository`). Unit/integration tests also work against isolated SQLite URLs via the exact same SQLAlchemy dialect layer so local `pytest` runs fast with zero external daemon required, while CI runs Alembic migrations + full pytest against real PostgreSQL 17.

**Media Storage**: `MediaStorage` `Protocol` with `LocalMediaStorage` saving validated `JPEG`/`PNG`/`WebP` uploads (<= 5 MB) under `backend/uploads/products/` and serving them via FastAPI `StaticFiles` at `/uploads/products/`. Swappable to S3/R2/Cloudinary in one dependency binding.

**Testing**: `pytest` (unit, integration, contract) + `vitest` + React Testing Library, strict TDD.

## Constitution Check

- **I. Test-First (NON-NEGOTIABLE)**: PASS — Every backend and frontend slice writes failing tests first.
- **II. Simple over Clever**: PASS — Standard SQLAlchemy 2.0, PyJWT, Argon2 (`pwdlib`), zero extra frontend packages.
- **III. Secure by Default**: PASS — `JWT_SECRET_KEY`, `DATABASE_URL`, and `ADMIN_*` bootstrap values come from `.env`; Argon2 salted password hashing; strict `401`/`403` role guards; server-side file magic-byte + 5 MB validation; server-side price/total calculation unchanged.
- **IV. Strict Four-Layer Backend Separation**: PASS — `routers` (HTTP + `Depends`) → `schemas` (Pydantic DTOs) → `services` (`AuthService`, `ProductService`, `OrderService`, `WhatsAppService`, `MediaService`) → `repositories` (SQLAlchemy behind `Protocol` interfaces) + `storage/` (`MediaStorage`).
- **V. Mobile-First & Extensible Localization/Currency**: PASS — Spanish (`es`) + `ARS` centralized in `src/i18n/es.ts` and `src/utils/currency.ts`; all new Admin/Auth/Orders screens designed mobile-first (360px+).

## Source Code Additions

```text
docker-compose.yml                         # Local PostgreSQL 17 service
backend/
├── alembic.ini
├── alembic/
│   ├── env.py
│   └── versions/
│       └── 0001_phase2_schema.py          # Initial PostgreSQL/SQLAlchemy schema
└── app/
    ├── core/
    │   ├── config.py                      # + jwt_secret_key, jwt_expire_minutes, admin bootstrap, upload_dir
    │   ├── security.py                    # Argon2 hashing + JWT encode/decode
    │   ├── dependencies.py                # SQLAlchemy session + repos + auth guards (require_user, require_admin)
    │   └── exceptions.py                  # + AuthError(401), ForbiddenError(403), ConflictError(409), MediaValidationError(400)
    ├── db/
    │   ├── base.py                        # DeclarativeBase
    │   ├── models.py                      # UserModel, ProductModel, OrderModel, OrderItemModel, DailyOrderSequenceModel
    │   └── session.py                     # Engine + SessionLocal + bootstrap_database()
    ├── storage/
    │   ├── base.py                        # MediaStorage Protocol
    │   └── local_storage.py               # LocalMediaStorage (JPEG/PNG/WebP magic-byte + 5MB check)
    ├── repositories/
    │   ├── base.py                        # Updated Protocols (soft-delete, pagination, users, order statuses)
    │   ├── sqlalchemy_user_repo.py
    │   ├── sqlalchemy_product_repo.py
    │   └── sqlalchemy_order_repo.py
    ├── schemas/
    │   ├── common.py                      # + UserRole, expanded OrderStatus, PaginatedResponse[T]
    │   ├── auth.py                        # RegisterRequest, LoginRequest, UserOut, TokenResponse
    │   ├── product.py                     # + ProductCreate, ProductUpdate, AdminProductSchema, ImageUploadResponse
    │   └── order.py                       # + OrderStatusUpdate, user_id on OrderResponse
    ├── services/
    │   ├── auth_service.py                # Register, login, token verify, idempotent admin bootstrap
    │   ├── product_service.py             # + pagination, admin create/update/soft-delete/restore
    │   ├── order_service.py               # + user_id linking, paginated admin/customer lists, status transitions
    │   └── media_service.py               # Image validation + MediaStorage upload
    └── routers/
        ├── auth.py                        # /api/v1/auth/register, /login, /me
        ├── admin.py                       # /api/v1/admin/products*, /admin/orders*, /admin/uploads/product-image
        ├── products.py                    # Paginated GET /api/v1/products + /categories + /products/{id}
        └── orders.py                      # POST /api/v1/orders (optional auth), GET /api/v1/orders/me, GET /api/v1/orders/{id}

frontend/src/
├── api/
│   ├── client.ts                          # Bearer token injection + 401 session-expired hook
│   ├── auth.ts                            # register, login, fetchMe
│   ├── admin.ts                           # admin product CRUD, soft-delete/restore, image upload, admin orders
│   ├── products.ts                        # Paginated fetchProducts
│   └── orders.ts                          # + fetchMyOrders
├── components/ui/
│   └── Pagination.tsx                     # Anterior / Página X de Y / Siguiente
└── features/
    ├── auth/
    │   ├── useAuth.ts
    │   ├── AuthContext.tsx                # Persisted JWT token + user profile + logout
    │   └── AuthModal.tsx                  # Replaces LoginPreviewModal (Login + Register tabs)
    ├── orders/
    │   └── MyOrdersDrawer.tsx             # Signed-in customer "Mis pedidos" (all / Completado filter)
    └── admin/
        ├── AdminDashboardModal.tsx        # Tabs: Productos (CRUD, upload, soft-delete/restore) & Pedidos (status updates)
        └── ProductFormModal.tsx           # Create / edit product + file upload
```
