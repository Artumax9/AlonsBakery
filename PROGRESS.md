# PROGRESS.md — Alon's Bakery
Project memory between sessions. Max ~50 lines.

## Current state
- Done: Phase 0 setup (SDD template, governance, Constitution v1.0.0, `.agents/skills/`, smoke tests)
- Done: Spec `001-phase1-storefront` committed (`4254a83`, `bc53878`) on branch `001-phase1-storefront`
- Done: Phase 1 header polish implemented (compact inline nav search + login icon preview next to cart; 13 frontend tests + 22 backend tests green)

Roadmap (one spec each — Spanish & ARS first; multi-language/multi-currency last)
- [x] 1. Phase 1 Storefront MVP: Spanish/ARS catalog (`Postres`, `Salados`, `Bebidas`, `Combos`), inline stepper (max 30), responsive drawer/toast, SQLite, WhatsApp checkout (001)
- [ ] 2. Phase 2 Admin & Persistence: PostgreSQL, user auth (Admin/Guest), Admin Dashboard — Spanish & ARS (002)
- [ ] 3. Phase 3 Payments & Growth: MercadoPago / receipt upload, discount codes, raffles — Spanish & ARS (003)
- [ ] 4. Phase 4 Localization & Multi-Currency: English (`en`) + `USD`/`VES` selectable in any combination with `es`/`ARS` (004)

## Decisions (and why)
- Multi-language (`en`) and multi-currency (`USD`/`VES`) deferred to the final phase (Phase 4) so Phases 1–3 ship cleanly in Spanish + `ARS` first, while keeping copy dictionaries (`src/i18n/es.ts`) and `formatCurrency` extensible.
- Header consolidates brand, compact inline search box, login icon button (preview in Phase 1, wired to real auth in Phase 2), and cart button at the same nav level.
- Consistent per-item max quantity of `30` across UI and backend validation.

## Next steps
- Verify header polish tests & build, commit on `001-phase1-storefront`, push once GitHub remote URL is set, then draft Spec `002-postgres-auth-admin`.
