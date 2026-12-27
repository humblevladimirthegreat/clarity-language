# Degree word before any frame: handoff

**Status:** IN PROGRESS, 2026-12-26, phase 1 done, phase 2 next

**Landable cut:** C2: D2, D4 and D5 hold through it

## Work map

Forecast: 2 phases, as `size` says; one cluster is left.

- D1 (every idea built, or dropped with its reason): C3, open for the hedged hinge alone
- D2 (`frameDetails` names no frame family for a plain degree word): holds
- D3 (each row of the table of open cases is a test): rows 1 to 4 hold, rows 5 and 6 are C3's
- D4 (`npm run realize -- view` writes each sentence back with its degree word): holds
- D5 (a hedge on a frame other than a hinge is refused, its reason naming the word): holds
- D6 (decision 3 on `longer-chains.md#complex-chaining`, own commit, ledger line): C3, open
- D7 (`npm run engine-diff -- --diff` changes only sentences with a `/w/` word before a frame word): C3, open, not run yet
- D8 (`npm run round-trip -- --check`): C3, passed after C2, run again after C3
- D9 (`npm run build`): C3, by its full verify
- D10 (`npm test`): C3, by its full verify
- D11 (`npm run verify -- --changed`): C3; passed for C1, and C2 was checked by the full verify

- C1 (D2, D3, D5): landable. Done.
- C2 (D4): landable. Done.
- C3 (D1, D3, D6): landable. The solver's row for a hedge on a hinge, with the page that states it.

## Done items that hold

- D2: `frameDetails` in `src/interpret/read-units.ts` tests the detail's kind and no frame; `src/interpret/read-degree.test.ts`
- D4: `src/realize/frames-stance.test.ts`, *a degree word before a frame word*, holds every sentence of the table
- D5: `src/interpret/translate-marks.test.ts`, *a hedge on a frame no row reads leaves the sentence out, and the reason names the word*

## Closed files

- `src/interpret/read-units.ts`
- `src/interpret/actions.ts`
- `src/argument/sides.ts`
- `src/game/engine.ts`
- `src/plan/read-plan.ts`
- `src/grammar/clause/modifiers.ts`
- `src/interpret/read-degree.test.ts`
- `src/realize/frame-degrees.ts`
- `src/realize/frames-hinge.ts`
- `src/realize/frames-occasion.ts`
- `src/realize/frames-sake.ts`
- `src/realize/frames-say.ts`
- `src/realize/frames-stance.ts`
- `src/realize/frames-stance.test.ts`
- `src/realize/terms.ts`

## Clusters left

1. C3 (D1, D3, D6, D7, D8, D9, D10, D11), decision 3 in one commit of its own:
   - `src/interpret/translate-helpers.ts` (`heldBack`): let a hedged hinge through where a row takes it.
   - `src/interpret/translate-conditions.ts:227-294` (`because`): with a hedge on the hinge, the outcome and the condition are claimed and the link goes under the gate, as in its `mayOver === "link"` branch but with no `may(..)` claim, since *sort of because* is no *maybe*. Also `becauseParts` (lines 69 to 94), which refuses MAY on the link beside `thul`, a second hinge or a set.
   - `src/interpret/translate-although.ts:75-107`: the same for `waburom thezem`, whose `may` branch gates the marker.
   - `src/grammar/dependents/hinges.ts:17` (`overlay.because.stance`) and `:81` (`overlay.although.stance`): what each row's `solve` says of the hedge, and an example of decision 3.
   - `docs/grammar/intermediate/longer-chains.md#complex-chaining`: one sentence after the `welazem gorel blazozon` example, with `zahelan vudurul waburom thahum blerulal.`; its agent summary and its section stamp (`grammar-rows -- --render`, then `--confirm`).
   - `docs/meta/solver.md#marks` (the bullet *A word that takes something back is no mark*) and `docs/meta/interpreter.md`: what is refused and what has a row.
   - `src/interpret/translate-marks.test.ts`: rows 5 and 6 of the story's table, beside the hedge test there.
   - `docs/backlog/agent-decisions.tsv`: the line of decision 3 (review later, medium).

## Open files

- `src/interpret/translate-marks.test.ts`: the tests of rows 5 and 6, after the test *a hedge on a frame no row reads …*
- `src/interpret/translate-helpers.ts`: `heldBack`, as C3 says

## Facts

- `export function hedgedFrames(reading: Reading): { frame: Frame; hedge: Detail }[]` (`src/interpret/value.ts`): each frame, one held in another too, that `waburom`, *almost* or an error bound grades; *almost* on a restrictor is left out, since it has a row.
- `export function heldBack(reading: Reading): Omit<LeftOut, "reading"> | undefined` (`src/interpret/translate-helpers.ts`): the first such frame as a `left` line, with `reason: 'hedged by "waburom"'`. `Translator.rowed` and `Translator.unrowed` (`src/interpret/translate.ts`) call it, so a nested clause is refused too.
- `export function hedgeOf(detail: Detail): "almost" | "partly" | "bound" | "mention" | undefined` (`src/interpret/value.ts`).
- `export function gradedWord(frame: MeaningFrame, word: string, tables: ClassifyTables): string` (`src/realize/frame-degrees.ts`): the realizer already writes a hedged hinge back, so C3 needs no realizer change.
- Today `zahelan vudurul waburom thahum blerulal.` leaves the reading out with `hedged by "waburom" overlay:clause_hinge:stance`, and each question on it answers *unknown*.
- `actions.ts`, `sides.ts`, `engine.ts` and `read-plan.ts` refuse every hedged frame, a hinge too, as they refused the unread word before. C3 leaves them so.
- `droppedParts` reports a degree on a frame that no row wrote. Mark the hedge with `tr.write(detail)` once the row takes it.
- To ask *sort of because* back and hear *yes*, the claim needs a term of its own for the hedged link. Asked of a plain *because*, it stays *unknown*, as `waburom guzemel` does of `guzemel`. A new function name joins `RESERVED` in `src/interpret/translate-helpers.ts`.
- The start baseline and the harness record were saved in phase 1, so `npm run engine-diff -- --diff` has its record.

## Decisions settled

- Decisions 1, 2 and 4 of the story, autonomous: built in C1 and C2 as the story picks them.
- Decision 3, review later: as the story picks it, still to be built in C3.
- *Almost* on a restrictor (`wruwul hual`) keeps its row and is not refused (autonomous, Following the grammar): `special-values.md#special-number-as-verb-and-adverb` gives it a reading, which decision 4 says to follow.
- `waburom` on a restrictor is refused like any other hedge (autonomous, Following the grammar). It answered *yes* to `hual` before. `very-and-slightly.md#grading-a-quality` says that `waburom` hedges and that a restrictor is graded as an adverb is, so *sort of always* does not claim *always*.
- The mark of a hedge is `hedgeOf` of the detail itself, with no new value on the detail (autonomous, Code shape): a value would show in the meaning view and in equal readings.
- Each engine that refused the unread hedge refuses the hedged frame (autonomous, Code shape), so none acts on a frame somebody held back from.
- A hedge on *if*, *only if* or *if and only if* stays refused (autonomous, Following the grammar): decision 3 speaks of the two facts a *because* claims, and a conditional claims only its link, so with the link open nothing is left to claim.
