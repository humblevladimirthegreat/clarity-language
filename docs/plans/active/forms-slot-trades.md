# Handoff: forms-slot-trades

**Status:** IN PROGRESS (2026-12-24, phase 1, preflight). Forecast: one phase, as the story's `size` says.

**Landable cut:** none (no cluster is built yet).

## Work map

- D1 (`npm test` of the four forms test files): C1, C2; open.
- D2 (`npm run forms -- --drill --compare` passes, the baseline changing only in the hook sets' text counts): C1; open.
- D3 (`npm run engine-diff -- --diff` gives zero differences): C2, run after its commit; open.
- D4 (`npm run round-trip -- --check`): C2; open.
- D5 (`npm test`): the phase's full `verify`; open.
- D6 (`npm run verify -- --changed`): each cluster's check; open.

Clusters:

- C1 (D1, D2): landable. The hook of a hook compound trades with the hook sets: `src/forms/drill-sets.ts` (`movedInventory` and its callers), `src/forms/map.ts` (`mapInventory`), `src/forms/drill.test.ts`, `src/forms/map.test.ts`, `src/forms/drill-baseline.json`.
- C2 (D1, D3, D4, D5, D6): landable. The table that names every slot, checked against the shape rows: `src/forms/respell.ts`, `src/forms/respell.test.ts`, `docs/meta/grammar-tables.md`.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. C1 (D1, D2): `src/forms/drill-sets.ts`, `src/forms/map.ts`, `src/forms/drill.test.ts`, `src/forms/map.test.ts`, `src/forms/drill-baseline.json`.
2. C2 (D1, D3, D4, D5, D6): `src/forms/respell.ts`, `src/forms/respell.test.ts`, `docs/meta/grammar-tables.md`.

## Open files

None.

## Facts

- The hook sets are `codeSets("hook")` (`src/forms/word-codes.ts`); a set takes a spelling from one by `spellingRoot` (`src/forms/inventory.ts`), as `namedMoves` in `src/forms/moved-inventory.ts` reads it.

## Decisions settled

- The story leaves none open: the user answered its one decision, (a), on 2026-12-23.
