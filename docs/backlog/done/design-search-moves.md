---
{
  "epic": "design-search.md",
  "after": [
    "design-search-oracle",
    "design-search-form-space",
    "design-search-frequency"
  ],
  "related": [],
  "effort": "xhigh",
  "size": 3,
  "defer_until": null
}
---
The search, as designed in `design-search.md#moves`: the Clingo program that chooses an assignment together with its shortest description, and its loop with the oracle.

Effort is `xhigh` because of the solver encoding: a program whose cost differs from what `--cost` counts would rank moves wrongly while every other check passes, and the test that holds the two together is the only thing that sees it.

Read [solver](../../meta/solver.md) for how this repo calls Clingo, and reuse `src/interpret/solve-clingo.ts`, the one importer of `clingo-wasm`. The four ranked cost terms are four `#minimize` priority levels, exceptions highest; set no weight. A program over about 1 MiB fails in `clingo-wasm` (`MAX_PROGRAM_BYTES`), so a run searches one family, or two that share a position, with every other cell fixed, and a run that would pass the limit is split and says so.

This story prints the moves of one family. The whole-language ranking is story `design-search-audit`.

## Definition of Done

- A Clingo program for one family chooses which cell each job takes and which rules describe the result, where a rule pairs an exponent with a value and a cell no chosen rule predicts is an exception.
- The four ranked cost terms are four `#minimize` priority levels in the order of `design-search.md#cost`, and no weight is set.
- A test requires the program's cost for a family's current assignment to equal what `--cost` prints for that family, for every searchable family.
- The program searches the fill, the cell swap, the exponent swap and the eviction of `design-search.md#moves`.
- The loop passes each proposal to the oracle's check before a build and returns each refusal to the solver as a constraint, until a candidate stands or none is left.
- A run that would pass the program size limit is split, and its output says so.
- `npm run design-search -- --moves FAMILY` prints the family's improvements, then its trades, then the moves that are not robust, then each move a pin or a closed cell blocked, each with its cost terms before and after.
- Migration is no term: a move is never ranked lower for respelling many examples, and the count of doc examples it respells is printed for information.
- A test finds a known improvement in a small made-up paradigm, and finds none in one that is already regular.
- `docs/meta/design-search.md` states the moves, the program's shape and the neighbourhood.
- `npm run verify -- --changed` passes.
