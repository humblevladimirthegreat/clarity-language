---
{
  "epic": "structural-search.md",
  "after": [
    "search-core"
  ],
  "related": [],
  "effort": "high",
  "size": 1,
  "defer_until": null,
  "areas": [
    "learner"
  ]
}
---
The search box on the Inspect page, over the pasted passage.

## Definition of Done

- The Inspect page bullet of `structural-search.md#surfaces` is built: a search box under the `GlossViewer` on `docs/grammar/inspect.md`, over the pasted passage, taking an Ageben query.
- The results show each heading with its count, each match with its answer, steps, evidence, in-force or `former`, and switch labels, as `structural-search.md#result` lists them, and the *Not read* list.
- Choosing a match highlights its clause in the passage.
- The page reaches `src/search/` only through its browser entry's alias in `docs/grammar/.vitepress/config.ts`, and `src/browser-entries.test.ts` passes.
- The page's new section has an agent summary and teaching prose per `doc-style.md`, and its read-by block is regenerated with `npm run page-readers -- --write`.
- The worked example's passage (`structural-search.md#worked-example`), pasted and asked in the built site, shows the table's headings and answers, and the handoff records it.
- `npm run build` passes.
