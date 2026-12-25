# Handoff: hygiene-test-cost-slow-tests-2

**Status:** IN PROGRESS (2026-12-25, phase 1, preflight)

**Landable cut:** none (no cluster is committed yet)

## Work map

- D1 (`hygiene -- --check test-cost` lists none of the five files): C1, open
- D2 (`npm test` passes): C1, open
- D3 (the report says which bug each changed test caught and what catches it now): C1, open
- D4 (`verify -- --changed` passes, run last): C1, open

Clusters:

- C1 (D1, D2, D3, D4): landable. The slow tests of the five files, one commit; about 25k by `outline --cluster`, so one phase, as the story's size says.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. C1 (D1, D2, D3, D4): `scripts/launch-driver.test.ts`, `scripts/lib/design-search/sweep.test.ts`, `src/knowledge/hash.test.ts`, `scripts/lib/design-search/moves.test.ts`, `src/retie/tokens.test.ts`, `scripts/lib/test-times.tsv`, `scripts/lib/test-cost-allow.tsv`

## Open files

None.

## Facts

- Story step 5 lets `moves.test.ts` take an allow row only when its Clingo runs are the cost; the profile decides.

## Decisions settled

- Autonomous: each file takes the change its story step names, since the five share no helper and no general change covers them.
