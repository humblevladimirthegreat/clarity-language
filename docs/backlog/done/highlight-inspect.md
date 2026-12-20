---
{
  "epic": "syntax-highlighting.md",
  "after": [
    "highlight-pages"
  ],
  "related": [
    "search-inspect"
  ],
  "effort": "high",
  "size": 1,
  "defer_until": null,
  "areas": [
    "learner"
  ]
}
---
The marks on the Inspect page: the Inspect page bullet of `syntax-highlighting.md#surfaces`, drawn over the pasted passage with the CSS `highlight-pages` added.

## Definition of Done

- The Inspect page's viewer (`GlossViewer`) draws the annotation list of `src/highlight/` over the pasted passage, as decision 1 of `syntax-highlighting.md#open-decisions` says for the viewer, with the same CSS as grammar pages.
- The page reaches `src/highlight/` only through a browser entry's alias in `docs/grammar/.vitepress/config.ts`, and `src/browser-entries.test.ts` passes.
- The pronoun hover does not take over the gloss overlay's click and hover inspect of a word: both work on the same word.
- A passage whose words do not map, or a sentence that does not parse, gets no marks, and the rest of the passage keeps its marks.
- The Inspect page's prose names the marks, its agent summary says what they show, and its read-by block is regenerated with `npm run page-readers -- --write`.
- `docs/meta/structure-highlighting.md` names the Inspect page as the second place the marks are drawn.
- `npm run build` passes.
