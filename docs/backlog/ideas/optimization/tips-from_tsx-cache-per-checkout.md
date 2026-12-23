# Tips from tsx-cache-per-checkout

**Status:** IDEA, 2026-12-23 (retro of `tsx-cache-per-checkout.md`).
**Related:** [verify-snapshot.ts](../../../../scripts/lib/verify-snapshot.ts), [verify.ts](../../../../scripts/verify.ts)

One phase, one phase owner (`90d3bba6`), no subagents: 31 tool calls, 16 API calls, 555k weighted, $1.89, 26 min. No token cause reached 50k. The story's effort (`high`) fitted: the design was settled, and the owner chose how to build it.

## Problem

Time:

2. **The start baseline built a commit whose baseline another checkout had just finished** (P1, call 4, waited for at call 21): **about 5 critical-path minutes.**
   - `conversation-follow-ups-2026-12-23` took the heavy slot 5 s earlier for its own start baseline. Both logs name the same commit, `8b4d09abb2f2`.
   - This run looked for a record to reuse before it queued (`no reuse: no record of a full run`), waited 352 s for that baseline, then built the same commit again for 312 s. The record it needed was filed in the shared store while it waited.
   - `snapshotBaseline` calls `decide(head)` once, before `holdHeavyLock`, and never looks again. A reuse takes about 10 s.
   - The owner waited from 16:14:10 to 16:21:24 with its edits made, so the 5 minutes are on the critical path.
   - The shape is common: in `heavy-runs.jsonl`, about 40 start baselines since 2026-12-12 waited over 30 s with another checkout's start baseline ahead of them. How many were of the same inputs was not counted.

## Sketch

2. **Look for a record again once the slot is held.** In `snapshotBaseline` (`scripts/lib/verify-snapshot.ts`), after `await heavy(root, { env })` and before `runSnapshot`, repeat the lookup for what `needs` still holds, when `--reuse` was given: the baseline through `reuseLastFull(head)`, and with `--harness` the record through `reuseEngineRecord`. Skip what is now served, and return 0 when nothing is left. The needs passed on in `SNAPSHOT_NEEDS_ENV` make a re-run under the lock skip `decide`, so the second lookup must be a call of its own. Add a test in which the record is filed while the lock is awaited. It accepts only what the first lookup would accept, so no check is weakened. Confidence: high on the cause, medium on the shape.
   **Tier:** `needs-user: it changes what an existing verify mode does by default, which no unattended kind covers`
   **Probe:** `phase-owner: bash /verify -- --baseline --reuse --snapshot/`

## Open questions

1. Should the second lookup run while the heavy slot is held?
   - (a) yes: the reuse's reruns (about 10 s) hold the slot, and the code stays simple
   - (b) no: release the slot first, then rerun

   **Recommendation:** (a), medium: 10 s of the slot replaces a build of about 5 minutes.
