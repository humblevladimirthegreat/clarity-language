# The design search on the engines' whole inventory: handoff

**Status:** IN PROGRESS, 2026-12-23, phase 1.
**Landable cut:** C4: D1, D2, D3, D4, D5, D6, D7 and D8 hold through it

## Work map

- D1: C1, holds.
- D2: C1, holds.
- D3: C2, holds.
- D4: C2, holds.
- D5: C1, holds.
- D6: C3, holds.
- D7: C4, holds.
- D8: C4, holds.

Clusters:

- C1 (D1, D2, D5): landable. `Design` holds a `FormInventory`; one named filter gives the searched sets; every lookup goes through `src/forms/inventory.ts`.
- C2 (D3, D4): landable. A trade moves what the engines move, in `applyCandidate`, `checkCandidate` and the moves program, which must agree or `searchMoves` throws.
- C3 (D6): landable. The sweep places a `form.*` set.
- C4 (D7, D8): landable. `design-search.md`, and the cost and audit compared with those from before.

Forecast: one or two phases, as the story's size of 2 says.

## Done items that hold

- D1, D2, D5: phase 1, `cost.test.ts` (*holds the engines' whole inventory*) and `grep` over the folder.
- D3: phase 1, `cost.test.ts`, over every set the drill reports row-driven.
- D4: phase 1, `program.test.ts`.
- D6: phase 1, `sweep.test.ts`; `engine-diff -- --forms` on the swap of *and* and *rankMore* passes, all 2,668 placements placed.
- D7: phase 1, `--cost` prints the same lines, whole language and each family; the audit's change is below.
- D8: phase 1, `design-search.md`.

**The audit's ranking, before and after.** Before: 29 improvements, 0 trades, none not robust, none blocked, all from the exceptions pass. After: 52 improvements and 10 trades. The 29 stay, with the same ids and terms, and every new line is a move of hooks: a hook is spelled in several sets, so a swap in one of them alone was a collision with the others. New in the slots pass: 10 improvements, first the exponent swap of `e` and `o` in `parser.HOOK_EXTRA_NOUN by ending` (exceptions -1, inventory -1), and 10 trades. New in the exceptions pass: 13 lines that say which departure (`parser.HOOK_EXTRA_NOUN.there`, `parser.TIME_HOOKS.there`) those moves remove. The full audit takes 95 s, from 25 s.

## Closed files

None: the story lands in this phase.

## Clusters left

None.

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
