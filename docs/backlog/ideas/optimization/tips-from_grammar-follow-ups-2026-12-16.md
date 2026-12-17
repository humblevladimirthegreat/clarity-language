# Tips from the run of grammar-follow-ups-2026-12-16

**Status:** IDEA, 2026-12-17. Retro of `grammar-follow-ups-2026-12-16.md`: one phase, one phase owner (`aa739ee5`, a driver subagent, no leaves), 811k weighted tokens, 20 min, $4.63.

**Related:** [queues.md#the-driver-session](../../../meta/procedures/queues.md#the-driver-session), [launch-driver.ts](../../../../scripts/launch-driver.ts), [runner-lock.ts](../../../../scripts/lib/runner-lock.ts)

## Problem

No token cause reached 50k weighted tokens: the owner batched its reads (calls 17-21 in one turn), sliced every file, and ran scoped checks. Its *Inefficient* line names the three scoped `verify --changed` runs of C2 and the stale `docs/meta/unassigned-reserved.md` that the scoped verify did not catch. Together those cost about 45k, and the owner already wrote a follow-up for the scoped verify's gap.

Time:

1. **The driver session had ended when the phase was due to start, and the run waited 14.5 minutes for the user to open it again.** The runner held the story from 08:41 to 09:38 ET (`blocked area language: rulings-realizer-places under way`). Nothing was launched in that hour, so the driver's `launch-driver -- wait` came back with `no request` after its 50 minutes. With no agent of its own running, the driver ended the session, as [the driver's loop](../../../meta/procedures/queues.md#the-driver-session) step 1 tells it to. At 09:38 phase 1's launch was refused (`the driver session's heartbeat is 30 min old`, conduct exit 3), and the runner stopped itself. It was resumed at 09:52, once the user had opened a driver again. That cost **14.5 critical-path minutes**, plus the user's attention. It should have cost nothing, because the runner process was alive and waiting the whole time. The driver ends only because it cannot see that: its rule looks only at whether an agent it started is still running, not at whether a runner still holds the lock. Any runner wait longer than 50 minutes (an area block, a story ahead under way, a usage hold) leaves the next launch with no driver.

## Sketch

1. **Keep waiting while a runner is alive.** When `npm run -s launch-driver -- wait` comes back with no request, it checks the runner lock (`scripts/lib/runner-lock.ts`). If a live runner holds the lock, it prints `launch-driver: no request in 50 min; a runner is running (pid N), run wait again`. If none does, it prints the current line. Step 1 of the driver's loop in `docs/meta/procedures/queues.md#the-driver-session` then reads: *one that prints `no request` is run again while an agent the driver started is still running or the wait names a running runner*. The session still ends once the runner has exited. Each extra wait costs the driver one short turn an hour. Files: `scripts/launch-driver.ts` (with its test), `queues.md`. Confidence: medium.
   **Tier:** needs-user: it changes when the driver session ends, which is the runner transport's rule, and it keeps a driver session open across idle hours.

## Open questions

- Should the wait loop internally while a runner is alive, rather than coming back to the driver? It cannot loop past the two-hour Bash kill, and the 50-minute return exists to stay under that kill. So the wait has to come back and be run again, and a printed reason to run it again is the smallest change. **Recommendation:** print the reason and have the driver run the wait again. Confidence medium.

## Ledger watch

OPT-011: not exercised, the probe matched only heredoc edit scripts; no Bash call reached its timeout, and the owner is a driver subagent with no process exit to time
OPT-051: no effect, `diagnose-background` fired once (14:53) on the owner's deliberate background baseline `verify --baseline`, correctly read as running; the owner went on and joined it with `verify --wait` at call 22; no `deny-stdin-read` fire, no heredoc call reached its timeout
OPT-065: helped, `lookup-chain` fired once (14:54, after calls 14-16); the owner's next lookups came as one turn of five parallel calls (17-21); later one-lookup turns 29-31 cost about 48k and 43-47 were mostly dependent (each read what the one before found)
OPT-071: no effect, trigger not met: one-lookup chains after the fire cost about 48k (calls 29-31), under the 50k trigger; 43-47 (about 78k) depended on each other
OPT-092: not exercised, every `verify --changed` (calls 23, 37, 40) ran on uncommitted changes; the run's final check was a full `verify`
OPT-105: no effect, mean ratio 8.77 over 2 spans in 1 phase (C1 1.1, C2 16.4: C2's 3k of outlined files were edited by greps and scratch scripts that the outline does not count); the owner ended at 132k of 200k with no hand-off and no split
OPT-024: not exercised, probe matched nothing
OPT-025: not exercised, probe matched nothing
OPT-026: not exercised, probe matched nothing
OPT-027: not exercised, probe matched nothing
OPT-038: not exercised, probe matched nothing
OPT-039: not exercised, probe matched nothing
OPT-040: not exercised, probe matched nothing
OPT-045: not exercised, probe matched nothing
OPT-046: not exercised, probe matched nothing
OPT-055: not exercised, probe matched nothing
OPT-059: not exercised, probe matched nothing
OPT-060: not exercised, probe matched nothing
OPT-062: not exercised, probe matched nothing
OPT-066: not exercised, probe matched nothing
OPT-068: not exercised, probe matched nothing
OPT-069: not exercised, probe matched nothing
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
