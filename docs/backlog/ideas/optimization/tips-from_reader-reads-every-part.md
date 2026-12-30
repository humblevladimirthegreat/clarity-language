# Tips from reader-reads-every-part

**Status:** IDEA, 2026-12-30 (retro of `reader-reads-every-part.md`).
**Related:** [the handoff check](../../../../.runner/node_modules/story-runner/src/lib/handoff-check.ts), [the optimization ledger](../../../meta/optimization-ledger.md)

Two phases, no subagents: 3.6M weighted tokens, $11.01, 71 minutes. P1 is session aa965dda, P2 is a570774b. Costs are measured where a call is named; savings are estimates.

## Problem

3. **Three more tries at P1's handoff** (high confidence). Calls 46 to 48 cost 110k; the two that the check caused, 47 and 48, cost 66k. One try should have done.
   - Call 45 stopped on the owner's own script: it asserted that the story holds no `## Dropped`.
   - Call 46 failed the check: *Clusters left* named the clusters without all their Done items, though the *Work map* gives them, and three files under *Open files* had no folder.
   - Call 47 failed again: the owner had put `restrictors.md` in `intermediate/`, and it is in `beginner/`. The check says only that a path is not in the checkout.

## Sketch

3. **For finding 3:** `src/lib/handoff-check.ts` in the runner's repository changes in two ways (medium confidence):
   - An issue about a path that is not in the checkout also names the tracked files with the same name, such as `docs/grammar/beginner/restrictors.md` for `restrictors.md`.
   - A cluster listed under *Clusters left* with no Done ids takes the ids of its *Work map* line.
   - **Tier:** `needs-user: it changes what a check accepts and prints, which is no unattended kind, and the runner reads its issues`
   - **Probe:** `phase-owner: bash /handoff-check -- /`

## Open questions

1. **Should the handoff check take a cluster's Done ids from the *Work map*, or only say where to write them?**
   - (a) Take them from the map. The ids are then written once.
   - (b) Keep the rule, and have the issue name the cluster whose map line holds the id.
   - **Recommendation:** (a), medium confidence. The map must name every id with its cluster anyway, so nothing goes unchecked.
