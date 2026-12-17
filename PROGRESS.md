# PROGRESS.md — Alon's Bakery
Project memory between sessions. Max ~50 lines.

## Current state
- Done: Phase 0 setup (SDD template, governance, Constitution v1.0.0, `.agents/skills/`, smoke tests)
- Done: Spec `001-phase1-storefront` committed (`4254a83`) + Cart/Catalog UX polish implemented on branch `001-phase1-storefront` (22 backend tests + ruff green; 12 frontend tests + eslint + typecheck + build green)

Roadmap (one spec each)
- [x] 1. Phase 1 Storefront MVP: Spanish/ARS catalog (`Postres`, `Salados`, `Bebidas`, `Combos`), inline quantity stepper (max 30), responsive side drawer/toast, SQLite repos, WhatsApp checkout (001)
- [ ] 2. Phase 2 Admin & Persistence: PostgreSQL, user auth (Admin/Guest), Admin Dashboard, multi-language/multi-currency (`es`/`en`, `ARS`/`USD`/`VES`) (002)
- [ ] 3. Phase 3 Payments & Growth: MercadoPago / receipt upload, discount codes, raffles (003)

## Decisions (and why)
- Frontend uses React + TypeScript + Vite + Tailwind CSS v4 with centralized Spanish copy (`src/i18n/es.ts`) and currency formatter (`src/utils/currency.ts`) ready for future `en` and `USD`/`VES` in any combination.
- Backend uses strict 4-layer FastAPI (`routers` → `schemas` → `services` → `repositories`) with built-in `sqlite3` behind `Protocol` interfaces so Phase 2 swaps to PostgreSQL in `app/core/dependencies.py`.
- Consistent per-item max quantity of `30` across card stepper, detail modal, cart drawer, and backend validation (with a WhatsApp bulk-order prompt at 30).
- Smart responsive add-to-cart feedback: desktop (`>= 768px`) auto-opens the slide-over Cart Drawer; mobile (`< 768px`) shows a non-blocking Toast with a `"Ver carrito"` button; all overlays close via `X`, backdrop click, or `Esc` with scroll lock.

## Next steps
- Commit the UX polish changes, add the GitHub `origin` remote URL once created, and push `001-phase1-storefront`.
- Start Spec `002` (PostgreSQL + Auth + Admin Dashboard + multi-language/multi-currency) when ready.
