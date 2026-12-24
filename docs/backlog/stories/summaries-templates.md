---
{
  "epic": "summaries-from-rows.md",
  "after": [
    "summaries-data-homes",
    "summaries-drop-cues"
  ],
  "related": [],
  "effort": "xhigh",
  "size": 3,
  "defer_until": null,
  "cloud": false,
  "areas": [
    "language",
    "tooling"
  ]
}
---
Step 2's template renderer and its first families, as designed in `summaries-from-rows.md#step-2-templates-over-the-structured-fields`: English sentences rendered from a row's structured fields replace its owned text where the template carries the same content. Effort is `xhigh` because a template that misstates a rule passes every check, and only the user's review of the coverage report catches it.

**First families.** The owner picks them from a dry-run count of the sentences a template would carry in each family, the families that carry the most first, and writes a follow-on story with `npm run backlog -- new` from the main checkout, with no priority, for each family left. The count goes in the epic's Stories section, which lists the follow-on stories.

**The user's review.** Before the commit that deletes owned text a template replaces, the owner writes the coverage report for those sentences under `tmp/` and parks with one decision: (a) accept the report, or (b) the sentences that keep their owned text.

## Definition of Done

- One renderer writes an English sentence from a row's structured fields: its slot and shape spelled through the form tables (spelling, English, job), its positions (`at`), partners and counts, its reach and family, its endings and roles, and a rejection row's `advice` as the near miss. Each fragment it writes carries its `{data-form=…}` tag, and `npm run lint:agent-summaries -- --forms` passes on its output.
- A row says whether its summary sentence in a section comes from the template or from its owned text; with no owned text, the template renders it.
- In the first families, each sentence the user accepted is rendered by the template, and its owned text is gone.
- A rule that the template cannot carry and only owned text states is listed by `npm run grammar-rows -- --summaries` as a missing field, by row and the field it lacks, as [what a row holds](../../meta/grammar-tables.md#rows) treats a rule no field holds.
- `npm run grammar-rows -- --summaries` counts, per page and per band, the sentences from a template, from owned text, from each data home, and still pending.
- The review park has been answered.
- The follow-on stories for the remaining families are written, and the epic's Stories section lists them with the dry-run count.
- [What a row holds](../../meta/grammar-tables.md#rows) states the templates: which fields each renders and how a row chooses between template and owned text.
- `npm run engine-diff -- --diff` gives zero differences, and `npm run build` passes.
- `npm run verify -- --since origin/main` passes.
