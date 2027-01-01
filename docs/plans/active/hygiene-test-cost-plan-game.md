# Cheaper plan and sandbox tests: handoff

**Status:** IN PROGRESS, 2027-01-01, phase 1.

**Landable cut:** none (no cluster is committed yet).

## Work map

- D1 (after a full `npm test`, hygiene's `test-cost` lists none of the ten files): C1, C2, C3; open.
- D2 (each commit that cuts or shrinks a test names its bug and the test that still catches it): C1, C2, C3; open.
- D3 (`npm test` passes): C3; open.
- D4 (`verify -- --changed` passes, run once, last): C3; open.

Clusters:

- C1 (D1, D2): landable. The sandbox's planner and copy: `src/game/planner-standing.test.ts`, `src/game/planner-methods.test.ts`, `src/game/planner-unknowns.test.ts`, `src/game/trial-copy.test.ts`, the helpers `src/game/test-planned.ts`, `src/game/test-copy.ts`, `src/game/test-walk.ts`, `src/game/test-goals.ts`. First a profile, since one cause may slow all four, the files of C3 and the plan commands too.
- C2 (D1, D2): landable. The plan commands: `scripts/plan-make-files.test.ts`, `scripts/plan-files.test.ts`, `scripts/plan.ts`, `scripts/lib/test-processes.tsv`.
- C3 (D1, D2, D3, D4): landable. The table runs: `src/game/descriptions.test.ts`, `src/game/quest-model.test.ts`, `src/game/application.test.ts`, `src/plan/driver.test.ts`, then `scripts/lib/test-cost-allow.tsv`, `scripts/lib/test-doc-reads.json`, `scripts/lib/test-times.tsv` and the full run.

Forecast: two phases at most, the story's size: the twelve paths come to about 92k by `outline --cluster`.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

C1, C2, C3, each with its files above.

## Open files

None.

## Facts

- Seconds at 73c0b6d9b, in a full `npm test`, then alone: plan-make-files 25.1, 16.5; plan-files 20.1, 10.4; planner-standing 13.8, 12.8; descriptions 9.5, 7.4; planner-methods 7.4, 6.5; trial-copy 7.2, 7.9; planner-unknowns 6.2, 8.1. Within the file budget, but each with a test over 0.5 s: quest-model (2.1), application (2.1), driver (0.5).
- An allow row covers both budgets of its file, and turns stale once the file is under 3 s with no test over 0.3 s (`STALE_SHARE`, `scripts/lib/test-cost.ts`).

## Decisions settled

None yet. Open, all autonomous (test design): for each file, a faster helper, fewer cases, or an allow row, settled by where the profile says the time goes.
