# The driver's wait names a live runner

**Status:** IDEA (2026-12-18). Written by the follow-ups refill `follow-ups-refill-2026-12-17` (area 4) from one follow-up item the retro tiered *needs-user*.

**Related:** [`scripts/launch-driver.ts`](../../../../scripts/launch-driver.ts), [`scripts/lib/runner-lock.ts`](../../../../scripts/lib/runner-lock.ts), [the driver session](../../../meta/procedures/queues.md#the-driver-session).

## Problem

- 2026-12-18 (`optimization-refill-2026-12-18`, tips `tips-from_grammar-follow-ups-2026-12-16.md` sketch 1): `npm run -s launch-driver -- wait` prints `launch-driver: no request in N min; run wait again` (`scripts/launch-driver.ts:145`) whether or not a runner is still alive. So the driver session can end while a runner still runs. The retro tiered it "needs-user: it changes when the driver session ends, which is the runner transport's rule, and it keeps a driver session open across idle hours."

Still so on 2026-12-18: line 145 prints the same line whatever the runner lock says.

## Sketch

1. When no request came, read the runner lock (`scripts/lib/runner-lock.ts`); if a live runner holds it, print `launch-driver: no request in 50 min; a runner is running (pid N), run wait again`.
2. A test for both lines.
3. Widen step 1 of the driver's loop in `docs/meta/procedures/queues.md#the-driver-session` to run the wait again while the wait names a running runner.

## Open questions

1. **When the driver session ends.** (a) It runs the wait again while a runner lives, as sketched, and so stays open across a runner's idle hours; (b) it ends as today, and the runner's heartbeat check refuses its next launch until a driver opens; (c) it waits again a fixed number of times. **Recommendation:** (a): a runner that loses its driver mid-run stalls until someone notices, which costs more than an idle session (confidence: medium); the user rules, since it is the transport's rule.
