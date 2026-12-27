# Oracle: dictionary compounds under a trade of the endings

**Status:** IN PROGRESS, 2026-12-27, phase 1 (preflight).

**Landable cut:** none (nothing built yet).

## Work map

- D1 (C1): the oracle passes the candidate (`concrete` and `named` traded) with no undeclared change. Open.
- D2 (C1): a test judges the trade on a dictionary compound, a hook compound, a holder, a hooked join and a name. Open.
- D3 (C1): the drill's output names the stems a trade makes split two ways, and the follow-up item is deleted. Open.
- D4 (C1): `engine-diff -- --diff` reports no reading changed, and `forms -- --drill --compare` passes. Open.

Clusters:

- C1 (D1, D2, D3, D4): landable. The stems' move as one rule for the respeller and the traded tables; the drill's and the oracle's line of split stems; tests; the two meta pages; the follow-up item.

Forecast: one phase, size about 40k by `outline --cluster` plus tests, as the story's size says.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

- C1: `src/forms/moved-stems.ts` (new: `stemMoves` from `src/forms/map.ts`, `otherSplits` from `src/forms/retie-data.ts`), `src/forms/map.ts`, `src/forms/retie-data.ts`, `src/forms/drill-sets.ts`, `src/forms/drill.ts`, `src/forms/drill.test.ts`, `src/forms/respell.ts` (the comment on `Inventory.stems`), `scripts/lib/design-search/oracle.ts`, `scripts/lib/design-search/oracle.test.ts`, `docs/meta/forms-drill.md`, `docs/meta/design-search.md`, `docs/backlog/follow-ups.md`.

## Open files

None.

## Facts

- `buildCandidate` spells the text by `mapInventory` (stems move) and judges it under `movedTables` (compound rows as the tree spells them): the cause.
- A hook compound's row is found by its codes (`hookCompoundCode`, `src/parse/classify.ts`), so its stem stays as the tree spells it in the traded tables.

## Decisions settled

- **Where the stems move** (autonomous): in `movedTables` and `tradedInventory`, by the one rule `mapInventory` uses, so the drill moves the stems on both sides too, not in `buildCandidate` alone. A patch of one caller would leave the respeller and the tables with two rules, which is how the oracle broke.
- **Who names the split stems** (autonomous): the drill's line for a set and the oracle's report both do. The drill trades a set in a cycle, never two members alone, so the stems of this trade are named by the oracle.
