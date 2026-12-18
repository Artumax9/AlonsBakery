# PROGRESS.md — Alon's Bakery
Project memory between sessions. Max ~50 lines.

## Current state
- Done: Phase 1 MVP (`001-phase1-storefront`) & Phase 2 (`002-postgres-auth-admin`) live on `origin/main`.
- Done: Spec `003` (`003-storefront-ux-product-detail`) implemented, verified, and pushed to `origin/003-storefront-ux-product-detail` (installed frontend/React/accessibility skills, accessible Venezuelan palette `#003876`/`#7A162E`/`#F2B705`, larger typography, `HeroCarousel` with placeholders, `ShoppingCart` header + logged-in account submenu, `/products/:productId` detail page + `ImageCarousel`, Netflix-style in-place card hover + mobile **"Vista rápida"**, `product_images` Alembic migration `0002_product_images.py` + Admin multi-image gallery, resumable WhatsApp & customer self-cancel in **"Mis pedidos"**, Admin WhatsApp reply, and 100% Spanish auth/validation errors).

Roadmap (one spec each — Spanish & ARS first; multi-language/multi-currency last)
- [x] 1. Phase 1 Storefront MVP (`001-phase1-storefront`)
- [x] 2. Phase 2 Admin & Persistence (`002-postgres-auth-admin`)
- [x] 3. Storefront Accessibility, Venezuelan Theme, Hero & Product Detail Carousel (`003-storefront-ux-product-detail`)
- [ ] 4. Further UI/UX polish & project rules (`AGENTS.md` / design rules — optional next pass before payments)
- [ ] 5. Payments, Discounts & Raffles: MercadoPago / receipt upload (login-gated), discount codes, raffles — Spanish & ARS (paused)
- [ ] 6. Localization & Multi-Currency: English (`en`) + `USD`/`VES` selectable with `es`/`ARS`

## Decisions (and why)
- Accessible Venezuelan tricolor identity: Azul Bandera (`#003876`), Vinotinto (`#7A162E`), Amarillo Maíz (`#F2B705` strictly on dark surfaces/ink), espresso ink (`#141413`), and warm alabaster (`#FAF8F5`) paired with icons + borders ensure WCAG AA/AAA readability for colorblind users.
- `product_images` table (`0002_product_images.py`) syncs `products.image_url` with position `0` and supports 1–8 ordered images per product.
- Pending WhatsApp orders dynamically build `whatsapp_url` from current `.env` `WHATSAPP_PHONE`, and customers can self-cancel via `POST /api/v1/orders/{order_id}/cancel` while `pending_whatsapp`.
- Legacy `frontend/src/features/catalog/ProductDetailModal.tsx` is unused (kept until owner approves deleting it).

## Next steps
- Review/merge `003-storefront-ux-product-detail` into `main` when ready (or add a small polish commit first).
- Next session: define permanent design/accessibility rules (for `AGENTS.md` or `.agents/rules/`) and continue UI polish before resuming Payments/Discounts/Raffles.
