<!--
Sync Impact Report
- Version change: 0.0.0 -> 1.0.0 (initial ratification for Alon's Bakery)
- Modified principles:
  - Kept: I. Test-First (NON-NEGOTIABLE), II. Simple over Clever, III. Secure by Default
  - Replaced placeholder IV -> IV. Strict Four-Layer Backend Separation
- Added sections:
  - Principle V. Mobile-First, Flexible Localization & Multi-Currency
  - Architecture & Stack Constraints
  - Development Workflow & Quality Gates
- Removed sections: None
- Follow-up TODOs: None (remove this HTML comment before committing, if desired)
-->
# Alon's Bakery Constitution

## Core Principles

### I. Test-First (NON-NEGOTIABLE)
Every acceptance criterion MUST have a failing automated test before any feature implementation code is written for it. Red-Green-Refactor is mandatory across backend and frontend tasks.
Rationale: Tests are the executable form of the specification and the only objective proof that a feature works and remains safe during future phases.

### II. Simple over Clever
Prefer plain, explicit, readable code over premature abstractions. A new third-party dependency MUST NOT be added without a clear need and explicit owner approval.
Rationale: Simple code is faster to review, easier to debug, and cheaper to evolve from Phase 1 into Phases 2 and 3.

### III. Secure by Default
Secrets and environment-specific configuration MUST come from `.env` (never committed). Personal customer data MUST be limited to what is strictly required for order fulfillment. Product prices and order totals MUST always be calculated server-side from authoritative catalog data.
Rationale: Security mistakes and client-side price tampering are costly and erode trust.

### IV. Strict Four-Layer Backend Separation
The FastAPI backend MUST be cleanly separated into four layers with one-way dependencies:
- **Routers**: HTTP transport, status codes, and dependency injection only; zero business logic and zero direct database access.
- **Schemas**: Pydantic request/response contracts and OpenAPI documentation models.
- **Services**: All domain and business rules (filtering, pricing, order ID generation, WhatsApp formatting); MUST depend only on abstract repository interfaces.
- **Repositories**: Data persistence details behind abstract interfaces (`Protocol` or `ABC`), allowing SQLite in Phase 1 to be replaced by PostgreSQL in Phase 2 without rewriting services or routers.
Rationale: Low coupling and high cohesion keep unit tests fast and protect Phase 1 code from rewrites during future phases.

### V. Mobile-First & Extensible Localization/Currency Architecture
All customer-facing screens MUST be designed mobile-first (starting at 360px viewport width) and scale responsively to desktop. Phase 1 ships in Spanish (`es`) with Argentine Pesos (`ARS`), while keeping all UI copy in centralized localization dictionaries and all monetary rendering/storage currency-aware so future phases can enable English (`en`) and additional currencies (`USD`, `VES`) in any combination without rewriting Phase 1.
Rationale: Keeping Phase 1 focused delivers a clean MVP faster while preserving a low-friction path for Venezuelan and Argentine customers paying in `ARS`, `USD`, or `VES`.

## Architecture & Stack Constraints

- **Backend**: Python 3.10+, FastAPI, SQLite (Phase 1) via Repository interfaces, `uv`, `ruff`, `pytest`. Public API routes MUST be versioned under `/api/v1` and expose clean OpenAPI documentation at `/docs`.
- **Frontend**: React, TypeScript, Vite, Tailwind CSS, Vitest, Testing Library, ESLint. API calls MUST live in a dedicated `src/api/` layer separate from UI components.
- **Code & Documentation Language**: Code, file names, comments, specs, and commits MUST be in English. Storefront UI copy MUST be driven by localization dictionaries (never hardcoded in components).

## Development Workflow & Quality Gates

- **Spec-First Gate**: No feature code may be written until its specification in `specs/NNN-name/spec.md` is approved by the project owner (`Draft` → `Approved`).
- **Constitution Check**: Every implementation plan (`plan.md`) MUST pass a check against all five Core Principles; any deviation requires documented justification.
- **Verification Gate**: All tests, linters, typechecks, and format checks MUST pass before marking a task done or proposing a commit.
- **Operational Guardrails**: See `AGENTS.md` for day-to-day commands, session memory (`PROGRESS.md`), and "Ask first / Never" rules.

## Governance

This constitution supersedes ad-hoc practices across all specs, plans, and implementations. Amendments require project owner approval and a semantic version bump: MAJOR when a principle is removed or incompatibly redefined, MINOR when a principle or section is added, and PATCH for clarifications or wording edits.

**Version**: 1.0.0 | **Ratified**: 2026-12-17 | **Last Amended**: 2026-12-17
