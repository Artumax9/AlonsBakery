# Feature Specification: Phase 2 Persistent Database, User Accounts & Admin Dashboard

**Feature Branch**: `002-postgres-auth-admin`

**Created**: 2026-12-17

**Status**: Implemented

**Input**: User description: "Phase 2 upgrade on top of Phase 1 (Spanish UI and ARS pricing only; multi-currency/English deferred to Phase 4): production relational database with versioned migrations, user accounts and login (Admin vs. Guest/Customer roles) replacing the header login preview, mobile-responsive Admin Dashboard to create/edit/soft-delete/restore products and combos, upload product images, update ARS prices, toggle availability, paginate catalogs and orders (20 per page), and provide authenticated customer order/purchase history while keeping WhatsApp checkout open to guests and pre-filled for logged-in users."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Persistent Database Continuity & Storefront Pagination (Priority: P1)

A customer browses Alon's Bakery, searches the catalog, filters by category, inspects combos, manages their cart, and places a manual WhatsApp order exactly as in Phase 1, while all products, user accounts, and orders are persisted in a production relational database managed via versioned schema migrations. When the catalog grows beyond 20 products, clean pagination controls appear automatically.

**Why this priority**: A production relational database with migrations and pagination ensures Alon's Bakery scales reliably as the catalog and order volume grow, with zero Phase 1 regressions.

**Independent Test**: Initialize a fresh database via migrations and idempotent seeding, verify all 13 seeded Venezuelan items load across the four categories (`Postres`, `Salados`, `Bebidas`, `Combos`), add items to exceed 20 and confirm pagination (`page=1&page_size=20`, `total_pages=2`) works on both backend and storefront, complete a guest WhatsApp checkout, and verify persistence across restarts.

**Acceptance Scenarios**:

1. **Given** a fresh database initialized through schema migrations and catalog seeding, **When** a visitor opens the storefront, **Then** all active catalog items and categories load cleanly in Spanish with `ARS` prices and zero Phase 1 regressions.
2. **Given** the active catalog has more than 20 products (or a smaller `page_size` is requested), **When** products are fetched, **Then** results return a paginated envelope (`items`, `total`, `page`, `page_size`, `total_pages`) and the storefront displays `Anterior / Página X de Y / Siguiente` controls only when `total_pages > 1`.
3. **Given** seeding runs more than once against an already-populated database, **When** startup completes, **Then** existing admin edits, soft-deletes, or price updates are NOT overwritten and no duplicates are created.

---

### User Story 2 - User Registration, Login, and Role-Based Access (Priority: P1)

A visitor can keep ordering as a guest without signing up, or click **"Iniciar sesión"** in the header to register a customer account (name, email, optional phone, password) or log in. The store owner logs in with an `admin` account to unlock **"Panel Admin"**, while guests and regular customers are strictly blocked from admin operations.

**Why this priority**: Role-based authentication secures admin management, replaces the Phase 1 header login preview, and prepares registered accounts for order tracking now and online payments/raffles in Phase 3.

**Independent Test**: Click **"Iniciar sesión"** in the header; register a new customer (`customer` role), verify header displays their account menu and blocks admin requests (`403`). Sign out, sign in with the bootstrapped `admin` account, and verify **"Panel Admin"** appears and grants admin access.

**Acceptance Scenarios**:

1. **Given** an unauthenticated visitor clicks **"Iniciar sesión"**, **When** they register with valid name, unique email, optional phone, and password (minimum 8 characters), **Then** a `customer` account is created, their session starts immediately, and the header reflects their signed-in state.
2. **Given** an existing user (customer or admin) submits valid email and password, **When** login succeeds, **Then** they are authenticated and their session persists across browser reloads until sign-out or token expiration.
3. **Given** invalid credentials or an already-registered email are submitted, **When** processed, **Then** the system rejects the request with a clear Spanish error message without revealing whether an email exists during login.
4. **Given** an unauthenticated guest or signed-in `customer` requests an admin endpoint, **When** processed, **Then** the system returns `401` (unauthenticated) or `403` (non-admin) with zero mutations.
5. **Given** an unauthenticated guest wants to place a WhatsApp order, **When** they check out, **Then** guest checkout continues working without forcing login (reserving mandatory login for Phase 3 online payments).

---

### User Story 3 - Admin Catalog Management, Soft Delete, Restore & Image Upload (Priority: P1)

An authenticated administrator opens the mobile-responsive **Panel de Administración** to browse paginated products and combos, upload product photos, create or edit items and `ARS` prices, toggle availability (`Disponible` ↔ `Agotado`) in one tap, soft-delete discontinued items, and optionally view/restore soft-deleted items.

**Why this priority**: Full catalog lifecycle management—including safe soft-deletion, restore, and photo uploads—lets the bakery owner operate the store without touching code.

**Independent Test**: Log in as `admin`, open the Admin Dashboard, upload a valid image file, create a new combo with that uploaded image, verify it appears on the public storefront, update its `ARS` price (confirming historical orders keep old prices), toggle `Agotado`, soft-delete it (confirming it disappears from the storefront and cannot be ordered), enable "Mostrar eliminados", and restore it cleanly.

**Acceptance Scenarios**:

1. **Given** an authenticated `admin` opens the Admin Dashboard catalog tab, **When** the list loads, **Then** products appear paginated (20 per page) with category, `ARS` price, availability toggle, edit, and delete actions, plus a "Mostrar eliminados" toggle.
2. **Given** an `admin` uploads a valid image (`JPEG`, `PNG`, or `WebP`, up to `5 MB`), **When** uploaded, **Then** the image is persisted via swappable media storage and returns a directly accessible image URL for use on products; invalid formats or oversized files are rejected with clear Spanish errors.
3. **Given** an `admin` creates or edits a product/combo (name, description, category, positive `ARS` price, image URL, availability), **When** saved, **Then** the storefront reflects changes immediately while previously placed orders preserve their original price snapshots.
4. **Given** an `admin` soft-deletes a product, **When** confirmed, **Then** `deleted_at` is set, the product immediately disappears from the public storefront and category counts, checkout rejects it (`404`), past orders remain intact, and the admin can still view and restore it under "Mostrar eliminados".
5. **Given** an `admin` restores a soft-deleted product, **When** confirmed, **Then** `deleted_at` is cleared and the product returns to the catalog.

---

### User Story 4 - Admin Order Monitoring & Status Updates (Priority: P2)

An authenticated administrator reviews paginated incoming customer orders (newest first, filterable by status) and advances each order through its fulfillment lifecycle (`Pendiente WhatsApp` → `Confirmado` → `En preparación` → `Completado`, or `Cancelado`).

**Why this priority**: Gives the store owner an operational order inbox to track WhatsApp orders and mark successful completed purchases.

**Independent Test**: Create a storefront order, log in as `admin`, open the Orders tab, filter by status, advance the order from `pending_whatsapp` to `confirmed` and `completed`, confirm further transitions from `completed` are rejected (`400`), and verify persistence after reload.

**Acceptance Scenarios**:

1. **Given** customer orders exist, **When** an `admin` opens the Orders tab, **Then** paginated orders appear newest-first with Order ID, customer name, phone, notes, itemized breakdown, `ARS` total, creation date, and Spanish status badge.
2. **Given** an `admin` selects a status filter, **When** applied, **Then** only orders matching that status are returned.
3. **Given** an `admin` updates an order status to a valid state (`pending_whatsapp`, `confirmed`, `preparing`, `completed`, `cancelled`), **When** saved, **Then** the status persists immediately; orders already in terminal states (`completed` or `cancelled`) reject further changes (`400`).

---

### User Story 5 - Customer Order & Completed Purchase History (`Mis pedidos`) (Priority: P2)

When a logged-in customer checks out, their name (and saved phone, if provided) are pre-filled, their order goes to WhatsApp with full details as usual, and the order is linked to their account so they can open **"Mis pedidos"** to track active orders and view successful completed purchases.

**Why this priority**: Rewards registered customers with instant order visibility today and cleanly establishes per-user completed purchase tracking ahead of Phase 3 online payments and raffles.

**Independent Test**: Log in as a `customer`, verify checkout pre-fills their name and phone, submit a WhatsApp order, open **"Mis pedidos"**, confirm the order appears with status badge and filterable view (e.g., all vs. `Completado`), and verify another customer cannot see that order.

**Acceptance Scenarios**:

1. **Given** a signed-in `customer` opens checkout, **When** the modal renders, **Then** their account name (and saved phone if present) are pre-filled and editable, and submitting links the saved order to their `user_id` while still generating the WhatsApp handoff.
2. **Given** a signed-in `customer` opens **"Mis pedidos"**, **When** loaded, **Then** they see only their own paginated orders (newest first) with Spanish status badges (`Pendiente WhatsApp`, `Confirmado`, `En preparación`, `Completado`, `Cancelado`) and a filter to inspect completed purchases.
3. **Given** Customer A queries order history, **When** returned, **Then** Customer B's orders are never exposed.

---

### Edge Cases

- **Historical price integrity:** Admin price edits or soft-deletes MUST NEVER alter `product_name`, `unit_price`, `line_total`, or `total` on existing orders.
- **Soft-deleted item in saved browser cart:** If a customer had an item in `localStorage` and an admin later soft-deleted it, checkout MUST reject the order cleanly (`404`) with a Spanish message so the customer can remove it.
- **Invalid image uploads:** Uploading non-image files (e.g., `.exe`, `.svg` scripts, `.txt`) or files larger than `5 MB` MUST be rejected (`400`/`413`) without saving to disk.
- **Duplicate product slugs:** Creating a product whose slug already exists (including soft-deleted records) MUST either append a unique suffix or return a clear Spanish conflict message (`409`).
- **Expired or tampered auth token:** Protected calls return `401`; frontend clears the invalid session gracefully without wiping the customer's shopping cart.
- **Admin bootstrap safety:** Initial admin credentials MUST come strictly from environment variables and seed idempotently without overwriting an existing admin account.
- **Terminal order states:** Orders marked `completed` or `cancelled` MUST reject further status transitions (`400`).

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST persist catalog products, user accounts, and customer orders in a production relational database managed via versioned schema migrations, keeping swappable repository boundaries behind abstract interfaces.
- **FR-002**: System MUST run idempotent initial catalog seeding so a fresh installation contains the 13 default Venezuelan items without overwriting subsequent admin edits or soft-deletes.
- **FR-003**: System MUST paginate public product listings, admin product listings, admin order listings, and customer order histories with default `page=1`, `page_size=20` (max `100`), returning `items`, `total`, `page`, `page_size`, and `total_pages`.
- **FR-004**: System MUST support `customer` (default for self-registration) and `admin` (bootstrapped via environment config) roles, keeping public catalog browsing and WhatsApp guest checkout accessible without login.
- **FR-005**: System MUST allow visitors to register a `customer` account with name (2–100 chars), unique normalized lowercase email, optional phone (7–20 digits), and password (minimum 8 chars), and sign in with email and password.
- **FR-006**: System MUST store passwords only as strong salted one-way hashes and authenticate protected requests using signed expiring session tokens.
- **FR-007**: System MUST replace the Phase 1 header login preview with a working Spanish authentication flow (Login / Register tabs, signed-in account menu with **"Mis pedidos"** and **"Cerrar sesión"**, plus **"Panel Admin"** visible only to `admin` users).
- **FR-008**: System MUST protect all administrative operations so unauthenticated requests receive `401` and authenticated non-admin requests receive `403`.
- **FR-009**: System MUST allow authenticated `admin` users to create/edit products and combos, update `ARS` prices, toggle availability (`Disponible` ↔ `Agotado`), soft-delete products (`deleted_at`), view deleted products (`include_deleted=true`), and restore soft-deleted products.
- **FR-010**: System MUST allow authenticated `admin` users to upload product images (`JPEG`, `PNG`, `WebP`, max `5 MB`) through a swappable media storage abstraction that stores and serves uploaded images reliably.
- **FR-011**: System MUST allow authenticated `admin` users to view paginated customer orders (newest first, filterable by status) and update order status across `pending_whatsapp`, `confirmed`, `preparing`, `completed`, and `cancelled`, rejecting transitions out of terminal states (`completed`, `cancelled`).
- **FR-012**: System MUST link orders placed by authenticated users to their `user_id`, pre-fill checkout name/phone for signed-in users, and allow customers to view their own paginated order & completed purchase history (`Mis pedidos`).
- **FR-013**: System MUST keep all Phase 2 UI text in Spanish (`es`) inside centralized copy dictionaries and all prices in Argentine Pesos (`ARS`), preserving Phase 4 multi-language/multi-currency extensibility.

### Key Entities *(include if feature involves data)*

- **User**: Represents a registered person (`customer` or `admin`). Key attributes: `id`, `name`, unique normalized `email`, optional `phone`, `password_hash`, `role` (`customer` | `admin`), `is_active`, `created_at`.
- **Product**: Extends Phase 1 `Product` with `deleted_at` (nullable soft-delete timestamp), `created_at`, `updated_at`, and admin-editable catalog fields (`name`, `description`, `category`, `price` in `ARS`, `image_url`, `is_available`).
- **Order**: Extends Phase 1 `Order` with nullable `user_id` (links registered customer orders while supporting guest orders), expanded `status` lifecycle (`pending_whatsapp` | `confirmed` | `preparing` | `completed` | `cancelled`), and `updated_at`.
- **OrderItem**: Immutable purchase snapshot (`product_id`, `product_name`, `unit_price`, `quantity`, `line_total`) unaffected by future admin edits or soft-deletes.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100% of Phase 1 storefront journeys (menu across 4 categories, accent-insensitive search, inline quantity stepper up to 30, cart persistence, guest WhatsApp checkout) pass without regression, and pagination automatically activates whenever results exceed 20 items.
- **SC-002**: An administrator can log in, upload a product photo, create a new combo, edit its `ARS` price, toggle `Agotado`, soft-delete it, and restore it in under 2 minutes with every state reflected immediately on the storefront.
- **SC-003**: 100% of unauthorized attempts (`guest` or `customer`) against admin operations return `401`/`403` with zero unintended mutations, and 100% of invalid/oversized image uploads are rejected cleanly.
- **SC-004**: Updating a product's price or soft-deleting it changes storefront behavior immediately while 100% of past orders retain their exact original item names, unit prices, and totals.
- **SC-005**: Signed-in customers see checkout pre-filled, complete WhatsApp orders linked to their account, and view their own active and completed purchases in **"Mis pedidos"** with strict per-user isolation.

## Assumptions

- **Spanish & `ARS` only in Phase 2:** Multi-language (`en`) and multi-currency (`USD`, `VES`) remain deferred to Phase 4.
- **Guest WhatsApp checkout remains open in Phase 2:** Mandatory login is reserved for Phase 3 online payment methods (MercadoPago / receipt upload) and raffles; Phase 2 logged-in users still complete checkout via WhatsApp with pre-filled details and saved history.
- **Local media storage in Phase 2 (swappable to S3/R2/Cloudinary later):** Uploaded product photos are stored locally behind a `MediaStorage` interface so cloud object storage can be swapped in later with zero frontend or service changes.
- **Numbered pagination (`Anterior / Página X de Y / Siguiente`):** Shown automatically on storefront and admin views whenever `total_pages > 1` (default 20 items per page).
- **No password-reset email delivery yet:** Email delivery services remain out of scope for Phase 2 to avoid external paid dependencies.
