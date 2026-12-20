# Tips from forms-number-shapes

**Status:** IDEA, 2026-12-20 (retro of `forms-number-shapes.md`, a queue run of 2 phases with two worker leaves, 7.3M weighted tokens, $21.61)

**Related:** [conducting.md](../../../meta/procedures/conducting.md), [optimization-ledger.md](../../../meta/optimization-ledger.md)

## Problem

1. **Phase 1 read the implementation whole to work out each rule's rows, and so was the map alone** (about 190k weighted tokens; about 60k would have done). Calls 16 and 23 to 29 of P1 read `word.peggy` lines 1 to 520 and seven source files whole (`word-shape-rules.ts`, `word-shape-fns.ts`, `check-shape-rows.ts`, `word-blocks.ts`, `word-shape.ts`, `shape-draw.ts`, `word-members.ts`). That was about 27k tokens, carried for about 129k. With them the context reached 251k before any cluster, so P1 handed off with no edit. P2 then read the files it edited again (calls 27, 29 and 31, about 64k carried), and so did the C3 leaf. The phase 1 owner settled how each of the 22 rules becomes rows at preflight. That is the clusters' work: only the open decisions needed it at preflight.
3. **The owner built its own cluster only after a foreground leaf returned** (about 11 critical-path minutes). P2 call 20 started C2's leaf in the foreground and waited 15.4 min, with the owner idle. The owner then built C1 itself, from call 21 to call 57 (about 11 min, 02:01 to 02:12). Its files were not C2's, apart from `types.ts`, whose C2 edit the owner had committed at call 19 before the leaf started. Run as a subagent of the driver, an owner cannot work while a foreground leaf runs. Its own cluster waits unless a second leaf starts in the same message.

## Sketch

1. **Preflight settles decisions, not each item's change.** Add a sentence to the *Preflight* paragraph of `docs/meta/procedures/conducting.md`. The map works out an item's exact change only where an open decision turns on it, reading slices and `outline`, and leaves the rest to the cluster that builds it. Confidence: low, since the owner judged the derivation design-critical at `xhigh`.
   **Tier:** deferred: a later retro finds another phase 1 that ended with the map alone after reading implementation files whole
   **Probe:** `report /map alone|no cluster (was )?started/i`
3. **Start a disjoint cluster as a second leaf beside the first.** In the driver paragraph of `conducting.md` (*Quiet verification*, the paragraph that starts *An owner that runs as a subagent of the driver session*), add a sentence. When the owner starts a leaf and has a cluster of its own that needs nothing from it and shares no uncommitted file with it, it starts that cluster as a second leaf in the same message, within the leaf cap. It builds the cluster itself only when its context can hold it before the leaf starts. Confidence: medium.
   **Tier:** needs-user: it changes how many workers a phase runs at once

## Open questions

1. **Where the second-leaf rule goes.** (a) `conducting.md`'s driver paragraph, (b) `.claude/agents/phase-owner.md` beside its driver-worktree bullet. **Recommendation:** (a): the paragraph already says how a driver-run owner starts leaves. Confidence: medium.

## Sizes

- `forms-fragment-check` (size 1): left alone. It builds a build check over fragment tags, not rows standing in for a hand-written grammar, and the ratio keeps it at 1.
- `forms-fragment-hand-tags` (size 3): left alone. Its cost is a hand judgment on each fragment the tagger leaves, which this story never met. The run came in under its size because two leaves took C2 and C3 out of the owner's context, and the tagging story will not have that.
