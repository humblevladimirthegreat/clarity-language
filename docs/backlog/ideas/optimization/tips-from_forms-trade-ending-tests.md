# Tips from forms-trade-ending-tests

**Status:** IDEA, 2026-12-25 (retro of `forms-trade-ending-tests.md`).
**Related:** [conducting.md](../../../meta/procedures/conducting.md), [optimization-ledger.md](../../../meta/optimization-ledger.md)

One phase, no subagents: 1.36M weighted tokens, $4.26, 31 minutes, all on the critical path. The effort (`high`) fitted: the design was settled, and the owner chose how to build it. Savings are estimates.

## Problem

Time:

2. **A wait on the start baseline that nothing needed: about 7 critical-path minutes** (high confidence on the cause). Call 23 ran `verify -- --wait` and then `round-trip -- --variants --detail`, which does not use the baseline. It blocked 7.4 minutes, from 08:43:31 to 08:50:54. The owner then mapped C2, wrote the handoff, built C1 to C3, ran typechecks, named tests and the round trip, and committed (calls 24 to 43, 8.5 minutes). The first call that needed the baseline's record was `engine-diff -- --diff` (call 44, 08:59:27). The `start-baseline` warning (OPT-210) had reached the owner 87 seconds before the wait, and says to wait only before a scoped check, `engine-diff -- --diff` or the full `verify`.

## Sketch

2. **For finding 2:** a hook that denies a phase owner's `npm run verify -- --wait` once per agent, while the start baseline runs, when the same command goes on to something other than `verify` or `engine-diff -- --diff`. The reason says to run the rest of the command now and wait later. It would be a new file, `scripts/hooks/deny-early-wait.mjs`, registered in `.claude/settings.json`, with this run's call 23 as its test. A nudge on the wait itself comes too late, since the call is already blocking.
   - **Confidence:** medium
   - **Tier:** needs-user: a new deny hook
   - **Probe:** `hook deny-early-wait`

## Open questions

- **Deny now, or watch OPT-210 longer?** This is the first run to exercise OPT-210, and its warning was not followed. (a) Build the deny now. (b) Leave the warning on trial, and build the deny when a second run waits early. **Recommendation:** (b), since one miss does not show that the warning fails (medium confidence). Neither affects the learner.
