---
{
  "status": "done",
  "epic": "optimization.md",
  "priority": 4.5,
  "after": [],
  "related": [],
  "size": 1,
  "defer_until": null,
  "cloud": true,
  "kind": "other",
  "audit": "review"
}
---
Make `npm run brief -- PLAN --phase ID` fail loudly on a phase whose wave line names no units, instead of silently writing no briefs, and stop a nested prose *The units:* line from shadowing the real wave line. Labeled `review`: kind `other`, and it changes the plan parser the runner's scripted plan check (`scripts/lib/plan-check.ts`) uses.

**The change.**

- Keep the `noWave` mark on `PlanPhase` from `parsePhases` (`scripts/lib/brief-plan.ts`). In `jobsFor` (`scripts/brief.ts` lines 275-295), throw `BriefError("phase <id>: no units in its wave line; …")` when the wave and tail are empty and the bullet did not say *no wave* / *no units*. `plan-check` then reports it before the run.
- In `parsePhases` (`scripts/lib/brief-plan.ts` line 138), take a `units:` match only when it yields at least one unit id; otherwise fall through to the `wave:` patterns.
- Tests in `scripts/brief.test.ts` and `scripts/lib/plan-check.test.ts`.

**Evidence.** `tips-from_optimization-ledger.md` (under `docs/backlog/ideas/optimization/`; finding lines 10-15, sketches 1 and 2 lines 19-22, open question line 26): P1 conductor calls 13 to 20 chased a silent empty brief, about **60k**, once. Still open: `jobsFor` returns `[]` for a found phase with an empty wave; `parsePhases` tries `/\bunits:\s*/i` before a lowercase `wave:`, so a nested prose *The units:* line wins; and `plan-check` does not flag an empty wave (`scripts/lib/plan-check.ts` lines 57-66).

**Files:** `scripts/brief.ts`, `scripts/lib/brief-plan.ts`, `scripts/brief.test.ts`, `scripts/lib/plan-check.test.ts`. `split-survey-units` also edits `scripts/brief.ts` and its test; run the two one after the other.

**Open decisions:**

1. **The charter:** a new error where a plan today silently briefs nothing changes `brief`'s and `plan-check`'s output on that input (no input that works today changes). Is that inside *output never changes*?

   **User decision (2026-12-07):** inside the charter: no input that works today changes.

2. **How much:** the error only, or the parser fallback as well. The retro: both, high confidence for the error and medium for the parser.

   **User decision (2026-12-07):** both, the error and the parser fallback.

**Definition of Done:** `npm test -- scripts/brief.test.ts` and `npm test -- scripts/lib/plan-check.test.ts` pass; `npm run -s plan-check -- <each plan under docs/plans/active/>` prints the same as before; `npm run verify -- --changed` passes with no new errors.
