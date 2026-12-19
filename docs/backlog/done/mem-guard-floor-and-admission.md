---
{
  "epic": null,
  "after": [
    "mem-guard-stats-serial-tests"
  ],
  "related": [],
  "effort": "high",
  "size": 1,
  "defer_until": null,
  "areas": [
    "tooling",
    "workflow"
  ]
}
---
**Design authority:** none; a tooling-only story the user asked for, the rest of the memory guard work after `mem-guard-stats-serial-tests`.

## Problem

`mem-guard-stats-serial-tests` runs a build's tests after its other jobs and records every guard stop in `mem-guard.jsonl`. These problems remain:

- **The floor stops bystanders.** When the machine's free memory falls under `MEM_GUARD_FLOOR_MB`, every guard whose job holds 1 GB or more stops its own job on its next reading (`verdict`, `scripts/lib/mem-guard.mjs`). On Dec 19, ten verifies were stopped this way in 45 minutes. Three of them held 1.1 to 2.0 GB, so stopping them freed little, while the job that pushed the machine under the floor may have kept running.
- **Scoped checks may still overlap.** A scoped `verify` (`--changed`, `--since`) runs its jobs through its own pool (`runJobs`, `scripts/verify.ts`), not the build's. It waits for free memory before its lints and before its tests, but nobody has measured whether its lints and tests overlap the way the build's did.
- **The start rule was never checked against a measured peak.** A heavy run starts only once `HEAVY_MIN_FREE_MB` is free (40% of the machine, 12.5 GB on 31 GB; `scripts/lib/heavy-lock.mjs`). That default was set from a 12.6 GB peak. With the tests serialized, the guard's end records now give every full build's and full verify's real peak.
- **No one learns of a stop after the fact.** The runner's status shows the stops of the last 24 hours, but the retro pack (`scripts/lib/retro-pack.ts`) does not show the stops that fell inside a story's run, and the advice on `parallel` (`scripts/lib/parallel-advice.ts`) does not count a stop as overload. A stopped verify that held the heavy lock also leaves no line in `heavy-runs.jsonl`, since the guard kills the process that would write it.

## Goals

- Below the floor, the guard stops the job that frees the most memory, not every job that crosses its check.
- Scoped checks and full builds have measured peaks, and the start rule fits them.
- The retro and the advice on `parallel` see the guard's stops.

## Definition of Done

- Under the machine floor, only the guarded job holding the most memory on the machine is stopped; a guard whose job is not the largest leaves it running and checks again on its next reading. A test with two jobs under the floor shows that only the larger one is stopped. How the guards learn each other's memory (a shared folder in the common git directory, or reading the other jobs' marks in /proc) is the owner's choice, and the guard's header comment states it.
- A scoped `verify --changed` whose change reaches both lints and tests is measured with the memory guard's end record (`MEM_GUARD_PEAKS=1`). When its lints and tests overlap and the peak is over the start rule, its tests run after its lints, as the build's do since `mem-guard-stats-serial-tests`.
- The default of `HEAVY_MIN_FREE_MB`, and the comment beside it in `scripts/lib/heavy-lock.mjs` (which names the old 12.6 GB peak), are checked against the full verifies' peaks in `mem-guard.jsonl`. The comment names the measured peak and where it came from.
- The retro pack lists the memory guard's stops that fall inside the story's run: when, which checkout and command, and the reason.
- The advice on `parallel` counts a guard stop in its window as a sign of overload, beside the OOM, swap-in, memory and load signals, and the runner card shows it with the others.
- A heavy run that the guard stopped is visible in `npm run machine-load`'s heavy-run listing: either the guard writes the heavy-run line its run never wrote, or the listing joins the guard's records by checkout and time.
