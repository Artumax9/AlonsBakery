# Quickstart Validation Guide: Spec 003

## Prerequisites
1. PostgreSQL running (`docker compose up -d`) and `.env` configured (including `WHATSAPP_PHONE=5493516691793`).
2. Apply migrations:
   ```bash
   cd backend && uv run alembic upgrade head
   ```
3. Run backend & frontend:
   ```bash
   cd backend && uv run uvicorn app.main:app --reload
   cd frontend && npm run dev
   ```

## Automated Verification
```bash
cd backend && uv run pytest && uv run ruff check . && uv run ruff format --check .
cd frontend && npm test && npm run lint && npm run typecheck && npm run build
```

## End-to-End Manual Validation Scenarios
1. **Accessibility & Readability (US1)**: Inspect catalog at 360px and desktop widths — verify high-contrast indigo/espresso palette, ≥16px readable text, tabular ARS prices, icon+text badges, skip link, and visible keyboard focus rings.
2. **Header Account Submenu & Cart (US2)**: Log in as customer → confirm name displays in header with submenu (**Mis pedidos**, **Cerrar sesión**); log in as admin → confirm **Panel Admin** also appears in submenu; confirm `ShoppingCart` button & badge.
3. **Product Detail Page & Carousel (US3)**: Click a product image/title → navigates to `/products/:id` (no modal), reload URL directly, test carousel arrows/thumbnails/keyboard/swipe, add to cart, click **Volver al menú**, test `/products/no-existe` 404 screen.
4. **Hover Quick Preview & Mobile Fallback (US4)**: On desktop, hover image → debounced quick preview appears and dismisses on leave/`Escape`; on mobile viewport, tap image → opens detail page, tap **Vista rápida** eye button → opens quick-preview bottom sheet with link to full page.
5. **Admin Multi-Image Upload (US5)**: Log in as admin → edit product → upload 2 extra photos → promote photo #2 to primary → save → refresh storefront and verify new card cover + 3-photo carousel.
6. **Resumable WhatsApp Orders & Spanish Auth Errors (US6)**: Submit invalid email/short password in login/register → confirm 100% Spanish errors; open **Mis pedidos** on a `Pendiente WhatsApp` order → verify **Enviar por WhatsApp** (`5493516691793`), **Copiar mensaje**, and **Cancelar pedido** (with confirmation); check **Panel Admin → Pedidos** for **Responder por WhatsApp**.
