# Under the driver, an owner hands its own clusters to leaves

**Status:** IDEA (2026-12-18). Written by follow-ups refill `follow-ups-refill-2026-12-17` from two items of the optimization refill `optimization-refill-2026-12-18`, both tiered *needs-user* by their retros, since each changes how many workers a phase runs at once and at what effort (spending).

**Related:** [running with subagents](../../../meta/procedures/conducting.md#running-with-subagents), [the driver session](../../../meta/procedures/queues.md#the-driver-session), [the leaf cap](../../../meta/procedures/planning.md#the-leaf-cap), [phase owner](../../../../.claude/agents/phase-owner.md) (*Driver worktree*).

## Problem

A phase owner that runs as a subagent of the driver session blocks on its foreground Agent calls (`conducting.md`, the paragraph at line 77 that begins "An owner that runs as a subagent of the driver session"). It still keeps clusters of its own and works them only after its leaves return, so they run one after another behind the leaves. Three retros found it:

- `tips-from_doc-tools-and-hook-fixes.md` sketch 1 and `tips-from_phase-cap-cut.md` sketch 3: the owner's longer clusters waited for the leaves to return.
- `tips-from_engine-follow-ups-2026-12-16.md` sketch 2: about 13 critical-path minutes and 0.5M weighted tokens in a run like `engine-follow-ups-2026-12-16`, from the owner working its own cluster itself.

The *Driver worktree* bullet of `.claude/agents/phase-owner.md` (line 78) and `conducting.md#running-with-subagents` say only to wait for leaves in the foreground; neither says what the owner does with its own clusters meanwhile.

## Sketch

Two steps, the second a superset of the first:

1. When an owner under the driver starts leaves, it starts its own longer clusters as one more leaf in the same message, within the leaf cap, and keeps for itself only the work that waits on the leaves' results (a docs cluster that shares none of their files, say). One sentence in the `conducting.md` paragraph at line 77, mirrored in one clause of the *Driver worktree* bullet.
2. Under the driver, the owner hands even its own cluster to a leaf at the story's effort, and keeps only the merges, the generators and the phase's checks (`phase-owner.md`, *Driver worktree*, and `conducting.md#running-with-subagents`).

## Open questions

1. **Which step, if any.** (a) Step 1 only: leaves up to the cap, the owner keeping short work. (b) Step 2: every cluster a leaf, the owner only merges and checks. (c) Neither: keep the owner's clusters its own. Step 2 adds a leaf's start and context per phase and raises the workers a phase runs at once; step 1 adds fewer. **Recommendation:** (a), medium confidence: it takes most of the measured critical-path minutes with the fewest extra workers, and (b) can follow if later retros still see the owner's cluster on the critical path.
2. **The leaf's effort.** Step 2 names the story's effort; a leaf otherwise runs at the effort its prompt asks. **Recommendation:** the story's effort, low confidence: no run has measured a lower one on an owner's own cluster.
