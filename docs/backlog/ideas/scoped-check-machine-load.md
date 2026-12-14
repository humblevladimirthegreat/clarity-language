# Scoped checks and the machine's load

**Status:** IDEA, 2026-12-14. From the follow-up of the `lean-tests-mock-clock` session build (2026-12-12).
**Related:** `scripts/verify.ts` (`main`, the `holdHeavyLock(REPO_ROOT, { shared: true })` call at line 664), `scripts/lib/heavy-lock.mjs` (`holdHeavySlot`, `memoryCheck`, `DEFAULT_SLOTS`), `scripts/lib/machine-load.ts`

## Problem

`npm run verify -- --changed` takes its checkout's heavy lock shared and no machine slot, so it never waits for another checkout's heavy run. On 2026-12-12 two stories' scoped checks and a third story's full build ran at once: a scoped check peaks at 2 to 3.5 GB, a full build at 12 GB, and the machine has crashed under such loads before. A full build, for its part, waits only for slots and for free memory at its start (`memoryCheck`), not for scoped checks already running.

## Sketch

Make a scoped check count against the machine's load before its test step, by one of the options below, with the wait reported the way a heavy run reports its wait for a slot.

## Open questions

1. **How a scoped check is counted.** (a) It takes a machine slot, as a heavy run does; with `DEFAULT_SLOTS` at 1, every scoped check on the machine then waits for every build and for every other scoped check, so a phase's five leaves check one at a time. (b) A pool of light slots of its own (say 3), which a full build counts as using part of its memory. (c) It waits only for the free-memory floor (`memoryCheck`, `HEAVY_MEMORY_WAIT_MS`) before its test step, as a heavy run does before it takes a slot, so it runs beside others while the machine has room. **Recommendation:** (c) (medium): it stops the pile-up the crash came from without making parallel leaves wait in turn; (b) if the floor alone still lets a full build start into a machine full of scoped checks.
2. **Does a full build wait for running scoped checks?** Today a build checks memory once, at its start. (a) Leave it; (b) have it also count running scoped checks from their holder files. **Recommendation:** none yet: it depends on the answer to question 1.
