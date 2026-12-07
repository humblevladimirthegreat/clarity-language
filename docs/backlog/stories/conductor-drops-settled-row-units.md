---
{
  "status": "todo",
  "epic": "optimization.md",
  "priority": 8,
  "after": [],
  "related": [],
  "size": 1,
  "defer_until": null,
  "cloud": true,
  "kind": "other",
  "audit": "review"
}
---
Let a grammar-tables conductor skip a row unit whose rows the previous phase's field unit already settled as unstatable, instead of launching a worker only to report the same thing. Labeled `review`: kind `other`, and it changes a rule the user owns (the conductor would drop a unit the plan lists).

**The change.** A rule only, no code:

- In `docs/meta/grammar-tables.md` (the batch template): when the previous phase's field-unit report lists every row of a row unit as unstatable under **Fields**, the conductor does not launch that unit. It records the rows and the report in the phase's *Settled* section and names the dropped unit in its phase report.
- One sentence in `.claude/agents/conductor.md` saying the same, as an exception to running every planned unit. `split-survey-units` (priority 4) narrows the same rule on line 33 (*never … split a phase yourself*) for continuations of one stopped unit, so read the rule as that story left it and add this exception beside it.

No tooling is needed: a conductor drops a unit by leaving its id out of `unit-worktree add` and not launching it (`brief --phase` still writes its brief).

**Evidence.** `tips-from_grammar-tables-close-refactor.md` (under `docs/backlog/ideas/optimization/`; finding line 12, sketch 1 lines 20-21): R9 (148k), R10 (109k) and R12 (101k) ran only to report rows the previous phase's field unit had already called unstatable, about **358k** in one run. Still open: neither `.claude/agents/conductor.md` nor `docs/meta/grammar-tables.md` says what to do with such a unit. It recurs only in batch plans with field units (the close-refactor shape).

**Files:** `docs/meta/grammar-tables.md`, `.claude/agents/conductor.md`.

**Open decisions:**

1. **May a conductor drop a planned unit at all?** Today the only such moves are `BLOCKED` and the plan's own notes.

   **User decision (2026-12-07):** yes, under this story's rule: only on the previous phase's field-unit report, recorded in *Settled* and named in the phase report.

2. **How far:** drop only when *every* row is settled, or also trim a unit to its statable rows. No recommendation from the scout; *every row* is the smaller change, since trimming rewrites a unit's brief.

   **User decision (2026-12-07):** only when every row of the unit is settled.

**Definition of Done:** `npm run verify -- --changed` passes with no new errors (doc edits only; no code).
