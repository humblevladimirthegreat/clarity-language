---
{
  "epic": "follow-ups.md",
  "after": [],
  "related": [],
  "size": 1,
  "defer_until": null,
  "cloud": true,
  "kind": "other",
  "audit": "review"
}
---
Keep a standing order given on a `beyond` turn, and test a place detail whose landmark points back to an earlier step's referent.

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-09 (`evaluator-wizard-fixes.md` P1): `run.ts` calls `checkStanding` only on turns that are not `parse` or `beyond`, so an order given on a `beyond` turn is never kept on `StandingState.kept` and stops at the log window (only matters with window 0, or when the order's own turn is `beyond`).
- 2026-12-09 (`evaluator-wizard-fixes.md` P2): `src/interpret/evaluate.test.ts` has no case for a place detail whose landmark points back to an earlier step's referent (`linkedReferent`); B1 made it resolve as a role does but left it untested.

**State at the refill (2026-12-11):** both hold. In `src/interpret/run.ts`, the turn function returns early on a `beyond` turn (line 437, `firings: []`) before it calls `checkStanding` (line 440). `src/interpret/evaluate.ts` `placeReferent` (line 264) uses `linkedReferent` (line 221) for a place detail's landmark, and no case in `src/interpret/evaluate.test.ts` covers it.

**The change.**

1. `src/interpret/run.ts`: call `checkStanding` on a `beyond` turn as well, before the early return at line 437, so that an order read on that turn is kept on `StandingState.kept` (`src/interpret/standing-orders.ts`, line 77). Return its firings on the `beyond` result in place of `[]`, as a `refused` turn returns them: a trigger the log meets fires whatever the current turn's own outcome. Also check the `parse` turns the item names. If a `parse` turn reaches no reading, it has no order to keep, so leave it, and say so in the commit. Add a case to `src/interpret/standing-orders.test.ts` or `src/interpret/run.test.ts`, whichever holds the window cases: an order given on a `beyond` turn with `window` 0 still fires on a later turn.
2. `src/interpret/evaluate.test.ts`: add a case under *every, and-lists, other joins, pointing back* (line 179) where a step's place detail has a landmark that points back to an earlier step's referent. The landmark should resolve to that entity, as a role that points back does, and `refer` should not be asked for it again.

**Files:** `src/interpret/run.ts`, `src/interpret/run.test.ts` or `src/interpret/standing-orders.test.ts`, `src/interpret/evaluate.test.ts`.

## Definition of Done

- `npm test -- src/interpret/run.test.ts src/interpret/standing-orders.test.ts src/interpret/evaluate.test.ts` passes with the new cases.
- `npm run verify -- --changed` passes.
