---
{
  "epic": "prose-claims.md",
  "after": [
    "claims-beginner"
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
Writes the claims for the rule sentences of the Intermediate pages from the unit *Names and spelling* to *Feelings and choices*, as `prose-claims.md#sentences` counts them.

Effort is `xhigh` because a claim that says less than its sentence, or a false sentence reworded to fit the parser, passes every check.

A sentence that a rejection row quotes starts from that row. One that is false is handled as `prose-claims.md#false` says. No sentence is reworded only to make its claim easier to write.

## Definition of Done

- `npm run grammar-rows -- --claims` lists no rule sentence of these pages without a claim or a `noise` verdict.
- A `noise` verdict given here says why the sentence states no rule, and none is given because a claim was hard to write.
- Every claim has been compared with its sentence by a reader that did not write it, and every difference it found is settled.
- Every `untestable` reason says what no tool can check, and the solver was asked before a reason says that it can't answer.
- Every claim that is false is fixed in the wording, with the row messages that say the same, or marked `pending` with its reason.
- `prose-claims.md#found` lists each false sentence with what was wrong and what happened, and how many sentences got each kind.
- These pages are listed as claimed.
- With no pass kept, no part of the claims takes longer than the build's slowest other job.
- `npm run engine-diff -- --diff` shows no text whose reading changed.
- `npm run build` passes.
- `npm run verify -- --since origin/main` passes.

## Open decisions

1. **How a claim may name `…thom`.** The one sentence left without a claim (`for-a-sake.md#motive-tho-time-horizon`) names the motive ending as `…thom`. The check that a claim holds each form its sentence names (`holds` in `src/grammar/claim-checks.ts`) knows `-thom` but not `…thom`, so it refuses claims that a reader found right. A worker's edit of `holds` was refused by the permission check as weakening oversight; the phase owner did not make it in its place, nor reword the page to get past the check.
   - (a) `holds` reads a form that starts with `…` as it reads one that starts with `-`: a word tried must end in it.
   - (b) The page names a whole word, `thawethom`, in place of `…thom`.

   **Class:** blocking, Weaker checks.
   **Recommendation (medium):** (a). The page writes `…thom` because the ending goes on every motive word, which one whole word would hide from a learner, and the check stays as strict as it is for `-thom`.

   **User decision (2026-12-27):** (a). The page writes `…thom` because the ending goes on every motive word, which one whole word would hide from a learner, and the check stays as strict as it is for `-thom`.
