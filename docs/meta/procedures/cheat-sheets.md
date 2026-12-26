# Cheat sheets (editors)

What a cheat sheet holds, how it prints, and what the build checks ([cheat sheets](#cheat-sheets)), then the steps for adding a sheet or changing a sheet's tables or page breaks.

| Task | Load it with `npm run -s procedure -- cheat-sheets <task>` when you |
|------|------|
| `add-sheet` | add a cheat sheet |
| `change-sheet` | change a sheet's rows or tables, or a grammar table a sheet takes its forms from |
| `set-print-breaks` | place a `<PageBreak />`, or run the print check or fix what it fails on |

## Cheat sheets {#cheat-sheets}
<!-- when: task=add-sheet, change-sheet; edits=docs/grammar/cheat-sheets/*.md -->

Grammar cheat sheets live in `docs/grammar/cheat-sheets/`, one lookup page per learner-facing subsystem, grouped the way a learner looks forms up, not one per stage page. Printing may use several Letter sheets; there is no page-count cap. They add no forms, restate no rule the owning page does not teach, and are never the source for a form. A sheet that needs a sentence the owning page lacks means the owning page needs it first.

- **Shape:** front matter `pageClass: cheat-sheet` and `outline` set to `false`, then `<PrintButton />`, then the H1 *… cheat sheet*. Rows are a word or two of English per form: no practice, gap stories, or worked examples.

### Print rules {#print-rules}
<!-- when: task=set-print-breaks -->

- **Print:** `@page` is Letter with 0.4in margins (Letter is shorter than A4, so a table that fits the lint fits A4 with leftover; do not switch `@page` to A4 to grow tables). Every sheet after the first starts with `<PageBreak />` in the markdown (not a CSS `break-before`). Put the marker **before the heading** that introduces the next table, so heading, lead, and table share a sheet; never between a heading and its table. Pack a shorter later block into leftover space when it fits; do not leave a sheet half empty just because Chromium first overflowed there. Extra blank space at the bottom of a short sheet is expected. Do not split a table across sheets: put a marker before it, move a shorter block into the leftover space, or split a too-tall table into two tables with a marker between. Do not lower type below 9pt to squeeze a slice. Print as light paper and dark text even when the site is in dark mode. Claritish uses the same `pageClass: cheat-sheet` and the same markers. The [print check](#print-breaks) tests a sheet against these rules.

### Sidebar, rows and what the build checks {#rows-and-checks}
<!-- when: task=add-sheet, change-sheet; edits=docs/grammar/cheat-sheets/*.md -->

- **Sidebar:** the **Cheat Sheets** group, in reading order (sounds first, then letter meanings; Ageben → English last). **Ageben → English** is the spelling index for short closed words (shape table, pronouns, overlays, sakes). Ordinary roots and dictionary compounds stay on [Lexicon](../../grammar/lexicon.md); English-job production stays on the [recipe track](../grammar-docs.md#recipe-track). The ending exception list (words that read an ending against its trait) lives on [Consonants](../../grammar/cheat-sheets/consonants.md#ending-exceptions), beside the trait table.
- **Links:** every row links to the section that teaches it. Stage pages never link to a sheet (as with the [recipe track](../grammar-docs.md#recipe-track)); [how to learn](../../grammar/introduction.md#how-to-learn) may name the group once.
- **Stage tags:** **B** / **I** / **A** per row, or per section when the whole section is one stage: the stage of the section the row links to.
- **Wording:** usual [doc style](../doc-style.md); learner names, no [terminology](../../grammar/terminology.md) links; English cues in italics; forms in backticks. An italic **English** cell beside an Ageben phrase or sentence is its free English, as on grammar pages ([grammar-table gloss](../glosses.md#grammar-table-gloss-free-english-only)).

**Keeping sheets in step.** The build fails on either of these:

1. **A stale generated block.** A table between `<!-- generated: SOURCE key=value -->` and `<!-- /generated -->` comes from the lexicon CSVs and [`data/closed-words.csv`](../../../data/closed-words.csv) (`scripts/cheat-sheet-blocks.ts` lists the sources and filters); `npm run cheat-sheet-blocks -- --write` refreshes it. Never edit inside the markers. Prefer a generated block wherever the data owns the forms (overlays by `kind=`). A generated table taller than one Letter content box is split by the generator: two or more blocks with `skip=` / `take=` and a `<PageBreak />` between them, same columns, no invented rows.
2. **A hand-written row with no owner** (`scripts/lint-cheat-sheets.ts`). Every row links to an owning section (in the row, the table header, or the prose between the nearest heading and the table; a row with an empty first cell shares the row above's links), and every Ageben form in it appears in one of those sections, verbatim or, for one word, with **-l** / **-m** / **-r** swapped.

**Generated tables on stage pages.** The same blocks sit on stage pages, written by the same `npm run cheat-sheet-blocks -- --write` and failed by the same check when stale; each page's read-by block counts them. Generate a stage-page table only when it lists an inventory a source owns and nothing else (form, English name, link); a Beginner table only when it is such a pure inventory. A table with hand-written teaching columns or a teaching order stays a checked table with a [table-source marker](../grammar-docs.md#read-by-blocks). Before you generate one, compare the source's table with the one it replaces: its forms and English names must stay those the section teaches, or the difference is a finding fixed on the page. Two parameters work on any source:

- `columns=` keeps the source's columns it names by header, in that order (`columns=Ageben|English` drops the link and stage columns of a table in the section that teaches every row).
- `hand=` names hand-written columns (headers without spaces), written after the source's: a **mixed table**. The generator writes the source's columns and keeps each hand-written cell keyed by the row's form, the first cell. A form that left the source fails as an orphan cell, and the block stays as it was until its text is moved or dropped; a new form's empty hand cell fails until it is written inside the block.

**Opting an owning table in.** Put `<!-- cheat-sheet: ID -->` on the line right before a table on a grammar page, where ID is the sheet's key in the lint's `SHEETS` map. Every form in that table, outside a **Cue** column, must then be on the sheet; cue letters are memory aids, so put them in backticks like any letter. Mark tables that list a subsystem's forms in backticks; leave example-only tables unmarked. A change to a marked table updates its sheet in the same change.

## Adding a sheet {#adding-a-sheet}
<!-- when: task=add-sheet -->

1. Create it in `docs/grammar/cheat-sheets/`, in the shape [cheat sheets](#cheat-sheets) gives.
2. Register it in `SHEETS` in `scripts/lint-cheat-sheets.ts`.
3. Add a row to `cheatSheetSidebar` in [`reading-order.ts`](../../grammar/.vitepress/lib/reading-order.ts) (the VitePress config imports it).
4. Mark its owning tables ([opting an owning table in](#rows-and-checks)).
5. Place `<PageBreak />` so Chromium's PDF matches the file, then run the [print check](#print-breaks) with `--only ID`.
6. Run `npm run build`.

## Changing a sheet {#changing-a-sheet}
<!-- when: task=change-sheet; edits=docs/grammar/cheat-sheets/*.md -->

1. When a sheet holds generated blocks, run `npm run cheat-sheet-blocks -- --write` after the data changes; never edit inside the markers.
2. When a table grew, a block moved, or a `<PageBreak />` moved, run the [print check](#print-breaks) on that sheet.
3. Run `npm run build`.

## Print breaks {#print-breaks}
<!-- when: task=set-print-breaks; runs=lint:cheat-sheet-print -->

`npm run lint:cheat-sheet-print` prints Chromium's PDF of the sheets and fails on a page break that is not a `<PageBreak />` a table split across pages, or a table taller than one page; `--help` lists its flags. It is not part of `npm run build`, `npm test` or `npm run verify`, so run it yourself; [`npm run full-check`](../full-check.md) runs it too, on every sheet.

- **Calibrate:** never commit the PDFs `--calibrate` writes.
- **Setup:** it needs Playwright's Chromium and its system libraries. The dev container installs both when it is created (`.devcontainer/post-create.sh`); a container built before that needs `npx playwright install --with-deps chromium` once.
- **Heights:** save the `--report --json` output to a file under `tmp/scratch/` and query it; never pipe the JSON through `tail`, and do not run the lint again just to measure.
- **When:** after changing a sheet's layout or tables, the print CSS, or a `<PageBreak />`.
- **Fixing a failure:** rearrange, following the [print rules](#print-rules): move a marker, pack a shorter block into leftover space, or split a too-tall table into two with a marker between. Never shrink type or add a CSS `break-before`.
- **Claritish:** a page that renders with no content usually means the journal editor's flow data no longer resolves against the sheet; `npm test -- src/claritish-editor/data.test.ts` shows it.
