# Handoff: prose-in-step-table-checks

**Status:** IN PROGRESS, 2026-12-17, phase 1 done (C1, C2, the contract's C4 write).

Builds `prose-in-step.md#tables`, first half: the survey, the marker, the checked tier and the record of unmarked tables. Generates no table.

## Work map

- D1 (the survey classifies every table on a stage page; counts per tier and band, and the tables fit to generate, in the phase report): C2, holds.
- D2 (the marker on the line before a table names its source and whether it is complete; a test covers its parsing): C1, holds.
- D3 (the check fails a form the source lacks, and on a complete table a member it lacks): C1, holds.
- D4 (every table placed in the checked or generated tier carries its marker): C3.
- D5 (each finding on the stage pages fixed on the page when the data is right, reported when the data is wrong; no data edit): C3.
- D6 (record of each page's unmarked tables, shrink-only without the record command; a test shows a new unmarked table failing): C1 (code and test hold), C3 (record lowered).
- D7 (the `sound-names.csv` tables in `numbers.md` and `letter-names.md` moved under the check or named in the report with the reason): C3.
- D8 (`npm run page-readers -- --write` lists the marker in each read-by block, in its own commit): C4.
- D9 (`grammar-docs.md#read-by-blocks` and `doc-style.md#what-the-build-checks` state the marker, the check and the record): C5.
- D10 (`npm run verify -- --changed` passes): C3, C5.
- D11 (`npm run build` clean): C5.

## Done items that hold

- D1: the survey reports, `tmp/state/table-survey/beginner.md`, `intermediate-1.md`, `intermediate-2.md`, `advanced.md` (one line per table: `PAGE:LINE | #section | TIER | MARKER-BODY | note`); counts in phase 1's report.
- D2, D3: `src/lint/table-sources.test.ts` (11 tests), phase 1.

## Closed files

- `scripts/lint-cheat-sheets.ts`
- `src/page-contracts.ts`
- `scripts/lib/build-jobs.ts`
- `scripts/lib/changed-scope.ts`
- `package.json`
- `scripts/lint-table-sources.ts`

## Clusters left

1. C3, the markers: the stage pages the survey reports name as `checked` or `generated` (72 tables; under `docs/grammar/beginner/`, `docs/grammar/intermediate/`, `docs/grammar/advanced/`), each marker written by one script from the reports' MARKER-BODY column onto the line before the table; then `npx --no-install tsx scripts/lint-table-sources.ts`, fixing each finding on the page when the data is right; then `-- --record` to lower `src/lint/table-sources-record.json`. Also `src/lint/table-sources.ts` and its test for the matching gaps under Open files. Settles D4, D5, D6, D7, D10.
2. C4, read-by blocks: `npm run page-readers -- --write` after C3 (each page that gains a marker), its own commit. Settles D8.
3. C5, docs: `docs/meta/grammar-docs.md` (`#read-by-blocks`, lines 557-567), `docs/meta/doc-style.md` (`#what-the-build-checks`, lines 48-57). Settles D9, D10, D11.

## Open files

- `src/lint/table-sources.ts`, `src/lint/table-sources.test.ts`: the matching gaps the survey found, listed under Facts as *Check gaps*; each fix gets a test.
- `src/lint/table-sources-record.json`: still 568 unmarked tables; lower it with `--record` at C3's end.
- `scripts/lib/build-job-reads.json`, `scripts/lib/test-doc-reads.json`: record `lint table sources` and the test again after any change to `src/lint/table-sources.ts`.

## Facts

- Marker: `<!-- table-source: SOURCE[+SOURCE…] [column=HEADER|N] [complete] -->`, contract `tableSourceMarker` in `src/page-contracts.ts` (label `table-source markers`). A cheat-sheet marker may sit before or after it; `scripts/lint-cheat-sheets.ts` accepts a table-source line between its marker and the table.
- `src/lint/table-sources.ts` exports `parseTableSourceMarker`, `sourceIndex(sets, rows)`, `sourceNames`, `pageTables(markdown)` (`{ tables, strayMarkers }`, each table with `line` and `marker`), `columnIndex`, `columnForms` (single-word code spans by `classifyAgebenSpan === "word"`), `checkTable`, `checkRecord(counts, record)`, `recordOf(counts)`, `candidates`. Overlay members match bare or with each `pos` of their CSV rows in front; there is no ending swap.
- `npm run lint:table-sources` (build job `lint table sources`): the check; `-- --record` writes `src/lint/table-sources-record.json` (page key to unmarked count, pages with 0 left out); `-- --list [BAND|PAGE…]` prints each table with its marker or candidate sources. The record counts only unmarked tables; a page with no entry must have none.
- The survey: 568 tables (177 Beginner, 305 Intermediate, 86 Advanced; the 7 join-arity tables already in `<!-- generated -->` blocks not counted). Generated 1 (`spans-as-words.md:91`), checked 71 (Beginner 26, Intermediate 38, Advanced 7), teaching 496. Data that looks wrong: `plurality.md:231` (`uwenx`, `awanx`, `ayanx` not in `data/closed-words.csv`); report it for the user and leave the table unmarked. `aer`, `aor`, `uer` are only in `parser.POINT_BACK_HOOKS`. Missing data keeps `feelings.md:302` and the three occasion-word tables of `more-occasions.md` teaching.
- Check gaps (survey): `spans-as-words.md:91` writes `glegol` / `glegon` for overlay members `egol` / `egon` (PoS `g`): the PoS prefix must also allow a pre-noun `gl` (or the PoS letters as the parser spells them); decide from the parser, add a test. `dependents.md:318` (phrases `thahum blarl`) and `hooks.md:354`, `discourse-hooks.md:79` (templates `al …`) hold no single-word form, so their markers would check nothing: either take a phrase's first word as its form, or leave those tables teaching. `clause-sequence.md:66`, `comparatives.md:186`, `sakes.md:49` differ in shape from their source (`xan` against vowel `a`, `zol` against `o`, stem `una` against `unam`): leave them teaching unless a source holds their forms.
- D7: the survey classed the `numbers.md` Digit / Syllable table and the `letter-names.md` letter tables teaching, note `sound-names`: no marker source names `data/sound-names.csv`, and `src/sound-names.test.ts` checks order, readings and cues, which the marker check does not; name them in the final report as left with their own test, with that reason.
- The site read-by block in `docs/meta/grammar-docs.md` already lists the contract (commit C4 of phase 1).

## Decisions settled

1. **The marker's form.** `<!-- table-source: SOURCE[+SOURCE…] [column=HEADER|N] [complete] -->` on the line before the table (a cheat-sheet marker may sit between). A source is a `GRAMMAR_SETS` name, or `closed@PAGE#ID` / `overlay@PAGE#ID`, the rows of `data/closed-words.csv` / `data/lexicon-overlays.csv` whose anchor is `PAGE#ID`. The column is the first one when none is named. Class: autonomous (Code shape). Reason: the epic asks for the cheat-sheet marker's style and these sources; the column keeps hand-written example columns out of the check.
2. **The record.** `src/lint/table-sources-record.json`, page to count of unmarked tables, written by `npm run lint:table-sources -- --record`; the check fails a page whose count is above its record, and a page with no record that has any unmarked table. Class: autonomous (Code shape). Reason: the shape of `src/lint/prose-style-baseline.json`, beside its check.
3. **The sound-names tables.** Left with `src/sound-names.test.ts`, not marked. Class: autonomous (Code shape). Reason: that test checks order, readings and cues, more than a marker can, and no marker source names `data/sound-names.csv`.
4. **A table whose data looks wrong.** Left unmarked (counted in the record) and named in the report for the user; the data is not edited. Class: autonomous (Following the story). Reason: the story says such a finding is reported, never fixed by a data edit.
