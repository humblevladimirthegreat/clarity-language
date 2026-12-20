# search-inspect handoff

**Status:** IN PROGRESS, 2026-12-20, phase 1 done; the Definition of Done holds, and the next commit removes this handoff.
**Landable cut:** C2: D1, D2, D3, D4, D5, D6 and D7 hold through it.

## Work map

- D1 (the search box under the `GlossViewer` on `docs/grammar/inspect.md`): C2, holds.
- D2 (headings with counts; each match's answer, steps, evidence, in force or former, switch labels; *Not read*): C1, holds.
- D3 (choosing a match highlights its clause in the passage): C1, holds.
- D4 (the page reaches `src/search/` only through `@search-browser`; `src/browser-entries.test.ts` passes): C1, holds.
- D5 (agent summary, teaching prose, read-by block regenerated): C2, holds.
- D6 (the worked example pasted and asked in the built site, recorded here): C2, holds.
- D7 (`npm run build` passes): C2, holds.
- C1 (D2, D3, D4): landable.
- C2 (D1, D5, D6, D7): landable.

## Done items that hold

- D1: `docs/grammar/inspect.md` `## Search` with `<PassageSearch />` under `<GlossViewer />` (phase 1).
- D2: `PassageSearch.vue` shows each heading with its count, each match's answer, steps and labels (evidence, switch labels, in force or former), *Not read* and the tally; `src/search/passage.test.ts` (phase 1).
- D3: `matchWords` marks the clause; `GlossOverlay`'s `searchHits` marks the tokens; the built-site check below (phase 1).
- D4: `PassageSearch.vue` imports only `@search-browser` from `src/search/`; `src/browser-entries.test.ts` passed (phase 1).
- D5: agent summary and prose, style tail by `style-editor`; `npm run page-readers -- --write` wrote nothing, the block was up to date (phase 1).
- D6: built site, headless Chromium on `dist/grammar/inspect.html?text=<the five sentences>`, query `yel zar bazozon varal.`: **Asserted (2)**: sentence 1, answer `alazun`, steps none, *by memory from azurom; in force*; sentence 4, answer `alazun`, steps none, *by hearsay; in force*. **Denied, told by azozon (1)**: sentence 2, answer `ahelan`, steps *told by azozon, denied*. **Supposed (1)**: sentence 3, answer `ozemon`, steps *supposed*. Sentence 5 absent. Tally: by owner speaker 3, azozon 1; first-hand 1, by report 3; in force 4. Choosing the Supposed match marked `zozemon bazozor varal` in the gloss. No page errors (phase 1).
- D7: `npm run build` passed, and the full `npm run verify` passed (phase 1).

## Closed files

- `src/search/passage.ts`
- `src/search/passage.test.ts`
- `src/search/browser.ts`
- `docs/grammar/.vitepress/composables/useSearchHighlight.ts`
- `docs/grammar/.vitepress/components/PassageSearch.vue`
- `docs/grammar/.vitepress/components/GlossViewer.vue`
- `docs/grammar/.vitepress/components/GlossOverlay.vue`
- `docs/grammar/.vitepress/theme/index.ts`
- `docs/grammar/.vitepress/tsconfig.json`
- `scripts/lint-md-balance.mjs`
- `docs/grammar/inspect.md`
- `docs/meta/structural-search.md`

## Clusters left

none.

## Open files

none.

## Facts

- `passageOf(id, text, tables)` builds one passage of one turn by `PASSAGE_SPEAKER` (`speaker`); `matchWords(m): PassageWord[]` (`{ at, raw }`) gives the matched clause's words without its dependent, or for a match in a quote the words of the clause holding it. Both are exported from `src/search/browser.ts`.
- `useSearchHighlight()` is a shared `ref<readonly number[] | null>` of word positions; `GlossViewer` maps them to token indices by `token.word.at` and passes `searchHits` to `GlossOverlay`, which adds the `searchHit` class and scrolls to the first.
- `search-examples` reuses `PassageSearch.vue` and the `@search-browser` entry.

## Decisions settled

- **The pasted text is one passage of one turn** (autonomous, Code shape): the Inspect box has one textarea and no speakers; the speaker is `speaker`.
- **The box is its own component under `GlossViewer`, sharing the highlight through a composable** (autonomous, Code shape): the page places it under the viewer, as the story says, and `GlossViewer` stays one tool.
- **The highlight marks the matched clause's own words, without its dependent; a match inside a quote marks the outermost reading's words** (autonomous, Following the grammar): the clause is what matched, and a quote's positions are not the text's.
- **The search runs on Search, not on each keystroke, and editing the passage clears the results** (autonomous, Code shape): each search parses the passage again as a log.

## Decisions for the user

none.
