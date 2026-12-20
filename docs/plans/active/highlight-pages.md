# highlight-pages handoff

**Status:** IN PROGRESS, 2026-12-20, phase 1 (landing: every Done item holds; this handoff is removed in the next commit).
**Landable cut:** C3: D1 to D12 hold through it (D1, D2, D3, D4, D5, D6, D7, D8, D9, D10, D11, D12).

## Work map

- D1 (the markdown-it transform marks each eligible span at build time, a blockquote's spans read as one passage): C1, C2; holds.
- D2 (clause joins drawn as decision 4 (c) says, on a page): C2; holds.
- D3 (grammar pages load no parser or interpreter code for the marks): C2; holds.
- D4 (the theme's CSS draws each mark within its constraints, light and dark, each with a cue that is not colour): C2; holds.
- D5 (a test: a marked span's text content equals the unmarked span's): C1, C2; holds.
- D6 (a test: morph-gloss lines, English, word, unclassified and `lint: error` spans left as they were; a fragment's context never drawn): C1, C2; holds.
- D7 (a `SELF` span keeps the site's name filling, marks on the right words): C2; holds.
- D8 (the transform's rule on `docs/meta/structure-highlighting.md`): C3; holds.
- D9 (the handoff records the docs build's time before and after): C3; holds.
- D10 (the built site shows the marks of `joins.md#clause-joins` and `topic.md#topic`, recorded in the handoff): C3; holds.
- D11 (an `ageben` language registered for the highlighter; no *not loaded* warning): C2; holds.
- D12 (`npm run build` passes): C3; holds.

- C1 (D1, D5, D6): landable.
- C2 (D1, D2, D3, D4, D5, D6, D7, D11): landable.
- C3 (D8, D9, D10, D12): landable.

## Done items that hold

- D1: phase 1, `docs/grammar/.vitepress/lib/highlight-md.test.ts` (the blockquote's second span links to the first's list).
- D2: phase 1, the same test (two `ab-clause` segments broken at `xam`), and the built `joins.html` (31 clause segments).
- D3: phase 1; the theme adds only `highlight.css` and `highlight-hover.ts`, which imports nothing; the marks are static HTML from the build.
- D4: phase 1, `docs/grammar/.vitepress/theme/highlight.css`, checked in light and dark screenshots of the built site.
- D5: phase 1, `src/highlight/passage.test.ts` (markup) and `highlight-md.test.ts` (the page's text content with and without the marks).
- D6: phase 1, `highlight-md.test.ts` (the page with a gloss line, English, a word, a mixed span and a `lint: error` span renders exactly as without the transform; a fragment draws its own fence) and `passage.test.ts` (`clipAnnotations` drops what lies in the context).
- D7: phase 1, `highlight-md.test.ts` (`<SelfCode bare text="zSELFn zalazun zal" />` inside the fence).
- D8: phase 1, `docs/meta/structure-highlighting.md#grammar-pages`.
- D9: phase 1, **Facts** below.
- D10: phase 1, **Facts** below.
- D11: phase 1; the build after the transform prints no *The language 'ageben' is not loaded* (it printed one per fence before).
- D12: phase 1, the full `npm run verify` (the full build with tests) passed.

## Closed files

- `src/highlight/markup.ts`
- `src/highlight/passage.ts`
- `src/highlight/passage.test.ts`
- `src/highlight/index.ts`
- `src/lint/template-trace.ts`
- `docs/grammar/.vitepress/lib/highlight-md.ts`
- `docs/grammar/.vitepress/lib/highlight-md.test.ts`
- `docs/grammar/.vitepress/config.ts`
- `docs/grammar/.vitepress/theme/highlight.css`
- `docs/grammar/.vitepress/theme/highlight-hover.ts`
- `docs/grammar/.vitepress/theme/index.ts`
- `docs/meta/structure-highlighting.md`
- `AGENTS.md`

## Clusters left

none.

## Open files

none.

## Facts

- The docs build's time (`npx --no-install vitepress build docs/grammar`, timed by wall clock in the run worktree): before the transform, at `d20925285`, 47 s (*build complete in 46.52s*); after it, at C2's commit, 66 s (*build complete in 65.25s*), about 19 s more, for 7,247 sentence and phrase spans read at build time.
- The built site, served with `vitepress preview` and shot with playwright in light and dark mode: `joins.html` has 68 marked spans, 54 fences and 31 clause segments. In `#clause-joins`, `zazozon vowurol xam zalazun veruvol.` shows a dashed orange underline under each clause, broken at `xam`, and `zazozon vowurol xel zalazun veruvol xel zahelan vezuvel.` a solid blue one under each of the three clauses. `topic.html` has 38 marked spans, 44 topic words, 45 topic rules and 40 pronouns. In `#topic`, `xazozon` has a solid line above it, `xavedam` a wavy one, `xazozor` and `xowuror` dotted ones, and each governed sentence a rule at its left edge; the cleared sentence has none. Hovering the topic pronoun `zalen` outlines its antecedent, and every marked span's text has the same spacing. On `join-limits.html` the nested `gerulol { gamezem gul } gal` shows the inner fence over `gamezem gul` and the outer one lower, from `gerulol` to `gal`.
- `structureMarks(md, tables)` in `docs/grammar/.vitepress/lib/highlight-md.ts`; `markupText`, `escapeMarkupText`, `MarkElement` in `src/highlight/markup.ts`; `annotationMarks`, `splitMarks`, `clipAnnotations`, `passageMarks` in `src/highlight/passage.ts`, all exported from `src/highlight/index.ts` (browser-safe, for `highlight-inspect`); `fragmentContext(text, tables)` in `src/lint/template-trace.ts`.

## Decisions settled

1. **Grouping a blockquote.** Autonomous (code shape, following the epic's decision 3). The blockquote's sentence spans (and `lint: moved` ones) form one passage, joined by a space in page order; each phrase is read alone. When the joined passage reads to nothing while a span alone reads to something, each span is read alone. A span outside any blockquote is its own passage.
2. **A fragment's context.** Autonomous (following `syntax-highlighting.md#eligible`). The first context filling that parses is read; a mark is kept only when every word it covers is the fragment's own, and an antecedent in the context is dropped from its pronoun.
3. **The topic rule.** Autonomous (within `syntax-highlighting.md#marks`' constraints). A bar at the left edge of each sentence of a stretch, drawn with a shadow so nothing moves; a clearing linker gets its marker and its stretch no bar.
4. **The pronoun hover.** Autonomous (the epic allows *a small script or CSS alone*). A delegated `mouseover` in the theme outlines each element whose id the pronoun names; ids are unique on the page.
5. **HTML `<code>` spans.** Autonomous (following `syntax-highlighting.md#eligible`, which takes the spans the lint classes). A `<code>…</code>` of plain text is read like a Markdown span (seven on the site get marks, such as `zazozon d<kimchi> vayebel. zalazun dwudel vayebel.`); one with no marks is put back as it was.
6. **`ageben` fences.** Autonomous (code shape). Fence lines get no marks: the site's one fence page holds only span cites, which draw nothing (`syntax-highlighting.md#non-goals`), as a probe of every fence line showed.
7. **The `ageben` language.** Autonomous (the epic allows an alias or a minimal grammar). A grammar with no rules under `markdown.languages`, so shiki knows the tag and draws the fence as plain text.

## Decisions for the user

none.
