---
{
  "epic": "summaries-from-rows.md",
  "after": [
    "summaries-rehome-beginner",
    "summaries-rehome-intermediate-1",
    "summaries-rehome-intermediate-2",
    "summaries-rehome-advanced"
  ],
  "related": [],
  "effort": "high",
  "size": 2,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "language",
    "tooling",
    "workflow"
  ]
}
---
Step 1 on every stage page, as designed in `summaries-from-rows.md#step-1-the-grammar-files-own-the-text`: the bulk command that story `summaries-owned-text` built moves every stage page's summary text into the grammar files, every stage page is rendered, every summary quote is dropped, and the summary verdicts go away. The rehoming stories have given every row-section pair a cite a learner reads, so dropping the summary quotes leaves no row without a cite into its section.

Pages with no rows keep hand-written summaries under today's rules (decision 3 of `summaries-from-rows.md#open-decisions`): the recipe pages, the Claritish lessons, and the orientation, terminology and tool pages. `root-tails.md` and `tail-suffixes.md`, the two stage pages no row cites, are rendered from owned text in a grammar file like the rest, until story `summaries-sound-lexicon` gives them their home.

Fence the bulk rewrite: commit before and after its `--write`, so its diff stands alone.

## Definition of Done

- The bulk command's `--write` has run on every stage page, and every stage page is a rendered page.
- The coverage report shows no difference between each stage page's summaries at the base commit and their render, apart from whitespace. The handoff gives its counts, and the epic's Problem is not edited.
- Every cite whose quote lay in an agent summary is gone, and the build fails such a cite on any page: the list of rendered pages becomes *every stage page*, and the check no longer reads a list.
- `summaries.noise`, `summaries.pending` and `summaries.judged` are gone from the grammar files and from `GrammarFile`: each entry is now an owned sentence with its kind and `why`. The summary verdict code goes with them. `npm run grammar-rows -- --summaries` reports instead, per page and per band, how many summary sentences come from row text, from noise-kind text and from pending-kind text.
- Every section stamp on a stage page is rewritten under the stamp rule of story `summaries-owned-text` by the tool that writes stamps, not by hand, and `npm run grammar-rows -- --render` passes.
- The checks on row-less pages are unchanged: format, placement, coverage and form misses; a test covers a recipe page.
- `scripts/hooks/procedure-at-edit.mjs` warns on a hand edit of a summary line on a stage page and names the grammar file that owns the sentence; its test covers it.
- [Agent summaries](../../meta/grammar-docs.md#agent-summaries) says a stage page's summary is rendered from the grammar files and is edited there, keeps the rules for hand-written summaries on row-less pages, and its `write-agent-summary` task says which file to edit and which command renders it. [Cites and verdicts](../../meta/grammar-tables.md#verdicts) states that no cite quotes a summary, and loses the summary verdicts. [What the build checks](../../meta/doc-style.md#what-the-build-checks) agrees with both.
- `npm run engine-diff -- --diff` gives zero differences, and `npm run build` passes.
- `npm run verify -- --since origin/main` passes.
