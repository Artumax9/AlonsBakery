# Feature Specification: Storefront Accessibility Redesign, Header Account Menu & Product Detail Carousel

**Feature Branch**: `003-storefront-ux-product-detail`

**Created**: 2026-12-18

**Status**: Implemented

**Input**: User description: "Storefront accessibility and design upgrade in Spanish (es) and Argentine Pesos (ARS): replace low-contrast/non-colorblind-friendly colors and small text with a professional, high-contrast, colorblind-safe visual system and larger readable typography; upgrade the header with a clean, recognizable shopping cart icon and show the logged-in user's name as a dropdown submenu containing 'Mis pedidos', 'Panel Admin' (when admin), and 'Cerrar sesión'; remove click-to-open-modal on product cards, show a quick preview on hover over product images (with a clean touchscreen fallback where tapping opens the product page plus an optional quick-preview icon), navigate on click to a dedicated shareable product detail page featuring an interactive image carousel, support full-stack multi-image upload and gallery management per product in the Admin Dashboard, improve the pending WhatsApp order flow (resume/copy WhatsApp message and customer self-cancel in 'Mis pedidos', clearer status explanations, and Admin quick WhatsApp reply), and ensure all login/registration/validation error messages are always displayed in clear Spanish."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Accessible, Colorblind-Safe Storefront Design & Readability (Priority: P1)

A customer with color-vision deficiency (or anyone browsing on mobile or desktop) visits Alon's Bakery and can immediately read every product name, description, price in Argentine Pesos (`ARS`), availability label, and call-to-action button without squinting or struggling to tell colors apart. Status indicators, active filters, and buttons use strong light-vs-dark contrast paired with distinct icons, borders, and clear Spanish labels rather than relying on color differences alone.

**Why this priority**: Poor contrast, colorblind-unfriendly palettes, and small typography block basic usability on every screen. Fixing visual accessibility and hierarchy establishes a professional, readable foundation for all other storefront features.

**Independent Test**: Open the storefront on mobile (360px wide) and desktop viewports, verify every text element, button, badge, and status indicator meets high contrast standards, confirm body copy and prices are comfortably legible without zooming, verify status badges remain distinguishable in grayscale/colorblind simulation through icons and labels, and navigate primary controls via keyboard with clearly visible focus indicators.

**Acceptance Scenarios**:

1. **Given** a visitor opens the storefront catalog on mobile or desktop, **When** they scan the hero banner, category tabs, search bar, and product cards, **Then** body text, product descriptions, prices, and action buttons are rendered at comfortably legible sizes with strong foreground-to-background contrast (at least WCAG AA, targeting AAA for primary text and prices).
2. **Given** a visitor with red-green or blue-yellow color-vision deficiency views product availability, cart confirmation feedback, error alerts, or order statuses, **When** those states appear, **Then** every state is clearly identifiable through a combination of high luminance contrast, a distinct icon or border treatment, and an explicit Spanish text label—never by color alone.
3. **Given** a visitor navigates the storefront using a keyboard, **When** they tab through header actions, category tabs, product cards, quantity steppers, and overlays, **Then** every interactive control displays a clear, high-contrast focus ring and allows skipping directly to main content.
4. **Given** a visitor prefers reduced motion at the operating-system level, **When** they interact with cards, menus, previews, or carousels, **Then** non-essential animations and transitions are minimized or disabled while all state changes remain instant and clear.

---

### User Story 2 - Upgraded Header with Friendly Cart Icon & Logged-In Account Submenu (Priority: P1)

A visitor sees a clean, polished navigation bar with a clearly recognizable shopping cart button displaying the current item count. When the customer or administrator signs in, the header displays their name as an interactive account menu trigger; opening that submenu gives direct access to **"Mis pedidos"**, **"Panel Admin"** (for administrators only), and **"Cerrar sesión"**.

**Why this priority**: Displaying the signed-in user's name gives immediate reassurance that login succeeded, reduces header clutter on smaller screens, and organizes account actions into a familiar, professional e-commerce pattern.

**Independent Test**: View the header while logged out (verify the shopping cart button and login button), sign in as a customer (verify the user's name appears, open the submenu to see **"Mis pedidos"** and **"Cerrar sesión"** without **"Panel Admin"**), and sign in as an administrator (verify **"Panel Admin"** also appears in the submenu and opens the Admin Dashboard).

**Acceptance Scenarios**:

1. **Given** any visitor (guest or logged-in) views the storefront header on mobile or desktop, **When** they look at the cart action, **Then** they see a polished, high-contrast shopping cart icon with a clearly readable item-count badge that updates immediately as items are added or removed.
2. **Given** a customer is signed in, **When** they view the header, **Then** their account name is displayed on the account menu button instead of separate standalone icon buttons for orders and logout.
3. **Given** a signed-in customer activates their name menu button (by click, tap, or keyboard), **When** the submenu opens, **Then** it displays **"Mis pedidos"** and **"Cerrar sesión"** (and does not show **"Panel Admin"**); selecting **"Mis pedidos"** opens their order history and closes the submenu.
4. **Given** a signed-in administrator activates their name menu button, **When** the submenu opens, **Then** it displays **"Panel Admin"**, **"Mis pedidos"**, and **"Cerrar sesión"**; selecting **"Panel Admin"** opens the Admin Dashboard and closes the submenu.
5. **Given** the account submenu is open, **When** the user clicks outside the menu, presses `Escape`, or selects an action, **Then** the submenu closes cleanly and returns focus appropriately.

---

### User Story 3 - Dedicated Product Detail Page with Interactive Image Carousel (Priority: P1)

A customer browsing the catalog clicks or taps a product's image or title and is navigated to a dedicated, shareable product detail page for that item instead of seeing a popup modal. On that page, they can browse all photos of the product using an interactive image carousel, read the full Spanish description, inspect the `ARS` price and availability, choose a quantity (1–30), add the item to their cart, and return smoothly to the menu.

**Why this priority**: Dedicated product pages provide a cleaner shopping experience, allow customers to share direct links to specific desserts or combos, support multi-photo browsing without cramped modal dimensions, and work seamlessly with browser Back/Forward navigation.

**Independent Test**: Click a product image from the catalog, confirm navigation to its dedicated URL with a working browser Back button and **"Volver al menú"** link, cycle through multiple images in the carousel via arrows, thumbnails, keyboard, and touch swipe, add a chosen quantity to the cart, and verify the cart updates while preserving session state.

**Acceptance Scenarios**:

1. **Given** a customer is viewing the storefront catalog, **When** they click or tap a product image or product title, **Then** they navigate to that product's dedicated detail page (no detail modal opens on top of the grid), and the page URL uniquely identifies that product.
2. **Given** a customer opens a product detail page directly via its URL (or reloads the page), **When** the page loads, **Then** the product's full information (name, category, full description, `ARS` price, availability, and image gallery) is displayed inside the storefront layout with the header, cart, and account state intact.
3. **Given** a product has multiple images, **When** the customer interacts with the image carousel, **Then** they can switch images using previous/next controls, selectable thumbnails or slide indicators, left/right keyboard arrow keys, and horizontal swipe gestures on touchscreens, with a clear indicator of the active slide.
4. **Given** a product has only one image, **When** the customer views its detail page, **Then** the single image displays cleanly without unnecessary carousel navigation arrows or broken controls.
5. **Given** a customer is on an available product's detail page, **When** they select a quantity between 1 and 30 and click **"Agregar al carrito"**, **Then** the item and quantity are added to the shopping cart using the existing responsive cart feedback (cart drawer on desktop, toast notification on mobile).
6. **Given** a visitor navigates to a product URL that does not exist or has been soft-deleted, **When** the page loads, **Then** a clear Spanish not-found message is shown with a prominent button to return to the menu.

---

### User Story 4 - Hover Quick Preview on Desktop & Clean Mobile Fallback (Priority: P2)

A desktop shopper moving their cursor over a product image gets a fast, non-intrusive quick preview showing a larger photo, full description, category, and `ARS` price without leaving the catalog grid, while clicking the image still takes them to the full product detail page. A mobile touchscreen shopper taps the image or title to open the product detail page directly, and can optionally tap a small **"Vista rápida"** preview icon on the card to open a clean quick-preview sheet without losing their scroll position.

**Why this priority**: Quick previews make catalog browsing faster without bringing back the old click-to-modal trap, while respecting how touchscreens actually work so mobile users never encounter stuck hover overlays.

**Independent Test**: On a desktop pointer device, hover over a product image and verify the quick preview appears after a brief delay and dismisses on mouse leave or `Escape`, while clicking navigates to the product detail page. On a touch viewport, verify hovering does not get stuck, tapping the image navigates to the product detail page, and tapping the **"Vista rápida"** icon opens a dismissible quick-preview sheet with a link to the full product page.

**Acceptance Scenarios**:

1. **Given** a shopper on a hover-capable desktop device moves their pointer over a product card image, **When** the pointer rests briefly on the image (to prevent accidental flashes while scrolling), **Then** a quick-preview overlay appears showing a larger product image, category, full Spanish description, `ARS` price, availability status, and a clear cue that clicking opens the full product page.
2. **Given** the desktop hover quick preview is visible, **When** the pointer moves away from the preview trigger or the user presses `Escape`, **Then** the preview closes immediately and smoothly.
3. **Given** a shopper on a hover-capable desktop device clicks the product image (whether before or while the hover preview is open), **When** the click occurs, **Then** the preview closes and the shopper navigates directly to the dedicated product detail page.
4. **Given** a shopper on a mobile touchscreen taps a product image or title, **When** the tap occurs, **Then** they navigate directly to the dedicated product detail page without any stuck hover state.
5. **Given** a shopper on a mobile touchscreen wants a quick glance without leaving the catalog, **When** they tap the dedicated **"Vista rápida"** icon button on the product card image, **Then** a clean, dismissible quick-preview bottom sheet opens with the full description, price, and a clear button to open the full product detail page.

---

### User Story 5 - Full-Stack Multi-Image Gallery Management in Admin Dashboard (Priority: P2)

An administrator opens the Admin Dashboard to create or edit a product and can upload multiple photos for that product, preview the gallery list, reorder images or choose which photo is the primary catalog cover image, and remove unwanted photos. Saved gallery changes persist across restarts and immediately appear in the storefront catalog (primary image) and on the product's detail page carousel (full ordered gallery).

**Why this priority**: The product detail carousel delivers real value only when the store owner can easily upload and curate multiple photos per dessert, savory item, drink, or combo from the Admin Dashboard.

**Independent Test**: Sign in as admin, edit an existing product, upload two additional photos alongside its existing cover photo, promote one of the new photos to primary (position 1), save, reload the storefront, verify the catalog card shows the new primary photo and the product detail page carousel displays all 3 photos in the saved order; then remove one photo and confirm the carousel updates to 2 photos.

**Acceptance Scenarios**:

1. **Given** an administrator opens the product creation or edit form in the Admin Dashboard, **When** they upload one or more valid images (JPG, PNG, WebP within the existing 5 MB limit per image), **Then** each uploaded image is validated, stored, and added to the product's gallery list with a visible thumbnail preview.
2. **Given** a product has multiple images in the Admin form, **When** the administrator reorders images (e.g., moves an image up/down or sets an image as the primary cover photo) and saves, **Then** the first image becomes the product's primary cover image shown on catalog cards, and all images are persisted in that exact order for the detail page carousel.
3. **Given** a product has multiple images in the Admin form, **When** the administrator removes an image from the gallery and saves, **Then** the removed image no longer appears in the product's gallery, while at least one cover image remains required for every product.
4. **Given** an existing product was created before multi-image support existed (having only a single legacy image), **When** the storefront or Admin Dashboard loads that product, **Then** its existing single image seamlessly serves as its primary image and single-item gallery with zero data loss or broken links.

---

### User Story 6 - Resumable WhatsApp Order Flow, Customer Self-Cancel & Spanish Auth Errors (Priority: P1)

A logged-in customer who created an order but closed the confirmation dialog (or couldn't complete sending the WhatsApp message right away) opens **"Mis pedidos"**, clearly understands the current order state, and can immediately tap **"Enviar por WhatsApp"** or **"Copiar mensaje"** to finish sending it, or cancel the order themselves while it is still pending WhatsApp confirmation. Likewise, any error during sign-in or account creation (invalid email, short password, wrong credentials, duplicate email) is always shown in clear, helpful Spanish—never raw English technical text. On the store side, the administrator can also open a direct WhatsApp reply to the customer from **Panel Admin → Pedidos** before advancing the order status.

**Why this priority**: Customers who lose the checkout confirmation popup currently have no path to finish sending their pending WhatsApp order, and English validation errors break trust in a Spanish storefront.

**Independent Test**: Place an order as a logged-in customer, close the confirmation dialog, open **"Mis pedidos"**, confirm the pending order displays a clear status explanation, **"Enviar por WhatsApp"** (pointing to the store's current WhatsApp number), **"Copiar mensaje"**, and **"Cancelar pedido"** (with confirmation); test canceling it and verifying it moves to **"Cancelado"** and hides pending actions; also attempt invalid email/short password/wrong credentials in the auth form and confirm every displayed error message is in clear Spanish.

**Acceptance Scenarios**:

1. **Given** a logged-in customer has an order in status **"Pendiente WhatsApp"**, **When** they open **"Mis pedidos"**, **Then** the order card shows a clear Spanish explanation of the next step, a prominent **"Enviar por WhatsApp"** link (using the store's current active WhatsApp phone number), and a **"Copiar mensaje"** button.
2. **Given** a logged-in customer has an order in status **"Pendiente WhatsApp"**, **When** they click **"Cancelar pedido"** and confirm the cancellation prompt, **Then** the order status changes to **"Cancelado"**, the pending WhatsApp/cancel actions disappear, and the updated status persists after reload.
3. **Given** an order has already been confirmed, put in preparation, completed, or cancelled by the store, **When** the customer views it in **"Mis pedidos"**, **Then** the self-cancel and pending WhatsApp actions are not offered and the customer sees a clear Spanish description of the order's current stage.
4. **Given** an administrator views an order in **Panel Admin → Pedidos**, **When** they want to confirm details with the customer, **Then** they can use a direct **"Responder por WhatsApp"** link to the customer's phone alongside the manual status selector.
5. **Given** a visitor submits invalid input or wrong credentials in the sign-in or registration form (e.g., malformed email, password shorter than 8 characters, missing required field, wrong password, or already-registered email), **When** an error occurs, **Then** every error message shown in the interface is written in clear, natural Spanish with guidance on how to fix it.

---

### Edge Cases

- **Long customer names in the header**: A customer with a very long full name (up to 100 characters) must not break header alignment or push the shopping cart button off-screen on 360px mobile viewports; the trigger truncates cleanly with an ellipsis while keeping the full name readable inside the open submenu.
- **Fast cursor movement across the catalog grid**: Moving the mouse quickly across multiple product cards must not cause overlapping or flashing hover previews; only one quick preview may be visible at a time, and leaving cancels pending timers.
- **Opening product links in a new tab**: Right-clicking or Ctrl/Cmd-clicking a product image or title must work like a standard link and open the dedicated product detail page cleanly.
- **Maximum gallery images per product**: Uploading excessive images for a single product must be bounded (up to 8 images per product) with a clear Spanish message if the limit is reached.
- **Invalid or oversized image upload in multi-image mode**: Rejecting an invalid file type or file larger than 5 MB must display a clear Spanish error message without discarding already-added valid gallery images in the form.
- **Removing the last remaining product image**: The Admin form must prevent saving a product with zero images and clearly inform the administrator that at least one product image is required.
- **Unavailable / sold-out products on the detail page**: Visiting a sold-out product's detail page must still show its gallery and description clearly, while disabling the add-to-cart action and showing an accessible sold-out notice with icon and text.
- **Preserving catalog and cart continuity**: Adding an item on the product detail page, refreshing the page, or returning to the menu must preserve cart contents and authenticated user state.
- **Canceling another user's order or a non-pending order**: Attempting to cancel an order belonging to another account or an order already confirmed/preparing/completed/cancelled must be rejected with a clear Spanish error message.
- **Store WhatsApp number updated after an order was created**: Re-opening **"Enviar por WhatsApp"** on an older `Pendiente WhatsApp` order must target the store's currently configured WhatsApp number so customers never message an outdated or placeholder number.
- **Server-side validation failures in auth or forms**: Even when browser HTML validation is bypassed or an invalid payload reaches the server directly, the server must return Spanish error messages rather than raw English validation text.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001 (Venezuelan Colorblind-Safe Palette & Contrast)**: The storefront visual system MUST express Alon's Bakery's Venezuelan identity (using accessible flag-inspired royal blue, deep Vinotinto burgundy, and golden-yellow highlights paired strictly with high-contrast dark surfaces/ink) while meeting WCAG 2.1 AA contrast ratios across all text, borders, inputs, badges, and buttons (minimum 4.5:1 normal text, 3:1 UI controls; targeting 7:1+ for primary text and `ARS` prices) and never relying on color alone.
- **FR-001b (Storefront Hero Showcase Carousel)**: The storefront hero area MUST function as an interactive carousel with previous/next arrow controls, slide indicators, keyboard arrow navigation, and touch swipe support—opening on the main *"Repostería y sabores artesanales de Venezuela y Argentina"* message and letting visitors browse additional informational/promotional slides (populated with clean visual placeholders ready for real bakery photos).
- **FR-002 (Legible Typography Scale)**: All storefront body copy, card descriptions, form labels, navigation controls, and `ARS` prices MUST use comfortably readable sizes (base body text at least 16px on standard screens, clear heading hierarchy, tabular numerals for prices and quantities, and comfortable line lengths).
- **FR-003 (Keyboard, Focus & Reduced Motion)**: Every interactive element MUST expose a visible high-contrast focus indicator when navigated via keyboard, the layout MUST include a skip-to-main-content link and semantic headings/landmarks, and non-essential motion MUST respect the user's reduced-motion preference.
- **FR-004 (Upgraded Shopping Cart Button)**: The header MUST display a clearly recognizable shopping cart icon paired with an accessible, high-contrast item-count badge and clear Spanish label/accessible name (`Ver carrito`).
- **FR-005 (Logged-In Account Submenu)**: When a user is authenticated, the header MUST display their name on an interactive account menu button. Activating it MUST open an accessible dropdown submenu containing **"Mis pedidos"** and **"Cerrar sesión"**, plus **"Panel Admin"** exclusively when the user has the `admin` role. The submenu MUST close on outside click, `Escape`, or action selection.
- **FR-006 (Remove Click-to-Modal Behavior)**: Clicking or tapping a product card's image or title MUST NOT open the legacy product detail modal; instead, it MUST navigate via a standard link to that product's dedicated detail page.
- **FR-007 (Desktop Netflix-Style In-Place Hover Preview)**: On pointer devices that support hover, hovering over a product card image (after a brief debounce delay) MUST smoothly enlarge the card/image in place (Netflix-style) and reveal the expanded full description, availability status, photo count, and click-through cue directly inside the card rather than rendering a duplicate card underneath. The expanded hover state MUST reset cleanly on pointer leave, `Escape`, or navigation.
- **FR-008 (Mobile Touchscreen Quick Preview Fallback)**: On touchscreens, tapping a product card image or title MUST navigate directly to the product detail page without triggering stuck hover states. A dedicated, accessible **"Vista rápida"** icon button on each product card MUST allow touchscreen (and keyboard) users to open a dismissible quick-preview sheet containing a direct link to the full product page.
- **FR-009 (Dedicated Product Detail Page & Shareable URLs)**: Each active product MUST have its own dedicated, bookmarkable page URL that supports direct entry, page refresh, browser Back/Forward navigation, and an explicit **"Volver al menú"** navigation action while keeping the shared header, cart, and authentication session intact.
- **FR-010 (Product Detail Page Actions & Not-Found State)**: The product detail page MUST display the product's name, category, full Spanish description, `ARS` price, availability state, quantity selector (1–30), and **"Agregar al carrito"** action (disabled with an accessible notice when unavailable). Non-existent or soft-deleted product URLs MUST render a clear Spanish not-found view with a return-to-menu link.
- **FR-011 (Interactive Image Carousel)**: The product detail page MUST include an image carousel supporting: displaying the full ordered gallery, previous/next navigation buttons, selectable thumbnail or slide indicators, active slide position feedback (e.g., `1 / 3`), keyboard Left/Right arrow navigation, and touch swipe gestures. When a product has only one image, redundant carousel navigation controls MUST be hidden cleanly.
- **FR-012 (Persistent Multi-Image Product Gallery)**: The system MUST persist an ordered collection of up to 8 images per product, preserving the first image as the product's primary cover image so existing catalog cards and order flows remain fully backwards-compatible with single-image products.
- **FR-013 (Admin Multi-Image Upload & Management)**: The Admin Dashboard product form MUST allow administrators to upload additional valid images (JPG, PNG, WebP up to 5 MB each, up to 8 images per product), preview all gallery images, reorder images (including promoting any image to primary cover), and remove individual images while requiring at least one image per product.
- **FR-014 (Spanish & ARS Continuity)**: All new and updated customer-facing and admin UI strings MUST remain in Spanish (`es`) via the centralized copy dictionary, and all prices MUST remain formatted in Argentine Pesos (`ARS`) without breaking existing Phase 1 or Phase 2 flows (catalog search/filter/pagination, cart, WhatsApp checkout, authentication, **"Mis pedidos"**, and Admin soft-delete/restore/orders).
- **FR-015 (Resume Pending WhatsApp Orders in "Mis pedidos")**: Orders in **"Pendiente WhatsApp"** status inside **"Mis pedidos"** MUST display a clear Spanish next-step explanation, an **"Enviar por WhatsApp"** action targeting the store's currently configured WhatsApp phone number, and a **"Copiar mensaje"** action.
- **FR-016 (Customer Self-Cancel for Pending Orders)**: Authenticated customers MUST be able to cancel their own order—with a confirmation step—exclusively while its status is **"Pendiente WhatsApp"**. Attempting to cancel someone else's order or an order in any other status MUST be denied with a clear Spanish error.
- **FR-017 (Order Progress Clarity & Admin WhatsApp Reply)**: Every order status in **"Mis pedidos"** and **Panel Admin → Pedidos** MUST display an accessible icon-paired Spanish badge and concise customer-facing explanation of what that status means, and **Panel Admin → Pedidos** MUST provide a direct **"Responder por WhatsApp"** link to the customer's phone number.
- **FR-018 (100% Spanish Auth & Validation Errors)**: All authentication and request validation error messages—both client-side and server-side—MUST be returned and displayed in clear, natural Spanish (e.g., invalid email format, short password, missing field, wrong credentials, duplicate email), never exposing raw English validation messages.

### Key Entities *(include if feature involves data)*

- **Product**: Existing catalog item (name, description, category, `ARS` price, availability, primary cover image, soft-delete state), now associated with an ordered gallery of one or more product images.
- **Product Image**: A single visual asset belonging to a Product, with an image location/URL, display position (starting at 0 for the primary cover image), optional descriptive alt text fallback, and creation timestamp.
- **User Account Menu**: Header navigation state representing an authenticated customer or administrator, exposing their display name and role-filtered account actions (**"Panel Admin"**, **"Mis pedidos"**, **"Cerrar sesión"**).

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100% of storefront text elements, status badges, and interactive buttons meet or exceed WCAG 2.1 AA contrast standards (≥ 4.5:1 normal text, ≥ 3:1 UI components), and zero status indicators depend solely on color to communicate meaning.
- **SC-002**: Storefront body copy and product prices are comfortably readable at 100% zoom across both 360px mobile screens and desktop screens without horizontal overflow.
- **SC-003**: Signed-in users can recognize their active account name in the header immediately and reach **"Mis pedidos"**, **"Panel Admin"** (if admin), or **"Cerrar sesión"** in 2 interactions (open menu → select item).
- **SC-004**: Desktop shoppers can preview a product by hovering over its image without leaving the catalog, and click the image to reach the dedicated product detail page in 1 click; mobile shoppers reach the product detail page in 1 tap with zero stuck hover popups.
- **SC-005**: Shoppers on a multi-image product detail page can browse every gallery photo using clicks/taps, thumbnails, swipe gestures, or keyboard arrows, and add the product to their cart without losing cart or login state.
- **SC-006**: Administrators can upload, reorder, set primary, and remove multiple images (up to 8 per product) in the Admin Dashboard, and changes appear accurately on both the catalog grid and product detail carousel after page refresh.
- **SC-007**: 100% of existing Phase 1 and Phase 2 automated test scenarios (catalog, cart, WhatsApp checkout, auth, **"Mis pedidos"**, Admin CRUD/soft-delete/restore/orders) continue passing alongside new automated tests covering all new user stories.
- **SC-008**: A customer with an uncompleted **"Pendiente WhatsApp"** order can resume sending it via WhatsApp, copy its message, or cancel it with confirmation directly from **"Mis pedidos"** in under 2 clicks.
- **SC-009**: 100% of login, registration, and validation error cases display clear Spanish error messages with zero English technical validation text shown to users.

## Assumptions

- UI remains exclusively in Spanish (`es`) with Argentine Pesos (`ARS`); English localization and multi-currency remain deferred to Phase 4, and online payments/discounts/raffles remain paused for a later spec.
- Existing seeded products and any products created in Phase 2 automatically retain their existing single cover image as position 1 of the new multi-image gallery, requiring no manual re-upload.
- Image uploads continue using the existing JPG, PNG, and WebP format validation and 5 MB per-image size limit.
- Navigating to a dedicated product detail page uses standard client-side routing with shareable paths (e.g., `/products/<product-id>`), while preserving compatibility with local development and static production hosting.
- Hover quick previews on desktop are read-only previews with a clear click-through to the product detail page (full quantity/carousel interactions live on the card stepper and the dedicated product detail page to keep the hover overlay clean and easy to dismiss).
