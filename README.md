# Alon's Bakery

Mobile-first storefront for a Venezuelan food and desserts store, built with Spec-Driven Development (SDD) and Test-Driven Development (TDD).

## Architecture

- **Backend (`backend/`):** Python + FastAPI organized into 4 strict layers (`routers`, `schemas`, `services`, `repositories`), backed by SQLite in Phase 1 (ready to swap to PostgreSQL in Phase 2) with automatic OpenAPI docs at `/docs`.
- **Frontend (`frontend/`):** React + TypeScript + Vite + Tailwind CSS, mobile-first in Spanish (`es`) with Argentine Pesos (`ARS`) in Phase 1, architected cleanly for future English (`en`) and multi-currency (`ARS`/`USD`/`VES`) combinations.

## Roadmap

- **Phase 1 (MVP):** Responsive menu with search and four categories (Postres, Salados, Bebidas, Combos), product details, shopping cart, Spanish + `ARS` storefront, SQLite storage, and manual checkout generating a formatted WhatsApp order message.
- **Phase 2:** PostgreSQL migration, user authentication (Admin vs. Guest), Admin Dashboard for catalog/price management, and multi-language/multi-currency switching (`es`/`en` + `ARS`/`USD`/`VES`).
- **Phase 3:** MercadoPago / receipt upload payments, discount codes, and customer raffles.

## Workflow & Docs

- Rules and commands: [AGENTS.md](AGENTS.md)
- Project constitution: [.specify/memory/constitution.md](.specify/memory/constitution.md)
- Methodology playbook: [docs/methodology.md](docs/methodology.md)
- Live progress: [PROGRESS.md](PROGRESS.md)
