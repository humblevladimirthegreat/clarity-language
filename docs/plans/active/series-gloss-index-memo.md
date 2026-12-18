# series-gloss-index-memo

**Status:** IN PROGRESS, 2026-12-18, phase 1 preflight.
**Landable cut:** none (C1 not started).

## Work map

- D1 (`engine-diff --diff` shows no difference): C1, open.
- D2 (`round-trip -- --check` shows no change): C1, open.
- D3 (the four named test files pass, with the new `seriesGlossIndex` tests): C1, open.
- D4 (`npm test` passes): C1, open.
- D5 (`engine.test.ts` `duration_ms` drops by about 2 s): C1, open.
- C1 (D1, D2, D3, D4, D5): landable.

Forecast: one cluster, ~27k by `outline --cluster`; one phase, matching `size` 1.

## Done items that hold

none yet.

## Closed files

none yet.

## Clusters left

- C1: `src/parse/gloss-inverse.ts`, `src/parse/word-shape-rows.ts` (the exported predicate only), `src/parse/gloss-inverse.test.ts`; settles D1, D2, D3, D4, D5.

## Open files

none.

## Facts

- The start record for `engine-diff --diff` is saved by the phase-1 baseline (`verify --baseline --harness`).

## Decisions settled

none; the story leaves none open.

## Decisions for the user

none.
