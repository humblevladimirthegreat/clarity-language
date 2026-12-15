---
{
  "epic": "recall-check-in-runs.md",
  "after": [
    "recall-check-speed",
    "run-background-waits",
    "recall-baseline"
  ],
  "related": [],
  "effort": "high",
  "size": 1,
  "defer_until": null,
  "cloud": true
}
---
Parts 2 and 4 (recall-check-in-runs.md#part-2-who-runs-it-in-a-run, #part-4-turn-it-back-on): the conductor alone runs the check in a run; remove the four pause notes and state the rule in planning.md, conducting.md step 5, conductor.md and english-helper.md.

## Definition of Done

- No pause note on the recall check (added in `b53a2910e`) is left in `planning.md`, `conducting.md`, `english-helper.md` or an agent file.
- Decision 2 of `recall-check-in-runs.md#open-decisions` is built as its User decision says.
- The procedures state the rule decision 2 of `recall-check-in-runs.md#open-decisions` settles.

## Open decisions

1. **Who runs the check in a run, with no conductor and no units.** `recall-check-in-runs.md#part-2-who-runs-it-in-a-run` gives the check to the conductor (the start check when `main` moved the helper's inputs, the end check after the merge) and none to a unit, stated in *The plan section* of `planning.md`, conducting step 5, `.claude/agents/conductor.md` and the brief digest. The phase-owner runner has none of these: a phase owner works with leaves, `conductor.md` and briefs are gone, and `planning.md` has no plan section. Part 4 (`#part-4-turn-it-back-on`) removes pause notes from the same places; a grep on 2026-12-10 finds none in `planning.md`, `conducting.md` or `english-helper.md`.
   - (a) The phase owner alone runs the check, at the start when `main` moved the helper's inputs and after the last leaf's merge; a leaf that edits the helper's inputs runs its tests (`analyze.test.ts`) and no recall check. Stated in `conducting.md` (*Quiet verification*), `.claude/agents/phase-owner.md` and `english-helper.md` (*Regression net*); Part 4 becomes a check that no pause note is left.
   - (b) As (a), and a leaf that edits the helper's inputs also runs the check in its worktree.

   **Class:** blocking, Process.
   **Recommendation (medium):** (a). It keeps the choice of decision 1 of `recall-check-in-runs.md#open-decisions` (one runner of the check per run) with the agent that now plays the conductor's part.
