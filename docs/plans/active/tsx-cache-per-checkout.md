# Handoff: tsx-cache-per-checkout

**Status:** IN PROGRESS (2026-12-23, phase 1)

**Landable cut:** none (C1 has no commit yet)

## Work map

- D1 (the test file with its new cases): C1, open.
- D2 (a run's folder makes a changed file cheap to load, measured): C1, open.
- D3 (no run folder left behind, no longer `TMPDIR` than one run folder's): C1, open.
- D4 (`npm run verify` passes as the baseline does): C1, open.

- C1 (D1, D2, D3, D4): landable. `scripts/lib/test-tmpdir.ts`, `scripts/lib/test-tmpdir.test.ts`, `scripts/test.mjs`, `scripts/build.mjs`, `scripts/verify.ts`; the test's record in `scripts/lib/test-doc-reads.json`.

Forecast: one phase, the story's own size (one cluster, about 86k by `outline --cluster`).

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. C1 (D1, D2, D3, D4): the module and its tests, then the three callers.

## Open files

None.

## Facts

- `tmpdir()` in the scripts outside tests, checked again 2026-12-23: each use makes its own `mkdtempSync` folder or only compares paths; none needs anything to last between runs.

## Decisions settled

- **One helper for the callers** (autonomous, code shape): the four steps (sweep, make, set `TMPDIR`, remove on exit) go in one function of `test-tmpdir.ts` that `test.mjs`, `build.mjs` and `verify.ts` call, since a run inside a run must skip the last three in each.
- **A full `verify` makes its folder at its start** (autonomous, following the story): it takes no slot itself, its build does, so there is no later point that covers its first step, `cheat-sheet-blocks`. A scoped check makes its folder after the shared heavy lock.
