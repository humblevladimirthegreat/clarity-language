# Tips from forms-trade-retie-gaps-4

**Status:** IDEA, 2026-12-27 (retro of `forms-trade-retie-gaps-4.md`).
**Related:** [the claims script](../../../../scripts/claims.ts), [the heavy lock](../../../../scripts/lib/heavy-lock.mjs), [the memory guard](../../../../scripts/lib/mem-guard.mjs), [the edit-time hook](../../../../scripts/hooks/procedure-at-edit.mjs)

One phase, no subagents: 1.05M weighted tokens, $3.17, 54 minutes. The effort (`high`) fitted: the four gaps and their tests were named, and the owner chose how to build them. The story ran its forecast of one phase. From its first full `verify` to its last took 34 minutes, where one that passed took 4.6. Savings are estimates.

## Problem

Time findings:

1. **Another story's claims runs took the memory a full `verify` needed** (high confidence on the cause, medium on the saving). About 19.7 critical-path minutes and 107k weighted tokens (P1, calls 40 to 46), nearly all avoidable in this run.
   - The memory guard stopped the `verify` of call 40 after 2.3 minutes and that of call 42 after 10.7, each at the 2.5 GB floor. Call 46 then waited 6.3 minutes for memory to free. Calls 41 to 45 went on finding out why.
   - Neither was a runaway. The `verify` held 11.8 GB at the first stop and 6.1 GB at the second. Beside it, eight leaves of `claims-intermediate-first` had 4 to 7 calls with `npm run claims` under way at most moments sampled from 11:50 to 12:08, with type checks among them. A leaf's checkout held 2 to 5 GB at its largest in the samples.
   - `scripts/claims.ts` takes no test slot, waits for no memory and has no guard. A heavy run checks memory only when it starts, so runs that start later can take it below the floor, and the guard then stops the largest job it knows: the `verify`.
   - The guard's report gives the advice for a runaway (*Look for a process that starts itself again*) after a floor stop too. The owner looked at the processes, then started the next `verify` 7 seconds after the first stop, with the same leaves still running.
2. **A full `verify` with fewer test shards ran out of heap** (high confidence). About 9.8 critical-path minutes, all avoidable, and about 50k of the 69k weighted tokens of calls 46 to 49.
   - Call 46 set `TEST_SHARDS=2` to save memory. Each shared shard's heap is capped at 2 GB (`HEAP_MB` in `scripts/test.mjs`), so fewer shards put more files under the same cap. Shard 1 failed after 400 s with no failed assertion. The same tree passed with the default shards (call 49, 275 s).

Not findings:

- the start baseline (8 minutes), since the owner mapped and edited beside it
- the retie's dry runs and its `--write` in the scratch tree, which the Definition of Done asks for
- the *Cluster growth* ratio of 14.7: C1 and C2 read few whole files, and the growth was edits, slices and results

The guard stopped two jobs, yet the triage rules `OPT-083` out: its probe misses the words *memory guard*. `docs/backlog/follow-ups.md` already lists that, so its line below is only the triage's.

## Sketch

1. **For finding 1:** `scripts/claims.ts` takes a test slot (`holdTestSlot`) after a wait for memory (`waitForMemory`), as a scoped check's tests do. It skips both when it runs inside a build that holds the heavy lock, and when a run has few claims left to try. The guard's report on a `floor` stop names the largest processes outside the job, and says to wait for them, not to look for a runaway.
   - **Confidence:** medium. Two slots would have held at most two claims runs beside the `verify`, but how much one claims run holds has not been measured.
   - **Tier:** `needs-user: it changes when a check may start, on the locks every checkout shares, and the leaves of the claims stories would wait longer`
   - **Probe:** `report /memory guard|mem-guard/i`
2. **For finding 2:** a command warning in `scripts/hooks/procedure-at-edit.mjs`, on a Bash command that sets `TEST_SHARDS` to 1, 2 or 3 for a full `verify`, `npm run build` or full `npm test`: *fewer shards put more test files under the same 2 GB heap cap, and a shard runs out of heap; keep the default and wait for memory.* Its test uses call 46's command.
   - **Confidence:** medium, on one run
   - **Tier:** `unattended`
   - **Probe:** `phase-owner: bash /TEST_SHARDS=[1-3]\b/`

## Open questions

- **What should bound claims runs?** (a) The two test slots, with the memory wait. (b) The memory wait alone, which several runs can pass at once before any of them grows. (c) Fewer leaves at once in a claims story. **Recommendation:** (a), since it bounds the runs that hold the memory and leaves the leaves free to write (medium confidence). Measure one run's peak first, with and without `--solver`.

## Ledger watch

OPT-039: not exercised, trigger not met: the detached worktree (call 21) held the current commit for the trial trade, and no round-trip runs were compared
OPT-051: helped, 1 `diagnose-background` fire (call 42, moved to the background at 600 s): the owner started no second copy and waited (call 43); 0 `deny-stdin-read` fires, and no heredoc call hung
OPT-152: not exercised, no *Machine stops* section; the long gaps were running checks and a wait for memory
OPT-154: not exercised, the owner ran the scoped check without `--lints` (call 35), and it passed first time
OPT-161: not exercised, trigger not met: the recording step (call 35) named no failing test, and the failed full `verify` ran out of heap
OPT-195: not exercised, trigger not met: the probe matched edit scripts, and no list of over 100 examples was sorted by hand
OPT-196: not exercised, trigger not met: the commit (call 36) had returned well before the full `verify` (call 40)
OPT-228: not exercised, trigger not met: the owner sized the cluster (call 5) and the context ended at 190k, under the 300k threshold
OPT-245: not exercised, the owner recorded both changed tests before its scoped check (call 35)
OPT-256: no effect, 1 fire (call 40), on a branch whose only file of the solver or truth check was `src/truth-check/pairs.ts`; the owner ran no truth check, and `engine-diff` had shown 0 differences
OPT-260: not exercised, the probe matched the path `src/truth-check/pairs.ts` (call 37), not a truth check run
OPT-261: not exercised, trigger not met: `engine-diff` (call 38) ran before the full `verify` and showed 0 differences
OPT-025: not exercised, probe matched nothing
OPT-026: not exercised, probe matched nothing
OPT-027: not exercised, probe matched nothing
OPT-038: not exercised, probe matched nothing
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
OPT-119: not exercised, probe matched nothing
OPT-121: not exercised, probe matched nothing
OPT-123: not exercised, probe matched nothing
OPT-124: not exercised, probe matched nothing
OPT-125: not exercised, probe matched nothing
OPT-129: not exercised, probe matched nothing
OPT-131: not exercised, probe matched nothing
OPT-132: not exercised, probe matched nothing
OPT-137: not exercised, probe matched nothing
OPT-143: not exercised, probe matched nothing
OPT-145: not exercised, probe matched nothing
OPT-150: not exercised, probe matched nothing
OPT-151: not exercised, probe matched nothing
OPT-153: not exercised, probe matched nothing
OPT-158: not exercised, probe matched nothing
OPT-162: not exercised, probe matched nothing
OPT-173: not exercised, probe matched nothing
OPT-176: not exercised, probe matched nothing
OPT-179: not exercised, probe matched nothing
OPT-180: not exercised, probe matched nothing
OPT-182: not exercised, probe matched nothing
OPT-183: not exercised, probe matched nothing
OPT-186: not exercised, probe matched nothing
OPT-187: not exercised, probe matched nothing
OPT-190: not exercised, probe matched nothing
OPT-197: not exercised, probe matched nothing
OPT-198: not exercised, probe matched nothing
OPT-199: not exercised, probe matched nothing
OPT-200: not exercised, probe matched nothing
OPT-203: not exercised, probe matched nothing
OPT-206: not exercised, probe matched nothing
OPT-207: not exercised, probe matched nothing
OPT-209: not exercised, probe matched nothing
OPT-213: not exercised, probe matched nothing
OPT-214: not exercised, probe matched nothing
OPT-217: not exercised, probe matched nothing
OPT-218: not exercised, probe matched nothing
OPT-219: not exercised, probe matched nothing
OPT-222: not exercised, probe matched nothing
OPT-223: not exercised, probe matched nothing
OPT-224: not exercised, probe matched nothing
OPT-226: not exercised, probe matched nothing
OPT-227: not exercised, probe matched nothing
OPT-229: not exercised, probe matched nothing
OPT-231: not exercised, probe matched nothing
OPT-237: not exercised, probe matched nothing
OPT-239: not exercised, probe matched nothing
OPT-240: not exercised, probe matched nothing
OPT-241: not exercised, probe matched nothing
OPT-242: not exercised, probe matched nothing
OPT-244: not exercised, probe matched nothing
OPT-247: not exercised, probe matched nothing
OPT-248: not exercised, probe matched nothing
OPT-249: not exercised, probe matched nothing
OPT-250: not exercised, probe matched nothing
OPT-251: not exercised, probe matched nothing
OPT-252: not exercised, probe matched nothing
OPT-253: not exercised, probe matched nothing
OPT-254: not exercised, probe matched nothing
OPT-255: not exercised, probe matched nothing
OPT-257: not exercised, probe matched nothing
OPT-258: not exercised, probe matched nothing
OPT-259: not exercised, probe matched nothing
OPT-262: not exercised, probe matched nothing
OPT-263: not exercised, probe matched nothing
OPT-264: not exercised, probe matched nothing
OPT-265: not exercised, probe matched nothing
OPT-266: not exercised, probe matched nothing
OPT-267: not exercised, probe matched nothing
OPT-268: not exercised, probe matched nothing
OPT-269: not exercised, probe matched nothing
OPT-270: not exercised, probe matched nothing
