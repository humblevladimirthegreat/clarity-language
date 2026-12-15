# Tips from the run of rulings-roles-intention

**Status:** IDEA, 2026-12-15 (retro of `rulings-roles-intention.md`)

**Related:** [session-builds.md](../../../meta/procedures/session-builds.md), [planning.md](../../../meta/procedures/planning.md), [conducting.md](../../../meta/procedures/conducting.md)

The run cost $22.62 and 8.5M weighted tokens. A session build (`77d27936`, 42 min, 6.41M) did items 1–10 and decision 9. The user stopped it and it rewrote the story. The queue then ran P1 (`97333f5f`, decisions 6 and 7, 19 min, 1.69M), a rebase (`78a7c97c`, 1 min), and P2 (`92ce8620`, the landing, 8 min, 305k).

## Problem

**Time**

3. **The landing ran as a phase of its own.** The rewritten story says *decisions 6 and 7 in one phase; the close (`find.mjs`, `engine-diff`, the build, the landing) in the next.* P1 still ran the whole close itself: `engine-diff --diff` and the full verify both passed (calls 83–87). It then handed off only because "the story plans the landing for the next phase" (call 88), with ~30k context left. P2 and its rebase then took 9 min on the critical path (P2 8 min, the merger 1 min). That included a fresh `--baseline --harness` (a 2.5 min wait, call 15) only so P2's one full verify had something to compare against (the P2 report says so). If P1 had landed, it would have needed a rebase check, the epic Status edit and the `git rm`: about 2 min. **Avoidable: ~7 min of critical path.** Tokens come out about even: P2 plus the merger was 394k, and landing at P1's ~170k context would cost about as much.

## Sketch

3. **`docs/meta/procedures/planning.md#phases` and `conducting.md#a-plan-that-lands`:** do not plan the close and the landing as a phase of their own. They belong to the last build phase. Add a rule: an owner whose phase has passed the close's checks (the full verify, `engine-diff --diff`) and has context for the landing steps lands the story, even when the story planned the landing for the next phase. Confidence **medium**.
   **Tier:** needs-user: it changes how stories are split into phases and lets an owner override the story's phase plan
   **Probe:** `report /landing for the next phase|only lands the story/i`

## Open questions

- **Sketch 3's shape.** (a) The last build phase lands, as sketched. (b) Keep landing phases, but let a phase that only lands skip the baseline when the previous handoff records a passing full verify, so its one full verify runs with no baseline to compare against. (b) is narrower, but it changes what a check compares against. **Recommendation:** (a), **medium**. It removes the phase, the rebase step and the baseline together, and P1 had already done the close's work.
