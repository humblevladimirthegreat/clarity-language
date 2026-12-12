---
{
  "epic": "prose-in-step.md",
  "after": [
    "prose-in-step-judge-beginner"
  ],
  "related": [],
  "size": 4,
  "defer_until": null
}
---
The Intermediate summaries judged, as designed in `prose-in-step.md#summary-verdicts` under *Judging*: every sentence of every agent summary on a Intermediate stage page (`docs/grammar/intermediate/`, 202 summaries on 2026-12-12) gets a verdict, and each page joins the judged list of the grammar file that judges its prose.

Work a page at a time in reading order (`docs/grammar/.vitepress/lib/reading-order.json`), reading each section's row block before its summary. Judge against the rows and the engine: check every witness a new cite needs in one batched `node scripts/parse.mjs --check-lexicon` call per cluster. A sentence the engine disagrees with is `pending` with what differs; nothing here changes a form, a reading or what the parser accepts.

## Definition of Done

- Every Intermediate stage page is on a grammar file's judged list for summaries.
- `npm run grammar-rows` reports no summary sentence without a verdict on a Intermediate page.
- Each noise entry gives one clause on why its sentence states no rule, and each pending entry says what the engine does instead or which rule no field can state.
- A summary sentence that states a rule the engine already follows and a field can hold is backed by a row with witnesses, not marked noise.
- A summary sentence that states something its section's prose does not teach is cut from the summary, and `npm run -s lint:agent-summaries` passes.
- Each section whose rows changed has its stamp confirmed.
- The phase report gives the counts backed, noise and pending for the band, and lists each pending entry added, for the user's backlog.
- `npm run engine-diff -- --diff` shows no reading change.
- `npm run verify -- --changed` passes.
- `npm run build` is clean.
