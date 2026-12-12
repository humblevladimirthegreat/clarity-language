# Tips from the lean-tests-mock-clock run

**Status:** IDEA, 2026-12-12. Written by the retro of `lean-tests-mock-clock.md`. `npm run run-queue` ran phase 1 (C1, 12:30 to 12:43 ET, $3.46, 1.12M weighted). Phase 2 started at 12:44 and ended in a machine crash at 12:47 ET ($1.11, 315k). Session build 31081204 built C2 to C8 and landed at 14:17 ET ($13.89, 3.11M, 66 min), and was cut off by two more crashes. In total: 4.5M weighted tokens.
**Related:** [test.mjs](../../../../scripts/test.mjs), [verify.ts](../../../../scripts/verify.ts), [testing.md](../../../meta/testing.md#lean-tests), [deny-stdin-read.mjs](../../../../scripts/hooks/deny-stdin-read.mjs)

## Problem

Token findings:

1. **A test whose child process imported the test file multiplied until the machine ran out of memory, three times.** The phase-2 owner rewrote `scripts/lib/verify-snapshot.test.ts` with a probe script that imported the test file. Plain `node` runs the `node:test` tests in any file it imports, so each probe ran the test again. That started more detached probes and `verify.ts --wait` / `engine-diff.ts --wait` processes, more than 20 GB in about 30 s.
   - **Crash 1:** the P2 owner's own run (de0a8e1d, 12:47 ET).
   - **Crash 2:** session call 10, which ran the uncommitted file beside a baseline without first reading what its children import.
   - **Crash 3:** session call 19, under a watchdog that watched only the test's process group, so the detached children escaped it.

   Nothing in the test runner stops a runaway process tree before the VM thrashes. **Cost:** about 45 critical-path minutes and about 0.7M weighted tokens.
   - **Minutes:** the 15.8 min gap between the P2 owner and the session, the 11 min gap after call 10, and about 20 min from call 19 to the fix at calls 29 to 33.
   - **Tokens:** about 300k for calls 11 to 33 less the tsc fix and the fix itself; about 250k for the roughly 35k of crash context carried over the 78 calls after; and about 150k for the session's re-orientation at calls 1 to 9, which replaced the crashed owner.

   **Should have cost:** one failed test in under a minute, about 30k.
2. **Memory was measured by hand, with no tool and no recorded footprint.** The session wrote its process-tree watchdog three times:
   - call 14: a watchdog on the process group;
   - call 30: tagging by an environment variable;
   - calls 42 and 43: summing PSS instead of RSS.

   It then worked out a full build's normal footprint by hand: call 41, and calls 48 to 53 on `MAX_WORKERS`, build parallelism and `tmp/state/machine-load.jsonl`. Two of its baselines were killed by caps under that footprint: 7 GB at call 37 and 9 GB at call 44, against the 12.0 to 12.5 GB PSS a normal build peaks at. A full build's peak memory is recorded nowhere a run can read. **Cost:** about 200k weighted. **Should have cost:** about 20k. No critical-path time was lost, because C3 to C7 were built beside the baselines.

## Sketch

1. **A memory cap on the test runner's whole process tree.** `scripts/test.mjs` starts its shards with an inherited tag in the environment, as the session's `memwatch.sh` did, and every descendant keeps that tag, detached or not. A watcher sums the PSS of the tagged processes and kills all of them when the sum passes a cap, or when MemAvailable falls below a floor. It then fails the run with a message that names the process command lines that multiplied. That would have turned all three crashes into a failed test in seconds. The lint in `follow-ups.md` (no `import` of a `*.test.ts` path from a test's child) prevents this cause; the cap stops any runaway tree. Confidence: medium (the per-process cost of the watcher and the cap's value still need measuring).
   **Tier:** needs-user: a new behavior in the test runner, a check that can fail a run
   **Probe:** `report /crash|out of memory|memory exhausted/i`
2. **A shared process-tree memory tool, and a recorded footprint for the full build.** Move the session's scratch watchdog into the repo as `scripts/memwatch.mjs`. It runs a command with a tag in its environment, sums the PSS of every tagged process, kills them all at a cap, and prints the peak PSS and the most processes at once. `verify` then records a full build's peak PSS in its row of `tmp/state/machine-load.jsonl`, so a cap can start from the last full build. The tool would also serve as the guard in sketch 1. Confidence: medium.
   **Tier:** needs-user: a new script, and a new field in a file `runner-ui` and the queue read
   **Probe:** `bash /smaps_rollup|VmRSS|\bPss\b/`

## Open questions

- **Where the memory cap lives (sketch 1).** The options are inside `scripts/test.mjs`, covering every `npm test` and the build's test step, or as a wrapper that `verify` and agents call. **Recommendation:** in `test.mjs`, since every crash here came through `npm test`, and agents running a test file directly would not remember a wrapper. Confidence: medium.
