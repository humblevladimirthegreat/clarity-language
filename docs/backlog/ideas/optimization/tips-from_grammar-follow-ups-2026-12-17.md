# Tips from the run of grammar-follow-ups-2026-12-17

**Status:** IDEA, 2026-12-18. Retro of `grammar-follow-ups-2026-12-17.md`: two phases, each owned by a driver subagent (P1 `a880a2df` with eight worker leaves, P2 `a0c3965a` with none). The run used 9.3M weighted tokens over 74 minutes and cost $26.72.

**Related:** [unit-worktree.ts](../../../../scripts/unit-worktree.ts), [conducting.md#harness-diff](../../../meta/procedures/conducting.md#harness-diff)

## Problem

Time:

4. **Two leaves' `engine-diff -- --diff` computed their fork's base record on the heavy slot.** Before forking its leaves, the P1 owner committed C11 (`d75b1f9c`), so its `--harness` start record (of the fork from `main`) did not serve the leaves' fork. C3's diff (call 44, 02:04) computed the base in a snapshot. It queued behind this checkout's heavy lock and the one machine slot, which another story's build and baseline held (`story-stop-controls`), and returned at 02:19. C5's diff (call 54) waited 11 minutes for that same computation. The diffs themselves ran in 73 s and 56 s. C3 and C5 were the phase's last leaves (both ended 02:26); the next-slowest, C7, ended at 02:19. That is about 7 critical-path minutes, plus some 10 minutes of each of the two leaves. If the fork's record had been computed while the owner wrote the briefs, both diffs would have reused it, with no heavy slot needed.

## Sketch

4. **Compute a leaf fork's engine record when the leaves are forked.** Add a flag to `npm run unit-worktree -- add` (`scripts/unit-worktree.ts`), such as `--engine-base`, that starts computing the engine-diff record of the fork commit into the clone's store in the background, unless the store already has it. Add one sentence to `conducting.md#harness-diff`: when the owner has committed engine or row edits since the start record and forks leaves whose checks name `engine-diff -- --diff`, it adds them with `--engine-base`. Confidence medium-low: the computation needs the same heavy slot, so it gains only the minutes between the fork and the leaves' first diff (here about 8).
   **Tier:** deferred: a later retro finds a leaf whose `engine-diff -- --diff` computed its fork's base record and held up its phase by 5 critical-path minutes or more
   **Probe:** `worker: bash /engine-diff -- --(diff|wait)/`

## Open questions

- Sketch 4: a flag on `unit-worktree add`, or a separate `engine-diff -- --save-base REF` that the owner starts itself? A flag on the command the owner already runs is one less step to forget. **Recommendation:** the flag. Confidence medium-low.
