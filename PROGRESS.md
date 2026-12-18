# PROGRESS.md — Alon's Bakery
Project memory between sessions. Max ~50 lines.

## Current state
- Done: Phase 1 MVP (`001-phase1-storefront`) live on `origin/main`
- Done: Phase 2 (`002-postgres-auth-admin`) implemented, verified, and pushed to `origin/002-postgres-auth-admin` (PostgreSQL 17/SQLAlchemy + Alembic, Argon2/JWT auth, Admin Dashboard w/ soft delete + restore + image upload + order lifecycle, 20/page pagination, customer `"Mis pedidos"`)

Roadmap (one spec each — Spanish & ARS first; multi-language/multi-currency last)
- [x] 1. Phase 1 Storefront MVP: Spanish/ARS catalog (`Postres`, `Salados`, `Bebidas`, `Combos`), inline stepper (max 30), responsive drawer/toast, compact header, WhatsApp checkout (001)
- [x] 2. Phase 2 Admin & Persistence: PostgreSQL + Alembic, user auth (Admin/Guest), Admin Dashboard (CRUD, soft-delete/restore, image upload, orders), pagination (20/page), customer `"Mis pedidos"` (002)
- [ ] 3. Phase 3 Payments & Growth: MercadoPago / receipt upload (login-gated), discount codes, raffles for registered users — Spanish & ARS (003)
- [ ] 4. Phase 4 Localization & Multi-Currency: English (`en`) + `USD`/`VES` selectable in any combination with `es`/`ARS` (004)

## Decisions (and why)
- SQLAlchemy 2.0 + `psycopg[binary]` + Alembic behind `Protocol` repositories (`app/core/dependencies.py`) runs on PostgreSQL 17 (`docker-compose.yml`, local port `5433` in `.env` if `5432` is taken) and fast isolated SQLite in pytest.
- Soft delete (`deleted_at`) + restore keeps order snapshots intact and supports seasonal products.
- Product image uploads use `MediaStorage` `Protocol` (`LocalMediaStorage` now, swappable to R2/S3/Cloudinary later) with magic-byte + 5 MB validation.
- Guest WhatsApp checkout stays open; logged-in users get pre-filled checkout and `"Mis pedidos"` purchase history (preparing login-gated online payments & raffles in Phase 3).

## Next steps
- Open/merge PR from `002-postgres-auth-admin` into `main` on GitHub.
- Start a new branch `003-payments-discounts-raffles` from `main` and draft `specs/003-payments-discounts-raffles/spec.md`.
