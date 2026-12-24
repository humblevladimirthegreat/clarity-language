---
{
  "epic": "solver-testing.md",
  "after": [
    "solver-truth-pairs"
  ],
  "related": [],
  "effort": "xhigh",
  "size": 3,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "engine",
    "language"
  ]
}
---
Finishes `solver-testing.md#truth-rule`: a `truth`, or a reason for none, on every row the solver reads (`npm run solve-rows` lists them).

Effort is `xhigh` for the reason `solver-truth-check` gives. Write each `truth` from the quoted section alone, before reading the row's `solve` field.

The world grows only where a rule needs it: times for *already* and *still*, amounts for comparisons and numbers, and what someone knows for *may*.

## Definition of Done

- Every row that `npm run solve-rows` lists has a `truth` or a reason it has none, and the row check fails a row with neither.
- A reason says what about the row is not true or false of a small world. It is never that the rule is hard to write.
- The full run, pairs included, prints no difference that is not fixed, a story in this epic with one reproduction line, or a question for the user.
- `docs/meta/solver.md#adding-a-row` says that a new row needs a `truth`, and `docs/meta/grammar-tables.md` names the field.
- `npm run build` passes.
- `npm run verify -- --since origin/main` passes.
