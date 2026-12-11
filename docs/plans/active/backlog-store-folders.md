# Handoff: backlog-store-folders

**Status:** IN PROGRESS, 2026-12-11, phase 1 done (C1, C3); C2 left. *Decided by agent:* none.

Story `backlog-store-folders.md`, Part 4 of `backlog-store.md#part-4-folders`, epics only (user decision 1 (b)).

## Work map

- D1 (every epic in `docs/backlog/epics/<name>.md`, `ready/` and `refining/` gone): C2, by the upgrade step on `main` after the merge; the run itself moves no file. Open.
- D2 (test world: `REFINING` blocks with *epic refining*, `READY` unblocks, no file moved): C1. Holds.
- D3 (`next --explain`, refinement report, runner UI read the keyword through one schema, no folder): C1. Holds.
- D4 (a done story still moves to `done/` in the merge): no change. Holds.
- D5 (a new kind of upgrade step, given the main checkout, moves files and commits; the raised version): C2. Open.
- D6 (the step on a fixture: one commit, files moved, `next --explain` unchanged; a second run adds no commit): C2. Open.
- D7 (scan test: under `scripts/`, only `plan-paths.ts` names an epic folder): C1. Holds.
- D8 (docs name the new folder): C3. Holds.
- D9 (`npm run verify -- --changed` passes): C1 and C3 pass; C2 open.

## Done items that hold

- D2: `scripts/run-queue.test.ts` (the refining test: `setEpicStatus`, `next` picks nothing, `explainNext` says `epic refining`, `READY` makes the story next, `epicFiles` unchanged), phase 1.
- D3: `readiness` (`scripts/lib/backlog.ts`), the refine report and `validateFiles` read `epicStatus` (`scripts/lib/epic-status.ts`); the runner UI reads `readiness`. Tests `backlog.test.ts`, `backlog-refine.test.ts`, `backlog-files.test.ts`, phase 1.
- D4: `scripts/lib/run-queue-merge.test.ts`, unchanged in meaning, phase 1.
- D7: `scripts/lib/epic-folders.test.ts`, phase 1.
- D8: `ideas.md`, `planning.md`, `backlog.md`, `conducting.md`, `standing-epics.md`, `AGENTS.md`, `.claude/agents/auditor.md`, phase 1.

## Closed files

`scripts/lib/epic-status.ts`, `scripts/lib/epic-folders.test.ts`, `scripts/lib/plan-paths.ts`, `scripts/lib/plan-paths.test.ts`, `scripts/lib/backlog.ts`, `scripts/lib/backlog-files.ts`, `scripts/lib/backlog-refine.ts`, `scripts/lib/backlog-doctor.ts`, `scripts/lib/backlog-standing.ts`, `scripts/backlog.ts`, `scripts/lib/run-queue-world.ts`, `scripts/lib/run-story-watch-fakes.ts`, `scripts/backlog.test.ts`, `scripts/lib/backlog-files.test.ts`, `scripts/lib/backlog-refill.test.ts`, `scripts/lib/backlog-refine.test.ts`, `scripts/lib/backlog-standing.test.ts`, `scripts/lib/backlog-store-cli.test.ts`, `scripts/lib/backlog.test.ts`, `scripts/lib/run-queue-leftover.test.ts`, `scripts/lib/run-queue-merge.test.ts`, `scripts/run-queue-park.test.ts`, `scripts/run-queue.test.ts`, `scripts/runner-ui.test.ts`, `docs/meta/procedures/ideas.md`, `docs/meta/procedures/planning.md`, `docs/meta/procedures/backlog.md`, `docs/meta/procedures/conducting.md`, `docs/meta/procedures/standing-epics.md`, `AGENTS.md`, `.claude/agents/auditor.md`.

## Clusters left

1. **C2, the upgrade step** (D1, D5, D6, D9): new `scripts/lib/backlog-epic-move.ts` and `scripts/lib/backlog-epic-move.test.ts` (its fixture inline or in a file whose name has `fixture`); `scripts/lib/backlog-store.ts` (lines 44-73: the step types and `UPGRADE_STEPS`; 520-555: `upgradeStore`); `scripts/lib/backlog-store-version.json`; `scripts/lib/backlog-store-startup.ts` (`prepareStore`, lines 87-135) and `scripts/lib/backlog-store-startup.test.ts`; `scripts/lib/backlog-migrate.ts` (`upgradeExisting`, lines 268-282). Check `scripts/lib/run-queue-version.test.ts` and any test that pins version 4. Size about 13k read, ~35k with the new module.

## Open files

none

## Facts

- `scripts/lib/epic-status.ts`: `epicStatusSchema = z.enum(["READY", "REFINING"])`, `type EpicStatus`, `epicStatus(text): EpicStatus | null` (first word after `**Status:**`; null when missing or another word), `EPIC_REFINING = "epic refining"`.
- `plan-paths.ts`: `EPICS_DIR = "docs/backlog/epics"`; `EPICS_READY_DIR`, `EPICS_REFINING_DIR` (old, still read); `OLD_EPIC_DIRS = [EPICS_READY_DIR, EPICS_REFINING_DIR]`; `EPIC_DIRS = [EPICS_DIR, ...OLD_EPIC_DIRS]`; `epicPaths(root, name)` (absolute in `EPIC_DIRS` order, repo-relative when `root` is `""`), `epicFile(root, name)`, `newEpicFile(root, name)`, `epicFiles(root): { name, rel }[]` (first found per name, sorted).
- `EpicInfo` / `EpicFile` hold `found: boolean` and `status: EpicStatus | null` in place of `folder`; `readEpicFile(root, name)` is exported from `backlog-files.ts`, and `backlog.ts`'s `epicInfo` builds on it.
- `EPIC_MOVE_SUBJECT = "backlog: every epic in one folder, ready or refining by its Status keyword"` is exported from `scripts/lib/backlog-files.ts`; the move's commit must use it as its subject, since `lastEdits` (`backlog-refine.ts`) passes over commits with it, as it does `MIGRATION_SUBJECT`.
- The scan test exempts `lib/plan-paths.ts`, `lib/backlog-legacy.ts`, `lib/backlog-legacy-fixture.ts`, `lib/backlog-migrate.ts`, `lib/backlog-epic-move.ts`, and any `*.test.*` or file whose name has `fixture`; it matches `backlog/epics`, `epics/ready`, `epics/refining` and the five constant names.
- Store: `UPGRADE_STEPS = { 1: …, 2: …, 3: stepReadingsAndPhaseUsd }` in `backlog-store.ts`, version file `{ "version": 4 }`; `type StoreUpgrade` (records, put, remove, sql), `type UpgradeSteps`, `UpgradeOptions = { steps?, version? }`; `upgradeStore(file, opts)` runs inside one transaction. Callers: `prepareStore(root, deps: { log, migrate, steps?, version? })` (`backlog-store-startup.ts`; returns null or a stop line; upgrades only with nothing in flight) and `upgradeExisting(file, main, opts)` (`backlog-migrate.ts`, `migrate --write` by hand; refuses with a runner alive).
- Commit helper: `commitFiles(git: GitRun, root: MainCheckout, { writes: {path, text}[], deletes?: string[], message, pause? }): { ok: true; commit } | { ok: false; reason }` (`scripts/lib/main-commit.ts`); `mainCheckout(path)` from `scripts/lib/checkouts.ts`; `GitRun` from `scripts/lib/run-queue-procs.ts`. `backlog-migrate.ts` line ~385 shows a call.
- Live tree: every epic is in `epics/ready/` with `**Status:** READY`; `epics/refining/` is empty. `standing-epics.md`'s `edits=` tags use `docs/backlog/epics/**/<name>.md` so they match before and after the move.

## Decisions settled

1. **Readiness by keyword** (autonomous, *stated by an owner*: `backlog-store.md#epics-in-one-folder`, *an epic is ready when its **Status:** keyword is `READY`*): an epic file whose **Status:** line has no `READY` or `REFINING` keyword blocks its stories (``epic <name> has no **Status:** keyword``), and `validate` reports it for an open story.
2. **The checkout step** (autonomous, *code shape*): the store gains a second kind of step, keyed by the version it starts from like `UPGRADE_STEPS`, given the main checkout's root and a git runner; it runs before the store's transaction, so a failed step leaves the store at its old version and the next start runs it again, and it does nothing on a tree already moved (no commit). The store step from 4 changes nothing; the version file goes to 5. Both `prepareStore` and `upgradeExisting` run it. It refuses (throws, the store left at 4) when an epic file it would move is dirty in the main checkout.
3. **A keyword that disagrees with its old folder** (autonomous, *code shape*): the move step sets the keyword from the folder the file was in, in the same commit, so the move changes no epic's readiness from what the folder said.
4. **Last-edit dates by name** (autonomous, *code shape*): the refine report keys an epic's last edit by its file name across every epic folder, so the move keeps the dates of edits made before it.
