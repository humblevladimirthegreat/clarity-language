# Tips from forms-trade-retie-gaps-4

**Status:** IDEA, 2026-12-27 (retro of `forms-trade-retie-gaps-4.md`).
**Related:** [the claims script](../../../../scripts/claims.ts), [the heavy lock](../../../../.runner/node_modules/story-runner/src/lib/heavy-lock.mjs), [the memory guard](../../../../.runner/node_modules/story-runner/src/lib/mem-guard.mjs)

One phase, no subagents: 1.05M weighted tokens, $3.17, 54 minutes. The effort (`high`) fitted: the four gaps and their tests were named, and the owner chose how to build them. The story ran its forecast of one phase. From its first full `verify` to its last took 34 minutes, where one that passed took 4.6. Savings are estimates.

## Problem

Time findings:

1. **Another story's claims runs took the memory a full `verify` needed** (high confidence on the cause, medium on the saving). About 19.7 critical-path minutes and 107k weighted tokens (P1, calls 40 to 46), nearly all avoidable in this run.
   - The memory guard stopped the `verify` of call 40 after 2.3 minutes and that of call 42 after 10.7, each at the 2.5 GB floor. Call 46 then waited 6.3 minutes for memory to free. Calls 41 to 45 went on finding out why.
   - Neither was a runaway. The `verify` held 11.8 GB at the first stop and 6.1 GB at the second. Beside it, eight leaves of `claims-intermediate-first` had 4 to 7 calls with `npm run claims` under way at most moments sampled from 11:50 to 12:08, with type checks among them. A leaf's checkout held 2 to 5 GB at its largest in the samples.
   - `scripts/claims.ts` takes no test slot, waits for no memory and has no guard. A heavy run checks memory only when it starts, so runs that start later can take it below the floor, and the guard then stops the largest job it knows: the `verify`.
   - The guard's report gives the advice for a runaway (*Look for a process that starts itself again*) after a floor stop too. The owner looked at the processes, then started the next `verify` 7 seconds after the first stop, with the same leaves still running.

Not findings:

- the start baseline (8 minutes), since the owner mapped and edited beside it
- the retie's dry runs and its `--write` in the scratch tree, which the Definition of Done asks for
- the *Cluster growth* ratio of 14.7: C1 and C2 read few whole files, and the growth was edits, slices and results

## Sketch

1. **For finding 1:** `scripts/claims.ts` takes a test slot (`holdTestSlot`) after a wait for memory (`waitForMemory`), as a scoped check's tests do. It skips both when it runs inside a build that holds the heavy lock, and when a run has few claims left to try. The guard's report on a `floor` stop names the largest processes outside the job, and says to wait for them, not to look for a runaway.
   - **Confidence:** medium. Two slots would have held at most two claims runs beside the `verify`, but how much one claims run holds has not been measured.
   - **Tier:** `needs-user: it changes when a check may start, on the locks every checkout shares, and the leaves of the claims stories would wait longer`
   - **Probe:** `report /memory guard|mem-guard/i`

## Open questions

- **What should bound claims runs?** (a) The two test slots, with the memory wait. (b) The memory wait alone, which several runs can pass at once before any of them grows. (c) Fewer leaves at once in a claims story. **Recommendation:** (a), since it bounds the runs that hold the memory and leaves the leaves free to write (medium confidence). Measure one run's peak first, with and without `--solver`.
