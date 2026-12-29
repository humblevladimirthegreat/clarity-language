# Handoff: truth-check-count-lists-and-same-role

**Status:** IN PROGRESS (2026-12-28, phase 1)

**Landable cut:** none (C1 is under way)

## Work map

- D1 (`full-check -- --check truth-check` passes, no mark added): C1, open
- D2 (a test case of each of the six shapes, the page's sentence quoted beside the code that reads it): C1, open
- D3 (`engine-diff -- --diff` changes nothing): C1, open
- D4 (`round-trip -- --check`): C1, open
- D5 (`npm test`): C1, open

- C1 (D1, D2, D3, D4, D5): landable. `inside` in `src/truth-check/pairs.ts` and the cases in its test. Only the count changes, so no engine and no page does.

**Files:** `src/truth-check/pairs.ts`, `src/truth-check/pairs.test.ts`

Forecast: one phase, as the story's size says.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

- C1: `src/truth-check/pairs.ts`, `src/truth-check/pairs.test.ts`

## Open files

None yet.

## Facts

- The 66 questions on 40 sentences are all among the 5,574 pair sentences one of whose rules is on `hookJob.clause`, `token.sameRole`, `joinSeries.and` or `joinSeries.not`. `npm run truth-check -- --sentences FILE` on those takes 65 s.
- The kept answers' key leaves out `src/truth-check/pairs.ts`, so after one full run a changed count asks the solver nothing.

## Decisions settled

- The general change over one case per shape (autonomous): a denial says of each member a same-role phrase names what it says of the phrase, in whichever sentence or clause it stands; a stance beside a second word covers the claim; a chain relates each later phrase to its first. The six shapes are cases of these three and of two smaller ones (a closed list on the right of *instead*, and `zuwen varn`).

## Decisions for the user

None: each shape has a page sentence that settles it (the story's **What the page says**).
