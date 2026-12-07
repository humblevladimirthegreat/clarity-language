---
{
  "status": "todo",
  "epic": "optimization.md",
  "priority": null,
  "after": [],
  "related": [],
  "size": 1,
  "defer_until": null,
  "kind": "other",
  "audit": "review"
}
---
Tell the planner that a blank line ends a unit's paragraph under `### Units`, so it stops getting `no May edit line` on units whose **May edit:** line sits after a blank line. Labeled `review`: kind `other`, and it is a rule in `docs/meta/procedures/planning.md`, which the user owns (or, in the tooling form, a check's message).

**The change.** One sentence in `docs/meta/procedures/planning.md`'s *each unit is a paragraph under `### Units`* bullet: no blank line inside a unit; a nested bullet keeps its indent. A tooling alternative: `plan-check` (`scripts/lib/plan-check.ts`) appends *(a blank line ends a unit's paragraph)* to `no May edit line` when the unit's paragraph is followed, before the next unit, by text holding a **May edit:** line. That changes the message, which `scripts/run-queue.test.ts` matches.

**Evidence.** `tips-from_word-rejection-ids.md` (under `docs/backlog/ideas/optimization/`; finding line 18, sketch 1 lines 26-27, open question line 31): the planner's first `plan-check` answered `no May edit line` for 7 units because of blank lines inside unit paragraphs; the repair, at 145k to 151k of context, cost about **85k** and 1.5 minutes, once. Still open: nothing in `planning.md`, `.claude/agents/planner.md` or `scripts/lib/plan-check.ts` names the blank line, and `scripts/brief.ts` line 92 still says only `shape: no May edit line`.

**Files:** `docs/meta/procedures/planning.md`; for the tooling form, also `scripts/lib/plan-check.ts`, `scripts/lib/plan-check.test.ts` and `scripts/run-queue.test.ts`.

**Open decisions:**

1. **Which form:** the wording (recommended by the retro, high confidence), the message, or both. The message changes a check's output on an input that fails today; the wording changes nothing a script prints.

**Definition of Done:** for the wording, `npm run verify -- --changed` passes with no new errors; for the message, also `npm test -- scripts/lib/plan-check.test.ts` and `npm test -- scripts/run-queue.test.ts`.
