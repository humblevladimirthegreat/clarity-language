# hygiene-refill-2026-12-18

**Status:** IN PROGRESS, 2026-12-18, phase 1 (preflight).
**Landable cut:** none (C1 not yet committed).

## Work map

The story is the `hygiene.md#refill` work, `{story}` read as `hygiene-refill-2026-12-18`. Its Definition of Done is the epic's refill Definition of Done (`hygiene.md#refill`):

- D1: `S.md` quotes every finding a story holds, counts the rest, committed with the stories. C1, open.
- D2: at most 6 stories, one kind each, `size` at most 2, no file under two stories' **Files:**. C1, open.
- D3: every story `priority: null`, an allowed `audit`, findings quoted, a proof-command Definition of Done; no `auto` story on the always-review list. C1, open.
- D4: `npm test -- scripts/backlog.test.ts` and `npm run verify -- --changed` pass after the last edit. C1, open.

- C1 (D1, D2, D3, D4): landable (stories and `S.md` land in one commit; docs-only).

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

- C1 (D1, D2, D3, D4): triage `tmp/logs/hygiene.json` (310 findings: source-size 3, soft-target 28, dead-exports 38, meta-size 80, meta-content 41, copies 5, test-cost 58, smells 57) against the open stories; write the new stories under `docs/backlog/stories/` with `npm run backlog -- new`, and `docs/plans/run-state/hygiene-refill-2026-12-18/S.md`.

## Open files

None.

## Facts

- The full `npm test` ran first (all shards green), then `npm run -s hygiene -- --json`.
- No open story of `hygiene.md` exists, so no finding drops for one; *Turned down* is empty.

## Decisions settled

None yet.
