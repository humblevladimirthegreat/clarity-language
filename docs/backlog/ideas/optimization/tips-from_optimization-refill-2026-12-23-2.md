# Tips from optimization-refill-2026-12-23-2

**Status:** IDEA, 2026-12-24 (retro of `optimization-refill-2026-12-23-2.md`).
**Related:** [researcher.md](../../../../.claude/agents/researcher.md), [leaves and specialists](../../../meta/procedures/conducting.md#running-with-subagents)

One phase (`ef292dda`), four scouts at once, then an audit (`dd594dcb`): 4.6M weighted, $16.71, 115 min and 20 min. S2, the lookup scout (`af634a8e`), was 1.90M of it and 108 of the phase's 115 critical-path minutes. The other scouts were done after 8 to 33 minutes. The story's effort (`high`) fitted: the owner ranked candidates and wrote specs under a settled procedure.

## Problem

Time:

2. **Whole-run timing used where it could not resolve the gain** (P1, S2 calls 12, 13, 22, 23, 35 to 37 and 44 to 46, about 60 minutes of runs): **about 45 critical-path minutes avoidable** (medium-low confidence, since how many rounds were needed is a judgment).
   - The brief asked for at least three whole runs before and after, and set the bar at about 1 s of CPU. `round-trip.ts --variants` takes about 48 s of user CPU when the machine is quiet, and the same unpatched code took 46 to 85 s under load. S2 therefore repeated pairs: the `leaf-front` prototype got five mixed pairs (call 23) and later three more.
   - Call and time counts settled `hook-compound-hook-list` in the end, as S2's report says. One quiet round with all prototypes in (call 43, 6 minutes) gave clean before and after figures for three commands.
   - Counts and a CPU profile per candidate, then one or two paired rounds at the end, would have cost about 15 minutes of runs.
   - The owner waited 108 minutes, so its 1-hour cache expired too: call 21 cost 202k, about 185k over a cached call. That is not in the totals, since a wait 45 minutes shorter would still be close to an hour.

## Sketch

2. **Have scouts prove a small gain by count and profile, and time whole runs once.** In `docs/backlog/epics/optimization.md`, `## Refill`, lenses S1 and S2: for a candidate whose expected gain is under about 10% of the command's run, the evidence is the call count, the time inside the function old and new, and a CPU profile. Whole runs are timed once, at the end, with all prototypes in, at most three pairs a command; a pair that load disturbed is not repeated more than once. A candidate that still cannot be told from noise is reported as such.
   - **Confidence:** medium.
   - **Tier:** needs-user: it changes a standing epic's spec, and what evidence an `auto` story rests on
