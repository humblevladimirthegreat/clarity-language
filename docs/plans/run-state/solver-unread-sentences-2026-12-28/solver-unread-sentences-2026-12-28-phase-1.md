HANDOFF

C1 and C2 are committed: items 1.1, 1.2, 1.4, 1.5, 1.7 to 1.10 and 2.5 are fixed, with tests and claims. 3.1, 3.6 and 3.8 are dropped. C3 to C7 are left (14 items).

- Incidents: the memory guard stopped `verify --baseline` twice (12.1 GB held, 16 GB machine), so there is no baseline and every error counted as new. I raised `MEM_GUARD_MAX_MB` to 12500 for the second baseline and both full checks; the 2 GB floor stayed on. Three new follow-ups, two tagged urgent (the baseline's memory, the two runner tests).
- Checks: `verify: FAIL, 3 new, 0 resolved, 0 baseline still open (failed jobs: test; 431s)`: two tests of `runner/src/hooks/diagnose-background.test.ts` and their suite. They fail the same on the preflight commit, and the branch changes nothing under `runner/`. All else passes.
- Inefficient: two stopped baselines; a full check lost to `TEST_SHARDS=2` (a shard out of heap); an 11-minute scoped check run before the claims were compared.
- Same fix again: none
- Approach check: none
- Resized: none (forecast 3 phases against 2, below the trigger)
- Gate: run-queue: solver-unread-sentences-2026-12-28: "names a process blocked on a stdin nothing in the command writes, and says to stop the task" in runner/src/hooks/diagnose-background.test.ts also fails on main; not the branch's
- Gate: run-queue: solver-unread-sentences-2026-12-28: "reads a stdin as fed when a process of the command holds its writer on another fd: a socket's peer, a pipe on fd 3" in runner/src/hooks/diagnose-background.test.ts also fails on main; not the branch's
