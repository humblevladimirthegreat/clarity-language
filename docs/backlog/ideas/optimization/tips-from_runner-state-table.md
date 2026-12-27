# Tips from the run of `runner-state-table.md`

**Status:** IDEA, 2026-12-27
**Related:** [phase-owner.md](../../../../.claude/agents/phase-owner.md), [conducting.md](../../../meta/procedures/conducting.md)

The run: 3 phases, 199 API calls, 8.6M weighted tokens, $27.21, 111 minutes of phases. No check failed after a phase's end, and all three full `verify` runs passed at once.

## Problem

### 1. The runner's code read whole while mapping, then again by the next phase (about 340k avoidable)

- **P1 (52c1673b), calls 12, 17 to 19, 22 to 25 and 27 to 30:** before the preflight commit the owner read `run-queue-life.ts`, `backlog-commands.ts`, `run-queue-store.ts`, most of `run-queue-phases.ts` and `run-queue-taken-up.ts`, the replay and its schema, and two recordings: about 283k of carry. All of it belongs to C2 and C3, which P1 did not build. The table's design in the handoff needed part of it; outlines and the transitions' declarations would have cost about 160k. The reads also took the room that C2 needed in this phase.
- **P2 (a78a4692), calls 10 to 12, 14 and 18:** the next owner read `run-queue-phases.ts`, `run-queue-taken-up.ts`, the recorder and the replay again, in long slices: about 351k of carry, where about 190k would do. (Calls 7 to 9, the two files C2 rewrites, are left out: it needed them.)
- **P2, calls 71 and 73 to 75:** as models for one new lint it read five existing lints and their tests, whole or in long slices: about 111k of carry, where one lint with its test would have cost about 50k.

Confidence: high on the cause, medium on the amount. `phase-owner.md` already says to read a cluster's bodies only when starting it, and OPT-109, a nudge for the same cause, was reverted as ineffective.

### 2. C2 was sized without the tests its stricter commands break (about 200k avoidable)

P1's handoff sized C2 at about 66k. The `outline --cluster` call behind it (call 48) listed `backlog-commands.test.ts:1-120` as its only test range. C2 made the store's commands refuse a step out of order, so each test and scene that skipped a step failed: 20 tests at call 36, then store scenes, recordings and the runner's own tests. The cluster read 148k of files and grew the context by 441k (ratio 3.0 on what it read, 6.7 on its forecast).

P2 passed its 300k threshold at call 39 with the tests still red, and calls 40 to 52 mended them at 322k to 364k of context, about 555k weighted, until a compaction. The same kind of work after it (calls 55 to 65) cost 10k to 34k a call, against 40k to 64k before. Sized with those tests, C2 would have been past the split size: the table, its function and the store's commands with their tests first, then the runner. About 200k is avoidable beyond finding 1 (medium confidence on the cause, low on the amount).

### 3. Wide greps and listings while mapping (about 70k avoidable)

P1 calls 6, 8, 9, 14, 20, 21, 33 and 34: two listings of `scripts/lib`, saved outlines of many runner files read back, and three greps for who asks whether a process is alive, the first matching the word *alive* in prose. About 130k of carry, where counts by file and then the files that matter would have cost about 60k (medium confidence on the cause, low on the amount).

### Measured, and not a finding

- **Lock waits:** P1's start baseline waited 2.9 minutes and P3's 6.8, both behind builds of other stories. P1's cost its critical path nothing. In P3 the scoped check of C4 waited for the baseline while the owner drafted C5, so about 2.5 minutes at most were on the critical path.
- **Leaves:** 34k tokens of shared reads (125k of carry) over two leaves with separate files; each file was one the leaf had to edit or call.

## Sketch

1. **Finding 1.** The same cause as an open opportunity; this run adds that the next phase read the same files again, and that models for a new lint are read whole too. The fix is the one recorded there, a read hook that answers a long read of a code file with its outline (low confidence).
   **Tier:** `opportunity: owner-reads-code-whole-while-mapping, about 340k weighted tokens`
2. **Finding 2.** In `.claude/agents/phase-owner.md`, *Choosing your work*, widen the sentence "Do the same for the callers of a shared function whose arguments, default or returned value the cluster changes" to "… whose arguments, default, returned value or refusals the cluster changes (a store command that now refuses a step out of order breaks each test and scene that skips one)", and have it say that the files found go into the `--cluster` call. No hook can tell from a call that a cluster will refuse more, so the sentence is the first carrier (medium confidence).
   **Tier:** `unattended`
   **Probe:** `phase-owner: bash /outline -- --cluster[^;|]*\.test\.ts/`
3. **Finding 3.** The same cause as an open opportunity, with the fix recorded there: a search that groups its hits by file with counts (low confidence).
   **Tier:** `opportunity: wide-greps-while-mapping, about 70k weighted tokens`

## Open questions

- **Should a phase 1 that designs for a later cluster read its code?** Here the design of the table needed the transitions and the runner's steps, and P2 built from it. Either P1 reads them and records what it read as declarations in **Facts**, or it leaves the design to the phase that builds it. **Recommendation:** leave the design to the phase that builds it when P1 can't start the cluster, since P2 read the same files anyway (low confidence, one run).

## Ledger watch

OPT-051: helped, 2 `diagnose-background` fires on the leaves (C1a call 27, C1b call 27), after which each waited on the same run in calls of 170 s at most; 0 `deny-stdin-read` fires, and no heredoc hung
OPT-060: not exercised, no follow-ups refill; P2 read the end of the list to add an item
OPT-065: not exercised, the one fire was on a worker in its last calls, none on an owner
OPT-071: not exercised, no owner had a fire
OPT-085: not exercised, P1 started two leaves, under the cap
OPT-123: not exercised, trigger not met: the owners' lookups past 150k came as several commands a call
OPT-152: not exercised, no *Machine stops* section, and the lock's log accounts for both long waits
OPT-154: no effect, P2 ran `--lints` before committing C2 (call 65, 38 s) and P3 on its docs cluster (call 63, 89 s), and both caught nothing; the one failed scoped check (P2 call 109, 81 s) failed on tests, not lints
OPT-161: not exercised, trigger not met: all three full `verify` runs passed
OPT-195: not exercised, trigger not met: no list of examples was sorted by hand
OPT-241: helped, P2 grepped the old refusal texts, tests included, before rewording them (call 20), and the tests that quote them failed in `npm test` (call 36), none in a scoped or full `verify`
OPT-242: not exercised, trigger not met: after its compaction the P2 owner repeated nothing a warning had told it not to do
OPT-245: not exercised, the owners recorded their changed tests before or with the scoped checks, and no gate refused a phase
OPT-247: helped, one script (`kill-probe.ts`, P2 calls 91 and 92) killed the runner at every act of a story and a refill in two calls, and became the test that found three faults
OPT-259: not exercised, the matched recording named its files
OPT-273: not exercised, the matched calls replay a runner under `timeout`, not a search or a solver, and none hit its limit
OPT-276: not exercised, neither leaf stopped the call that had moved to the background
OPT-025: not exercised, probe matched nothing
OPT-026: not exercised, probe matched nothing
OPT-027: not exercised, probe matched nothing
OPT-038: not exercised, probe matched nothing
OPT-039: not exercised, probe matched nothing
OPT-040: not exercised, probe matched nothing
OPT-045: not exercised, probe matched nothing
OPT-046: not exercised, probe matched nothing
OPT-062: not exercised, probe matched nothing
OPT-066: not exercised, probe matched nothing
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
OPT-086: not exercised, probe matched nothing
OPT-087: not exercised, probe matched nothing
OPT-088: not exercised, probe matched nothing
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
OPT-196: not exercised, probe matched nothing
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
OPT-229: not exercised, probe matched nothing
OPT-231: not exercised, probe matched nothing
OPT-237: not exercised, probe matched nothing
OPT-239: not exercised, probe matched nothing
OPT-240: not exercised, probe matched nothing
OPT-244: not exercised, probe matched nothing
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
OPT-260: not exercised, probe matched nothing
OPT-261: not exercised, probe matched nothing
OPT-262: not exercised, probe matched nothing
OPT-264: not exercised, probe matched nothing
OPT-265: not exercised, probe matched nothing
OPT-266: not exercised, probe matched nothing
OPT-267: not exercised, probe matched nothing
OPT-268: not exercised, probe matched nothing
OPT-269: not exercised, probe matched nothing
OPT-270: not exercised, probe matched nothing
OPT-271: not exercised, probe matched nothing
OPT-272: not exercised, probe matched nothing
OPT-274: not exercised, probe matched nothing
OPT-275: not exercised, probe matched nothing
OPT-277: not exercised, probe matched nothing
OPT-278: not exercised, probe matched nothing
OPT-279: not exercised, probe matched nothing
OPT-280: not exercised, probe matched nothing
OPT-281: not exercised, probe matched nothing
OPT-282: not exercised, probe matched nothing
OPT-283: not exercised, probe matched nothing
OPT-284: not exercised, probe matched nothing
