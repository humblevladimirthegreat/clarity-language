# forms-trade-retie-gaps-3: handoff

**Status:** IN PROGRESS (2026-12-26, phase 1)
**Landable cut:** none (no cluster is committed yet)

## Work map

- D1 (the retie names the claim stamps and their command; `retie.md#closed-forms` states it): C1, open.
- D2 (a wrong form in a test's literal moves as the row's witness it repeats, or is on a `review` line; tests for a message and a bare literal): C1, open.
- D3 (a text between `« »` in an English literal moves as a sentence does; a test with `dual`): C1, open.
- D4 (`retie.md#closed-forms` states what moves now): C1, open.

- C1 (D1, D2, D3, D4): landable.

Forecast: one phase. C1 reads about 35k tokens (`outline`: retie-source.ts 7.5k, retie.ts 5.9k, retie-forms.ts 4.9k, witness.ts 1.3k, their tests and `retie.md#closed-forms`), and no fixed phase applies.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

- C1 (D1, D2, D3, D4): `src/forms/witness.ts`, `src/forms/retie.ts`, `src/forms/retie-source.ts`, `src/forms/retie-source.test.ts`, `src/forms/retie-committed.test.ts`, `scripts/lib/retie-forms.ts`, `scripts/lib/retie-forms.test.ts`, `docs/meta/procedures/retie.md`.

## Open files

None.

## Facts

- The three findings were read at their sites: `src/grammar/check.test.ts:393`, `src/grammar/render-reserved.test.ts:22` and `:105`, `src/plan/rehearse.test.ts:176`.
- `walkForms` walks the tests of `src/grammar/` with the row files, so such a test cannot yet repeat what a later row file moved.

## Decisions settled

- Claim stamps stay to confirm by a reader; none moves with its sentence. Autonomous: the story asks for the notice, and a weaker check is only raised by a phase that wants it.
- The notice is a last step of `FORMS_REGENERATE`, `grammar-rows -- --check`, which fails while a stamp is open, so the retie names it among what is left to run only when it is. Autonomous.
- A wrong form is matched to a witness by the whole word, from the rows of the repo and from the rejects of the test's own fixtures. Autonomous.
