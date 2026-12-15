---
{
  "epic": "grammar-rulings.md",
  "after": [
    "rulings-numbers-special-values",
    "rulings-stand-ins",
    "rulings-comparatives-relations"
  ],
  "related": [],
  "effort": "xhigh",
  "size": 3,
  "defer_until": null
}
---
The differences between rows, their texts, types and the engine that the close of the move onto rows logged, settled: each item of `grammar-rulings.md#close-tables-refactor` by the rule it names, worked as `grammar-rulings.md#how` says, with decisions 3, 11 and 12 of `grammar-rulings.md#decisions` built as settled. After `rulings-numbers-special-values`, `rulings-stand-ins` and `rulings-comparatives-relations` (and so `rulings-numbers` and `rulings-speech-dependents`), whose rows items CT7, CF1, CF2 and CF4 and the degree rows share.

**Why `xhigh`:** the number-body fields and the say pair texts change what every row reader and the solver read, and a slip there passes every check but the golden and `engine-diff` unseen.

Save an `engine-diff` record before the first change.

## Definition of Done

- Every item's repro line ran first, batched per tool, and the handoff records each item found already settled with the output that shows it.
- CT2 (Text): `slot:newMember` and `slot:th` each have a construction id on a row, or `interpreter.md#construction-ids` states that a frame key reached only through the solver has none.
- CT7 (rule 4): the `th#` bodies that are no plain count keep `handDepth`, or raise an id of their own if its message misleads for them.
- CF1 (rule 1): `standInHostUndo`'s row slot, code and message name the letters `dependents.md#hinges` teaches.
- CF2 (rule 8): a grounds channel's hosted stand-in is read by one rule in a zone and in the unit list.
- CF3 (Text): `retiredDespiteHinge`'s `grounds: false` has a witness, or is gone.
- CF4 (Text): `asOfOffset`'s slot names the as-of glosses only.
- CF8 (Text): the say pair texts of `src/grammar/hinge.ts` match the program's variables, the solver reads them, and `src/interpret/fixtures/solve-say.lp` is unchanged.
- Decision 3 (`grammar-rulings.md#decisions`) is built: `/w/` takes only `w#N`, `wrar` and `wror`, every other number there rejected under `number.reserved.degreeCount`, and the row and the page say so.
- Decision 11 (`grammar-rulings.md#decisions`) is built: every sides row's error names the span.
- Decision 12 (`grammar-rulings.md#decisions`) is built: each `NumberBody` field means *has one*, with CF6's comment in `src/grammar/types.ts` true to it.
- `npm run grammar-rows -- --check` passes for every grammar file the story changed, and `npm run unassigned-rows -- --write` leaves no diff.
- Each section whose rows changed has its stamp confirmed with `npm run grammar-rows -- --confirm`.
- `npm run engine-diff -- --diff` against the record saved at the story's start shows only the changes of the items settled.
- The phase report names, for each item, the rule that settled it, or that it was already settled; CT1 is confirmed unchanged.
- `npm run verify -- --changed` passes.
- `npm run build` is clean.
