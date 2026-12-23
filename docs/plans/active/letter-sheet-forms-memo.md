# Handoff: letter-sheet-forms-memo

**Status:** IN PROGRESS (2026-12-23, phase 1)

**Landable cut:** none (C1 not yet built)

## Work map

- D1 (stdout of `--cost`, `--backtest`, `--moves knowing`, `--audit` byte-identical): C1, open
- D2 (the three test files pass with `--times`, times before and after named): C1, open
- D3 (`npm run verify -- --changed` passes): C1, open
- C1 (D1, D2, D3): landable. `scripts/lib/design-search/cost.ts`

Forecast: one phase, as the story's size says.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

- C1 (D1, D2, D3): `scripts/lib/design-search/cost.ts`

## Open files

None.

## Facts

- The audit's state under `tmp/state/design-search/` is copied to `tmp/scratch/ds-state/` before the first audit; put it back before each audit and at the end.

## Decisions settled

None.
