---
{
  "epic": "forms-from-rows.md",
  "after": [
    "forms-fragment-tags"
  ],
  "related": [],
  "effort": "xhigh",
  "size": 3,
  "defer_until": null,
  "areas": [
    "language"
  ]
}
---
Every fragment the tagger of story `forms-fragment-tags` leaves is tagged by hand from its sentence, as `forms-from-rows.md#fragments` designs it (decision 3 of `forms-from-rows.md#open-decisions`). `npm run forms -- --tag-fragments` lists each fragment it leaves with its page. Leaves each take a group of pages sharing no file. Story `forms-fragment-check` turns on the build check once no fragment is left untagged.

Effort is `xhigh` because a hand tag that names the wrong one of two members spelled alike passes every check until the two move apart.

## Definition of Done

- Each fragment the tagger leaves is tagged by hand from its sentence, `none` when it names no form, and the handoff gives the count of hand tags per page.
- Every fragment on the grammar pages carries a tag: `npm run forms -- --tag-fragments` leaves none.
- No page's rendered text changes.
- `npm run build` is clean.
- `npm run verify -- --changed` passes.
