# Handoff: solver-follow-ups-2026-12-29

**Status:** IN PROGRESS, 2026-12-30, phase 1 done: C1 and C2 built, C3 to C6 left.

**Landable cut:** C2: D1 and D2 hold through it, and of D5 and D6 the two items with a wrong answer.

## Work map

- D1 (Part 1: every item fixed or dropped): C2, holds.
- D2 (Part 1: a test for each, no claim still waits): C2, holds.
- D3 (Part 2: every item fixed or dropped): C4 (the *should* items, sake words, feeling words, the noun before `vul`) and C5 (conditions), open.
- D4 (Part 2: a test for each, no claim still waits): C4 and C5, open.
- D5 (Part 3: every item fixed or dropped): C1 (the two wrong answers) done; C3 and C6 open.
- D6 (Part 3: a test for each, no claim still waits): C1 done; C3 and C6 open.
- D7 (`npm run sweep -- --diff` loses no right answer): not run yet; the end of the last cluster.
- D8 (`npm run engine-diff -- --diff` changes only what a fixed item names): not run yet; the end of the last cluster.
- D9 (`npm run claims -- --solver`, `npm run truth-check`, `npm run word-test`): claims and word-test passed on C2; `truth-check` has not run whole. All three again at the end of the last cluster.
- D10 (`npm run round-trip -- --check`, `npm test`): passed on C2; again at the end of the last cluster.
- D11 (`npm run verify -- --changed`): met by the last full `verify`.

- C1 (D5, D6): landable. Built: b0142bf19, ac3241594.
- C2 (D1, D2): landable. Built: a54e3cffd.
- C3 (D5, D6): landable. A clause join in what a list is told; a verb list that holds an island; a relation word and a time hinge resumed.
- C4 (D3, D4): landable. *Yes* with a body after a *should*; a sake word on a noun that isn't yours; a feeling word; a *should* beside a denial; the claims on the noun before `vul`.
- C5 (D3, D4): landable. A denied condition under *because* and *although*; the two cases of something nobody has said.
- C6 (D5, D6): landable. *Who?* with a pointer; a new adjective on a resumed noun in a question; an act label as a condition, over a list, in *who?* and on `/b/`.

## Done items that hold

- D1: `read-degree.test.ts` (the quote's occasion), `solve-taught-sentences.test.ts` (*sets and their exceptions*: the topic's hook, the exception after the kind).
- D2: the same tests, with `hook-host.test.ts`, `read-values.test.ts` and `frames-binder.test.ts` (the realizer writes each back). No claim waited on these items.

## Closed files

- `src/interpret/translate-marks.ts`, `src/interpret/translate-marks.test.ts`
- `src/grammar/word-reach.ts`
- `src/grammar/claims.ts`, `src/grammar/claims.test.ts`
- `src/interpret/read-terms.ts`, `src/interpret/read-units.ts`, `src/interpret/read-degree.test.ts`
- `src/parse/hook-host.ts`, `src/parse/hook-host.test.ts`
- `src/realize/link-linker.ts`, `src/realize/claim.ts`, `src/realize/frames-binder.test.ts`

## Clusters left

1. C3 (D5, D6): `src/interpret/read-told.ts` (`toldSubjects`, `claimsOf`), `src/interpret/read-values.test.ts` (the `hewer` reading, line 279), `src/interpret/translate-links.ts`, the reader of a resumed relation word, and the solver's reading of a verb list with an island. An island's clause list is `islandGroupTerm` in `src/interpret/read-units.ts`, which is closed: open it only if the fix is there.
2. C4 (D3, D4): `src/interpret/translate-sake.ts`, `src/interpret/translate-answers.ts` (`sayAgain`), `src/grammar/feelings/core.ts` (line 197, the `untestable` claim on a lone feeling word), `src/grammar/fill-ask.ts` (lines 418, 425 to 427, 431, 445), `src/interpret/translate-sake.test.ts`.
3. C5 (D3, D4): `src/interpret/translate-conditions.ts` (`becauseParts`, `hingeCondition`), `src/interpret/translate-although.ts`, `src/interpret/translate-helpers.ts` (`deniedClaim`), `src/grammar/causation/core.ts` (row 5's truth rule).
4. C6 (D5, D6, and at its end D7, D8, D9, D10, D11): `src/interpret/translate.ts` (`namedAdjectives`, line 583), `src/interpret/translate-body.ts` (`askedLabel`, `labelAct`, `labelEvent`), `src/interpret/steps.ts` (`roleEvent`), `src/grammar/roles/core.ts` (lines 639 and 646, two `untestable` claims that wait on the telling).

## Open files

- None.

## Facts

- What each open item says now, probed on 0b5a902af (one `node scripts/reading.mjs probe` file with the item's sentences shows it again):
  - C3: `zazozon vezuyol balazun bahelan bam darl zalazun zahelan zam vehohel.` leaves `dropped joinSeries:and`. `zazozon vowurol { vehohel val } vam.` leaves `unused joinSeries:and`, both verbs *unknown*. After `zazozon hewem blalazun vowurol. zahelan vowurol hewer.`, `zahelan hewem blalazun vowurol.` is *unknown*, where `habar` already gives *yes*. `zazozon vowurol vul habar.` leaves `unused shared:ordinary`.
  - C4: `yel zazozon vowurol thobathel. yaol zazozor vowurol.` and `… yaol hanurul.` leave `noRow edge:force` and `unused edge:polar`; a lone `yaol.` gives *yes*. `zedudal wodetham goyom.` and `zewal wawethal goyom.` leave `noRow overlay:stimulus:adjective`. `zazozon thawethem vowurol vul.` and `yuol thawethem.` leave `noRow lexReading:sake`.
  - C5: `zahelan vehohel thahum blarl. zazozon vowurol vul.` leaves `noRow overlay:clause_hinge:stance`. *Although* is `thezem`: a probe with `thehum` does not parse, so the *although* half has not been probed.
  - C6: `yel zar dwuzor vayebel.` is *unknown*. `zodozer gadamul vezuvel.` leaves `dropped slot:adj`. `zahelan vehohel thohem blarl. zalazun gwuzowurol.` after `zalazun vowurol.` gives *unknown*, the label alone *yes*. `zalazun gwubezuyol.` is *unknown* after `zazozon balazun vezuyol.`
- C4, `src/grammar/fill-ask.ts` line 418: its `unanswered` reason is out of date. The solver does read the soft *we* (row 95). What it leaves is that word beside a frame other than MAY, here `hal`, so write the reason so.
- Declarations:
  - `export function prescriptionOf(reading: Reading): Frame | undefined`: takes a reading whose frames, new nouns aside, are the one sake word, with no `stanceLists`, only links in `ACT_LINKS` (`anaphor`, `speaker`, `listener`, `addressees`), and no list term, so `vul` keeps a denial out.
  - `export function prescriptionRow(tr: Translator, reading: Reading, f: Frame, asked: Reading = reading, sign: 1 | -1 = 1): void`
  - `export type SakeClaim = { thing: Term; detail: Detail; frame: Frame }`, `export function sakeOf(reading: Reading): SakeClaim | undefined`, `export function sakeRow(tr: Translator, reading: Reading, s: SakeClaim): void`
  - `export type LoneSake = { frame: Frame; link: Link }`, `export function loneSakeOf(reading: Reading): LoneSake | undefined`, `export function loneSakeRow(tr: Translator, reading: Reading, s: LoneSake): void`
  - `export function sayAgain(tr: Translator, reading: Reading, polar: Link, to: Reading): boolean`, `export function askedOf(to: Reading): Reading`
  - `export function deniedClaim(claim: Claim): { list: ListTerm; item: Term; claim: Claim } | undefined`, `export function replaceTerm(claim: Claim, from: Term, to: Term): Claim`
  - `function hingeCondition(tr: Translator, reading: Reading, frame: Frame, heads: Outcome[], ctx: Ctx): HingeCondition | undefined`, whose `unless` is also set for what a denied condition denies
  - `export function roleEvent(compound: Detail): Pick<UniversalSetOf<89>, "word" | "root" | "part" | "party"> | undefined`
- A claim's `unanswered` slot takes `says: "no"`: the solver answers *no* to what the claim says follows, and rightly. Any other *no* there now fails the claim (`docs/meta/grammar-tables.md#claims-left-out`).
- Claims you add or change need a reader that did not write them before the full `verify` passes: `npm run grammar-rows -- --claims --brief DIR PAGE#ID…`, an `Explore` call with a `model` and `effort: low`, then `--confirm-claims --brief DIR`. Do it once, at the phase's end.
- `verify -- --changed` took 440 s on C1 and fails on claims nobody has compared yet, so compare them first.

## Decisions settled

- The order of the clusters (autonomous): the two wrong answers first, as the story says, then the reader before the solver that reads it.
- Forecast 2 phases, the story's size (autonomous): six clusters of about 40k to 70k each. Phase 1 built two, so a third phase is likely.
- *Still* and a decision have an order too, beside the four the item names (autonomous): one word more in the same function, and the same wrong *yes*. *Already* and a channel have none.
- An *except* after a closed set's one kind is the set's in the parse (`describes`), no other hook and no open set (autonomous): the gloss does not change, and nothing the parser takes or refuses does.
- C7's two cases stay in C5 (autonomous): its owner tries a choice where one hinge has the condition held and another has it denied, and sends the item on as an idea when any other open claim loses its *unknown*, as the story allows.
