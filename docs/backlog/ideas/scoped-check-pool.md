# A pool for scoped checks

**Status:** IDEA (2026-12-19). Goal set by the user: more checks finished per hour, by cutting lock contention without giving up what the locks keep safe.

**Related:** [`scripts/lib/heavy-lock.mjs`](../../../scripts/lib/heavy-lock.mjs) (`holdHeavyLock`, `holdLock`, `holdTestSlot`, `waitForMemory`, `memoryCheck`), [`scripts/verify.ts`](../../../scripts/verify.ts) (the shared hold before `main()`, the waits before lints and tests), [`scripts/test.mjs`](../../../scripts/test.mjs) (`holdTestSlot`), [`scripts/lib/mem-guard.mjs`](../../../scripts/lib/mem-guard.mjs), [`scripts/lib/unit-baseline.ts`](../../../scripts/lib/unit-baseline.ts).

## Problem

A scoped check (`verify --changed`, `--since`) is gated in three places:

1. **The checkout lock, held shared from the start to the end of the check.** It waits for a full build, `engine-diff` or `npm ci` in the same checkout (or, in a unit worktree, its owner's), and it makes them wait for it.
2. **The memory floor** (`waitForMemory`) before its lints and before its tests. It uses the heavy run's floor, `HEAVY_MIN_FREE_MB`: 40% of total memory, 12.4 GB of 31 GB. So a check whose lints need about 1 GB still waits until 12.4 GB is free.
3. **A test slot** (2 per machine) for its test step, while it still holds the shared checkout lock.

This costs throughput in three ways:

- **The checkout lock is held while the check waits on the machine.** A check queued behind another checkout's test slot or behind the memory floor still holds its own checkout's lock, so a full verify there waits on work in a different checkout. `flock` also lets new shared holders in ahead of a waiting exclusive one, so a steady stream of scoped checks can delay a full verify for a long time.
- **The floor is reactive and coarse.** Four checks can all see enough memory at once and then all grow. Meanwhile one check that needs little memory waits for the same 12.4 GB that a full build needs.
- **Heavy runs ignore scoped checks.** A build checks free memory once when it starts (the comment at the top of `heavy-lock.mjs`), so its memory budget beside the checks is never computed, only hoped for.

## Sketch

Two changes, either of which can land alone.

**A. A pool of scoped-check slots, sized by a per-check memory cap.**
- Add `scoped-slots/` beside `heavy-slots/` and `test-slots/` in the common git directory, with `SCOPED_SLOTS` slots (default 4, say). Use the existing `holdSlot` code: the same first-come tickets, holder files, wait lines and timeout cap.
- Hold one slot for the whole check, from the lints through the tests.
- mem-guard enforces a per-check memory cap (`SCOPED_MAX_MB`), so slots × cap is a known budget. A heavy run's memory check can then count the slots in use (slots in use × cap) instead of reading free memory alone.
- The pool takes over the test slots' job for scoped checks. A plain `npm test -- FILE` outside verify keeps its test slot.
- The 12.4 GB wait before lints and tests goes away for a check under a slot. Keep a low floor as a backstop.

**B. Hold the checkout lock only for as long as it has to be held.**
- Take the pool slot (or, without A, the test slot) *before* the shared checkout lock, never while holding it. A check waiting for capacity then blocks nobody in its own checkout.
- The order stays deadlock-free and fixed: slot, then checkout lock.

**What does not change:** a scoped check still takes its checkout's lock shared while it runs. That hold is what keeps it away from:
- `npm-ci.mjs` rewriting `node_modules`;
- a baseline (`verify-baseline.json`) or `engine-diff` record still being written, which a unit worktree reads from its owner;
- `verify --wait`, which is just a shared hold.

Dropping the hold would trade throughput for wrong results or crashes.

Example: a phase runs four leaves while the main checkout runs a full verify.
- Today: the leaves' checks take turns on two test slots, each waits for 12.4 GB to be free, and each holds its owner's lock while it waits, so the owner's next full verify waits behind all four.
- With A and B: four checks run under four slots with a known 4 × cap budget, and a check waiting for a slot holds no lock.

## Open questions

1. **Pool size and per-check cap.** There is no data yet. mem-guard logs peaks only for full verifies (`peaks: !scoped` in `verify.ts`), and `shared-holds.jsonl` has 3 lines. Options: (a) turn on peak logging for scoped checks first, run a few phases, then size the pool; (b) start at 4 slots with a 3 GB cap and tune. **Recommendation:** (a). The cap has to come from measured peaks, or the guard will stop real checks (confidence: high).
2. **Whether a check over its cap is stopped or only logged.** A hub change selects many test files and can legitimately need more. Options: (a) stop it, as mem-guard does for its own limits; (b) let a check whose test list is over a size take two slots; (c) log only. **Recommendation:** (b) if peaks track the number of test files; no basis yet (confidence: low).
3. **Whether heavy runs count the pool.** Option (a): a heavy run's floor becomes `heavy need + slots in use × cap`. Option (b): leave the floor alone. **Recommendation:** (a), since it is the part that makes the budget a sum instead of a guess (confidence: medium).
4. **B without A.** B alone (test slot first, then checkout lock) removes the cross-checkout blocking with no new pool. But the test slot is taken in `test.mjs`, under verify, after the lock. Moving it up means verify takes the slot and passes `TEST_SLOT_HELD` down. Worth landing first if it is small.
5. **How to tell it worked.** `waitedMs` in `shared-holds.jsonl` and the heavy-run log's `waitedMs` for full verifies, before and after, over runs of similar load.
