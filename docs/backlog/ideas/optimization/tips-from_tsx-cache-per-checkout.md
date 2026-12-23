# Tips from tsx-cache-per-checkout

**Status:** IDEA, 2026-12-23 (retro of `tsx-cache-per-checkout.md`).
**Related:** [verify-snapshot.ts](../../../../scripts/lib/verify-snapshot.ts), [verify.ts](../../../../scripts/verify.ts), [planning.md](../../../meta/procedures/planning.md)

One phase, one phase owner (`90d3bba6`), no subagents: 31 tool calls, 16 API calls, 555k weighted, $1.89, 26 min. No token cause reached 50k. The story's effort (`high`) fitted: the design was settled, and the owner chose how to build it.

## Problem

Time:

1. **The Definition of Done asked for two more full builds of a commit the full `verify` had just passed** (P1, calls 27 to 29, 16:26:33 to 16:35:14): **about 8 critical-path minutes.**
   - Its third item wanted no leftover run folder after an `npm run build` and an `npm run verify -- --baseline --snapshot`, beside `npm test -- FILE` and the full `verify`. The build waited 206 s for the slot and ran 94 s; the baseline ran 214 s. Both found nothing.
   - The baseline could show little that was new: the verify it starts in the snapshot takes the same path as the full `verify`, and its outer process makes no run folder. The standalone build did run a case of its own, a build that is the outermost run.
   - It should have cost under a minute: a test of the shared run-folder helper, with the full `verify` as the one real run (medium confidence, not tried).
2. **The start baseline built a commit whose baseline another checkout had just finished** (P1, call 4, waited for at call 21): **about 5 critical-path minutes.**
   - `conversation-follow-ups-2026-12-23` took the heavy slot 5 s earlier for its own start baseline. Both logs name the same commit, `8b4d09abb2f2`.
   - This run looked for a record to reuse before it queued (`no reuse: no record of a full run`), waited 352 s for that baseline, then built the same commit again for 312 s. The record it needed was filed in the shared store while it waited.
   - `snapshotBaseline` calls `decide(head)` once, before `holdHeavyLock`, and never looks again. A reuse takes about 10 s.
   - The owner waited from 16:14:10 to 16:21:24 with its edits made, so the 5 minutes are on the critical path.
   - The shape is common: in `heavy-runs.jsonl`, about 40 start baselines since 2026-12-12 waited over 30 s with another checkout's start baseline ahead of them. How many were of the same inputs was not counted.

## Sketch

1. **Do not name a full build as a Done item's proof when the run's own full `verify` covers it.** In `docs/meta/procedures/planning.md#what-a-plan-holds`, extend the sentence about a story whose proof is a command: every run ends with a full `verify`, so an item names another full build (`npm run build`, `verify -- --baseline`) only for a path that `verify` does not take, and otherwise names a test. Confidence: medium, from one run.
   **Tier:** `opportunity: done-item-repeats-full-build, about 8 critical-path minutes per run whose Definition of Done names extra full builds`
2. **Look for a record again once the slot is held.** In `snapshotBaseline` (`scripts/lib/verify-snapshot.ts`), after `await heavy(root, { env })` and before `runSnapshot`, repeat the lookup for what `needs` still holds, when `--reuse` was given: the baseline through `reuseLastFull(head)`, and with `--harness` the record through `reuseEngineRecord`. Skip what is now served, and return 0 when nothing is left. The needs passed on in `SNAPSHOT_NEEDS_ENV` make a re-run under the lock skip `decide`, so the second lookup must be a call of its own. Add a test in which the record is filed while the lock is awaited. It accepts only what the first lookup would accept, so no check is weakened. Confidence: high on the cause, medium on the shape.
   **Tier:** `needs-user: it changes what an existing verify mode does by default, which no unattended kind covers`
   **Probe:** `phase-owner: bash /verify -- --baseline --reuse --snapshot/`

## Open questions

1. Should the second lookup run while the heavy slot is held?
   - (a) yes: the reuse's reruns (about 10 s) hold the slot, and the code stays simple
   - (b) no: release the slot first, then rerun

   **Recommendation:** (a), medium: 10 s of the slot replaces a build of about 5 minutes.

## Ledger watch

OPT-051: not exercised, 0 `deny-stdin-read` and 0 `diagnose-background` fires; none of the 6 matched heredoc calls ran to its timeout
OPT-152: not exercised, no *Machine stops* section; `heavy-runs.jsonl` accounts for both long waits (352 s and 206 s, behind `conversation-follow-ups-2026-12-23`)
OPT-154: no effect, C1 added no file and edited no page, yet the owner ran `--changed --lints` (call 22, 36 s, passed) and it caught nothing; it committed C1 on that pass and went straight to the full `verify`, which passed, so no cost followed
OPT-156: not exercised, 0 `guard-wait-loop` fires; the matched calls 26 and 29 were each one blocking `verify -- --wait`, with no repeated poll
OPT-161: not exercised, trigger not met: the recording step (call 22) named no failing test, and the full `verify` passed
OPT-166: helped, calls 1 and 2 went out in one message and both halves showed whole (17,867 and 14,954 characters), with no saved file, Read or rerun
OPT-167: helped, C1 changed the arguments of `makeRunTmp`, the caller grep (call 6) kept the tests in, and no later check failed on a caller
OPT-025: not exercised, probe matched nothing
OPT-026: not exercised, probe matched nothing
OPT-027: not exercised, probe matched nothing
OPT-038: not exercised, probe matched nothing
OPT-039: not exercised, probe matched nothing
OPT-040: not exercised, probe matched nothing
OPT-045: not exercised, probe matched nothing
OPT-046: not exercised, probe matched nothing
OPT-060: not exercised, probe matched nothing
OPT-062: not exercised, probe matched nothing
OPT-065: not exercised, probe matched nothing
OPT-066: not exercised, probe matched nothing
OPT-069: not exercised, probe matched nothing
OPT-071: not exercised, probe matched nothing
OPT-072: not exercised, probe matched nothing
OPT-073: not exercised, probe matched nothing
OPT-074: not exercised, probe matched nothing
OPT-075: not exercised, probe matched nothing
OPT-080: not exercised, probe matched nothing
OPT-081: not exercised, probe matched nothing
OPT-082: not exercised, probe matched nothing
OPT-083: not exercised, probe matched nothing
OPT-084: not exercised, probe matched nothing
OPT-085: not exercised, probe matched nothing
OPT-086: not exercised, probe matched nothing
OPT-087: not exercised, probe matched nothing
OPT-088: not exercised, probe matched nothing
OPT-089: not exercised, probe matched nothing
OPT-090: not exercised, probe matched nothing
OPT-093: not exercised, probe matched nothing
OPT-094: not exercised, probe matched nothing
OPT-095: not exercised, probe matched nothing
OPT-096: not exercised, probe matched nothing
OPT-097: not exercised, probe matched nothing
OPT-098: not exercised, probe matched nothing
OPT-099: not exercised, probe matched nothing
OPT-101: not exercised, probe matched nothing
OPT-103: not exercised, probe matched nothing
OPT-104: not exercised, probe matched nothing
OPT-107: not exercised, probe matched nothing
OPT-108: not exercised, probe matched nothing
OPT-110: not exercised, probe matched nothing
OPT-111: not exercised, probe matched nothing
OPT-112: not exercised, probe matched nothing
OPT-118: not exercised, probe matched nothing
OPT-119: not exercised, probe matched nothing
OPT-121: not exercised, probe matched nothing
OPT-123: not exercised, probe matched nothing
OPT-124: not exercised, probe matched nothing
OPT-125: not exercised, probe matched nothing
OPT-126: not exercised, probe matched nothing
OPT-128: not exercised, probe matched nothing
OPT-129: not exercised, probe matched nothing
OPT-130: not exercised, probe matched nothing
OPT-131: not exercised, probe matched nothing
OPT-132: not exercised, probe matched nothing
OPT-135: not exercised, probe matched nothing
OPT-136: not exercised, probe matched nothing
OPT-137: not exercised, probe matched nothing
OPT-141: not exercised, probe matched nothing
OPT-143: not exercised, probe matched nothing
OPT-144: not exercised, probe matched nothing
OPT-145: not exercised, probe matched nothing
OPT-147: not exercised, probe matched nothing
OPT-148: not exercised, probe matched nothing
OPT-149: not exercised, probe matched nothing
OPT-150: not exercised, probe matched nothing
OPT-151: not exercised, probe matched nothing
OPT-153: not exercised, probe matched nothing
OPT-157: not exercised, probe matched nothing
OPT-158: not exercised, probe matched nothing
OPT-159: not exercised, probe matched nothing
OPT-162: not exercised, probe matched nothing
OPT-164: not exercised, probe matched nothing
OPT-165: not exercised, probe matched nothing
