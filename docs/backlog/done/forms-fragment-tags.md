---
{
  "epic": "forms-from-rows.md",
  "after": [
    "forms-retie",
    "forms-word-grammar",
    "forms-word-drill"
  ],
  "related": [],
  "effort": "high",
  "size": 2,
  "defer_until": null,
  "areas": [
    "language",
    "tooling"
  ]
}
---
The tag on a fragment, as `forms-from-rows.md#fragments` designs it (decision 3 of `forms-from-rows.md#open-decisions`): every tool that reads grammar pages reads it, the site renders it, and the tagger writes each tag a rule decides. Story `forms-retie` left the fragment finder in `src/forms/fragments.ts` and its report, `npx --no-install tsx scripts/lint-ageben-docs.ts --fragments`; the epic's section holds its counts. Story `forms-fragment-hand-tags` tags what the tagger leaves, and story `forms-fragment-check` turns on the build check.

Work in this order, so that no step breaks the build:

1. Every tool that reads grammar pages learns the tag before any page carries one.
2. The tagger runs with `--write` as a commit of its own ([fence automated rewrites](../../meta/procedures/conducting.md#fence-automated-rewrites)).

## Definition of Done

- Every script and test that reads Ageben spans from a grammar page reads a tagged span as its letters, and the handoff lists them; a test shows a page with tagged spans in prose, in a table cell, in a heading and in an agent summary reading as the same page untagged.
- The site renders a tagged span as the text of the untagged span, heading permalink labels included.
- `npm run forms -- --tag-fragments` tags each untagged fragment its section's sets decide, else the one form of any set it spells, with a dry run before `--write` that prints each tag by the any-set rule as a `review` line and lists each fragment it leaves with its page.
- The tagger tags no fragment on a page no family file judges.
- `npm run forms -- --tag-fragments --write` has run as a commit of its own, and no page's rendered text changes.
- `npm run build` is clean.
- `npm run verify -- --changed` passes.
- Decision 4 of `forms-from-rows.md#open-decisions` is built as its User decision says.
