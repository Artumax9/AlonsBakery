# AGENTS.md — Alon's Bakery

Portfolio-grade storefront for a Venezuelan food and desserts store, built with a decoupled FastAPI backend and a mobile-first React + TypeScript frontend.

## Stack and commands

- Backend: Python 3.10+ / FastAPI / SQLite (Phase 1; PostgreSQL in Phase 2) / `uv`
- Frontend: React / TypeScript / Vite / Tailwind CSS / `npm`
- Config from `.env` (never committed; see `.env.example`)
- Tests: `pytest` (backend), `vitest` (frontend) · Lint/format: `ruff` (backend), `eslint` + `tsc` (frontend)

| Task | Command |
|---|---|
| Run backend | `cd backend && uv run uvicorn app.main:app --reload` |
| Run frontend | `cd frontend && npm run dev` |
| Backend tests | `cd backend && uv run pytest` |
| Frontend tests | `cd frontend && npm test` |
| Backend lint | `cd backend && uv run ruff check .` |
| Backend format | `cd backend && uv run ruff format --check .` |
| Frontend lint & typecheck | `cd frontend && npm run lint && npm run typecheck` |
| Frontend build | `cd frontend && npm run build` |

## Conventions

- File names, code, comments, docs, and commits in English.
- UI text in Phase 1 is Spanish (`es`) with Argentine Pesos (`ARS`), structured via centralized copy dictionaries and currency formatting so future phases can support `en` and `ARS`/`USD`/`VES` in any combination without rewriting Phase 1.
- Spec-Driven Development: no feature code without an approved spec in `specs/NNN-name/`
  (status: Draft → Approved → Implemented). See `docs/methodology.md`.
- TDD: write a failing test first, then the minimal code, then refactor.
- Backend MUST keep strict 4-layer separation: `routers` (HTTP only) → `schemas` (Pydantic DTOs) → `services` (business logic) → `repositories` (data access behind abstract interfaces).
- One spec = one branch = one PR. Commit messages follow Conventional Commits.
- Setup, CI, config, and dependency chores do not need a spec (use a `chore:` commit),
  but still follow "Ask first".

## Progress

- At the start of a session, read `PROGRESS.md`.
- Update `PROGRESS.md` at the end of every task: tick what was done, add what is pending,
  and record any decision or mistake worth remembering.
- Keep it under ~50 lines; history lives in git and in each spec's status.
  When a stage is finished: collapse its ticked items into one "Done: …" line, remove
  lessons, questions, and next steps that no longer guide decisions, then propose a commit.
- If something becomes a permanent rule, propose moving it here (never edit AGENTS.md without
  approval).
- Never store secrets, tokens, or personal data in it.

## Limits

✅ Always
- Write a failing test before the code.
- Run tests, lint, typecheck, and format checks before saying a task is done.

⚠ Ask first
- Adding a dependency.
- Changing the schema of existing data.
- Deleting files.
- Anything that touches production or costs money.
- Creating commits or PRs.

🚫 Never
- Commit `.env` or secrets.
- Edit a migration that is already pushed to the main branch or applied in production.
- Delete or weaken a test to make it pass.
- Write feature code without an approved spec.
- Run destructive commands against production.
- Trust client-sent prices or totals (always compute prices and totals server-side).
- Put SQL or storage access directly inside routers or services (always use repository interfaces).
