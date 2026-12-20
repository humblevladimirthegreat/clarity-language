---
{
  "epic": "structural-search.md",
  "after": [
    "search-inspect"
  ],
  "related": [],
  "effort": "high",
  "size": 1,
  "defer_until": null,
  "areas": [
    "learner",
    "tooling"
  ]
}
---
The grammar's examples as a second corpus for the Inspect page's search box.

## Definition of Done

- The grammar's examples bullet of `structural-search.md#surfaces` is built: a build-time data loader collects every sentence example span of the grammar with `src/find/examples.ts`, each span one passage, with its page and section anchor.
- The Inspect page's search box gains a choice between the pasted passage and the grammar's examples, and a match from the examples links to its example's section.
- An example span the interpreter does not read is listed under *Not read* with its page, never dropped.
- Whether the loader ships text or readings is chosen by measured payload size and first-search time, both measured for each choice and recorded in the handoff.
- `docs/meta/structural-search.md` states the corpus: what the loader collects and what it ships.
- `npm run build` passes.
