# Every day and per day: handoff

**Status:** IN PROGRESS, 2026-12-26, phase 1 done.

**Landable cut:** none (C2's divider reading is still without its page, number-roles.md, which is C4).

## Work map

- D1 (a row for a time after a restrictor): C1, holds.
- D2 (solver: `hual blazurom`): C1, holds.
- D3 (solver: `hal blolerom grobal`, `huam blazurom`): C1, holds.
- D4 (solver: the divider with a stock time unit): C2, holds.
- D5 (`yel har blazurom zahelan vowurol.`): C1, holds.
- D6 (restrictors.md section and Practice): C3, holds.
- D7 (number-roles.md section and Practice): C4, open.
- D8 (say-amounts.md: how often, per hour): C5, open.
- D9 (say-tense.md: *whenever*, past habit): C5, open.
- D10 (`hual blazurom gradol` refused, naming `hrudol blazurom`): C2, holds.
- D11 (English helper and its cases): C6, open.
- D12 (D12a the two cheat sheets, D12b STC-151 and STC-182): C5, open.
- D13 (design-decisions.md and the idea): C5, open.
- D14 (`engine-diff -- --diff`): held at the end of phase 1; run it again in the last cluster if any code under `src/parse/` or `src/interpret/` changes.
- D15 (`round-trip -- --check`, `build`): the last cluster, open.
- D16 (`verify -- --since origin/main`): the last cluster, open.

Clusters:

- C1 (D1, D2, D3, D5): landable.
- C2 (D4, D10, D14): not landable (the divider's reading without its page, C4).
- C3 (D6): not landable (its commit holds C2's code too).
- C4 (D7): landable.
- C5 (D8, D9, D12, D13): landable.
- C6 (D11, D15, D16): landable.

## Done items that hold

- D1: row `restrictor.period` in `src/grammar/restrictors/core.ts`, with witnesses for `hual`, `huam`, `har`, `her`, `hur`, `hor`, `hal` and `herulal hual blazurom`.
- D2, D3, D5: `src/interpret/translate-period.test.ts`, its first describe.
- D4: the same file's second describe.
- D6: `restrictors.md#time-after-restrictor`, with one English → Ageben drill (`hual blanurul`) and one Ageben → English drill (`huam blanurul`).
- D10: `src/parse/enforce-rows.test.ts` and `invalid-forms.test.ts`.
- D14: phase 1's run: 702 differences, all *added* texts (the new page's examples and their variants); no existing text changed.

## Closed files

- `src/grammar/restrictors/core.ts`
- `src/interpret/translate-period.ts`
- `src/interpret/translate-period.test.ts`
- `src/interpret/translate-body.ts`
- `src/interpret/translate-climate.ts`
- `src/interpret/solve-questions.ts`
- `src/interpret/match.ts`
- `src/interpret/read.ts`
- `src/parse/enforce-rows.ts`
- `src/parse/construction-trace.ts`
- `src/forms/word-reads.ts`
- `src/realize/frames-occasion.ts`
- `docs/grammar/beginner/restrictors.md`

## Clusters left

1. **C4** (D7), about 20k:
   - `docs/grammar/intermediate/number-roles.md:107-140` teaches the divider with a time: the digit (`hrubal blazurom` once a day, `hrudol blazurom` once every two days, `hrugel blogorom` once every three weeks), the count left out (`hrabal hrubal blazurom` = `hrubal blazurom`), a count on the object (`zazozon dogozelx gragel hrudol blazurom vayebel.`), and a rate against *every day* (two walks one day and none the next fit `hrubal blazurom`, where `hual blazurom` is false). Give the near miss `hual blazurom grodol`. Practice is at `376-498`: English → Ageben holds 5 items (at most 6), Ageben → English 4.
   - Its agent summary is rendered from the rows: put the new sentences on row `number.pos.adverb` (`src/grammar/numbers/core.ts:257`) or on a row of the divider's own beside it, never on the page. Run `npm run -s grammar-rows -- --summaries number-roles.md` first, since the present summary's owner may be `src/grammar/numbers/roles.ts`.
   - `docs/grammar/intermediate/fill-ask-jobs.md#when`: one sentence and example for `yel har blazurom zahelan vowurol.` (*On which day does Ahelan walk?*), which no page teaches yet.
   - `restrictors.md#time-after-restrictor` has no sentence about the rate. The story asks each page to say it of the other, so add one there with a link, after `npm run -s lint:forward-links -- --from restrictors.md#time-after-restrictor --to number-roles.md#number-as-adverb-by-marker`; if the lint refuses it, number-roles.md says both sides.
2. **C5** (D8, D9, D12, D13), about 40k: `docs/grammar/say-amounts.md:166-184` (`#per-unit`) and `:323-364` (`#frequency-words`, its table rows *daily* to *annually* and the example at the end), `docs/grammar/say-tense.md:268-361` (the *whenever* row at 284 and `#used-to` from 333), `docs/grammar/cheat-sheets/restrictors-spans.md:28-54`, `docs/grammar/cheat-sheets/numbers.md:184-192`, `docs/meta/syntax-test-corpus.md` (row 151 at line 180, row 182 at 211, the note at 332), `docs/meta/design-decisions.md` (grep `restrictor`; about 28k whole, so never read it whole), `docs/backlog/ideas/frequency-binder-row.md`. The recipe is the first page that can teach *every spring and every fall* (`hual blahelom blavelum blal`): the learning-order lint refused that list on the beginner page. *Every Monday* (`hual blolerom grobal`) is on no page yet either; I did not try it on the beginner page.
3. **C6** (D11, D15, D16), about 45k: `src/english-helper/` (`cues.ts`, `detectors.ts`, `cases.tsv`; `cases.tsv` has no *every day* case yet), then the closing checks and the landing.

## Open files

None.

## Facts

- `restrictor.period` is solver row 103 (`TABLE_ROWS` in `solve-fns.test.ts` is 103). It writes `always(each(T, D))` or `never(each(T, D))` and nothing else, so the plain claim neither follows nor clashes. `herulal hual blazurom` writes `always(except(each(T, D), O))`. `huam` is the open choice on `each(T, D)`.
- `translate-period.ts` exports `periodsOf(restrictor)`, `periodRows`, `isTimeUnit(term)`, `boundedAlways`, `howOften(claim)` and `rateRows`. `isTimeUnit` is a bare unit of `HOSTED_KINDS.offset` (second to year, on `-m`, with no adjective).
- Answers, probed: after `hual blazurom`, `? vowurol.` is *unknown*, `? hual blogorom` *unknown*, `? hal blazurom` *no*. After `hual`, `? hual blazurom` is *yes*. After `hrubal blazurom`, `? vowurol.` is still *yes*, as `translate-built.test.ts` holds for *per hour*, and a plain denial beside it does not clash. `hrubal bleyel` is as before.
- No row, as alone: `har`, `her`, `hur`, `hor` and `ham` with a time, and `herulal hal blazurom`. A name (`hual blazozon`) has none either, and `yel har blazozon` still reports the name as `dropped`.
- The realizer writes `hual blazurom`, `herulal hual blazurom`, `hal blolerom grobal` and the *and* list (probed with `realize -- view`; `har`, `her`, `hur` and `hor` with a time were not). It has no rule for the asked `yel har blazurom …` (`gap:noRule`, at `blankTerm` in `src/realize/terms-blank.ts`). It is on no page yet; once C4 puts it on one, the blank needs its `bound` detail written, as a hooked blank's landmark is.
- The gloss of `herulal hual blazurom` is `h-rain | [h-always-except | bl-day]`.
- `restrictors.md` drills *night*, not *day*: *day* is a new word there, and its core cell is dated-channel.md's.
- The follow-up of 2026-12-25 (`no-silent-word-drops`, phase 1) on what an asked `har` or `hor` holds is now settled for a time after `har`; a name and the `/w/` words are left.
- `src/grammar/traits.test.ts` and `src/parse/scope-profiles.test.ts` have no `test-doc-reads` record, and this story did not change them.

## Decisions settled

- **Which `/b/` the solver reads as a time** (autonomous, *following the grammar*): any landmark of a restrictor with no hook that is not a name, a number or a pronoun. The lexicon has no column for *a time or an event*, and a name is the case the story leaves as it is.
- **One marker, not a rule per form** (autonomous, *general fix or case by case*): `each(T, D)`, as `within(T, O)` is for a hooked restrictor.
- **`hal blazurom` answers as *never*** (review later, ledger line `every-day-and-per-day-1`).
