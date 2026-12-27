---
{
  "epic": "prose-claims.md",
  "after": [
    "claims-intermediate-first"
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
Writes the claims for the rule sentences of the Intermediate pages from the unit *Quoting and mentioning* to the review, as `prose-claims.md#sentences` counts them.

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
- `npm run engine-diff -- --diff` shows no text whose reading changed.
- `npm run build` passes.
- `npm run verify -- --since origin/main` passes.

## Open decisions

1. **How a claim may name `bl`, `w#N`, `th_N` and `th#N`.** Six sentences have claims that hold on every word tried, but the check that a claim holds each form its sentence names (`src/grammar/claim-checks.ts`) can't see these four forms. It knows `th` or one letter as part of a word, but not `bl`, so `bl@<Ann>` doesn't count as holding `bl`. It compares a number without its role letter, so `w#3` doesn't count as `w#N`. You settled the same question for `…thom` in `claims-intermediate-first`.
   - (a) The check reads them: `bl` and `gl` as part of a word, as it reads `th`, and a number with its role letter, so that `w#3` is a `w#N`.
   - (b) The pages name whole words in their place, such as `bl@<Ann>` and `w#3`.
   - (c) The six sentences keep no claims, and `spans-as-words.md`, `number-roles.md` and `evidentiality.md` are not listed as claimed.

   **Class:** blocking, Weaker checks.
   **Recommendation (medium):** (a). A learner needs the general form (`w#N` for any place, `bl` before any bracket), which one whole word would hide, and a sentence whose claims have no such word still fails.

   **User decision (2026-12-27):** (a). A learner needs the general form (`w#N` for any place, `bl` before any bracket), which one whole word would hide, and a sentence whose claims have no such word still fails.
