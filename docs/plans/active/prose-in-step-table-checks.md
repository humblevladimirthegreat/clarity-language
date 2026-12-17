# Handoff: prose-in-step-table-checks

**Status:** IN PROGRESS, 2026-12-17, phase 1 (preflight).

Builds `prose-in-step.md#tables`, first half: the survey, the marker, the checked tier and the record of unmarked tables. Generates no table.

## Work map

- D1 (the survey classifies every table on a stage page; counts per tier and band, and the tables fit to generate, in the phase report): C2.
- D2 (the marker on the line before a table names its source and whether it is complete; a test covers its parsing): C1.
- D3 (the check fails a form the source lacks, and on a complete table a member it lacks): C1.
- D4 (every table placed in the checked or generated tier carries its marker): C3.
- D5 (each finding on the stage pages fixed on the page when the data is right, reported when the data is wrong; no data edit): C3.
- D6 (record of each page's unmarked tables, shrink-only without the record command; a test shows a new unmarked table failing): C1, C3.
- D7 (the `sound-names.csv` tables in `numbers.md` and `letter-names.md` moved under the check or named in the report with the reason): C3.
- D8 (`npm run page-readers -- --write` lists the marker in each read-by block, in its own commit): C4.
- D9 (`grammar-docs.md#read-by-blocks` and `doc-style.md#what-the-build-checks` state the marker, the check and the record): C5.
- D10 (`npm run verify -- --changed` passes): C1, C3, C5.
- D11 (`npm run build` clean): C5.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. C1, the check: new `src/lint/table-sources.ts` (marker parsing, sources, the check, the record comparison, the candidate listing), new `src/lint/table-sources.test.ts`, new `scripts/lint-table-sources.ts` (`--record`, `--list`), new `src/lint/table-sources-record.json`, `src/page-contracts.ts` (a `tableSourceMarker` contract after `cheatSheetMarker`, lines 185-191), `scripts/lint-cheat-sheets.ts` (line 187: let the cheat-sheet marker's table follow a table-source marker line), `scripts/lib/build-jobs.ts` (line 110: a `lint table sources` job), `scripts/lib/changed-scope.ts` (line 69), `package.json` (`lint:table-sources`), `scripts/lib/build-job-reads.json`, `scripts/lib/test-doc-reads.json`. Settles D2, D3, D6 (code and test), D10.
2. C2, the survey: `researcher` subagents per band (Intermediate in two halves) read `npm run lint:table-sources -- --list BAND` and the tables, and write reports under `tmp/`. Changes no repo file. Settles D1.
3. C3, the markers: the stage pages under `docs/grammar/beginner/`, `docs/grammar/intermediate/` and `docs/grammar/advanced/` the survey names, marked by one script from the survey reports; findings fixed on the page; `src/lint/table-sources-record.json` written with `--record`. Settles D4, D5, D6, D7, D10.
4. C4, read-by blocks: `npm run page-readers -- --write` (every stage page with a marker, and the site block in `docs/meta/grammar-docs.md` lines 571-641), its own commit. Settles D8.
5. C5, docs: `docs/meta/grammar-docs.md` (`#read-by-blocks`, lines 557-567), `docs/meta/doc-style.md` (`#what-the-build-checks`, lines 48-57). Settles D9, D10, D11.

## Open files

None.

## Facts

- `tables(markdown)` (`src/lint/cheat-sheet-tables.ts`) gives every pipe table outside `<!-- generated -->` blocks with its header, rows, intro and `{#id}` section: 568 on the stage pages (177 Beginner, 305 Intermediate, 86 Advanced) on 2026-12-17. The 7 tables already inside `<!-- generated: join-arity … -->` blocks (`joins.md`, `set-joins.md`, `rank-joins.md`, `join-limits.md`) are written by `cheat-sheet-blocks` and are not among them.
- The cheat-sheet marker is `<!-- cheat-sheet: ID -->` (`cheatSheetMarker`, `src/page-contracts.ts`), checked by `scripts/lint-cheat-sheets.ts`, the build job `lint cheat sheets`.
- `GRAMMAR_SETS` (`src/grammar/sets.generated.ts`) maps each set name (`closed.<kind>`, `overlay.<kind>`, `parser.<EXPORT>`) to its `members`; overlay members are bare sense forms, and pages write them with their PoS prefix (`thugem` for `ugem`), the `pos` column of `data/lexicon-overlays.csv`.
- `src/sound-names.test.ts` holds `data/sound-names.csv` to the Digit / Syllable table of `numbers.md` and the two letter tables of `letter-names.md`, in order, with readings and cues.

## Decisions settled

1. **The marker's form.** `<!-- table-source: SOURCE[+SOURCE…] [column=HEADER|N] [complete] -->` on the line before the table (a cheat-sheet marker may sit between). A source is a `GRAMMAR_SETS` name, or `closed@PAGE#ID` / `overlay@PAGE#ID`, the rows of `data/closed-words.csv` / `data/lexicon-overlays.csv` whose anchor is `PAGE#ID`. The column is the first one when none is named; its code-span forms are checked, a form matching a member as written, with an overlay row's PoS prefix, or with its `-l` / `-m` / `-r` ending swapped. Class: autonomous (Code shape). Reason: the epic asks for the cheat-sheet marker's style and these sources; the column keeps hand-written example columns out of the check.
2. **The record.** `src/lint/table-sources-record.json`, page to count of unmarked tables, written by `npm run lint:table-sources -- --record`; the check fails a page whose count is above its record, and a page with no record that has any unmarked table. Class: autonomous (Code shape). Reason: the shape of `src/lint/prose-style-baseline.json`, beside its check.
