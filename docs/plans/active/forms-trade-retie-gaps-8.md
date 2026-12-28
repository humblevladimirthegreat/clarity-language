# Handoff: forms-trade-retie-gaps-8

**Status:** IN PROGRESS, 2026-12-28, phase 1, preflight.

**Landable cut:** none (no cluster is built yet).

## Work map

- D1 (the traded scratch tree passes both claims jobs): C3, open.
- D2 (a hook compound's front, a front that no filler completes): C1, open.
- D3 (the root `rootShaped` leaves out, and `roles/core.ts` 631): C2, open.
- D4 (a bare ending in a phrase of `word-groups.ts`): C1, open.
- D5 (a foreign payload that repeats an Ageben word): C1, open.
- D6 (a test's array of bare endings): C1, open.
- D7 (tests, `retie.md#closed-forms`, `engine-diff`): C1 for tests and page, C3 for the diff, open.

- C1 (D2, D4, D5, D6, D7): landable.
- C2 (D3): landable.
- C3 (D1, D7): landable.

Forecast: 1 phase. C1 is about 45k with its tests and page, C2 about 15k, C3 a scratch trade with little to read.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. C1, the retie: `src/forms/elided.ts`, `src/forms/retie-source.ts`, `src/forms/retie.ts`, `src/forms/retie-source.test.ts`, `docs/meta/procedures/retie.md`.
2. C2, the group: `src/grammar/word-groups.ts`, `src/grammar/roles/core.ts`, `src/grammar/claims.test.ts`, `data/claim-stamps.csv`.
3. C3, the trial in a scratch worktree, then `engine-diff -- --diff` and the full `verify`; story landing.

## Open files

None.

## Facts

- The baseline was started with `--harness`.

## Decisions settled

- **Case by case, not the general change** (autonomous, general fix or case by case). The five gaps share no recipe: each is another place a form stands. The general changes are already written down in `ageben-marked-in-test-literals.md` (marks in tests, a trial as a pass of the full check), and neither would respell these rows.
- **The root that `rootShaped` leaves out is worked out from the forms** (autonomous, code shape), not listed for review: the letters of a feeling tail are a stance vowel, a horizon ending and a locus vowel, which the form tables spell.
