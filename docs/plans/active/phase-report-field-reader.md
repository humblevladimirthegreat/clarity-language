# Handoff: phase-report-field-reader

**Status:** IN PROGRESS, 2026-12-23, phase 1.

**Landable cut:** none (C1 is not committed yet).

## Work map

- D1 (the two test files pass): C1, open.
- D2 (`npm test`): C1, open.
- D3 (`npm run verify -- --changed`): C1, open.

- C1 (D1, D2, D3): landable. `reportField` and the five readers in `scripts/lib/run-queue-state.ts`, their table of tests in `scripts/lib/run-queue-state.test.ts`.

Forecast: 1 phase, the story's own size.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. C1 (D1, D2, D3): `scripts/lib/run-queue-state.ts`, `scripts/lib/run-queue-state.test.ts`.

## Open files

None.

## Facts

- Approach check: five field readers are cases of one recipe: kept, the story is the general change.

## Decisions settled

- Both of the story's decisions are the user's, (a) each; no other is open.
