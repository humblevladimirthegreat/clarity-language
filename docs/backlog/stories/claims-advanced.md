---
{
  "epic": "prose-claims.md",
  "after": [
    "claims-intermediate-rest"
  ],
  "related": [],
  "effort": "xhigh",
  "size": 1,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "language",
    "tooling"
  ]
}
---
Writes the claims for the rule sentences of the Advanced pages, and closes the epic, as `prose-claims.md#sentences` counts them.

Effort is `xhigh` because a claim that says less than its sentence, or a false sentence reworded to fit the parser, passes every check.

A sentence that a rejection row quotes starts from that row. One that is false is handled as `prose-claims.md#false` says. No sentence is reworded only to make its claim easier to write.

## Definition of Done

- `npm run grammar-rows -- --claims` lists no rule sentence of these pages without a claim or a `noise` verdict.
- A `noise` verdict given here says why the sentence states no rule, and none is given because a claim was hard to write.
- Every claim has been compared with its sentence by a reader that did not write it, in two rounds at most, and every difference it found is settled or logged as a follow-up (`docs/meta/grammar-tables.md`, *Two rounds, then stop*).
- Every `untestable` reason says what no tool can check, and the solver was asked before a reason says that it can't answer.
- Every claim that is false is fixed in the wording, with the row messages that say the same, or marked `pending` with its reason.
- `prose-claims.md#found` lists each false sentence with what was wrong and what happened, and how many sentences got each kind.
- These pages are listed as claimed.
- With no pass kept, no part of the claims takes longer than the build's slowest other job.
- Every stage page is listed as claimed.
- The last report gives the user every claim still `pending`, from the trial on, with an example and the side that looks wrong.
- `npm run engine-diff -- --diff` shows no text whose reading changed.
- `npm run build` passes.
- `npm run verify -- --since origin/main` passes.
