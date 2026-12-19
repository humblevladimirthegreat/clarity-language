# forms-fragment-tags handoff

**Status:** IN PROGRESS, 2026-12-19, phase 1 preflight.
**Landable cut:** none (no cluster committed yet).

## Work map

- D1 (readers read a tagged span as its letters, the list here, the four-place test): C1, C2, C3, C4; open.
- D2 (the site renders a tagged span as untagged, permalink labels included): C4; open.
- D3 (`forms -- --tag-fragments` with its dry run, `review` lines and the list of fragments left): C5; open.
- D4 (no tag on a page no family file judges): C5; open.
- D5 (`--write` run as a commit of its own, no rendered text changes): C6; open.
- D6 (`npm run build` clean): C6; open.
- D7 (`verify --changed` passes): C6; open.
- D8 (decision 4 (a): `form.letter` set aside as a candidate): C5; open.

- C1 (D1): landable (readers learn the tag before any page carries one).
- C2 (D1): landable.
- C3 (D1): landable.
- C4 (D1, D2): landable.
- C5 (D3, D4, D8): landable (the tagger with no `--write` run changes no page).
- C6 (D5, D6, D7): landable.

## Done items that hold

none yet.

## Closed files

none yet.

## Clusters left

1. **C1, the tag helper and heading readers (D1).** New `src/forms/form-tag.ts` (no imports, browser-safe): `FORM_TAG_RE`, `stripFormTags(text)`. Then `src/lint/grammar-anchors.ts` (`headingText` strips the tag, which fixes `grammarHeadings`, `learning-order.ts:pageSections`, `page-section.ts`, `grammar-git.ts`, `anchors.ts`, `render.ts`, `trait-badge.ts`, `move-heading`, `peel-*`, `page-lines`, `agent-summaries` titles, `lint-anchors.ts` callers), `src/lint/sections.ts:140-200` (`headingItems` compares raw heading lines), `src/find/english.ts:100-200` (`plainText`, `heading`), `src/english-helper/paradigms.ts:30-100` (`tableCells`, `plainCell`, row `line`), `src/english-helper/cues.ts:80-125` (`namedSection`), `src/page-contracts.ts:146-160` (`pageTitle`), `scripts/lint-anchors.ts` (`githubSlug` input, check).
2. **C2, prose and quote readers (D1).** `src/grammar/check.ts:895-930` (`normalizeQuote`, `sectionQuoteText`), `src/grammar/stamp.ts:160-182` (`proseHash`), `src/lint/grammar-absolutes.ts:170-300` (`maskCode`, `wordsOf`, `quotesNormalized`), `src/lint/summary-verdicts.ts`, `src/lint/prose-style.ts:115-165` (`readingText`, `voiceText`), `scripts/english-helper-recall.ts:370-390` (`JOINED_PROSE`), and the row writers that copy page sentences into quotes: `src/grammar/teaching.ts`, `src/grammar/mark-teaching.ts`, `src/grammar/add-verdicts.ts`.
3. **C3, table cells, summaries and site data (D1).** `src/retie/letter-names.ts` (`ROW_RE`), `src/flashcards-letters.ts:40-80` (`cellText`), `docs/grammar/.vitepress/lib/role-letters.ts`, `src/claritish-editor/sheet.ts` (`plain`, `cellEnglish`, `readFormula`, `readSwap`), `src/claritish-editor/data.ts:135-175` (`lessonPractice`), `src/parse/llm-examples.ts:140-175` (`terminologyLabelGlosses`), `src/lint/section-rules.ts`, `src/lint/agent-summaries.ts:35-90` (`headingSummaries`), `scripts/lib/llms-txt.ts:60-150` (`cleanPageMarkdown`, `cleanProseLine`), and the tests reading real pages by regex: `src/sound-names.test.ts`, `src/closed-words.test.ts`.
4. **C4, the four-place test and the site (D1, D2).** `src/forms/form-tag.test.ts`: one fixture page tagged in prose, a table cell, a heading and an agent summary, read by each reader of C1 to C3 and compared with the untagged page. New `docs/grammar/.vitepress/lib/form-tag-md.ts` (a core rule before `anchor` that strips the tag from a heading's inline content, so the permalink `aria-label` reads untagged) with its test, registered in `docs/grammar/.vitepress/config.ts` `markdown.config`.
5. **C5, the tagger (D3, D4, D8).** New `src/forms/tag-fragments.ts` and its test; `scripts/forms.ts` (the `--tag-fragments` mode, `--write`); `src/forms/fragments.ts` only if the tagger needs a new export; the `forms` command line in `docs/meta/grammar-tables.md` if it lists the modes.
6. **C6, the write (D5, D6, D7).** Commit the tree, run `npm run forms -- --tag-fragments --write`, commit it alone; render every page before and after with the scratch renderer and compare with `data-form` attributes removed; `npm run build`; the phase's full `verify`.

## Open files

none.

## Facts

- The survey (phase 1, an `Explore` run) sorted every reader of grammar pages. SAFE without change: everything through `src/retie/tokens.ts:transformMarkdown` (span bodies exact; the tag reaches prose, which `rewriteMarkdown` passes through unchanged), the docs lint's span lints, `free-english.ts`, `morph-gloss-docs.ts`, `regloss.ts`, `number-speech-docs.ts`, `word-bank-tables.ts`, `table-sources.ts`, `cheat-sheet-tables.ts`, `flashcards-claritish.ts`, `terminology-docs.ts`, `checkpoint-inventory.ts`, `stale-names.ts`, `construction-order.ts`, `lint-forward-links.ts`, `lint-cheat-sheets.ts`, `lint-md-balance.mjs`, `page-readers.ts`, `cheat-sheet-blocks.ts`, `find/edits.ts`, `link-rewrite.ts`. The AFFECTED ones are the files of C1 to C3.
- The site already renders `` `-r`{data-form=X} `` as `<code data-form="X">-r</code>` (VitePress runs `markdown-it-attrs`), in prose, at a paragraph's end, in table cells, in link text and in headings, with the same heading slug as untagged. Only the heading permalink's `aria-label` keeps the raw tag (`Permalink to "Can (`xa`{data-form=…})"`), which C4 fixes. Probe: `tmp/scratch/render-probe.mjs` (`createMarkdownRenderer` from `vitepress`).
- `src/forms/fragments.ts` exports `pageFragments(text, page, rule?)` (each `Fragment` has `span`, `letters`, `index`, `line`, `section`, `summary`, `tag?`, `candidates`, `anySet`, `bucket`), `tagAfter(text, end)`, `membersSpelled`, `memberSpelling`, `refSet`, `judgedSets`, `fragmentIssues`. `src/lint/grammar-absolutes.ts` exports `judgedPages(files)`, the pages a family file judges. The letter set is `form.letter` (`src/grammar/forms/letter.ts`).
- Approach check: preflight (readers): kept, each reader takes one call of the shared `stripFormTags` in one file, and the shared helper is the general change.

## Decisions settled

1. **`form.letter` set aside in both rules.** Decision 4 (a) says the tagger sets `form.letter` aside as a candidate. The tagger applies that to the section rule as to the any-set rule: a fragment whose section candidates are a letter and one other member takes the other's tag, as a `review` line. A fragment whose one candidate (section or any set) is the letter itself takes the letter's tag. Class: Autonomous (Following the grammar: it carries out the user's decision as written).
