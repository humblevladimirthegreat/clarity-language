**Status:** IN PROGRESS, 2026-12-21, phase 1 (preflight).

**Landable cut:** none (C1 not yet built).

## Work map

- D1 (`npm test -- scripts/hooks/context-threshold.test.ts scripts/hooks/count-calls.test.ts`): C1, open.
- D2 (`npm test`): C1, open.
- D3 (`npm run verify -- --changed`): C1, open.
- C1 (D1, D2, D3): landable.

Forecast: one cluster of about 16k tokens of code and tests, plus two ledger rows changed through `optimization-ledger -- --set` (the ledger is not read whole); one phase, as the story's `size` of 1 says.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

- C1 (D1, D2, D3): the replay fixture, the measure fix and the re-arm in `scripts/hooks/context-threshold.mjs` and `scripts/hooks/context-threshold.test.ts`; the leaf cap and stop clause in `scripts/hooks/count-calls.mjs`, `scripts/hooks/count-calls.test.ts` and `.claude/agents/worker.md`; OPT-065 and OPT-071 set to `trial` in `docs/meta/optimization-ledger.md`.

## Open files

None.

## Facts

- `SMALL_RESULT` stays 8000 (user decision 2).
- The leaf cap is `min(200000, inherited)` on every path, `DEFAULT_THRESHOLD` included (user decision 3).

## Decisions settled

- Decisions 1, 2 and 3 of the story: settled by the user on 2026-12-20, as the story records.
