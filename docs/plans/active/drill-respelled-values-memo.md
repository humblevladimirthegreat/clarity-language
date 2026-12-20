# drill-respelled-values-memo

**Status:** IN PROGRESS, 2026-12-20, phase 1 preflight.

**Landable cut:** none (C1 not yet built).

## Work map

- D1 (before/after drill output and log byte-identical): C1, open.
- D2 (three-set `--compare` exits 0): C1, open.
- D3 (three-set drill timed before and after, times in the merge commit): C1, open.
- D4 (`npm test -- src/forms/drill.test.ts src/forms/inventory-isolation.test.ts` passes with the new case): C1, open.
- D5 (`npm run verify -- --changed` passes): C1, open.
- C1 (D1, D2, D3, D4, D5): landable.

Forecast: one cluster of ~34k (`outline --cluster`), one phase; `size` 1 holds.

## Done items that hold

none yet.

## Closed files

none yet.

## Clusters left

- C1: `src/forms/drill.ts`, `src/forms/drill.test.ts`; settles D1, D2, D3, D4, D5.

## Open files

none.

## Facts

- Before files: `tmp/scratch/drill-before.txt`, `tmp/scratch/drill-log-before.txt`.

## Decisions settled

none.
