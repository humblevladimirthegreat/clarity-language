**Status:** IN PROGRESS, 2026-12-20, phase 1 preflight.

**Landable cut:** none (C1 not yet built).

## Work map

- D1 (the viewer draws the annotation list with the grammar pages' CSS): C1, open.
- D2 (`src/highlight/` only through an alias in `config.ts`; `src/browser-entries.test.ts` passes): C1, open.
- D3 (the pronoun hover leaves the overlay's click and hover inspect working on the same word): C1, open.
- D4 (a sentence that does not parse or map gets no marks; the rest keep theirs): C1, open.
- D5 (the Inspect page's prose, agent summary and read-by block): C1, open.
- D6 (`docs/meta/structure-highlighting.md` names the Inspect page): C1, open.
- D7 (`npm run build` passes): C1, open.

- C1 (D1, D2, D3, D4, D5, D6, D7): landable.

Forecast: one cluster, `outline --cluster` ~55k; one phase, matching the story's `size` of 1.

## Done items that hold

none

## Closed files

none

## Clusters left

1. C1 (D1 to D7 by id: D1, D2, D3, D4, D5, D6, D7):
   - `src/highlight/passage.ts`, `src/highlight/passage.test.ts`, `src/highlight/index.ts`: a `textMarks` export, a passage's elements read whole, else each sentence alone with its ranges shifted into the text.
   - `docs/grammar/.vitepress/config.ts`: alias `@highlight-browser` to `src/highlight/index.ts`.
   - `src/browser-entries.test.ts`: drop `UNALIASED`, now aliased.
   - `docs/grammar/.vitepress/lib/viewer-marks.ts` (new) and its test: each token's share of the marks as HTML.
   - `docs/grammar/.vitepress/components/GlossViewer.vue`, `GlossOverlay.vue`: compute and draw the marks inside each token.
   - `docs/grammar/.vitepress/theme/highlight.css`: selectors `code.ab-marked` become `.ab-marked`, so the stream takes the same rules.
   - `docs/grammar/inspect.md`: a `## Marks` section with its agent summary; `npm run page-readers -- --write`.
   - `docs/meta/structure-highlighting.md`: an Inspect page section; `AGENTS.md` row.

## Open files

none

## Facts

- `inspectText` tokens carry `start` and `end` in the text as written; word tokens carry `word.at`. `result.parsed` is the whole text's parse, absent when a word or the sentence fails.
- `installPronounHover(document)` runs on every page from `theme/index.ts` and lights `[data-ab-id]` anywhere in the document; build-time ids are `ab1`, `ab2`, …, so the viewer's ids take another prefix.

## Decisions settled

- **The marks sit inside each token's chip** (Autonomous): the stream is a flex row of chips that carry the overlay's click, hover and selection, so each chip's text gets its share of the marks (`splitMarks` over token ranges) as nested spans; the chip stays the click target and the pronoun span inside it takes the hover, so both work on one word (D3). A separate marked copy of the passage would leave the words with the marks uninspectable.
- **A topic's sentence rule is drawn on the sentence's first token only** (Autonomous): split per chip it would draw a rule before every word, where a grammar page draws one at the sentence's left edge.
