# The variant ratchet's result at a story's fork point

**Status:** IDEA (2026-12-18). Written by the follow-ups refill `follow-ups-refill-2026-12-17` (area 4) from one follow-up item the retro tiered *needs-user*.

**Related:** [`scripts/verify.ts`](../../../../scripts/verify.ts) (`--baseline`, `SINCE_BUILD_JOBS`), [`scripts/lib/build-jobs.ts`](../../../../scripts/lib/build-jobs.ts) (`round-trip variants`), [the ratchet](../../../meta/realizer.md).

## Problem

- 2026-12-18 (`optimization-refill-2026-12-18`, tips `tips-from_rulings-realizer-places.md` sketch 2): the baseline that `verify --baseline` saves at a phase's start does not hold the variant ratchet's result at the fork point. A landing owner in `rulings-realizer-places` built a detached worktree at the merge base to tell `main`'s rises from its own, which cost about 210k weighted and 6 critical-path minutes. The fix: `verify --baseline`, or the queue's baseline step, also runs `round-trip --variants --check` on the fork point and saves the keys that fail. Before writing it, check whether a built baseline already runs the build's `round-trip variants` job (`scripts/lib/build-jobs.ts:135`), so that only a reused baseline lacks it. It overlaps OPT-039 (`--since` covers `round-trip --check`, not `--variants`). The retro tiered it "needs-user: adds a check and its minutes to every run's baseline".

The check the item asks for, on 2026-12-18: a built baseline does run the job. `verify --baseline` builds with `BUILD_NO_CACHE=1` (`scripts/verify.ts:91`), and the build runs every job of `BUILD_JOBS` but `test` under `--fast` (`scripts/build.mjs:211`), `round-trip variants` among them, so its failing lines are baseline keys. A reused baseline copies a full run's keys, which ran it too. What the phase's baseline lacks is the fork point: it is of the commit the phase started on (`--snapshot`), which from phase 2 on holds the story's own earlier phases, so a rise there is not `main`'s.

## Sketch

Save, beside the phase's baseline, the ratchet's keys at the branch's fork from `main` when they are not already cached (the clone's shared store, as `engine-diff` keeps its base records), and let the landing owner compare against them.

## Open questions

1. **Whether every baseline pays for it.** (a) Every phase's start computes it (minutes on each run, the retro's concern); (b) only on demand, as `engine-diff --diff` and `sweep --diff` compute their base once on a miss; (c) only the landing phase's. **Recommendation:** (b): the cost falls only on a story that asks, and the base is shared across the clone (confidence: medium).
2. **OPT-039.** `verify --since` covers `round-trip --check`, not `--variants`; whether one base store serves both.
