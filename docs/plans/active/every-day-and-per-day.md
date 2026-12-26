# Every day and per day: handoff

**Status:** IN PROGRESS, 2026-12-26, phase 1 (preflight).

**Landable cut:** none (nothing built yet).

## Work map

- D1 (a row for a time after a restrictor): C1, open.
- D2 (solver: `hual blazurom`): C1, open.
- D3 (solver: `hal blolerom grobal`, `huam blazurom`): C1, open.
- D4 (solver: the divider with a stock time unit): C2, open.
- D5 (`yel har blazurom zahelan vowurol.`): C1, open.
- D6 (restrictors.md section and Practice): C3, open.
- D7 (number-roles.md section and Practice): C4, open.
- D8 (say-amounts.md: how often, per hour): C5, open.
- D9 (say-tense.md: *whenever*, past habit): C5, open.
- D10 (`hual blazurom gradol` refused, naming `hrudol blazurom`): C2, open.
- D11 (English helper and its cases): C6, open.
- D12 (D12a the two cheat sheets, D12b STC-151 and STC-182): C5, open.
- D13 (design-decisions.md and the idea): C5, open.
- D14 (`engine-diff -- --diff`): the end of C2, open.
- D15 (`round-trip -- --check`, `build`): the last cluster, open.
- D16 (`verify -- --since origin/main`): the last cluster, open.

Clusters:

- C1 (D1, D2, D3, D5): not landable (a reading without the page that teaches it).
- C2 (D4, D10, D14): not landable (the divider's reading without its page).
- C3 (D6): landable once C1 is in, if C2 is not started; else not landable (the divider's page is C4's).
- C4 (D7): landable.
- C5 (D8, D9, D12, D13): landable.
- C6 (D11, D15, D16): landable.

The general change: one marker over the claim and its time, `each(T, D)`, that all restrictors with a row share, in place of one rule per form.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. **C1** (D1, D2, D3, D5), about 45k with its tests: `src/grammar/restrictors/core.ts` (a new row beside `restrictor.degree`, and a third `solve` entry on `word.reading.restrictor`), `src/interpret/translate-body.ts:380-540` (`restrictorBody`, `timeBound`, `boundMark`, `boundedAlways`), `src/interpret/translate-climate.ts:24-45` (`bareAlways`, for `hual blazurom … helam`), `src/interpret/host.ts:405-495` and `src/interpret/standing.ts:240-250` (a standing order with a time), `src/interpret/read.ts:130-200` (the asked `har` drops its `/b/`), `src/realize/frames-occasion.ts` (`restrictorPieces` refuses a landmark with no hook) and the asked blank in `src/realize/claim.ts` and `terms-blank.ts`; tests `src/interpret/solve-details.test.ts`, `read.test.ts`.
2. **C2** (D4, D10, D14), about 25k: the divider's detail in the solver (find the site by `npm run solve-rows`), the units from `HOSTED_KINDS.offset` (`src/grammar/hosted-kinds.ts:12`), the message in `enforceHosted` (`src/parse/enforce-rows.ts:381-392`), then `engine-diff -- --diff`.
3. **C3** (D6), about 20k: `docs/grammar/beginner/restrictors.md` (a section after `#sometimes-anytime-some-other-time`, lines 178-239, and Practice, lines 388-551).
4. **C4** (D7), about 15k: `docs/grammar/intermediate/number-roles.md:107-140`, Practice `376-498`.
5. **C5** (D8, D9, D12, D13), about 40k: `docs/grammar/say-amounts.md:166-184` and `:323-364`, `say-tense.md:268-361`, `cheat-sheets/restrictors-spans.md:28-54`, `cheat-sheets/numbers.md:184-192`, `docs/meta/syntax-test-corpus.md` (rows 151 and 182, the note at 332), `design-decisions.md` (by grep, never whole), the idea `frequency-binder-row.md`.
6. **C6** (D11, D15, D16), about 45k: `src/english-helper/` (`cues.ts`, `detectors.ts`, `cases.tsv`).

## Open files

None.

## Facts

- Since the story was written, `main` changed what the solver does with `hual blazurom`: it now leaves it (`left … noRow lexReading:restrictor`), so it neither clashes nor answers. The divider still clashes with the plain denial, as the story says.
- The reader already holds the time as the restrictor frame's `hosted` term (`frame occasion lexReading:restrictor "hual" hosted blazurom`), and the divider's as its detail's `of`. Only the asked `har` drops it (`unread … dropped`), which the follow-up of 2026-12-25 on what an asked `har` or `hor` holds also names.
- Bare `har`, `her`, `hur`, `hor` and `ham` have no solver row today, so with a time they stay left, as alone.
- Row 38 (`within(T, O)`, `haxual blozulul`) is the model for a restrictor over a stretch; `boundedAlways` writes the `apart(Q, B)` facts that keep a plain denial from clashing.
- The lexicon does not say which roots are times: its `event` column is `none` for `azuro`, `erula` and `anuru`.

## Decisions settled

- **Which `/b/` the solver reads as a time** (autonomous, *following the grammar*): any landmark of a restrictor with no hook that is not a name, a number or a pronoun. The lexicon has no column for *a time or an event*, and a person's name is the case the story leaves as it is.
- **One general marker, not a rule per form** (autonomous, *general fix or case by case*): `each(T, D)`, as `within(T, O)` is for a hooked restrictor.
