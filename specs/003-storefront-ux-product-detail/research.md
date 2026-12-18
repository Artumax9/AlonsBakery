# Research & Technical Decisions: Spec 003

## 1. Colorblind-Safe Palette & Typography
- **Decision**: Deep coastal indigo primary (`#1B4965`), warm alabaster canvas (`#FAF8F5`), pure white cards (`#FFFFFF`), deep espresso ink (`#141413`), deep accessible WhatsApp teal (`#0F6A4A`), and distinct icon+border+label semantic badges for every status. Pair `Fraunces` (brand/hero heading) with `Plus Jakarta Sans` (body/UI) at ≥16px base body size.
- **Rationale**: The prior amber-on-cream + bright emerald/red palette collapses in red-green color-vision deficiency and fails contrast on bright green buttons (`#10B981`). Indigo vs. warm food photography gives high luminance contrast across deuteranopia, protanopia, and tritanopia.
- **Alternatives considered**: Keeping amber darkened to brown (`#78350F`) — still feels low-energy and harder to distinguish from red/green alerts for colorblind users.

## 2. Client-Side Routing (`react-router-dom`)
- **Decision**: Add `react-router-dom` (v7), mount `<BrowserRouter>` in `main.tsx`, and define `<Routes>` inside `App.tsx` (accepting `MemoryRouter` in Vitest tests).
- **Rationale**: Owner-approved; provides native `<Link>` (supporting Ctrl/Cmd+click and middle-click per `web-design-guidelines`), browser Back/Forward, shareable `/products/:productId` URLs, and clean scalability for future pages.
- **Alternatives considered**: Custom `window.history.pushState` hook — fragile for future routes and query-param sync.

## 3. Multi-Image Persistence (`product_images` table)
- **Decision**: Add a normalized `product_images` table (`id`, `product_id` FK cascade, `image_url`, `position`, `created_at`) via Alembic migration `0002_product_images.py`, backfilling every existing product's `image_url` at `position = 0`, and keeping `products.image_url` synchronized with `images[0]`.
- **Rationale**: Fully relational on PostgreSQL and SQLite, preserves 100% backwards compatibility with existing clients/tests expecting `image_url`, and supports clean ordering (up to 8 images per product).
- **Alternatives considered**: JSON column on `products` — less portable between SQLite/PostgreSQL constraints and harder to validate/index.

## 4. Resumable Pending WhatsApp URLs & Customer Self-Cancel
- **Decision**: Rebuild `whatsapp_url` dynamically from `WhatsAppService` using the active `WHATSAPP_PHONE` setting whenever returning a `pending_whatsapp` order, and add `POST /api/v1/orders/{order_id}/cancel` (`require_current_user`, ownership + `pending_whatsapp` guard).
- **Rationale**: Fixes older pending orders (like `AB-20261218-0001`) whose stored URL referenced the placeholder phone, and empowers customers to clean up abandoned pending orders safely without touching confirmed/in-progress orders.

## 5. 100% Spanish Auth & Request Validation Errors
- **Decision**: Register a FastAPI `RequestValidationError` handler in `backend/app/core/exceptions.py` translating Pydantic v2 validation errors into clear Spanish messages, paired with `noValidate` + explicit Spanish field validation in `AuthModal.tsx`.
- **Rationale**: Eliminates both native browser English tooltips and FastAPI/Pydantic's default English 422 messages (`"value is not a valid email address"`, `"String should have at least 8 characters"`).
