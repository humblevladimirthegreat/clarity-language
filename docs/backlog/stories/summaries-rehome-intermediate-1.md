---
{
  "epic": "summaries-from-rows.md",
  "after": [
    "summaries-owned-text"
  ],
  "related": [],
  "effort": "xhigh",
  "size": 2,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "language"
  ]
}
---
Decision 5 of `summaries-from-rows.md#open-decisions` on the first half of the Intermediate pages: each row-section pair whose only quotes into the section lie in its agent summary gets a cite a learner reads, so the flip can drop every summary quote. Measured 2026-12-22: about 170 such pairs on these pages: the pages of the Intermediate units from *Names and spelling* through *Feelings and choices* in `docs/grammar/.vitepress/lib/reading-order.json`, a pair exception's on `because-and-iff.md` included.

Start from the summary-only report that story `summaries-owned-text` built, on these pages. It lists each pair with its candidates. The work is judgment, one pair at a time: the cite must quote what teaches the row's rule to a learner, not merely a sentence that names one of its forms. This story edits grammar files only, never a page: no prose sentence is added or reworded for it. Effort is `xhigh` because a cite that quotes a sentence that does not state the rule passes every check unseen.

## Definition of Done

- Each pair on these pages that the report lists has a cite into its section that a learner reads, as decision 5 of `summaries-from-rows.md#open-decisions` is built as its User decision says: a prose sentence of the section that states the row's rule; where none does, the example or the table row of the section that shows it; and only where neither exists, the anchor with no quote and a reason.
- An example is quoted only where it is one of the row's own witnesses, so its parse uses the row; a witness quoted so is marked as a teaching witness where it is not one yet.
- No page under `docs/grammar/` changes.
- Each bare cite's reason names what the section lacks, and the handoff lists every bare cite, so the user can see which sections teach a rule only in their summary.
- The report lists no pair on these pages, and the summary quotes stay in place: the flip drops them.
- `npm run grammar-rows -- --check` passes, and `npm run engine-diff -- --diff` gives zero differences.
- `npm run verify -- --since origin/main` passes.
