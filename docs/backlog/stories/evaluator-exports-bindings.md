---
{
  "status": "todo",
  "epic": "follow-ups.md",
  "priority": null,
  "after": [],
  "related": [],
  "size": 1,
  "defer_until": null,
  "cloud": true,
  "kind": "other",
  "audit": "review"
}
---
Finish the bounded evaluator's loose ends: export the evaluator and standing orders from the browser entry, let `ask` see the bindings of an *every* member when the host sets its own referent, and keep standing orders reachable after their turn leaves the log window.

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-07 (`bounded-evaluator.md` P1): "`src/interpret/browser.ts` re-exports the interpreter for the browser but not `evaluate`, `plan` or their types from the new `src/interpret/evaluate.ts`; add them when a browser entry needs the dry run."
- 2026-12-07 (`bounded-evaluator.md` P2): "`src/interpret/browser.ts` also lacks E2's new exports from `src/interpret/evaluate.ts` (`stepVerb`, `eachRoles`, `Referred`); add them with `evaluate` and `plan` when a browser entry needs them."
- 2026-12-07 (`bounded-evaluator.md` P2): "while the evaluator asks a condition under *every*, its bindings reach only the host's `holds` and `refer`; `ask`'s log matching cannot see them when a host sets its own `referent` (`src/interpret/evaluate.ts`, `src/interpret/ask.ts`)."
- 2026-12-07 (`bounded-evaluator.md` P3): "a standing order is lost once its turn leaves the log window (`host.window`), since `standingOrders` in `src/interpret/standing-orders.ts` reads it through `inForce` over the log alone; keep standing orders reachable past the window."
- 2026-12-07 (`bounded-evaluator.md` P3): "`src/interpret/browser.ts` does not export `src/interpret/standing-orders.ts`; add it when a browser entry needs standing orders."

**State at the refill (2026-12-08):** all hold. `src/interpret/browser.ts` (37 lines) exports nothing from `evaluate.ts` or `standing-orders.ts`. In `evaluate.ts`, `asking()` (line 316) wraps only the host's `refer` with the turn's referents (`linkedReferent`), so `ask.ts`, which takes `referentOf(host)` (line 167), never sees them. `standingOrders` (`standing-orders.ts` line 85) calls `inForce(log, …)` (line 100), and a turn outside the window has empty `readings` (`src/interpret/log.ts` line 64).

**The change.**

1. **Browser exports.** Add them now as a plain add, not waiting for a browser entry to need them: from `evaluate.ts`, `evaluate`, `plan`, `stepVerb`, `eachRoles`, `joinMembers`, `conditionHinges` and the types `Referred`, `Evaluation`, `EvaluateOptions`, `PlanNode`, `StepResult`, `ConditionResult`, `Each`, `JoinGroup`; from `standing-orders.ts`, `standingOrders`, `checkStanding`, `triggerOf`, `isStanding`, `withdraws`, `emptyStanding`, `MAX_FIRINGS` and the types `StandingOrder`, `Firing`, `Trigger`, in `browser.ts`'s style (one `export { … }` and one `export type { … }` line per module). Neither module may reach `node:*` or `src/repo-paths.ts`; `src/browser-entries.test.ts` checks it.
2. **Bindings in `ask`.** In `asking()`, wrap the host's `referent` as well as `refer`, so a term that points back to the member being run takes the turn's referent (`linkedReferent`) before the host's own; leave a host with no `referent` as it is. Add a case to `src/interpret/evaluate.test.ts` with a host that sets `referent` and a condition under a closed *every K* that only matches through the member's binding.
3. **Standing orders past the window.** A turn outside the window keeps no readings by design, so keep each standing order on the session's standing state (`StandingState`, `standing-orders.ts` line 76) when its turn is first read, with its entry and key, and have `standingOrders` return those still in force: the ones in the window through `inForce` as today, plus the kept ones whose turn has left the window and that no later turn in the log withdrew (`withdraws`) or spent. Add a case to `src/interpret/standing-orders.test.ts` with `window: 1` and an order two turns back that still fires.

**Files:** `src/interpret/browser.ts`, `src/interpret/evaluate.ts`, `src/interpret/evaluate.test.ts`, `src/interpret/standing-orders.ts`, `src/interpret/standing-orders.test.ts`.

**Definition of Done:** `npm test -- src/browser-entries.test.ts src/interpret/evaluate.test.ts src/interpret/standing-orders.test.ts` passes with the two new cases; `grep -c 'evaluate.js\|standing-orders.js' src/interpret/browser.ts` prints at least 2; `npm run verify -- --changed` passes.
