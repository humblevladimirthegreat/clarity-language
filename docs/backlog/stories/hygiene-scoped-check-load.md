---
{
  "epic": "hygiene.md",
  "after": [],
  "related": [],
  "effort": "xhigh",
  "size": 1,
  "defer_until": null,
  "areas": [
    "tooling"
  ],
  "kind": "other",
  "audit": "review"
}
---
Make a scoped check count against the machine's load before its test step, so scoped checks and a full build cannot pile up past the machine's memory. From the idea `scoped-check-machine-load.md` (2026-12-14), the follow-up of the `lean-tests-mock-clock` session build (2026-12-12).

**Related:** `scripts/verify.ts` (`main`, the `holdHeavyLock(REPO_ROOT, { shared: true })` call), `scripts/lib/heavy-lock.mjs` (`holdHeavySlot`, `memoryCheck`, `DEFAULT_SLOTS`, `HEAVY_MEMORY_WAIT_MS`), `scripts/lib/machine-load.ts`.

**Why `xhigh`:** locks and concurrency, whose mistakes pass every check unseen and show only as a stalled or crashed machine.

## Problem

`npm run verify -- --changed` takes its checkout's heavy lock shared and no machine slot, so it never waits for another checkout's heavy run. On 2026-12-12 two stories' scoped checks and a third story's full build ran at once: a scoped check peaks at 2 to 3.5 GB, a full build at 12 GB, and the machine has crashed under such loads before. A full build, for its part, waits only for slots and for free memory at its start (`memoryCheck`), not for scoped checks already running.

## Design

- **How a scoped check is counted** (the idea's recommendation c, medium): it waits only for the free-memory floor (`memoryCheck`, `HEAVY_MEMORY_WAIT_MS`) before its test step, as a heavy run does before it takes a slot, so it runs beside others while the machine has room, and its wait is reported the way a heavy run reports its wait for a slot. This stops the pile-up without making a phase's parallel leaves check one at a time, as a machine slot each would (`DEFAULT_SLOTS` is 1). The options not taken: (a) a machine slot each; (b) a pool of light slots of its own, which a full build counts as using part of its memory; the idea keeps (b) for the case the floor alone still lets a full build start into a machine full of scoped checks.
- **Does a full build wait for running scoped checks?** The idea gave no recommendation, since it depends on the first answer. With the floor in, the owner measures whether a full build started beside running scoped checks stays above the floor; if it does not, the build also counts running scoped checks from their holder files, and the light-slot pool of (b) follows. The owner settles it as a review-later decision, a *Decided by agent* entry that gives the measure.

## Definition of Done

- `npm run verify -- --changed` waits for the free-memory floor before its test step, and reports the wait as a heavy run reports its wait for a slot.
- A test of the wait runs on a mocked clock and a mocked memory reading, with no real process (`testing.md#lean-tests`).
- The handoff records the full-build measure and the choice on whether a full build counts running scoped checks, with that change made if the measure calls for it.
- `npm test` passes.
- `npm run verify -- --changed` passes.
