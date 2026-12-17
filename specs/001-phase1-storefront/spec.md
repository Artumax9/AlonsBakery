# Feature Specification: Phase 1 Storefront MVP

**Feature Branch**: `001-phase1-storefront`

**Created**: 2026-12-17

**Status**: Implemented

**Input**: User description: "Responsive mobile-first Venezuelan food and desserts storefront in Spanish using Argentine Pesos (ARS), with search and four categories (Desserts, Savory, Drinks, Combos), product details, shopping cart, persistent catalog and order storage, and manual checkout generating a formatted WhatsApp order message. Architected cleanly so future phases can add English and additional currencies (USD, VES) in any combination without rewriting Phase 1."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Browse, Filter, and Search the Menu (Priority: P1)

A customer visits Alon's Bakery on their phone or desktop to explore Venezuelan food, desserts, drinks, and combos. They view the menu in Spanish with prices in Argentine Pesos (`ARS`), filter items by category (Postres, Salados, Bebidas, Combos), and search by name or keyword to quickly find what they want.

**Why this priority**: Customers cannot place an order without first discovering products. A fast, mobile-first menu with search and category filters is the core storefront experience.

**Independent Test**: Open the storefront on a 360px mobile viewport and a desktop viewport, browse seeded Venezuelan items across all four categories (Desserts, Savory, Drinks, Combos), filter by each category, and search by keyword (e.g., "quesillo", "tequeños", "combo", or "cachitos"). Confirm matching items display accurately and empty searches show a helpful Spanish message.

**Acceptance Scenarios**:

1. **Given** the store catalog contains products across Desserts (`Postres`), Savory (`Salados`), Drinks (`Bebidas`), and Combos (`Combos`), **When** a customer opens the storefront, **Then** they see products displayed in a mobile-first layout with image, name, category badge, price formatted in `ARS`, and an add-to-cart action.
2. **Given** the customer is viewing the menu, **When** they select a category filter (`Postres`, `Salados`, `Bebidas`, or `Combos`), **Then** only products in that category are shown, and selecting `Todos` restores the full list.
3. **Given** the customer enters text into the search box, **When** the query matches a product's name or description (case-insensitive and tolerant of Spanish accents), **Then** matching products are displayed immediately; when nothing matches, a clear empty-state message in Spanish and a reset action are shown.
4. **Given** a customer combines a category filter and a search term, **When** results update, **Then** only products matching both criteria are shown.

---

### User Story 2 - View Product and Combo Details (Priority: P1)

A customer taps a product or combo card to inspect it more closely before ordering. They see a larger photo, full description (including what items and drinks are included in a combo), category, price in `ARS`, availability status, and a quantity selector to add one or more units directly to the cart.

**Why this priority**: Food, dessert, and combo buyers need clear descriptions (portions, flavors, fillings, and combo contents) before committing to an order.

**Independent Test**: Select both a standard product and a combo item from the menu, verify full details appear cleanly in Spanish with `ARS` pricing, choose a quantity of 2, add to cart, and confirm the cart count increases by 2.

**Acceptance Scenarios**:

1. **Given** a customer taps a product or combo on the menu, **When** the detail view opens, **Then** it displays the image, full name and description, category label, formatted `ARS` price, and availability status.
2. **Given** the item is available, **When** the customer chooses a quantity (default 1, minimum 1) and taps "Agregar al carrito", **Then** the item and quantity are added to the shopping cart and clear visual feedback is shown.
3. **Given** an item is marked unavailable (sold out), **When** the customer views it, **Then** it clearly displays "Agotado" and prevents adding it to the cart.

---

### User Story 3 - Manage Shopping Cart (Priority: P1)

A customer collects multiple Venezuelan products and combos, reviews their selections in a cart drawer, adjusts quantities or removes items, and sees accurate itemized subtotals and the overall total in `ARS` before checking out.

**Why this priority**: Customers frequently combine individual items and combos in one order and need effortless cart editing on mobile screens.

**Independent Test**: Add two different items (e.g., a dessert and a combo) to the cart, open the cart drawer, increment one item, decrement/remove another, reload the page, and verify items, quantities, and `ARS` totals remain accurate.

**Acceptance Scenarios**:

1. **Given** the customer has added at least one item to the cart, **When** they browse the menu on mobile, **Then** a persistent cart indicator displays the total item count and current subtotal in `ARS`.
2. **Given** the customer opens the cart drawer, **When** they increase or decrease an item's quantity, **Then** the line subtotal and cart total update immediately; reducing quantity to 0 (or tapping Remove) removes the item from the cart.
3. **Given** the customer has items in their cart, **When** they refresh or reopen the browser tab, **Then** their cart contents and quantities are restored.
4. **Given** the cart is empty, **When** the customer opens the cart drawer, **Then** a friendly empty-cart message in Spanish is shown and the checkout action is disabled.

---

### User Story 4 - Manual Checkout & WhatsApp Order Message (Priority: P1)

When ready to buy, the customer opens checkout, enters their name, phone number, and an optional delivery/pickup note, and submits the order. The system verifies every item against the store catalog, computes authoritative prices and totals in `ARS`, saves the order with a unique Order ID, and presents a ready-to-send WhatsApp link plus a copyable formatted Spanish order message.

**Why this priority**: WhatsApp manual checkout is how Phase 1 completes real customer orders without requiring an online payment gateway yet.

**Independent Test**: With items in the cart, fill out the customer name and phone number, submit the order, verify a unique Order ID is returned with server-verified `ARS` totals, confirm the generated WhatsApp link opens a properly encoded Spanish message containing Order ID, customer details, itemized list, and total, and verify the "Copiar mensaje" button works as a fallback.

**Acceptance Scenarios**:

1. **Given** a customer has valid items in their cart, **When** they enter a valid name and phone number and submit checkout, **Then** the system creates and stores the order, assigns a unique human-readable Order ID (e.g., `AB-20261217-0001`), and displays an order confirmation screen in Spanish.
2. **Given** the order is confirmed, **When** the customer views the confirmation screen, **Then** they see the Order ID, itemized breakdown, server-calculated total in `ARS`, a primary **"Enviar pedido por WhatsApp"** button (pre-filled with the store's WhatsApp number and formatted Spanish message), and a **"Copiar mensaje"** fallback button.
3. **Given** a customer submits an empty name, invalid phone number, or empty cart, **When** checkout is submitted, **Then** the order is rejected with clear Spanish validation messages and no order is saved.
4. **Given** an item in the customer's cart became unavailable or does not exist in the catalog, **When** checkout is submitted, **Then** the system rejects the order with a clear Spanish message identifying the affected item so the customer can update their cart.
5. **Given** an order is successfully confirmed, **When** the confirmation screen is shown, **Then** the active shopping cart is cleared so the customer does not accidentally submit the same order twice.

---

### Edge Cases

- **Unavailable item in saved cart:** If a product or combo was added earlier and later marked unavailable in the catalog, checkout MUST reject the order and prompt the customer to remove that item.
- **Price tampering:** If a client sends altered or outdated prices, the server MUST ignore client-supplied prices and always compute line totals and order total from authoritative catalog prices.
- **Special characters in WhatsApp message:** Spanish accents (`ñ`, `á`, `é`, `í`, `ó`, `ú`), currency symbols (`$`), newlines, and customer notes MUST be properly URL-encoded in the WhatsApp link without breaking formatting.
- **Invalid or extreme quantities:** Quantities less than 1 or non-integer values MUST be rejected; a per-item maximum of 30 units prevents accidental typos and informs customers to contact WhatsApp for larger bulk orders.
- **Accent-insensitive search:** Searching `"tequenos"` MUST match `"Tequeños"`, `"papelon"` MUST match `"Papelón con Limón"`, and `"jamon"` MUST match `"Pan de Jamón"`.
- **Small mobile viewports:** Layouts down to 360px wide MUST have no horizontal overflow and touch targets of comfortable size for thumbs.
- **Unconfigured store phone:** Store WhatsApp number comes from environment configuration, never hardcoded in customer-facing code; if missing in server config, order generation fails cleanly with a clear server error.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST provide a catalog of Venezuelan food, desserts, drinks, and ready-to-order combos organized into four categories: `desserts` (`Postres`), `savory` (`Salados`), `drinks` (`Bebidas`), and `combos` (`Combos`).
- **FR-002**: System MUST allow customers to browse all catalog products, filter by category (including `Combos`), and search by text across product names and descriptions (case-insensitive and accent-insensitive) via a compact search input integrated into the main navigation header alongside a login icon button (ready for Phase 2 authentication) and the cart button.
- **FR-003**: System MUST provide a dedicated detail view for each individual product or combo showing image, full name, full description (including combo contents), category label, formatted price in `ARS`, and availability status.
- **FR-004**: System MUST display all customer-facing UI text in Spanish (`es`) and all prices and totals in Argentine Pesos (`ARS`) for Phase 1.
- **FR-005**: System MUST structure UI text through centralized localization dictionaries and price rendering through a dedicated currency formatter so future phases can enable English (`en`) and additional currencies (`USD`, `VES`) in any combination without rewriting Phase 1 components or order logic.
- **FR-006**: System MUST persist the user's shopping cart contents across browser reloads.
- **FR-007**: System MUST allow customers to choose a quantity (`1–30`) directly on each available product card (via `-`/`+` controls or direct numeric input) or in the product detail view, add items to the cart with immediate feedback (showing an in-cart badge on the card, auto-opening the side cart drawer on desktop viewports `>= 768px`, and showing a non-blocking toast notification with a quick "Ver carrito" action on mobile viewports `< 768px`), update quantities (`1–30`), remove items, and view live itemized subtotals and cart total in `ARS`. When a customer reaches 30 units of a product, the UI MUST display a friendly Spanish note inviting them to consult via WhatsApp for larger orders.
- **FR-007b**: All overlays (product detail modal, side cart drawer, checkout modal, and order confirmation modal) MUST stay over the current browsing position without navigating away, lock background page scroll while open, and close cleanly via the `X` button, clicking outside on the backdrop, or pressing `Escape` (plus a "Seguir comprando" action inside the cart drawer).
- **FR-008**: System MUST prevent adding unavailable items to the cart and reject checkout requests containing unavailable or non-existent items.
- **FR-009**: System MUST validate checkout customer inputs: non-empty customer name (2–100 characters), valid phone number (7–20 digits with optional leading `+`, spaces, or hyphens), optional customer notes (max 300 characters), and a non-empty list of cart items with valid quantities (1–30).
- **FR-010**: System MUST calculate all line totals and the final order total exclusively on the server using authoritative catalog prices.
- **FR-011**: System MUST generate a unique, human-readable Order ID for every valid checkout, persist the order with status `pending_whatsapp`, active currency (`ARS`), and creation timestamp, and return the complete order confirmation.
- **FR-012**: System MUST generate a formatted Spanish WhatsApp order message containing: Order ID, customer name, customer phone, optional notes (when provided), itemized product/combo list with quantities and `ARS` line totals, and the final `ARS` total, along with a properly URL-encoded `wa.me` link targeting the configured store WhatsApp number.
- **FR-013**: System MUST allow customers on the order confirmation screen to either launch WhatsApp directly or copy the formatted order message to their clipboard.
- **FR-014**: System MUST persist both the product catalog (pre-seeded with authentic Venezuelan items across all four categories, including combos) and created orders behind swappable repository boundaries so future phases can migrate to a server database and add an Admin Dashboard without rewriting Phase 1 business logic.

### Key Entities *(include if feature involves data)*

- **Category**: Represents a menu grouping (`desserts`, `savory`, `drinks`, `combos`) with display labels (`Postres`, `Salados`, `Bebidas`, `Combos`).
- **Product**: Represents a menu item or pre-built combo sold by the store. Key attributes: unique identifier (`id`), `name`, `description`, `category` (`desserts` | `savory` | `drinks` | `combos`), `price` (in `ARS` for Phase 1), `currency` (`ARS` for Phase 1), `image_url`, and `is_available`.
- **CartItem**: Represents a customer's temporary selection before checkout. Key attributes: `product_id` and `quantity` (positive integer, 1–30).
- **Order**: Represents a submitted customer order awaiting WhatsApp confirmation. Key attributes: unique `order_id`, `status` (starts as `pending_whatsapp`), `customer_name`, `customer_phone`, optional `notes`, `currency` (`ARS`), list of `OrderItem` snapshots, server-calculated `subtotal` and `total`, `created_at` timestamp, `whatsapp_message`, and `whatsapp_url`.
- **OrderItem**: Represents a point-in-time snapshot of a purchased product or combo inside an order. Key attributes: `product_id`, `product_name`, `unit_price`, `quantity`, and `line_total`.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A first-time mobile user (360px screen width) can browse the menu, filter by any of the four categories (including Combos) or search by keyword, add items to the cart, and generate a ready-to-send Spanish WhatsApp order message in under 60 seconds with zero horizontal scrolling.
- **SC-002**: 100% of checkout orders compute totals exclusively from authoritative catalog prices in `ARS`; tampered client inputs, empty carts, invalid customer details, or unavailable items are rejected with clear Spanish error feedback and zero corrupted orders saved.
- **SC-003**: Every generated WhatsApp link opens with a clean, properly encoded, human-readable Spanish message containing the Order ID, customer name, phone number, itemized list, and `ARS` total.
- **SC-004**: The seeded storefront launches ready to demo with at least 12 authentic Venezuelan items spanning all four categories (`Postres`, `Salados`, `Bebidas`, `Combos` — including examples such as 2 cachitos + drink, 2 panes de jamón, and torta quesillo combo), plus at least one unavailable item to demonstrate sold-out handling.

## Assumptions

- **Spanish & ARS only in Phase 1 (future-ready for multi-language & multi-currency):** Phase 1 ships with Spanish (`es`) UI and Argentine Pesos (`ARS`) pricing only (no visible language or currency switcher yet). UI copy and currency formatting remain centralized so future phases can introduce English (`en`) and additional currencies (`USD`, `VES` / Bolívares) in any combination without rewriting Phase 1.
- **Combos as first-class catalog items in Phase 1:** Combos (such as 2 cachitos + drink, 2 panes de jamón, or a quesillo combo) are modeled as catalog items in the `combos` category with clear descriptions of included pieces; custom build-your-own combo builders can be explored in a later phase if needed.
- **No authentication or Admin UI in Phase 1:** All storefront visitors browse and order as guests; admin login, product/combo/price management UI, and PostgreSQL migration belong to Phase 2.
- **No online payment processing in Phase 1:** Payment happens manually via WhatsApp conversation after the order message is sent; MercadoPago, receipt uploads, discount codes, and raffles belong to Phase 3.
- **Product images:** Phase 1 uses clean local static product images/artwork replaceable with real store photography so the portfolio app works reliably offline and in local development without broken external links.
- **Single store WhatsApp destination:** All Phase 1 orders route to one store WhatsApp phone number configured via environment variables.
