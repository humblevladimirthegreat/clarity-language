---
{
  "epic": "design-search.md",
  "after": [
    "design-search-moves"
  ],
  "related": [],
  "effort": "high",
  "size": 1,
  "defer_until": null
}
---
Feature mode, as designed in `design-search.md#feature`: given a feature the user names, the ways to implement it, the cheapest first.

A feature spec is a small file: the English job in a sentence, three or more English examples, the values it contrasts when it is a paradigm, and its band. The routes come in a fixed order: already sayable, a hole, a fill, an eviction. The first route uses the English helper; print `npm run -s procedure -- english-helper` before calling it, and confirm each suggestion with the parser and the reader in one batched call, never one call per example.

The report ends with the [feature criteria](../../meta/feature-criteria.md) as an unanswered checklist. The tool judges none of them.

## Definition of Done

- A feature spec has a stated format, and `npm run design-search -- --feature FILE` fails a spec that lacks a part, saying which.
- The sayable route gives, for each English example, the Ageben the helper suggests that the parser and the reader confirm, with its syllable count and the sections that teach it.
- The hole route lists each paradigm hole whose predicted reading matches the job.
- The fill and eviction routes come from the search of `design-search.md#moves`, with the job's estimated frequency.
- Each route carries its cost terms, and the routes are printed cheapest first by the order of `design-search.md#cost`.
- The report ends with the feature criteria as an unanswered checklist.
- A test runs a spec for a job the language already says and gets the sayable route first.
- `docs/meta/procedures/design-search.md` states how to write a spec and read the report.
- `npm run verify -- --changed` passes.
