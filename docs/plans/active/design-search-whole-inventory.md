# The design search on the engines' whole inventory: handoff

**Status:** IN PROGRESS, 2026-12-23, phase 1.
**Landable cut:** none (no cluster is committed yet).

## Work map

- D1: C1, open.
- D2: C1, open.
- D3: C2, open.
- D4: C2, open.
- D5: C1, open.
- D6: C3, open.
- D7: C4, open (the outputs from before the story are in `tmp/scratch/dswi/`, untracked: `cost-before.txt`, `audit-before.txt`).
- D8: C4, open.

Clusters:

- C1 (D1, D2, D5): landable. `Design` holds a `FormInventory`; one named filter gives the searched sets; every lookup goes through `src/forms/inventory.ts`.
- C2 (D3, D4): landable. A trade moves what the engines move, in `applyCandidate`, `checkCandidate` and the moves program, which must agree or `searchMoves` throws.
- C3 (D6): landable. The sweep places a `form.*` set.
- C4 (D7, D8): landable. `design-search.md`, and the cost and audit compared with those from before.

Forecast: one or two phases, as the story's size of 2 says.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

- C1 (D1, D2, D5): `scripts/lib/design-search/cost.ts`, `scripts/lib/design-search/frequency.ts`, `scripts/lib/design-search/form-space.ts`, `scripts/lib/design-search/program.ts`, `scripts/lib/design-search/pins.ts`, `scripts/lib/design-search/dimensions.ts`, `scripts/lib/design-search/exceptions.ts`, `scripts/lib/design-search/feature.ts`, `scripts/lib/design-search/dossier.ts`, `scripts/lib/design-search/audit.ts`, `scripts/lib/design-search/moves.ts`, `scripts/lib/design-search/sweep.ts`, `scripts/design-search.ts`, and the tests beside them.
- C2 (D3, D4): `src/forms/drill.ts` (`movedTables`), `scripts/lib/design-search/build.ts`, `scripts/lib/design-search/cost.ts`, `scripts/lib/design-search/program.ts`, `scripts/lib/design-search/moves.ts`, and their tests.
- C3 (D6): `scripts/lib/design-search/sweep.ts`, `scripts/lib/design-search/sweep.test.ts`.
- C4 (D7, D8): `docs/meta/design-search.md`.

## Open files

None.

## Facts

- Every paradigm of the tree has one set, so no searched move trades two sets; only a hand-written candidate does.
- No set of the inventory spells two jobs alike.

## Decisions settled

- **The words a trade takes along** (autonomous, code shape): `movedTables` moves, besides what `movedFormInventory` moves for the traded set, the closed words on a traded role letter and the same hook in another hook set. The candidate's design takes the same moves from one function both call, so it moves what the engines move. What it leaves out is the re-spelling of whole words by the respeller (`recomposedPlaced`), which needs the drill's corpus.
- **The moves program follows the linked sets** (autonomous, code shape): `searchMoves` throws when its program's terms differ from `--cost`'s, so once `applyCandidate` moves the linked sets, the program must count them too.
- **A spelling the same trade vacates is not taken** (autonomous, following D4): the base parser accepts a linked member's new spelling when the member that leaves it stands in the same place, so without this every swap of a series would be refused.

## Decisions for the user

None.
