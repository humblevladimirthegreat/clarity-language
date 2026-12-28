# Handoff: runner-project-settings

**Status:** IN PROGRESS, 2026-12-28, phase 1 (preflight written).

**Landable cut:** none (no cluster is committed yet).

## Work map

Forecast: 4 phases, as the story's size says, under the `phaseCap` of 6. Sizes are `outline --cluster`'s.

| Item | What | Cluster | State |
|------|------|---------|-------|
| D1 | `.runner/project.json` under one schema; the runner refuses to start on a missing required setting, naming it | C1 | open |
| D2 | the facts are read from it | C4, C5, C6 | open |
| D2a | what a worktree links, the package step | C4 | open |
| D2b | the areas, the merge-safe paths | C5 | open |
| D2c | the main branch, the folders, the attribution line | C6 | open |
| D3 | the gate, the merge, the owner's cluster checks and `land` run the named checks; the runner's code names no `npm` script of this repo | C2, C3, C7 | open |
| D4 | `verify` writes the result file; the gate decides as before on the five cases | C2 | open |
| D5 | the forms drill: settled under *Decisions settled*, 1; the `extra` check itself is built and tested | C3 | open |
| D6 | a test runs the gate and the merge with settings that name only `full`, a command that is no Node program | C3 | open |
| D7 | a path with spaces, quotes or a `$` in `{files}` is one argument | C1 | open |
| D8 | every recording replays with the same acts, its settings filled in | C2 | open |
| D9 | a page under `docs/meta/` on each setting, its default, and how a later version may add, rename or drop one | C8 | open |
| D10 | `npm run verify -- --changed` passes | C8 | open |

- C1 (D1, D7): landable. The schema, the loader, this repo's settings file, and the module that runs a check, about 35k.
- C2 (D3, D4, D8): landable. The gate and `verify`'s result file, about 100k; `scripts/verify.ts` is 18k of its 44k read, so read it by its outline.
- C3 (D3, D5, D6): landable. The merge, `land` and `optimize`, about 70k.
- C4 (D2a): landable. The setup step, the links and the generators of a unit merge, about 35k.
- C5 (D2b): landable. The areas and the merge-safe paths, about 60k.
- C6 (D2c): landable. The main branch in about 35 files, by one script; the folders in one module, about 60k.
- C7 (D3): landable. The phase owner's checks and the test that the runner's code names no script of this repo, about 30k.
- C8 (D9, D10): landable. The page, its `AGENTS.md` row, the procedure pages that name a check, the landing, about 40k.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. C1 (D1, D7): `.runner/project.json`, `scripts/lib/project-settings.ts`, `scripts/lib/project-checks.ts`, their tests, `scripts/run-queue.ts` (the refusal at launch), `scripts/lib/runner-launch.ts` (the same from the runner UI).
2. C2 (D3, D4, D8): `scripts/lib/phase-gate.ts`, `scripts/lib/phase-gate.test.ts`, `scripts/lib/gate-test-reruns.ts`, `scripts/lib/gate-test-reruns.test.ts`, `scripts/lib/run-queue-phases.ts` (`phaseGate`, `gateTestDeps`), `scripts/verify.ts`, `scripts/lib/verify-reuse.ts`, `scripts/run-queue.ts` (`Deps`), `scripts/lib/run-queue-deps.ts`, `scripts/lib/run-queue-procs.ts` (`npmExit`), `scripts/lib/run-queue-world.ts`, `scripts/lib/run-recorder.ts`, `scripts/lib/run-replay.ts`, `scripts/lib/run-recording-schema.ts`, `scripts/lib/run-recordings/`, `docs/meta/run-recordings.md`.
3. C3 (D3, D5, D6): `scripts/lib/run-queue-phases.ts` (`mergeCommit`, `verifyAfterRebase`, `verifyPasses`), `scripts/lib/run-queue-state.ts` (`buildReads`), `scripts/lib/run-queue-prompts.ts`, `scripts/lib/run-queue-merge.test.ts`, `scripts/lib/land-branch.ts`, `scripts/land.ts`, `scripts/land.test.ts`, `scripts/optimize.ts`, `scripts/optimize.test.ts`, `scripts/lib/run-story-land.ts`.
4. C4 (D2a): `scripts/lib/node-modules-sync.ts`, `scripts/lib/node-modules-sync.test.ts`, `scripts/lib/lock-drift.ts`, `scripts/npm-ci.mjs`, `scripts/lib/verify-snapshot.ts` (`seedWorktree`), `scripts/unit-worktree.ts` (`LINKED`, `POST_MERGE_GENERATORS`), `scripts/unit-worktree.test.ts`, `scripts/lib/run-story-deps.ts`, `scripts/run-story.ts`.
5. C5 (D2b): `scripts/lib/story-areas.ts`, `scripts/lib/story-areas.test.ts`, `scripts/lib/run-queue-slots.ts` (`HUB_PATHS`, `MERGE_SAFE_PATHS`), `scripts/lib/backlog-areas.ts`, `scripts/lib/backlog-files.ts`, `scripts/lib/backlog-queue.ts`, `scripts/lib/backlog-standing.ts`, `scripts/lib/backlog-cli.ts`, `scripts/backlog.ts`, `scripts/test-times.ts`, `scripts/lib/test-cost.ts`, `scripts/page-readers.ts`.
6. C6 (D2c): `scripts/lib/plan-paths.ts`, `scripts/lib/plan-paths.test.ts`, `scripts/lib/backlog-store-clone.ts`, `scripts/lib/push-main.ts`, `scripts/lib/run-queue-planning.ts`, `scripts/lib/run-queue-dirty.ts`, `scripts/lib/run-queue-modes.ts`, `scripts/lib/run-queue-stop-now.ts`, `scripts/lib/run-queue-standing.ts`, `scripts/lib/run-story-launch.ts`, `scripts/lib/run-story-session.ts`, `scripts/lib/retro-pack.ts`, `scripts/lib/worktree-gc.ts`, `scripts/lib/backlog-resize.ts`, `scripts/lib/backlog-migrate.ts`, `scripts/lib/backlog-epic-move.ts`, `scripts/lib/backlog-doctor.ts`, `scripts/lib/machine-load-checkouts.ts`, `scripts/hooks/deny-merge-main.mjs`.
7. C7 (D3): `scripts/conduct.ts`, `scripts/conduct.test.ts`, `scripts/lib/run-queue-prompts.ts`, `scripts/lib/run-queue-prompts.test.ts`.
8. C8 (D9, D10): `AGENTS.md`, `docs/meta/procedures/queues.md`, `docs/meta/procedures/conducting.md`, `docs/meta/procedures/slots.md`, `docs/meta/procedures/backlog.md`.

## Open files

None.

## Facts

- The gate today (`phaseGate`): `verify --since main --reuse`; when it reused the owner's full run with no `test` key, no more; else the full `npm test`, its failing files rerun on the branch and then on a snapshot of `main`. The merge: `verify` with no arguments, or `verify --since <base>` in a later round of the same pass, with one fix by the run merger and a second try when the check exits `LOW_MEMORY` (69).
- `land` and `optimize` also run `test-doc-reads --write --since main` after the rebase and commit its record.
- The recordings hold only these `check` acts: `verify --since main --reuse` (88), `test` (87), `fold-run-state` (95), `verify` (19), `verify --since base` (2); none holds a rerun.
- `runnerCode` (`scripts/lib/run-queue-reload.ts`) lists the files whose change on `main` reloads the runner.

## Decisions settled

1. **The forms drill at the merge** (blocking, Scope; accepted at high confidence, ledger line `runner-project-settings-1`). The Done item takes for granted that the merge runs the drill. It has not since 2026-12-26 (`full-check-drill`, in the epic `full-check.md`, whose scope the user settled), and `docs/meta/forms-drill.md` says that the full drill runs in no build, verify or merge. So `extra` is built and tested, with the drill's command as the test's example, and this repo's settings name no `extra` check.
2. **The settings are read from the main checkout** (autonomous), never from the branch under check, so that no branch changes its own gate. The file counts as the runner's code, so a change to it on `main` reloads the runner.
3. **The recordings' acts stay as they are, byte for byte** (autonomous). Only a recording's `start` line changes: it gets the project's settings. A check that is no `npm` script is recorded as a `process` act, which has a `command` already.
4. **The runner's own commands are no scripts of this repo** (autonomous): `backlog`, `run-queue`, `optimize`, `land`, `conduct`, `procedure` and the like move with the runner. What its code may not name is a check, a generator or a record of this repo. The hooks' and the agents' texts are `runner-own-rules`'s.
