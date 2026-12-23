---
{
  "epic": "wizard-engine.md",
  "after": [
    "wizard-tools"
  ],
  "related": [],
  "effort": "xhigh",
  "size": 1,
  "defer_until": null,
  "cloud": true
}
---
Where a thing is, asked as a query: the last part of `wizard-engine.md#application`. It changes the generic UI for every application, so effort is `xhigh`: a query that fits a claim it should not would call the wrong tool with every other check passing.

## Definition of Done

- *Where is the book?* reaches a query of the wizard's application and answers with the place. Reproduction: `queryFit` (`src/generic-ui/query.ts`) returns undefined for a claim with no verb and for one with a place detail, so the generic UI calls nothing.
- A manifest can describe such a query, and `loadManifest` refuses two functions that would answer one question, as it does two with one verb.
- A claim whose place or missing verb the query's yields line does not have still fits no query; tests cover each case.
- The files, post and filesystem manifests load and behave as before, with no expectation changed.
- A hidden thing's place is not told, as in `wizard-tools`.
- `docs/meta/generic-ui.md#manifests` and `docs/meta/interpreter.md#action-descriptions` own the new shape.
- `npm run verify -- --changed` passes.
