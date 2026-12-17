# plus-minus-bound-on-w: handoff

**Status:** IN PROGRESS, 2026-12-17, phase 1 (preflight: the work map, no edit yet).

## Work map

- **D1** (row `number.marker.errorBound` allows `rua` on `/w/` right before a `/ɡ/` or `/h/` number word, the three Design examples among its accepts, and the parser accepts them): cluster C1, open.
- **D2** (`rua` on `/w/` before a word that is no number word, and digitless `wrual`, still rejected under `number.reserved.degreeCount`, a witness for each): cluster C1, open.
- **D3** (decision 1 built as (a): `rua` on `/ɡ/` is a closed reserved row whose advice names the `/w/` form, with a `design-decisions.md` entry): cluster C1, open.
- **D4** (decision 2 built as (a): `w+-N%` and `w+-N%*` parse where they have a reading and are rejected where they have none, and a row holds the exception to *Only a `ra` or `ru` number takes `yo` or `yu`* with a cite on the stacked-markers section): cluster C1, open.
- **D5** (the stacked-markers section teaches the `/w/` bound: prose, agent summary, the rewritten example, a percent example, Practice item 3; `grammar-rows -- --render --write` has re-stamped it): prose in cluster C1, the stamp in cluster C2, open.
- **D6** (`unassigned-reserved.md` lists each newly rejected spelling, and `design-decisions.md` has the entry of decision 1): the entry in cluster C1, the generated list in cluster C2, open.
- **D7** (each new or changed construction row states its classification key, and the coverage test passes): cluster C1, open.
- **D8** (`npm run cheat-sheet-blocks -- --write` has regenerated the numbers cheat sheet): cluster C2, open.
- **D9** (`npm run grammar-rows -- --check`, `npm test` and `npm run build` pass): cluster C4, open.
- **D10** (`npm run engine-diff -- --diff` shows changes only for the forms the items above name): cluster C4, open.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. **C1, rows, parser and the teaching section** (D1, D2, D3, D4, D5 prose, D6 entry, D7). One cluster, since the row check holds each cite and teaching witness to the page. Files:
   - `src/grammar/numbers/roles.ts` (rows `number.marker.errorBound` and `number.reserved.degreeCount`, the new rows)
   - `src/grammar/numbers/measures.ts` (row `number.percentMarker`)
   - `src/parse/enforce-word.ts` (the sites that run the new rows)
   - `src/parse/invalid-forms.test.ts`, `src/parse/gloss-inverse.test.ts` (forms on `/ɡ/` that the closed row now rejects)
   - `src/grammar/ids.generated.ts`, `src/grammar/sets.generated.ts` (`npm run grammar-sets`)
   - `docs/grammar/advanced/stacked-markers.md` (the section `#stacked-markers` and Practice item 3)
   - `docs/meta/design-decisions.md` (the entry of decision 1)
   - only if a row needs a field no slot has: `src/grammar/types.ts`, `src/parse/number-body.ts`, `src/grammar/render.ts`
   - only if the reader or the realizer fails on a `/w/` bound before a number: the file under `src/interpret/` or `src/realize/` that fails
2. **C2, generated views and stamps** (D5 stamp, D6 list, D8). Files: `docs/grammar/advanced/stacked-markers.md` (blocks), `docs/grammar/intermediate/number-roles.md` (block and stamp of `#number-as-degree`), `docs/grammar/intermediate/measures-and-percent.md` (block and stamp of `#percent-and-percentage-points`), `docs/meta/unassigned-reserved.md`, `docs/meta/grammar-exceptions.md`, `docs/grammar/cheat-sheets/numbers.md`.
3. **C3, round-trip and helper records**. Files: `src/round-trip/round-trip-ratchet.json`, `src/round-trip/round-trip-ratchet-ok.txt`, `src/round-trip/round-trip-ratchet-notes.tsv`, `src/round-trip/variant-ratchet.json`, `src/round-trip/variant-ratchet-ok.txt`, `src/generated/english-helper-baseline.json`, `src/generated/english-helper-baseline-items.json`, `scripts/lib/build-job-reads.json`.
4. **C4, style tail and final checks** (D9, D10): the style pass on `docs/grammar/advanced/stacked-markers.md#stacked-markers`, `npm run engine-diff -- --diff`, the full `verify`.

## Open files

None: no file is open.

## Facts

- The baseline and the `engine-diff` start record were saved at the phase's start (`npm run verify -- --baseline --reuse --snapshot --harness`).
- Today `wruwul grazal` and `wruwul hradol` parse as `[w | g]` and `[w | h]`, so a `/w/` word before a `/ɡ/` or `/h/` number needs no grammar change; every `rua` number on `/w/` fails at the word, under `number.reserved.degreeCount` (`degreeNumber`, run from `src/parse/enforce-word.ts`).
- A partner row whose partner is the next word runs through `enforceAfterRow(id, { word, after }, tables)` (`src/parse/enforce-rows.ts`); several rows may carry one rejection id.
- `rua` on `/z/`, `/d/`, `/b/`, `/v/`, `/h/`, `/th/`, `/y/` and `/x/` parses today with no page reading (`hruabal`), and with `yo` or `yu` fails under `number.percentMarker`. The story names only `/ɡ/` and `/w/`, so those stay as they are.
- The variant corpus (`src/round-trip/variants.ts`) holds 74 lines with `grua…`, made by swapping markers; a line whose text no longer parses leaves the corpus, which is no ratchet failure.

## Decisions settled

The story's two decisions are the user's (2026-12-17): 1 (a), 2 (a). The story leaves these open, each settled by the owner in C1:

1. **Which number word the bound may stand before.** A `ra` or `ru` number with digits, on `/ɡ/` or `/h/`; before a rank, a label, a date or a digitless number the bound stays under `number.reserved.degreeCount`. **Class:** autonomous, Following the grammar: the story's Design says *a count or amount*, and a rank or a blank has no figure to bound.
2. **What the bound's own body may be.** Digits are required (digitless `wrual` and `wruawal` stay rejected); a decimal point, `yo` and `yu` are allowed. **Class:** autonomous, Following the grammar.
3. **Where `w+-N%*` before a figure that is in neither percent nor points is rejected.** A row of its own on the stacked-markers section, with a message that names the fix. **Class:** autonomous, Code shape.
4. **Which row rejects `g+-N%`.** The closed row of decision 1, whose advice names the `/w/` form, runs before `number.percentMarker`. **Class:** autonomous, Following the grammar.
5. **The earlier pages.** `number-roles.md#number-as-degree` and `measures-and-percent.md#percent-and-percentage-points` keep their prose, as the story says of the percent page; the bound is taught only on the stacked-markers section. **Class:** autonomous, Writing.
