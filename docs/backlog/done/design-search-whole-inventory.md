---
{
  "epic": null,
  "after": [
    "forms-opaque-codes"
  ],
  "related": [],
  "effort": "high",
  "size": 2,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "tooling"
  ]
}
---
Written on 2026-12-22 from an audit of the design search's use of the inventories (`grammar-tables.md#inventories`, `forms-from-rows.md#injectable`). The design search builds and judges a candidate through the forms drill, but it counts one on a copy of the inventory of its own, and that copy differs from the engines' in what it holds and in how a trade moves it.

## Problem

**A copy of the inventory.** `treeDesign` (`scripts/lib/design-search/cost.ts`) builds `Design.sets` from `DATA_FORMS` and `FORM_TABLES` itself, and leaves out every `form.*` table, though its comment says only *the `form.*` parts no row names*: the rows name `form.wordMark` 108 times, `form.roleLetter` 79 and `form.letter` 40. `memberKeys` (`frequency.ts`) builds a third copy, and `program.ts`, `pins.ts` and `form-space.ts` each find a table in `FORM_TABLES` by name with a lookup of their own; `form-space.ts`'s gives `[]` for a missing table rather than throwing (`code-layout.md#fail-loudly`).

**A trade moves one set, not what the engines move.** `applyCandidate` sets the traded jobs in the one set the candidate names. The engines' inventory moves each traded member's spelling root and every member that names it through `same` (`movedFormInventory`, `src/forms/inventory.ts`). Every score of a candidate goes through `applyCandidate`: the move ranking and its robustness check (`moves.ts`), the exceptions pass (`exceptions.ts`), `--build`'s before and after (`build-run.ts`) and `--cost --candidate`; and `checkCandidate` sees only the traded set's cells. So a move is ranked and checked without the sets it takes along. The oracle still judges the real engines, so nothing wrong lands, but the ranking is off and a build can be spent on a move the engines refuse.

**Reproduction (score):** a swap of `and` (`a`) and `rankMore` (`o`) in `parser.JOIN_SERIES_CONSTRUCTIONS`: `applyCandidate(treeDesign(), …)` changes 1 set; `movedFormInventory(defaultFormInventory(), …)` changes 9 (`form.forceVowel`, `parser.JOIN_JOB_STANDALONE`, `parser.JOIN_SERIES`, `parser.RANK_SERIES`, `parser.BAR_SERIES`, `parser.SCALE_SERIES`, `parser.SEQUENCE_SERIES`, `parser.STAND_IN_CONSTRUCTIONS` and the set itself). A swap of the first two members of `parser.WORD_ENDING_CONSTRUCTIONS` changes 1 against 3, and of `closed.discourseHook` 1 against 6.

**The sweep throws.** The oracle sweeps the sets that really moved (`movedSets` over the two tables' inventories), and `sweepPlacements` (`sweep.ts`) looks each up in `Design.sets`, so a moved `form.*` set throws. Of the 56 sets the drill reports row-driven, a swap of the first two members of 11 moves one: the eight join series sets above and `parser.STAND_IN_CONSTRUCTIONS` move `form.forceVowel`, and `parser.JOIN_BY_POS`, `parser.STACKED_JOIN_R_POS` and `parser.WORD_PLURAL_CONSTRUCTIONS` move `form.roleLetter`. It throws after the whole engine-diff recording has run. `oracle.test.ts` sweeps only a polar swap, so `npm test` passes.

**Reproduction (sweep):** `sweepPlacements(treeDesign(), movedSets(inv, movedFormInventory(inv, "parser.JOIN_SERIES_CONSTRUCTIONS", a ↔ o, "swap")))` with `inv = defaultFormInventory()` → throws `sweep: no inventory set form.forceVowel`. The join vowel swap is the candidate `design-search.md#candidate` gives as its example.

## The change

The design carries the engines' inventory, whole, and a candidate's trade moves it as the engines move it. What the search searches and what the inventory term counts stay what they are today: every set but the `form.*` parts, now by a filter that says so, apart from what the design holds. Whether a `form.*` set may be searched is not this story's.

**Design authority:** none. No spelling, row, reading or page of the grammar changes.

## Definition of Done

- `Design` holds a `FormInventory`: `treeDesign` takes the tree's from `defaultFormInventory()`, every data set and form table included, `form.*` too.
- No file under `scripts/lib/design-search/` but tests builds an inventory from `DATA_FORMS` or `FORM_TABLES`, nor finds a table in `FORM_TABLES` by name; each set or job lookup goes through `membersByJob`, `formOfJob` or `formsOfJobs` (`src/forms/inventory.ts`), which throw on a miss.
- `applyCandidate` applies a trade with `movedFormInventory`, so each set that moves with a traded member moves in the candidate's design; a test holds that for every set the drill reports row-driven (`src/forms/drill-baseline.json`), a swap of two members changes in the candidate's design exactly the sets `movedSets` gives between the two inventories.
- `checkCandidate` (`program.ts`) judges the cells of every searched set the trade moves, not only the traded set's.
- The sets the search searches and the inventory term counts are one named filter over the design's inventory, which keeps out the `form.*` parts as today, and `treeDesign`'s doc comment says what the design holds and what the filter keeps out.
- `sweepPlacements` places a moved set of any kind, a `form.*` set included; a test holds that for every set the drill reports row-driven, a swap of two members gives its placements without throwing.
- `npm run design-search -- --cost` prints the same lines as before the story, for the whole language and with `--family` for each family; the owner records any `--audit` ranking that changes, before and after, in the handoff.
- `design-search.md` (the cost, the candidate, the form space and building a candidate) says that the design carries the whole inventory and that a trade moves what the engines move.
