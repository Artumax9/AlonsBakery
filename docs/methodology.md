# Methodology: Spec-Driven Development with file-based memory

Reusable playbook for starting and running a project with Claude Code + spec-kit.
Living document: improve it whenever a session teaches something (see "Improving this file").

## 1. The three layers

| Layer | Files | Answers | Changes |
|---|---|---|---|
| Rules and memory | `CLAUDE.md`, `AGENTS.md`, `PROGRESS.md`, `CLAUDE.local.md` | How to work | See below |
| Specs (spec-kit) | `.specify/`, `.claude/skills/`, `specs/NNN-name/` | What to build | Per feature |
| Code and tests | app folders, `<app>/tests/` | The result | Only after an approved spec |

Rules and memory files:

- `CLAUDE.md`: only contains `@AGENTS.md`, so Claude Code loads the shared rules.
- `AGENTS.md`: permanent rules (stack, commands, conventions, Always / Ask first / Never).
  Agent-agnostic. Edit only with approval.
- `PROGRESS.md`: session memory (done, decisions, lessons, next steps). Max ~50 lines.
  Updated at the end of every task.
- `CLAUDE.local.md`: personal, temporary preferences. Git-ignored.

spec-kit adds:

- `.claude/skills/speckit-*`: slash commands (`/speckit-specify`, `/speckit-clarify`, ...).
- `.specify/memory/constitution.md`: non-negotiable principles every spec must respect.

## 2. Phase 0: set up a new project (once)

1. Create the base project (framework, database, dependency manager).
2. Write `AGENTS.md`, `CLAUDE.md` (`@AGENTS.md`) and an empty `PROGRESS.md` with a roadmap.
3. **Commit** before installing spec-kit, so `git diff` shows what it adds.
4. Install spec-kit with the Claude integration.
5. Run `/speckit-constitution` and ratify the project's principles.
6. Add a smoke test and CI (lint, format check, framework checks, tests).
   Keep at least one test: pytest exits with code 5 when none are collected.
7. Close the stage in `PROGRESS.md` and commit.

## 3. Phase 1: cycle per feature (one spec = one branch = one PR)

1. `/speckit-specify`: write the what and why in `specs/NNN-name/spec.md` (status: Draft).
2. `/speckit-clarify`: up to 5 targeted questions to remove ambiguity.
3. **Human approves the spec** (Draft → Approved). No feature code before this.
4. `/speckit-plan`: technical design.
5. `/speckit-tasks`: dependency-ordered task list.
6. `/speckit-analyze` (optional): consistency check across spec, plan and tasks.
7. `/speckit-implement`: TDD per task (failing test, minimal code, refactor).
8. Verify: tests, lint and format check all pass.
9. Update `PROGRESS.md`, commit (Conventional Commits), open the PR, set spec to Implemented.

## 4. Starting a new session

Open a new conversation instead of resuming a very long one. Use a prompt like:

```
Read PROGRESS.md and AGENTS.md. We are on [step / spec number].
Run [command or task]. Do not write feature code until I approve the spec.
When done, update PROGRESS.md and propose a commit (do not create it without asking).
```

To verify the real state first: ask for `git status` and `git log -5`.

## 5. How to use this file

- **Consult**: read it at the start of a project or when unsure of the next step.
- **Reuse in a new project**: copy it to `docs/methodology.md` in the new repo, then adapt
  `AGENTS.md` (stack, commands, limits) and the constitution to that project.
- **Ask Claude**: "Follow docs/methodology.md to set up this new project".

## 6. Improving this file

- After each project or feature, ask: what slowed us down? what mistake repeated?
- Add one line to the right section (a step, a prompt, a pitfall). Remove steps that proved useless.
- Keep it short and generic: project-specific decisions belong in `PROGRESS.md` or the
  constitution, not here.
- A rule that must always be enforced goes in `AGENTS.md` (with approval), not only here.
- Commit changes as `docs: update methodology (<what changed>)`.

## 7. Pitfalls learned

- Commit governance files before installing spec-kit.
- Django's default `tests.py` conflicts with a `tests/` package: delete it when creating an app.
- Personal Claude settings (`.claude/settings.local.json`, `CLAUDE.local.md`) must be git-ignored.
- Keep `PROGRESS.md` short: collapse finished stages into one "Done: ..." line.
