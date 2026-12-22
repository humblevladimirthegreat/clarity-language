**Status:** IN PROGRESS, 2026-12-22, phase 1 (preflight)
**Landable cut:** none (no cluster committed yet)

## Work map

- D1 (`context-threshold.test.ts` passes with the changed test): C1, open.
- D2 (`optimization-ledger -- --check` passes, `worker-lookup-chains` says where worker and researcher fires are judged): C2, open.
- D3 (`count-calls.test.ts` passes, unchanged): C1, open.
- D4 (`verify -- --changed` passes): C1 and C2, open.
- C1 (D1, D3, D4): landable.
- C2 (D2, D4): landable.

Forecast: one phase (C1 about 12k, C2 about 1k, with no fixed phase), matching `size` 1.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. C1: `scripts/hooks/context-threshold.mjs:20-23` (header), `:258-279` (`chainDue` and its doc comment); `scripts/hooks/context-threshold.test.ts:235-248` (the test titled "… and never a leaf"). Settles D1, D3, D4.
2. C2: `docs/meta/optimization-ledger.md:139-146` (`worker-lookup-chains`). Settles D2, D4.

## Open files

None.

## Facts

- `chainDue(input, dir, tail)` keys an owner subagent by `input.agent_id` and reads `transcriptPath(input)` (from `./count-calls.mjs`, re-exported from `./launch-of.mjs`); its marker holds `{ fires, since }`, `since` counted per hook call after the first fire.
- Approach check: not called for (one case, no recipe).

## Decisions settled

None yet.
