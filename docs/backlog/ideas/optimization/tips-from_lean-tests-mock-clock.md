# Tips from the lean-tests-mock-clock run

**Status:** IDEA, 2026-12-12. Written by the retro of `lean-tests-mock-clock.md`. `npm run run-queue` ran phase 1 (C1, 12:30 to 12:43 ET, $3.46, 1.12M weighted). Phase 2 started at 12:44 and ended in a machine crash at 12:47 ET ($1.11, 315k). Session build 31081204 built C2 to C8 and landed at 14:17 ET ($13.89, 3.11M, 66 min), and was cut off by two more crashes. In total: 4.5M weighted tokens.
**Related:** [test.mjs](../../../../scripts/test.mjs), [verify.ts](../../../../scripts/verify.ts), [test-times.ts](../../../../scripts/test-times.ts), [conducting.md](../../../meta/procedures/conducting.md#resuming), [testing.md](../../../meta/testing.md#lean-tests), [deny-stdin-read.mjs](../../../../scripts/hooks/deny-stdin-read.mjs)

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
3. **Phase 1 looked for per-test times its reused baseline never wrote.** P1 owner, calls 29 to 32, about 65k weighted. `verify --baseline --reuse` reused main's full run, so the run worktree had no `tmp/logs/test-times-*.json`. `npm run test-times -- --areas` exited with *no full `npm test` has run*. The owner read a saved output, grepped `verify-last.log`, ran `find` over two `tmp/` trees, and copied main's files across (call 32). **Should have cost:** one call, about 15k.

## Sketch

1. **A memory cap on the test runner's whole process tree.** `scripts/test.mjs` starts its shards with an inherited tag in the environment, as the session's `memwatch.sh` did, and every descendant keeps that tag, detached or not. A watcher sums the PSS of the tagged processes and kills all of them when the sum passes a cap, or when MemAvailable falls below a floor. It then fails the run with a message that names the process command lines that multiplied. That would have turned all three crashes into a failed test in seconds. The lint in `follow-ups.md` (no `import` of a `*.test.ts` path from a test's child) prevents this cause; the cap stops any runaway tree. Confidence: medium (the per-process cost of the watcher and the cap's value still need measuring).
   **Tier:** needs-user: a new behavior in the test runner, a check that can fail a run
   **Probe:** `report /crash|out of memory|memory exhausted/i`
2. **Read a crashed phase's uncommitted edits before running them.** Add one sentence to `docs/meta/procedures/conducting.md#resuming`, which both phase owners and session builds read on resume: *Uncommitted edits a phase left when it ended with no report (a crash or a kill) were never checked. Read a test among them, and the source of any process it starts, before you run it.* This would have prevented crashes 2 and 3. Confidence: medium.
   **Tier:** unattended
   **Probe:** `report /crash/i`
3. **A shared process-tree memory tool, and a recorded footprint for the full build.** Move the session's scratch watchdog into the repo as `scripts/memwatch.mjs`. It runs a command with a tag in its environment, sums the PSS of every tagged process, kills them all at a cap, and prints the peak PSS and the most processes at once. `verify` then records a full build's peak PSS in its row of `tmp/state/machine-load.jsonl`, so a cap can start from the last full build. The tool would also serve as the guard in sketch 1. Confidence: medium.
   **Tier:** needs-user: a new script, and a new field in a file `runner-ui` and the queue read
   **Probe:** `bash /smaps_rollup|VmRSS|\bPss\b/`
4. **`test-times` names where a reused baseline's times are.** When the checkout has no `tmp/logs/test-times-*.json`, the exit-1 message names the newest such files in the main checkout. Add a `--dir PATH` flag that reads them from there. Confidence: medium.
   **Tier:** unattended
   **Probe:** `bash /find .*test-times|cp .*test-times-\*\.json/`

## Open questions

- **Where the memory cap lives (sketch 1).** The options are inside `scripts/test.mjs`, covering every `npm test` and the build's test step, or as a wrapper that `verify` and agents call. **Recommendation:** in `test.mjs`, since every crash here came through `npm test`, and agents running a test file directly would not remember a wrapper. Confidence: medium.

## Ledger watch

OPT-026: not exercised, a queue run and a session build with no runner session
OPT-051: harm. At 18:49:48, `deny-stdin-read` denied session call 42 for `grep -c Pss $W`, though `W=` was set at the head of the same command, so the read was never unfed. That cost one retry (call 43, about 20k). The 7 `diagnose-background` fires were each followed by other work and one read of the output, with no poll
OPT-065: not exercised, `lookup-chain` fired only in the session build (18:24:34), no phase owner
OPT-070: not exercised, no `verify --changed` ran on a clean tree. Calls 65 and 101 ran it on uncommitted edits. After committing, call 83 ran `verify -- --since 2c602b35f` directly
OPT-071: not exercised, no phase owner; the session build had no flagged chain after its 18:24:34 fire
OPT-076: helped. The P1 gate reused the owner's full run: *the full npm test is skipped*, in 28 s at 12:43 ET, against 2 to 8 min before. P2's failure was its own new test, not something the skipped run would have caught
OPT-011: not exercised, probe matched nothing
OPT-024: not exercised, probe matched nothing
OPT-025: not exercised, probe matched nothing
OPT-027: not exercised, probe matched nothing
OPT-038: not exercised, probe matched nothing
OPT-039: not exercised, probe matched nothing
OPT-040: not exercised, probe matched nothing
OPT-045: not exercised, probe matched nothing
OPT-046: not exercised, probe matched nothing
OPT-055: not exercised, probe matched nothing
OPT-059: not exercised, probe matched nothing
OPT-060: not exercised, probe matched nothing
OPT-061: not exercised, probe matched nothing
OPT-062: not exercised, probe matched nothing
OPT-064: not exercised, probe matched nothing
OPT-066: not exercised, probe matched nothing
OPT-068: not exercised, probe matched nothing
OPT-069: not exercised, probe matched nothing
OPT-072: not exercised, probe matched nothing
OPT-073: not exercised, probe matched nothing
OPT-074: not exercised, probe matched nothing
OPT-075: not exercised, probe matched nothing
OPT-077: not exercised, probe matched nothing
OPT-078: not exercised, probe matched nothing
OPT-080: not exercised, probe matched nothing
