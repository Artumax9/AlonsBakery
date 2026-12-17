# Quickstart Validation Guide: Phase 1 Storefront MVP

**Feature**: `001-phase1-storefront`
**Contracts**: [contracts/api.md](contracts/api.md) · **Data Model**: [data-model.md](data-model.md)

## 1. Prerequisites

- Python 3.10+ and `uv`
- Node.js 20+ and `npm`
- Optional `.env` copied from `.env.example` (defaults work out of the box for local dev)

## 2. Run Automated Checks

### Backend
```bash
cd backend
uv run pytest
uv run ruff check .
uv run ruff format --check .
```

### Frontend
```bash
cd frontend
npm run lint
npm run typecheck
npm test
npm run build
```

## 3. Run Locally (Full Stack)

Terminal 1 (Backend API + Swagger Docs at `http://localhost:8000/docs`):
```bash
cd backend
uv run uvicorn app.main:app --reload
```

Terminal 2 (Frontend Storefront at `http://localhost:5173`):
```bash
cd frontend
npm run dev
```

## 4. End-to-End Verification Scenarios

1. **Menu, Categories & Accent-Insensitive Search (US1):**
   - Open `http://localhost:5173` on a 360px mobile viewport and verify zero horizontal scroll.
   - Verify Spanish UI and `ARS` prices across `Todos`, `Postres`, `Salados`, `Bebidas`, and `Combos`.
   - Search `"tequenos"` (without `ñ`) and verify `"Tequeños de Queso Blanco"` appears; search `"xyz"` and verify Spanish empty state + reset button.
2. **Product & Combo Details (US2):**
   - Open a combo (e.g., `Combo 2 Cachitos + Papelón con Limón`), verify full description, choose quantity `2`, and add to cart.
   - Open the unavailable item (`Marquesa de Chocolate`) and verify `"Agotado"` state disables adding to cart.
3. **Cart Persistence & Editing (US3):**
   - Open the cart drawer, increment/decrement quantities, remove an item, reload the browser tab, and verify cart state persists.
4. **Checkout & WhatsApp Handoff (US4):**
   - Submit checkout with invalid phone → verify Spanish validation error.
   - Submit valid name, phone, and optional note → verify `201 Created`, unique `AB-YYYYMMDD-NNNN` Order ID, server-computed `ARS` total, pre-filled `https://wa.me/...` button, working "Copiar mensaje" button, and cleared cart.
5. **OpenAPI Documentation:**
   - Open `http://localhost:8000/docs` and verify all `/api/v1` endpoints, request schemas, and responses appear cleanly.
