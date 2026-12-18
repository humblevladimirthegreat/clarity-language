---
{
  "epic": "prose-in-step.md",
  "after": [
    "prose-in-step-judge-intermediate-2"
  ],
  "related": [],
  "effort": "xhigh",
  "model": "opus",
  "size": 3,
  "defer_until": null
}
---
Part 3 of 3 of the Intermediate summaries judged, as designed in `prose-in-step.md#summary-verdicts` under *Judging*: every sentence of every agent summary on the Intermediate stage pages of the last six units, *Setting the scene* through *Putting it together* in `docs/grammar/.vitepress/lib/reading-order.json` (21 pages, 69 summaries on 2026-12-17) gets a verdict, and each of these pages joins the judged list of the grammar file that judges its prose. The pages, in reading order, all under `docs/grammar/intermediate/`: `in-clause-hooks`, `discourse-hooks`, `more-occasions`, `ranges`, `locative-relations`, `viewpoint`, `role-parts`, `compound-families`, `of-relations`, `same-role-words`, `measures-and-percent`, `comparative-arity`, `bars`, `vague-amounts`, `contrary-to`, `residue-and-former`, `dated-channel`, `mirative`, `notional`, `want-and-decide`, `word-reach`.

**Why `xhigh`:** a difference settled on its row changes the row, the page and the engine in one commit, and a wrong noise verdict passes every check unseen.

Work a page at a time in reading order, reading each section's row block before its summary. Judge against the rows and the engine: check every witness a new cite needs in one batched `node scripts/parse.mjs --check-lexicon` call per cluster. A sentence the engine disagrees with is settled on its row when a rule of settling a difference (`grammar-tables.md#settling`) covers it, with the row, the page and the engine changing in one commit per [changing a family with rows](../../meta/grammar-tables.md#changing); otherwise it is `pending` with what differs. Pages outside this part are left alone, unless settling a difference on a row changes one of them.

## Definition of Done

- Every page this part names is on a grammar file's judged list for summaries.
- `npm run grammar-rows` reports no summary sentence without a verdict on a page this part names.
- Each noise entry gives one clause on why its sentence states no rule, and each pending entry says what the engine does instead or which rule no field can state.
- A summary sentence that states a rule the engine already follows and a field can hold is backed by a row with witnesses, not marked noise.
- A summary sentence that states something its section's prose does not teach is cut from the summary, and `npm run -s lint:agent-summaries` passes.
- Each section whose rows changed has its stamp confirmed.
- The phase report gives the counts backed, noise, pending and settled for this part's pages, lists each pending entry added, for the user's backlog, and names for each difference settled the rule that settled it.
- `npm run engine-diff -- --diff` against the record saved at the story's start shows only the changes of the differences the story settled.
- `npm run verify -- --changed` passes.
- `npm run build` is clean.
- `npm run grammar-rows` reports no summary sentence without a verdict on any Intermediate stage page.
