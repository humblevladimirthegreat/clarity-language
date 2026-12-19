**Status:** IN PROGRESS, 2026-12-19, phase 1 preflight.
**Landable cut:** none (no cluster committed yet).

## Work map

- D1 (phase-owner.md rules): C4, open.
- D2 (worker.md rule): C4, open.
- D3 (`summarize()` keeps the last closed call and the last text): C2, open.
- D4 (the call's label in `live-activity.ts`, a test per tool): C1, open.
- D5 (the `now` row as built): C3, open.
- D6 (the `step` row): C3, open.
- D7 (API schema, UI types, the three tests): C2 (schema, `live-stats.test.ts`), C1 (`live-activity.test.ts`), C3 (`runner-ui-live.test.ts`), open.
- D8 (`queues.md#the-runner-ui`): C5, open.
- D9 (`npm run verify -- --since origin/main`): C5, the phase's closing check, open.

- C1 (D4, D7): landable.
- C2 (D3, D7): landable (new API fields are additive; the view ignores them until C3).
- C3 (D5, D6, D7): landable.
- C4 (D1, D2): landable.
- C5 (D8, D9): landable.

Forecast: about 35k of context for all five clusters, one phase; the story's `size` of 1 holds.

## Done items that hold

none yet.

## Closed files

none yet.

## Clusters left

1. C1: `scripts/lib/live-activity.ts`, `scripts/lib/live-activity.test.ts` (D4).
2. C2: `scripts/lib/live-stats.ts`, `scripts/lib/live-stats.test.ts`, `scripts/lib/runner-api.ts` (`activitySchema`, `slotLiveSchema` and its doc comment, near lines 156-180) (D3, D7).
3. C3: `scripts/runner-ui/live-stats-view.ts`, `scripts/runner-ui-live.test.ts` (D5, D6).
4. C4: `.claude/agents/phase-owner.md`, `.claude/agents/worker.md` (D1, D2).
5. C5: `docs/meta/procedures/queues.md` (the `now` bullet of the runner UI's live rows, near line 117) (D8), then the closing verify (D9).

## Open files

none.

## Facts

- `callLabel(call: ToolCall): string | null` in `live-activity.ts` gives a call's label (Bash `description`, else the file's base name, the pattern, the Agent title, or `firstCommand` clipped to its first line).
- A closed call's verdict: `checkVerdict` for a check, else `false` when the result has `is_error`, else `null`.

## Decisions settled

- The age on the `now` row reads `40s` under a minute and as `elapsed` from a minute on, since the gaps between calls average about six seconds and `<1m` would say nothing there. Class: Autonomous (Code shape).
- A call that is not a check and did not fail has no verdict (`null`, no mark), as the story's *nothing for a call whose result names no verdict*. Class: Autonomous (Following the story).
- The step is a top-level `step: { text, at } | null` of the slot's live readouts, beside `activity`; the open call and the last closed call ride on `activity` (`label`, `last`), the subagent's too. Class: Autonomous (Code shape).
