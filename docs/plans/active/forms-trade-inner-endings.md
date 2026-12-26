# forms-trade-inner-endings: an ending inside a word read by its job

**Status:** IN PROGRESS, 2026-12-26, phase 1.

**Landable cut:** none (preflight, no cluster is on the branch yet)

## Work map

- D1 (a holder's host split by the tables' inventory; respeller, glosser and realizer agree; a test): C1, open.
- D2 (the shapes name the hook's ending by its job; a test): C2, open.
- D3 (`engine-diff -- --forms` passes the candidate; a small test keeps it): C1, open.
- D4 (`engine-diff -- --diff` clean, `forms -- --drill --compare` passes): C2, open, run after both.

Clusters:

- C1 (D1, D3): landable. `src/forms/word-codes.ts`, `src/parse/classify.ts`, `src/forms/code-respell.ts`, `src/forms/respell.ts` (comments), `src/forms/drill-sets.ts`, `src/forms/map.ts`, `src/forms/witness.ts`, `src/forms/code-respell.test.ts`, `src/forms/word-codes.test.ts`, `scripts/lib/design-search/oracle.test.ts`, `docs/meta/forms-drill.md`.
- C2 (D2, D4): landable. `src/grammar/hooks/joined.ts`, `src/forms/ending-trade.test.ts`, `src/forms/retie-committed.test.ts`, and the landing.

Forecast: one phase, as the story's size says.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

- C1, then C2, with the files the map names.

## Open files

None.

## Facts

- The drill respells through `tradedInventory` (`src/forms/drill-sets.ts`), which gives no `hosts`; the oracle through `mapInventory` (`src/forms/map.ts`), whose `hostMoves` does. Once the host is split by the inventory, the drill needs `hostMoves` too.
- `wordShapeHit` lays the shapes in the tree's inventory, so D2's test runs under a trade committed in memory (`src/forms/ending-trade.test.ts`).

## Decisions settled

- The shape of `reserved.hookPrefix.resume` and the optional `hookEnd` of `reserved.hookedJoin.nEnding` also name the hook's ending by a letter; they go by job with the four the story lists (autonomous: the same fault in the same shapes).
