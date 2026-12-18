# Implementation Plan: Storefront Accessibility Redesign, Header Account Menu & Product Detail Carousel

**Branch**: `003-storefront-ux-product-detail` | **Date**: 2026-12-18 | **Spec**: [spec.md](./spec.md)
**Input**: Approved feature specification from `specs/003-storefront-ux-product-detail/spec.md`

## Summary

Upgrade Alon's Bakery into a highly accessible, colorblind-safe, editorial-quality Spanish (`es` / `ARS`) storefront while introducing:
1. A high-contrast, colorblind-safe visual system and larger, more legible typography (`Fraunces` brand display + `Plus Jakarta Sans` UI/body with `tabular-nums`, WCAG AA/AAA contrast, icon + border + text pairing for every status).
2. A cleaner header featuring a recognizable `ShoppingCart` button and a logged-in user account dropdown showing the user's name with **Panel Admin** (admins only), **Mis pedidos**, and **Cerrar sesión**.
3. Client-side routing (`react-router-dom`) replacing click-to-modal on product cards with dedicated shareable `/products/:productId` pages featuring an interactive multi-image carousel, plus a debounced desktop hover quick preview and a mobile **"Vista rápida"** bottom-sheet fallback.
4. Full-stack multi-image product gallery support (new Alembic migration `0002_product_images.py`, `ProductImageModel`, `images: list[str]` API contract backwards-compatible with `image_url`, and Admin multi-image upload/reorder/primary/delete up to 8 images).
5. Resumable WhatsApp order flow in **"Mis pedidos"** (**Enviar por WhatsApp** dynamically targeting current store `WHATSAPP_PHONE`, **Copiar mensaje**, customer self-cancel `POST /api/v1/orders/{order_id}/cancel` while `pending_whatsapp`, clear Spanish status descriptions), Admin **Responder por WhatsApp** link, and 100% Spanish auth/validation error handling via a FastAPI `RequestValidationError` handler + client-side Spanish validation.

## Technical Context

- **Backend**: Python 3.10+, FastAPI, SQLAlchemy 2.0, Alembic, Pydantic v2, `uv`, `pytest`, `ruff`.
- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS v4, `react-router-dom` (approved addition), `lucide-react`, Vitest, Testing Library, ESLint.
- **Database**: PostgreSQL 17 (`docker-compose.yml`) in dev/prod; isolated SQLite in `pytest`.
- **Skills Applied**:
  - `frontend-design` — deliberate artisanal Venezuelan bakery visual identity, refined typography scale, restrained motion, no generic SaaS defaults.
  - `web-design-guidelines` — WCAG AA/AAA contrast, `:focus-visible` rings, skip link, semantic `<Link>` navigation, `tabular-nums`, `prefers-reduced-motion`, `overscroll-behavior: contain`, explicit `width`/`height` on images.
  - `vercel-react-best-practices` — parallel data fetching, direct imports, minimal re-renders, clean URL routing.

## Constitution Check

| Principle | Check | Notes |
|---|---|---|
| I. Test-First (NON-NEGOTIABLE) | PASS | Every backend & frontend story gets failing `pytest` / `vitest` tests before implementation. |
| II. Simple over Clever | PASS | One approved dependency (`react-router-dom`) for clean URL routing; plain CSS/Tailwind carousel and hover popover with zero bloated UI libraries. |
| III. Secure by Default | PASS | Self-cancel verifies JWT ownership (`order.user_id == current_user.id`) + `pending_whatsapp` status server-side; multi-image uploads reuse magic-byte + 5 MB validation; no secrets in code. |
| IV. Strict Four-Layer Backend Separation | PASS | `routers` (HTTP) → `schemas` (Pydantic DTOs) → `services` (business rules) → `repositories` (SQLAlchemy behind `Protocol`). |
| V. Mobile-First & Extensible Localization/Currency | PASS | Mobile-first from 360px; all new Spanish strings centralized in `frontend/src/i18n/es.ts`; `ARS` formatting via `currency.ts`. |

## Design System Token Plan (`frontend-design` + Colorblind Accessibility)

| Token / Role | Hex / Value | Contrast / Accessibility Notes |
|---|---|---|
| Canvas surface | `#FAF8F5` | Crisp warm alabaster; avoids muddy yellow wash. |
| Card surface | `#FFFFFF` with `#D4CFC7` border | Crisp separation (`>= 3:1` on interactive controls `#9A948A`). |
| Primary ink | `#141413` | ~17:1 contrast on white / `#FAF8F5`. |
| Secondary ink | `#3F3F46` | ~9.8:1 contrast on white; replaces hard-to-read `stone-500`. |
| Primary brand action | `#003876` (hover `#002752`) | Venezuelan Azul Bandera (~11.2:1 with `#FFFFFF` text); unmistakable for deuteranopia/protanopia/tritanopia. |
| Venezuelan signature accent | `#7A162E` (hover `#540E1F`) | Authentic Vinotinto (~9.8:1 with `#FFFFFF` text) for brand wordmark, hero slide, and prices. |
| Golden flag highlight | `#F2B705` (with `#141413` ink) | Amarillo Maíz (~11.8:1 with espresso ink, used strictly on dark surfaces or badges—never yellow text on white). |
| WhatsApp action | `#0F6A4A` (hover `#0B5138`) | Deep accessible teal-green (~6.6:1 with `#FFFFFF` text) + `MessageCircle` icon. |
| Status: Pending WhatsApp | `#FFFBEB` bg / `#92400E` border / `#78350F` ink | ~9:1 contrast + `Clock` icon. |
| Status: Confirmed | `#EFF6FF` bg / `#1D4ED8` border / `#1E3A8A` ink | ~10.5:1 contrast + `CheckCircle2` icon. |
| Status: Preparing | `#F5F3FF` bg / `#6D28D9` border / `#4C1D95` ink | ~11:1 contrast + `Flame` icon. |
| Status: Completed | `#ECFDF5` bg / `#047857` border / `#064E3B` ink | ~9.5:1 contrast + `PackageCheck` icon. |
| Status: Cancelled / Error | `#FEF2F2` bg / `#991B1B` border / `#7F1D1D` ink | ~10:1 contrast + `XCircle` / `AlertCircle` icon. |
| Typography | `Fraunces` (brand/hero heading) + `Plus Jakarta Sans` (UI/body) | Base 16px, card titles 18–20px, descriptions 15–16px, prices 20px `tabular-nums`, buttons 16px `min-h-12`. |

## Project Structure Changes

### Backend
- `backend/alembic/versions/0002_product_images.py` — creates `product_images` table & backfills `products.image_url` at position 0.
- `backend/app/db/models.py` — adds `ProductImageModel` & `ProductModel.images` relationship.
- `backend/app/repositories/base.py`, `sqlalchemy_product_repo.py` — extends `ProductRecord` with `images: tuple[str, ...]`.
- `backend/app/schemas/product.py` — adds `images: list[str]` to `ProductSchema`, `ProductCreate`, `ProductUpdate` (max 8, min 1).
- `backend/app/services/product_service.py` — syncs `images` and `image_url` (`images[0]`), enforces max 8 / min 1.
- `backend/app/services/whatsapp_service.py` & `order_service.py` — adds `build_whatsapp_url(message)` (refreshes `whatsapp_url` on `pending_whatsapp` orders using current `WHATSAPP_PHONE`) and `cancel_own_order(order_id, user_id)`.
- `backend/app/routers/orders.py` — adds `POST /api/v1/orders/{order_id}/cancel`.
- `backend/app/core/exceptions.py` — adds Spanish `RequestValidationError` handler.

### Frontend
- `frontend/index.html`, `frontend/src/index.css` — loads fonts, sets accessible tokens, focus-visible rings, reduced-motion rules, `tabular-nums`.
- `frontend/src/main.tsx`, `frontend/src/App.tsx` — `BrowserRouter` in `main.tsx`, `<Routes>` for `/` and `/products/:productId` (fallback redirect to `/`) inside `App.tsx` so tests can wrap with `MemoryRouter`.
- `frontend/src/layouts/StoreLayout.tsx` — skip link, upgraded `ShoppingCart` button, `AccountMenu` dropdown showing logged-in user name.
- `frontend/src/features/catalog/ProductCard.tsx` — `<Link to="/products/:id">`, desktop hover quick preview trigger, mobile **"Vista rápida"** button.
- `frontend/src/features/catalog/ProductHoverPreview.tsx` — debounced hover preview popover + mobile quick-preview sheet.
- `frontend/src/features/catalog/ProductDetailPage.tsx` + `ImageCarousel.tsx` — dedicated product page & accessible swipe/keyboard carousel.
- Remove `frontend/src/features/catalog/ProductDetailModal.tsx`.
- `frontend/src/features/orders/MyOrdersDrawer.tsx` — icon-paired status badges, Spanish guidance, **Enviar por WhatsApp**, **Copiar mensaje**, and **Cancelar pedido** with confirmation.
- `frontend/src/features/admin/ProductFormModal.tsx` — multi-image gallery upload, reorder, set-primary, delete (1–8 images).
- `frontend/src/features/admin/AdminDashboardModal.tsx` — colorblind-safe status badges + **Responder por WhatsApp** link.
- `frontend/src/features/auth/AuthModal.tsx` — client-side Spanish validation + `noValidate`.
- `frontend/src/i18n/es.ts`, `frontend/src/types/storefront.ts`, `frontend/src/api/orders.ts`, `frontend/src/api/admin.ts`.

## Post-Design Constitution Check

All five Core Principles pass without exceptions. No unapproved dependencies or layer violations introduced.
