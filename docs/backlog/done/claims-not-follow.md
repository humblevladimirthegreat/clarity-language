---
{
  "epic": "prose-claims.md",
  "after": [
    "row-quotes-whole",
    "claims-match-sentences"
  ],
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
Builds what the claims of the four stories after it need: `prose-claims.md#not-follow`, `prose-claims.md#sentences`, `prose-claims.md#gate` and `prose-claims.md#time`.

Effort is `xhigh` because a claim that something does not follow holds for any question the solver fails to read, unless its guard is right.

## Definition of Done

- A claim can say that a sentence does not follow, with the answer it means, *unknown* or *no*, and with the frame for which the solver must say *yes*.
- A test shows that such a claim fails when the solver says *yes*, when it gives the other of the two answers, when it answers *beyond* or refuses the question, and when the guarding frame gets anything but *yes*.
- The reading of a claim that `claims-match-sentences.md` builds covers the new kind, with a test.
- Each `untestable` reason of the trial that says only what does not follow is replaced by a claim, or says why the solver can't answer it. The solver was asked each time.
- `npm run grammar-rows -- --claims` lists the rule sentences too. For one with no claim it prints the rows that quote it, with their rejection ids and witnesses. A sentence with a `noise` verdict is not listed as missing one.
- A page can be listed as claimed. A test shows that the build fails on a rule sentence of such a page with neither a claim nor a `noise` verdict, and that the message prints what `--claims` does.
- The solver's claims keep their passes. A test shows that a changed claim runs alone, that a change to a page or to a grammar file's prose runs none, and that a change to the solver runs them all.
- The claims are split into parts that run beside each other, and adding claims adds parts without anyone editing a list. The handoff gives the time of each part with no pass kept.
- `docs/meta/grammar-tables.md#claims` covers the new kind, the rule sentences and the claimed pages. `docs/meta/grammar-docs.md` tells an author what a new rule sentence on a claimed page needs.
- `npm run engine-diff -- --diff` shows no text whose reading changed.
- `npm run build` passes.
- `npm run verify -- --since origin/main` passes.
