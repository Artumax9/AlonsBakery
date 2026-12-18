# Phase 2 Research & Decisions: PostgreSQL, Auth & Admin Dashboard

**Feature**: `002-postgres-auth-admin`
**Date**: 2026-12-17

## Decision 1: SQLAlchemy 2.0 + `psycopg[binary]` + Alembic
- **Decision**: Use SQLAlchemy 2.0 declarative models with `psycopg` v3 driver for PostgreSQL 17 and Alembic for versioned migrations.
- **Rationale**: Industry-standard Python stack for FastAPI + PostgreSQL; same SQLAlchemy repository implementations run cleanly against PostgreSQL 17 in production/CI and against fast isolated SQLite databases in local `pytest` suites.
- **Note**: Keep existing `Protocol` interfaces in `app/repositories/base.py` so services remain 100% independent of SQLAlchemy.

## Decision 2: Password Hashing (`pwdlib[argon2]`) & Sessions (`PyJWT`)
- **Decision**: Use Argon2id via `pwdlib[argon2]` for salted password hashing and signed HS256 JWT Bearer tokens via `PyJWT` (`exp` default 24 hours, configurable via `JWT_EXPIRE_MINUTES` and `JWT_SECRET_KEY`).
- **Rationale**: Argon2id is OWASP's top password hashing recommendation and works cleanly on Python 3.13 without deprecated `passlib`/`crypt` issues. Stateless Bearer tokens keep FastAPI decoupled and ready for mobile/web clients.

## Decision 3: Soft Delete (`deleted_at`) & Paginated Envelopes
- **Decision**: Soft-delete products by setting UTC `deleted_at` (never hard-deleting rows) and return `{ items, total, page, page_size, total_pages }` on paginated endpoints (default `page=1`, `page_size=20`, max `100`).
- **Rationale**: Preserves referential integrity and historical order snapshots while letting admins hide and restore seasonal Venezuelan items (like *Pan de Jamón*).

## Decision 4: Swappable Media Storage (`MediaStorage` Protocol + `LocalMediaStorage`)
- **Decision**: Validate uploaded images by checking magic bytes (`\xff\xd8\xff` for JPEG, `\x89PNG\r\n\x1a\n` for PNG, `RIFF....WEBP` for WebP) and `<= 5 MB` max size inside `MediaService`, then delegate persistence to `LocalMediaStorage` (`backend/uploads/products/<uuid>.<ext>` served at `/uploads/products/...`).
- **Rationale**: Prevents spoofed extensions or SVG XSS payloads, works 100% locally/in Docker, and swaps cleanly to Cloudflare R2 / S3 / Cloudinary later in one wiring line.

## Decision 5: Order Status Lifecycle
- **Decision**: Expand `OrderStatus` to `pending_whatsapp`, `confirmed`, `preparing`, `completed`, `cancelled`. Any non-terminal order (`pending_whatsapp`, `confirmed`, `preparing`) can move to any valid target status; terminal states (`completed`, `cancelled`) reject further transitions with `400`.
- **Rationale**: Matches real bakery operations (sometimes an admin jumps straight from `pending_whatsapp` to `completed` or `cancelled`, while never mutating finalized orders).
