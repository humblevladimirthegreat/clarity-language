# forms-by-id: handoff

**Status:** IN PROGRESS, 2026-12-18, phase 9 checks the seven Done items of the split story and lands it.

Story `forms-by-id.md`; design `forms-from-rows.md#by-id` and `forms-from-rows.md#injectable`. Split at the phase cap (user decision 1): `forms-word-codes` and `forms-literal-lint` take the rest, so the clusters of phases 1 to 8 that were left (C5d, C5e, C5f, C7, C8, C9, C10) are theirs.

## Work map

| Item | Done item (short) | Cluster | State |
|------|-------------------|---------|-------|
| D1 | one lookups module, throws on a miss, no Node API | C1 | holds |
| D2 | act, stance and polar words read as their job's code, spelled in the given inventory | C5c | holds |
| D3 | the drill reports `closed.turn`, `closed.stance`, `closed.polar` row-driven | C5c | holds |
| D4 | the lint's shortest checked length from a measured false-match count, both in the handoff | C2 | holds |
| D5 | no module computes a value from the default inventory at import | C4b | holds |
| D6 | engine-diff gives only the accepted `yel thur zazozon vowurol.` difference | phase 9 check | open |
| D7 | `npm run verify -- --changed` passes | phase 9 check | open |

## Done items that hold

- D1: `src/forms/inventory.ts` (phases 1 and 3), tested by `src/forms/inventory.test.ts`; it imports only generated tables and `src/forms/tables.ts`.
- D2: `src/parse/word-codes.ts`, `classify.ts` `actWordShape`, `src/realize/acts.ts` `actCodeForm` (phase 8).
- D3: phase 9, `npm run forms -- --drill closed.turn closed.stance closed.polar`: 3 of 3 row-driven.
- D4: length 3, 49 matches, 0 false; length 2, 389 matches, 22 false; `MIN_LENGTH` 3 (phase 2, ledger `forms-by-id-2`).
- D5: phase 9 grep: the only module-level reads are the construction id lists of `src/parse/construction-sets.ts` (decision 2).

## Closed files

- Every file the branch changed; the story changes no engine code from here.

## Clusters left

1. **Landing check** (D6, D7): `npm run engine-diff -- --diff` and the full verify, then delete this handoff and `docs/plans/run-state/forms-by-id/`.

## Open files

- None.

## Facts

- The tried overlay-code diff for `forms-word-codes` is `/workspaces/clarity-language/tmp/scratch/forms-by-id-overlay-code.patch`.

## Decisions settled

2. **The construction id lists stay** (`src/parse/construction-sets.ts`). Class: autonomous (Code shape). They name the row registry's construction ids, which no trade renames.

1. **A set with no trade** meets the drill item. Class: blocking (Scope), recommendation (a) accepted at high confidence, flagged. Ledger line `forms-by-id-1`.
