# PROGRESS.md — Alon's Bakery
Project memory between sessions. Max ~50 lines.

## Current state
- Done: Phase 0 setup (SDD template, governance, Constitution v1.0.0, `.agents/skills/`, backend & frontend smoke tests)
- Done: Spec `001-phase1-storefront` implemented on branch `001-phase1-storefront` (22 backend tests + ruff green; 8 frontend tests + eslint + typecheck + build green)

Roadmap (one spec each)
- [x] 1. Phase 1 Storefront MVP: Spanish/ARS catalog (`Postres`, `Salados`, `Bebidas`, `Combos`), cart, SQLite repos, WhatsApp checkout (001)
- [ ] 2. Phase 2 Admin & Persistence: PostgreSQL, user auth (Admin/Guest), Admin Dashboard, multi-language/multi-currency (`es`/`en`, `ARS`/`USD`/`VES`) (002)
- [ ] 3. Phase 3 Payments & Growth: MercadoPago / receipt upload, discount codes, raffles (003)

## Decisions (and why)
- Frontend uses React + TypeScript + Vite + Tailwind CSS v4 with centralized Spanish copy (`src/i18n/es.ts`) and currency formatter (`src/utils/currency.ts`) ready for future `en` and `USD`/`VES` in any combination.
- Backend uses strict 4-layer FastAPI (`routers` → `schemas` → `services` → `repositories`) with built-in `sqlite3` behind `Protocol` interfaces so Phase 2 swaps to PostgreSQL in `app/core/dependencies.py`.
- Prices are stored as exact integer centavos in SQLite and always calculated server-side (`OrderCreate` uses `extra="forbid"` to block client price tampering).
- Added 4th category `combos` (`Combos`) with 13 seeded authentic Venezuelan items (including 1 unavailable item for sold-out demo) and local static SVG artwork.

## Next steps
- Review and approve committing branch `001-phase1-storefront` (proposed Conventional Commits).
- Run backend + frontend locally to demo the storefront and OpenAPI `/docs`, then start Spec `002` when ready.
