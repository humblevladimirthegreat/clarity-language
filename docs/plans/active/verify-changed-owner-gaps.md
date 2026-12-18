**Status:** IN PROGRESS, 2026-12-18, phase 1 (preflight)

**Landable cut:** none (no cluster committed yet)

## Work map

- D1 (stale blocks fail a scoped check in an owner's checkout, pass in a unit worktree, a test each side): C1, open.
- D2 (`changedScope` selects `src/interpret/solve-fns.test.ts` for a row-file change, a test, summed time recorded here): C1, open.
- D3 (`verify --help` and `conducting.md#quiet-verification` say what a scoped check does with stale blocks): C1 (`--help`, in `scripts/verify.ts`) and C2 (`conducting.md`), open.
- D4 (`npm run verify -- --since main` passes): C2, at the phase's end, open.
- C1 (D1, D2, D3's `--help`): landable.
- C2 (D3's procedure text): landable.

Forecast: one phase (C1 about 87k by `outline --cluster`, C2 about 2k), as the story's `size` 1 says; no resize.

## Done items that hold

- none yet

## Closed files

- none yet

## Clusters left

1. C1 (D1, D2, D3's `--help`): `scripts/lib/changed-scope.ts` (a stale-block split by checkout and its `fix:` lines; row-file selection in `changedScope`), `scripts/lib/changed-scope.test.ts`, `scripts/verify.ts` (about line 702, the `regenerated` set; about line 371, `importerTestsOf`; about line 150, the `--changed` help), `scripts/lib/wave-active.test.ts` (run checkout and sweep snapshot are no unit worktree).
2. C2 (D3, D4; D4 is the phase's full check): `docs/meta/procedures/conducting.md:39-62` (quiet verification).

## Open files

- none

## Facts

- `inUnitWorktree(root)` (`scripts/lib/wave-active.ts`) is true for `tmp/worktrees/<key>` and false for a snapshot (`*.baseline`, the sweep's `*.sweep.baseline` too). A run checkout is `.claude/worktrees/<id>` (`scripts/lib/run-queue-procs.ts`), not `tmp/worktrees/<run>` as the story says, so it is no unit worktree.
- Row files are the files `src/grammar/index.ts` imports as `grammar as …` (`GRAMMAR_SOURCES`, each with its `file`).
- D2's time: a change to one row file selects the 16 tests that import `src/grammar/index.ts` directly (with the browser-entries and round-trip ratchet tests the folder already selected); the 16 ran in one shard in 17.9 s (687 tests), under the 60 s bound, so all of them are selected, none by hand.
- Section-stamp findings already fail a scoped check (`regeneratedBlockKeys` never explains them); the `fix:` line for them names `npm run grammar-rows -- --render <pages>`.

## Decisions settled

- The grammar-rows frame keys (`ROWS_FRAME_KEY`) stay dropped in every checkout: they are no finding, and a stale block's own key fails the check. Class: agent, the story's scope (keep the stale keys) is met either way.
