# unused-results-signature-first (handoff)

**Status:** IN PROGRESS (2026-12-23), phase 1, preflight.

**Landable cut:** none (no cluster is committed yet).

## Work map

- D1 (byte-identical output on the scratch copy, at least 100 findings, each message): C1, open.
- D2 (byte-identical output on the tree): C1, open.
- D3 (tests with the five new cases): C1, open.
- D4 (user CPU before and after, three runs each): C1, open.
- D5 (`npm run verify`): C1, open.

- C1 (D1, D2, D3, D4, D5): landable.

Forecast: 1 phase (C1 is ~22k by `outline --cluster`), the story's own size.

## Done items that hold

none

## Closed files

none

## Clusters left

- C1: `scripts/lint-unused-results.ts`, `scripts/lint-unused-results.test.ts` (D1, D2, D3, D4, D5).

## Open files

none

## Facts

- The lint reads two npm members, `NPM_MEMBERS` (`npm` and `npmExit`), not only the `npm` the story names; the skip must spare both.
- The runner writes the merge commit's message (`<id>: merge run/<id>`), so the counts of D1 and the times of D4 go in C1's commit message, which the merge brings in.

## Decisions settled

- The skip spares every declaration `callsDepsNpm` flags, by one shared predicate (Autonomous, Code shape): the story's `npm` alone would drop findings on `npmExit`.
- The figures D1 and D4 want in the merge commit go in C1's commit message (Autonomous, Code shape): no owner writes the merge commit.
