---
{
  "epic": "prose-claims.md",
  "after": [],
  "related": [],
  "effort": "xhigh",
  "size": 2,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "language",
    "tooling"
  ]
}
---
Builds `prose-claims.md#quotes`: a row quotes whole sentences, so an exception added to one can't go unseen.

Effort is `xhigh` because a row that says less than its sentence passes every check, and only the reading finds it.

## Definition of Done

- The row check fails a quote that is not one or more whole sentences, a whole table row or a whole list item. A test shows each of the four.
- A script widened the quotes that stopped inside a sentence, and its diff is a commit of its own.
- Every row's quote passes the check.
- Every quote that had left out more than an example or a word or two was looked at, and the handoff lists those whose left-out words can limit the rule.
- Each of those rows says as much as its sentence, or the difference is settled as `docs/meta/grammar-tables.md#settling` says. One that would change what the parser accepts waits for the user under `prose-claims.md#found`.
- No sentence loses its verdict, and no generated block or agent summary changes but where a row did.
- `docs/meta/grammar-tables.md#verdicts` says what a row may quote.
- `npm run engine-diff -- --diff` shows no text whose reading changed.
- `npm run build` passes.
- `npm run verify -- --since origin/main` passes.
