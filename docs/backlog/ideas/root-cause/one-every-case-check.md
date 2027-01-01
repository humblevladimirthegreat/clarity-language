# One full check for every test file that leaves cases out

**Status:** IDEA, 2027-01-01.

**Related:** [`scripts/full-check.ts`](../../../../scripts/full-check.ts), [`scripts/lib/every-case.ts`](../../../../scripts/lib/every-case.ts), [full-check.md#checks](../../../meta/full-check.md#checks), [testing.md#full-check-cases](../../../meta/testing.md#full-check-cases).

## Problem

A slow test file may run a few of its cases in `npm test` and leave the rest to the full check. Each such file takes an entry of its own in `CHECKS`, an entry in `scripts/lib/full-check-passes.json`, and a table row and a name in `full-check.md`. The same four edits were made for each of:

- `goal-slices` and `word-diff` (`full-check-tests` C1, commit `e774e288e`);
- `trial-copies` (`hygiene-test-cost-plan-game` C1, commit `7ac825bf0`);
- `act-descriptions` (`hygiene-test-cost-plan-game` C3, commit `2ed6eff8a`).

Nothing fails when the edits are forgotten. `src/game/descriptions.test.ts` read `TEST_EVERY_CASE` before it had an entry, so no check ran the solver questions that `npm test` left out.

## The general change

One check, `every-case`, finds the test files that leave cases out (those that import `every-case.ts` and are no test of it) and runs each with `TEST_EVERY_CASE=1`, one file after another. A failure names its file, so `--blame` and `--only` go by file. What a file leaves out is said in the file, beside `casesToRun`, and `full-check.md` has one row for them all.

`npm run full-check` should then run the same four files as now, and a fifth with no edit to the full check.

## Open questions

None. No open story adds such a file, so the change trims none.
