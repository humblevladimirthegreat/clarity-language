# Tips from the run of `stance-word-b-jobs.md`

**Status:** IDEA, 2026-12-23. Written by the retro of the run (2 phases, $10.00, 54 minutes, 3.3M weighted tokens, no subagents).

## Problem

1. **A stopped `verify` left its build running** (P2, calls 54 to 58, 21:42:11 to 21:47:42). The owner sent the full `verify` in the same message as the call that listed leftover row ids, then stopped it 10 s later to fix them. The stop did not stop the build: `kill -TERM` on the `scripts/verify.ts` process left `build.mjs` running for its full 231 s with the checkout's lock, so the scoped check after it waited 3.2 min.

## Sketch

1. **A stopped `verify` stops its build** (finding 1, the 3.2 min). `scripts/verify.ts` starts the build through `sh` and has no listener for SIGINT or SIGTERM outside `--snapshot`, so the build outlives it and keeps the lock. Start the full run's build in a way that does not block, forward both signals to it, and exit 128 + the number, as `build.mjs` does for its own jobs. Confidence: high on the cause (the heavy-run log shows the build asked at 21:42:13 and run for 230,684 ms), medium on the size of the change.
   - **Tier:** needs-user: a change to how the shared check runs and ends, which is no kind on the `unattended` list
   - **Probe:** `phase-owner: bash /\bkill -(?:TERM|INT|15|2)\b/`
