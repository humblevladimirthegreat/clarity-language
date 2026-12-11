# Handoff: backlog-store-folders

**Status:** IN PROGRESS, 2026-12-11, phase 1 (preflight). *Decided by agent:* none.

Story `backlog-store-folders.md`, Part 4 of `backlog-store.md#part-4-folders`, epics only (user decision 1 (b)).

## Work map

- D1 (every epic in `docs/backlog/epics/<name>.md`, `ready/` and `refining/` gone): C2, by the upgrade step on `main` after the merge; the run itself moves no file. Open.
- D2 (test world: `REFINING` blocks with *epic refining*, `READY` unblocks, no file moved): C1. Open.
- D3 (`next --explain`, refinement report, runner UI read the keyword through one schema, no folder): C1. Open.
- D4 (a done story still moves to `done/` in the merge): no change; holds by `run-queue-merge.test.ts`. Open until the phase's verify.
- D5 (a new kind of upgrade step, given the main checkout, moves files and commits; the raised version): C2. Open.
- D6 (the step on a fixture: one commit, files moved, `next --explain` unchanged; a second run adds no commit): C2. Open.
- D7 (scan test: under `scripts/`, only `plan-paths.ts` names an epic folder, with the stated exemptions): C1. Open.
- D8 (docs name the new folder): C3. Open.
- D9 (`npm run verify -- --changed` passes): each cluster. Open.

## Done items that hold

none yet

## Closed files

none yet

## Clusters left

1. **C1, the keyword and the readers** (D2, D3, D7): new `scripts/lib/epic-status.ts` (the schema); `scripts/lib/plan-paths.ts` (+ test); `scripts/lib/backlog.ts` (`EpicInfo`, `epicInfo`, `finishedEpic`, `readiness`); `scripts/lib/backlog-files.ts` (`readEpicFile`, `loadFiles`, `validateFiles`, `refillChecks`); `scripts/lib/backlog-refine.ts`; `scripts/lib/backlog-doctor.ts`; `scripts/lib/backlog-standing.ts` (header comment); `scripts/backlog.ts` (`new --epic`, epic show, `close-epic`, follow-ups, `priority`); `scripts/lib/run-queue-world.ts`; `scripts/lib/run-story-watch-fakes.ts`; a new scan test; the tests these break (epics written with no **Status:** line, the old block text `epic in refining/`, `folder` fields).
2. **C2, the upgrade step** (D1, D5, D6): new `scripts/lib/backlog-epic-move.ts` (+ test, with a fixture of epics in both folders); `scripts/lib/backlog-store.ts` (a checkout step kind; the store step from 4, a no-op); `scripts/lib/backlog-store-version.json` (4 → 5); `scripts/lib/backlog-store-startup.ts` (+ test); `scripts/lib/backlog-migrate.ts` (`upgradeExisting`).
3. **C3, docs** (D8), a leaf: `docs/meta/procedures/ideas.md`, `planning.md`, `backlog.md`, `conducting.md`, `standing-epics.md`, `AGENTS.md`, `.claude/agents/auditor.md`.

## Open files

none

## Facts

- `plan-paths.ts` today: `EPICS_READY_DIR`, `EPICS_REFINING_DIR`, `EPIC_DIRS`, `epicFile(root, name)` (ready, then refining). Non-exempt code naming them: `scripts/backlog.ts`, `scripts/lib/backlog.ts`, `backlog-files.ts`, `backlog-refine.ts`, `backlog-doctor.ts`, `run-queue-world.ts`, `run-story-watch-fakes.ts`, and the comment in `backlog-standing.ts`. Exempt: tests, fixtures, `backlog-legacy.ts`, `backlog-legacy-fixture.ts`, `backlog-migrate.ts`, the upgrade step.
- Store: `UPGRADE_STEPS` in `backlog-store.ts` (steps 1 to 3), version file `scripts/lib/backlog-store-version.json` at 4; `upgradeStore` runs inside one transaction; callers `prepareStore` (`backlog-store-startup.ts`, the runner's first act) and `upgradeExisting` (`backlog-migrate.ts`, `migrate --write` by hand). `commitFiles(git, mainCheckout(root), { writes, deletes, message })` (`scripts/lib/main-commit.ts`) is the commit helper.
- Every live epic is in `epics/ready/` with `**Status:** READY`; `epics/refining/` is empty on `main`.

## Decisions settled

1. **Readiness by keyword** (autonomous, *stated by an owner*: `backlog-store.md#epics-in-one-folder`, *an epic is ready when its **Status:** keyword is `READY`*): an epic file whose **Status:** line has no `READY` or `REFINING` keyword blocks its stories too, and `validate` reports it.
2. **The checkout step** (autonomous, *code shape*): the store gains a second kind of step, keyed by the version it starts from like `UPGRADE_STEPS`, given the main checkout's root and a git runner; it runs before the store's transaction, so a failed step leaves the store at its old version and the next start runs it again, and it does nothing on a tree already moved. The store step from 4 changes nothing.
3. **A keyword that disagrees with its old folder** (autonomous, *code shape*): the move step sets the keyword from the folder the file was in, in the same commit, so the move changes no epic's readiness from what the folder said.
