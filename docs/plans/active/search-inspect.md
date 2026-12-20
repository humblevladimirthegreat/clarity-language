# search-inspect handoff

**Status:** IN PROGRESS, 2026-12-20, phase 1 preflight.
**Landable cut:** none (no cluster committed yet).

## Work map

- D1 (the search box under the `GlossViewer` on `docs/grammar/inspect.md`, over the pasted passage): C2, open.
- D2 (headings with counts; each match's answer, steps, evidence, in force or former, switch labels; *Not read*): C1, open.
- D3 (choosing a match highlights its clause in the passage): C1, open.
- D4 (the page reaches `src/search/` only through `@search-browser`; `src/browser-entries.test.ts` passes): C1, open. The alias `@search-browser` is already in `docs/grammar/.vitepress/config.ts`, and the test reads every `${srcDir}` alias, so the test already covers the entry.
- D5 (agent summary, teaching prose, read-by block regenerated): C2, open.
- D6 (the worked example pasted and asked in the built site, recorded here): C2, open.
- D7 (`npm run build` passes): C2, open.
- C1 (D2, D3, D4): landable (a registered component no page uses yet, with its tests).
- C2 (D1, D5, D6, D7): landable.

Forecast: C1 about 46k (`outline --cluster`, × 3.25), C2 about 15k plus the build and a browser check: one phase, as the story's `size` says.

## Done items that hold

none yet.

## Closed files

none yet.

## Clusters left

1. **C1** (D2, D3, D4): the search core for a pasted passage and the box.
   - `src/search/passage.ts` (new): the pasted text as one passage, and the word positions a match highlights.
   - `src/search/passage.test.ts` (new): the worked example pasted as one text gives the table; the highlight positions.
   - `src/search/browser.ts`: export the new helpers.
   - `docs/grammar/.vitepress/composables/useSearchHighlight.ts` (new): the shared highlight, as `useInspectorText` shares the text.
   - `docs/grammar/.vitepress/components/PassageSearch.vue` (new): the query box, headings, matches, *Not read*, tally.
   - `docs/grammar/.vitepress/components/GlossViewer.vue`: pass the highlight to `GlossOverlay`, switch to the gloss view.
   - `docs/grammar/.vitepress/components/GlossOverlay.vue`: a `searchHits` prop that marks and scrolls to the tokens.
   - `docs/grammar/.vitepress/theme/index.ts`: register `PassageSearch` among the async tools.
2. **C2** (D1, D5, D6, D7): the page and the meta page.
   - `docs/grammar/inspect.md`: `## Search` under `<GlossViewer />`, its agent summary and prose, `<PassageSearch />`; read-by block by `npm run page-readers -- --write`.
   - `docs/meta/structural-search.md`: the *Where it runs* site bullet names the Inspect box and its highlight.
   - `npm run build`, then the worked example in the built site (`npm run docs:preview` and a scratch Playwright script), its headings and answers recorded under **Facts**.

## Open files

none.

## Facts

- `search(query, passages, { tables })` and `stepWords`, `termText` are exported from `src/search/browser.ts`; `SearchMatch` has `sentence`, `turn`, `answer[].text`, `steps`, `heading.title`, `evidenceLabels`, `inForce`, `switchLabels`, `owner`, `match.path.readings` (outermost first).
- A log of one turn parses `closed(text)`; its `LexWord.at` positions are those of `inspectText`'s parse of the same text, so a match's word positions map to `GlossOverlay` tokens by `token.word.at`.
- A quote's readings point into the quote's own parse, so their `at` positions are not the text's.

## Decisions settled

- **The pasted text is one passage of one turn** (autonomous, Code shape): the Inspect box has one textarea and no speakers; the speaker is `speaker`.
- **The box is its own component under `GlossViewer`, sharing the highlight through a composable** (autonomous, Code shape): the page places it under the viewer, as the story says, and `GlossViewer` stays one tool.
- **The highlight marks the matched clause's own words, without its dependent; a match inside a quote marks the outermost reading's words** (autonomous, Following the grammar): the clause is what matched, and a quote's positions are not the text's.

## Decisions for the user

none.
