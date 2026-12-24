---
{
  "epic": "solver-testing.md",
  "after": [],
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
Builds `solver-testing.md#truth-check` and `#truth-rule` for the words where the known wrong answers sit: *and*, *or* (exactly one, at least one), *not* and a denied list, *only* and *just*, *except*, *every* and *instead*. When it runs is `solver-testing.md#when`.

Effort is `xhigh` because a truth rule that says what the solver does, and not what the page says, passes every check.

Write each `truth` from the quoted section alone, before reading the row's `solve` field. Where a section leaves the truth of a sentence open, the rule waits and the question goes to the user.

## Definition of Done

- A construction row can hold `truth`, typed as `solver-testing.md#truth-rule` says. `npm run grammar-rows -- --lint` accepts it, `retie-docs` respells its patterns, and a type test shows that a member the world lacks and a pattern whose gaps the truth does not use each fail `tsc` or the row check.
- The rows for *and*, *or*, *not*, a denied list, *only*, *just*, *except*, *every* and *instead* have a `truth`, each quoting one or more whole sentences of its page.
- A command lists every small world, builds every statement and question the rules give, works out each right answer by counting, and compares it with the solver's. It prints each difference with the statement, the question, both answers and a world that shows it.
- An `unknown` where the count says `yes` or `no` is listed as a gap when a part is reported left out, and is a difference when none is.
- A test shows that the checker imports nothing from `src/interpret/translate*` or `src/interpret/solve*`, apart from the one call that asks the solver.
- A test gives the checker a `truth` that is wrong on purpose and shows that it prints the difference.
- `npm test` runs one sentence for each rule. A result is kept for each rule, and a test shows that a changed rule runs alone and that a change to the solver runs them all.
- Each difference found is a line of `solver-testing.md#known`, marked as known in the check. A known line that comes right fails until its mark is taken off.
- `docs/meta/solver.md` has a section on the truth check: what a small world is, how to write a `truth`, what a gap is, and when to do the full run.
- `npm run build` passes.
- `npm run verify -- --since origin/main` passes.
