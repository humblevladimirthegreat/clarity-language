---
{
  "epic": "engine-gap-classes.md",
  "after": [],
  "related": [],
  "effort": "high",
  "size": 1,
  "defer_until": null,
  "areas": [
    "engine",
    "tooling"
  ]
}
---
Adds the self-answer counts to `npm run sweep`, as the first paragraph of `engine-gap-classes.md#finders` designs them, so this epic's solver stories, and later solver work, see each statement that does not answer its own question.

## Definition of Done

- `npm run sweep` prints, beside its left and unused counts, a count per key of the doc examples the translator takes whole whose statement, followed by its own yes/no question, does not answer *yes*, and whose denial, followed by the same question, does not answer *no*, as `engine-gap-classes.md#finders` says. An example with no statement to deny is skipped, and the count names how many were tried.
- `npm run sweep -- --texts KEY` lists the example texts behind a self-answer key, and `--save` and `--diff` cover the new counts.
- The set-join statement `zalazun veruvol xal zahelan vezuvel.` is among the counted failures: its question answers *unknown* today (`node scripts/reading.mjs probe`).
- A test beside `countWalk`'s (`scripts/lib/sweep.ts`) covers the counting on a fixture with one example that answers itself and one that does not.
- `docs/meta/solver.md` (*Jobs*) says what the counts are, and that a solver change proves itself with `npm run sweep -- --diff`.
- `npm run verify -- --changed` passes.
