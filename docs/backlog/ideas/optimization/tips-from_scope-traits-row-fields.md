# Tips from the scope-traits-row-fields run

**Status:** IDEA, 2026-12-08. Written by the retro after `npm run run-queue` ran `scope-traits-row-fields.md` (planning 07:07 to 07:15 UTC, phases 1 to 3 07:15 to 07:47 UTC, 2026-12-08).
**Related:** [planner.md](../../../../.claude/agents/planner.md), [brief.ts](../../../../scripts/brief.ts), [planning.md, the plan section](../../../meta/procedures/planning.md)

## Problem

The run cost about 4.2M weighted tokens: the planner 0.8M and its six research units 0.8M, the three conductors 1.4M, and the eight workers 1.2M. Planning took 7.9 minutes, and the phases 10.4, 6.1 and 15.6. The plan needed no revision or trim, and no worker needed a continuation.

One cause passed the bar, on tokens only. No time cause reached 5 minutes of the critical path.

1. **The planner merged items to clear `brief`'s `split` warning** (planner `484288e6`, calls 33 to 40, at 134k to 138k of context).
   - Its first plan gave T1 and B1 more than two items over more than one file. `brief --phase` warned `[split]` on both (call 27).
   - It then reread the plan, merged the items in five edits so that each unit has two, renumbered a cross-reference and ran `brief` again: four API calls of 18k to 20k each, about 75k weighted tokens, of which the second `brief` run (18k) was due anyway after an anchor fix.
   - About 55k was avoidable. A plan first written with two items per unit costs none of it.
   - The merge changed the item count, not the work. T1 took 36 tool calls and B1 37, both past the 25-call checkpoint, and B1 (5.4 minutes) was phase 3's slowest unit, 2.6 minutes behind C1. Neither needed a continuation, so the warning cost more than leaving it would have.

## Sketch

1. **Planner counts items before the first write.** In `.claude/agents/planner.md`, say that a unit editing more than one file outside the editor notes gets at most two items in the first draft, and that a `split` warning is answered by splitting the unit or by one clause on the unit's line saying why it stays whole (its files depend on each other), never by merging items. Confidence: **low**. This is the first run to show it, the cost is close to the bar, and two earlier planners left their `split` warnings in place and their units needed no continuation.

   **Tier:** deferred: a later retro finds another planner that spent 3 or more calls merging or renumbering a unit's items after a `split` warning

## Open questions

1. **What should a planner do with `split` on a unit whose files depend on each other?** B1's renderer, its test and the three rendered pages cannot go to units that share no file in one phase.
   - (a) Keep the unit whole and say why on its line.
   - (b) Cut it into two phases.
   - (c) Merge its items, as this planner did.

   **Recommendation:** (a), with **low** confidence. It costs no planner calls and keeps the warning honest, and B1 finished in one worker. The rule in `planning.md` is the user's, so the choice is theirs.
