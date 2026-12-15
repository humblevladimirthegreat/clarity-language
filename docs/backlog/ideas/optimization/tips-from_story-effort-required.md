# Tips from the run of story-effort-required

**Status:** IDEA, 2026-12-14. Retro of the run-queue run of `story-effort-required.md` (3 phases plus a P1 gate fix, $12.65, 4.5M weighted tokens).

## Problem

1. **Phase owners kept making one-lookup chains after their `lookup-chain` nudge fired** (about 100k weighted tokens avoidable). The nudge fires once per session, and the chains below came after it, with no second nudge:
   - P1 owner `ec2e4552`: fired at 03:28:24. Calls 26 to 28 (a grep for standing epics, then two `outline --cluster` runs that one command could hold) cost 41k. A 4-turn chain before the fire (calls 16 to 19, 27k) is the one that set it off.
   - P2 owner `260c1257`: fired at 03:43:44. Calls 14 to 20 traced where the runner reads a story's spec (`run-queue-phases.ts`, then `run-queue-life.ts`, `run-queue.ts`, `run-queue-store.ts`), one grep a turn, at 9k to 17k each: about 76k. Its own report names this as its *Inefficient* line.
   - Total: about 117k after the fires. Batched, each chain would have taken one or two turns, about 35k, so about 80k could have been saved after the fires and about 100k counting P1's first chain. P2 alone is over OPT-071's 50k trigger.

No other cause reached 50k tokens or 5 minutes on the critical path. P3's baseline on a docs-only phase ran in the background and its `--since main` took 1.1 min. P2's 2.7-minute wait on its foreground C6 leaf is under the bar. The P1 gate fix ($0.34, 98k, about 3 min) updated a test to match main's commit `b25d92889`, which changed it while the run was going: work the run needed, not waste.

## Sketch

1. Make OPT-071's change: in `scripts/hooks/context-threshold.mjs` `chainDue`, allow a second `lookup-chain` fire per session, at least 15 calls after the first. The *Ledger watch* line below promotes it. Confidence medium: a third run now shows the same cost after a single fire (it was 159k in `simplify-hooks-relations-landmarks`).
   **Tier:** needs-user: a second fire per agent is outside the *Unattended* envelope (a nudge fires at most once per agent); this is OPT-071's change, not a new entry
   **Probe:** `hook lookup-chain`

## Open questions

- Should the second fire wait 15 calls, or come at any later chain of three one-lookup turns? In P2 the chain began about 2 calls after the fire, so a call gap would not have caught it. **Recommendation:** let the second fire come at the next qualifying chain whenever it starts. Confidence low, because P2's chain started so soon after the fire that the agent may simply have ignored the first nudge.
