# highlight-pages handoff

**Status:** IN PROGRESS, 2026-12-20, phase 1 (preflight).
**Landable cut:** none (no cluster built yet).

## Work map

- D1 (the markdown-it transform marks each eligible span at build time, a blockquote's spans read as one passage): C1, C2; open.
- D2 (clause joins drawn as decision 4 (c) says, on a page): C2; open.
- D3 (grammar pages load no parser or interpreter code for the marks): C2; open.
- D4 (the theme's CSS draws each mark within its constraints, light and dark, each with a cue that is not colour): C2; open.
- D5 (a test: a marked span's text content equals the unmarked span's): C1, C2; open.
- D6 (a test: morph-gloss lines, English, word, unclassified and `lint: error` spans left as they were; a fragment's context never drawn): C2; open.
- D7 (a `SELF` span keeps the site's name filling, marks on the right words): C2; open.
- D8 (the transform's rule on `docs/meta/structure-highlighting.md`): C3; open.
- D9 (the handoff records the docs build's time before and after): C3; open.
- D10 (the built site shows the marks of `joins.md#clause-joins` and `topic.md#topic`, recorded in the handoff): C3; open.
- D11 (an `ageben` language registered for the highlighter; no *not loaded* warning): C2; open.
- D12 (`npm run build` passes): C3; open.

- C1 (D1, D5): landable.
- C2 (D1, D2, D3, D4, D5, D6, D7, D11): landable.
- C3 (D8, D9, D10, D12): landable.

## Done items that hold

none yet.

## Closed files

none yet.

## Clusters left

1. **C1: the shared pieces in `src/`** (D1, D5). `src/highlight/markup.ts` (new): one span's text and its marks to HTML, nested elements over character ranges, an element split where two ranges cross, text runs passed through a callback (escaping, or the `SELF` component); `src/highlight/passage.ts` (new): a passage of several spans read as one text, each annotation's ranges mapped back to its span, a stretch that crosses spans split per span, pronoun ids; `src/highlight/index.ts` (exports); `src/lint/template-trace.ts:180-205` (a new export giving the fragment's filled text and its offset, beside `traceFragment`); tests `src/highlight/markup.test.ts`, `src/highlight/passage.test.ts` (new).
2. **C2: the docs build** (D1, D2, D3, D4, D5, D6, D7, D11). `docs/grammar/.vitepress/lib/highlight-md.ts` (new): a core rule after `learnerNameSlots`, classifying each inline code span with `classifyAgebenSpan` (marker from the `html_inline` `<!-- lint: … -->` just before it), grouping by blockquote, storing marks on the token; a `code_inline` renderer that draws them and defers to the earlier rule otherwise; `docs/grammar/.vitepress/lib/highlight-md.test.ts` (new, with `createMarkdownRenderer` as `form-tag-md.test.ts` does); `docs/grammar/.vitepress/config.ts:150-157` (register it, and the `ageben` language: `languageAlias` or `languages`); `docs/grammar/.vitepress/theme/highlight.css` (new), `docs/grammar/.vitepress/theme/highlight-hover.ts` (new), `docs/grammar/.vitepress/theme/index.ts` (import both).
3. **C3: the rule, the checks** (D8, D9, D10, D12). `docs/meta/structure-highlighting.md` (the transform's rule; drop *No page draws them yet*), `AGENTS.md` (its row names grammar pages), the docs build time after, the built site's `joins.html` and `topic.html` checked (playwright is installed), `npm run build`.

## Open files

none.

## Facts

- `highlight(text, tables)` and `highlightReadings(text, readings, inventory)` in `src/highlight/index.ts`; `Annotation` is `FenceAnnotation | ClauseFenceAnnotation | TopicAnnotation | PronounAnnotation`, each a `Stretch` (`words: [number, number]`, `range: { start, end }`), with `fence`: `list` (`role` / `verb` / `stance`), `join`, `series`, `open`, `depth`; `clauseFence`: `joins`, `series`, `open`, `depth`, `segments`; `topic`: `opening` (`introduce` / `change` / `return` / `clear`), `sentences`; `pronoun`: `sort` (`topic` / `tag` / `plain`), `to`.
- Tables at build time: `loadDefaultTables()` from `src/parse/default-tables.ts`.
- `classifyAgebenSpan(text)` in `src/lint/ageben-docs.ts`; `traceFragment(text, tables)` in `src/lint/template-trace.ts` fills `withContext` slots with `fillers().fragmentBefore` / `fragmentAfter`.
- Markers sit right against the span on the pages: `<!-- lint: error -->` then the backtick; one `lint: fragment` span on the site (`hooks.md`, a paragraph).
- `learnerNameSlots` renders a `SELF` inline span as `<SelfCode text="…" />`; `SelfCode` splits its text on `SELF(?=[a-z])`, and `bare` renders a `span`.
- Probe over every grammar page: 7247 sentence and phrase spans, 1379 with marks, 1560 annotations, about 6.4 s to highlight them all, each read alone.
- The docs build before the transform (`npx --no-install vitepress build docs/grammar`, timed, at `d20925285`): 47 s wall, *build complete in 46.52s*. Its log also prints *The language 'ageben' is not loaded* for each `ageben` fence, so the after build's log checks D11 too.
- VitePress 1.6.4: `markdown.languageAlias` and `markdown.languages` exist.

## Decisions settled

1. **Grouping a blockquote.** Autonomous (code shape, following the epic's decision 3). The blockquote's sentence spans (and `lint: moved` ones) form one passage, joined by a space in page order; each phrase is read alone. When the joined passage gives no annotations where its spans alone give some (it fails to parse or map), each span is read alone. A span outside any blockquote is its own passage.
2. **A fragment's context.** Autonomous (following `syntax-highlighting.md#eligible`). The first context filling that parses is read; a mark is kept only when every word it covers is the fragment's own, and an antecedent in the context is dropped from its pronoun.
3. **The topic rule.** Autonomous (within `syntax-highlighting.md#marks`' constraints). A bar at the left edge of each sentence of a stretch, drawn with a shadow so nothing moves; a clearing linker gets its marker and its stretch no bar.
4. **The pronoun hover.** Autonomous (the epic allows *a small script or CSS alone*). A delegated `mouseover` in the theme outlines each element whose id the pronoun names; ids are unique on the page.

## Decisions for the user

none.
