# Tips from planner-methods

**Status:** IDEA, 2026-12-27 (retro of `planner-methods.md`).
**Related:** [the plan planner](../../../meta/plan-planner.md), [conducting a story](../../../../.runner/node_modules/story-runner/docs/conducting.md)

Two phases, no subagents: 3.5M weighted tokens, $10.78, 63 minutes. The effort (`high`) fitted: the design was settled, and no decision or phase was redone. Savings are estimates.

## Problem

Token findings:

1. **P2 traced two silent faults by one probe after another** (high confidence on the cause, low on the saving). Calls 26 to 30 and 34 to 41 cost about 343k weighted tokens; about 180k would do, so about 160k was avoidable.
   - Calls 26 to 30 (129k): the search answered *none* when its methods had been made ready for other tools than its own. The new test and the owner's first probes shared that wrong setup. `search` now throws on it (`src/plan/search.ts`), so this half is fixed.
   - Calls 34 to 41 (214k): `intern` in `src/generic-ui/host.ts` kept its caller's own object and later wrote names into it, so writing one plan changed the next. Nothing failed at the write. The owner found it with five scripts, each narrowing down where the answer changed. The host now copies the value.
2. **P1 read code of later clusters before its first edit, and P2 read it again** (medium confidence). About 100k was avoidable.
   - P1 calls 8, 13, 14, 18, 19, 20 and 23 printed, beside C1's own files, `planner.ts`, `write-plan.ts`, `telling.ts`, most of `scripts/plan.ts` and the game's test files, whole or in long slices. That part carried about 120k, where outlines and the declarations the map names would have cost about 40k. P1 edited none of them. P2 read most of them again (calls 6, 7, 10, 11, 13, 16 and 49), as it had to.
   - P2 call 29 printed 389 lines of `relevance.ts`, a closed file, while tracing finding 1 (31k of carry). Neither fault was there.
3. **P2 tried the finished command by hand only once its full `verify` was running** (high confidence on the cause, medium on the saving). About 65k and 1.2 critical-path minutes were avoidable.
   - Call 57 started the `verify`, and call 58 made a plan's file and read it. A step *not* to take was written as a plain step. The owner stopped the `verify`, fixed the text and started again (calls 59 to 61).
   - The second `verify` started at 11:02:31 but asked for the heavy slot only at 11:03:44, when the stopped run's build gave it up, 2.4 minutes after the stop. That build seems to have outlived the `verify`, a fault `docs/backlog/follow-ups.md` already lists (retro of `planner-search.md`).

Time findings:

4. **The full verifies of P2 waited 6.4 minutes for the heavy slot** (high confidence): 0.5 at 11:00:30 behind a build of `claims-beginner`, and 5.9 at 11:03:44 behind builds of `fresh-caches-at-merge` and `claims-beginner`. The owner had nothing else left to do. Without finding 3's restart the wait would have been about 2 to 4 minutes shorter (low confidence), which is counted here and not there.

Not findings: P1's scoped lint round that failed on a missing docs anchor (93 s, and the fix was the page's own section), the grep of about 8k tokens, and the closed files P2 read to use or change them (11 calls, 24k tokens in all).

## Sketch

1. **For finding 1:** have the tests' world freeze each value it hands to the host or the search, so that a write into a caller's value throws where it happens: a small deep-freeze helper in `src/plan/test-tools.ts`, used by `src/game/test-planned.ts` too. Not tried: other code may write into such values on purpose.
   - **Confidence:** medium-low
   - **Tier:** `opportunity: shared-value-change-traced-by-probes, about 160k weighted tokens`
2. **For finding 2:** the fix the ledger already describes, a read hook that answers a long read of a code file before the first code edit with its outline. Here the reads that cost most were of files the map gave to a later cluster.
   - **Confidence:** low on the fix
   - **Tier:** `opportunity: owner-reads-code-whole-while-mapping, about 100k weighted tokens`
3. **For finding 3:** the sentence that opportunity already plans for `.claude/agents/phase-owner.md`, to run each Done item's command before the last commit, should also say to read what the command writes to a file.
   - **Confidence:** medium
   - **Tier:** `opportunity: noticed-fault-settled-after-full-verify, about 65k weighted tokens and 1.2 critical-path minutes`
4. **For finding 4:** no new fix; the cost adds to the open opportunity.
   - **Confidence:** high on the cost
   - **Tier:** `opportunity: heavy-slot-wait, about 6.4 critical-path minutes`

## Open questions

- **Where should finding 1's guard live?** In the tests' world, which costs the running application nothing, or in the host, which would then check every value in use. **Recommendation:** the tests' world (medium confidence).

## Ledger watch

OPT-051: not exercised, 0 `deny-stdin-read` and 0 `diagnose-background` fires over about 40 heredoc calls, none hung or timed out
OPT-152: not exercised, no *Machine stops* section; `heavy-runs.jsonl` accounts for the 6.4 min of lock waits
OPT-154: helped, P1's `--changed --lints` (call 43, 93 s) caught 4 errors of `lint meta docs` before any scoped tests ran, and the scoped check after the fix passed (call 44, 236 s); P2's two rounds (37 s and 58 s) caught nothing, and C3 was committed on one with named tests, whose full `verify` then passed
OPT-161: not exercised, trigger not met: no full `verify` failed on a test a recording step had named
OPT-190: not exercised, trigger not met: P1's `pack.ts` timed the methods' set-up and a few goals, and no slow size was followed by a larger one
OPT-195: not exercised, trigger not met: no list of examples was sorted by hand
OPT-196: not exercised, P1 (calls 45 and 46) and P2 (calls 56 and 57) each started the full `verify` after the commit had returned, and no commit failed or was refused
OPT-228: no effect, P1 sized its three clusters (call 25) and listed none of C1's new files (`methods.ts`, `follow.ts`, `methods.test.ts`) as `new:PATH`; no cluster passed the 300k threshold (P1 ended at 298k, P2 at 288k)
OPT-245: not exercised, both owners recorded their changed tests before the scoped checks, which named none of them, and the gate refused no phase
OPT-256: no effect, 2 fires (P1 and P2) on a branch whose only file under `src/interpret/` was `actions.ts` (3 lines), which no solver code reads; no owner ran a truth check for it
OPT-263: no effect, P2's first probes (calls 26 to 30, 129k) asked with methods made ready for other tools than the search had, and no script checked for that
OPT-025: not exercised, probe matched nothing
OPT-026: not exercised, probe matched nothing
OPT-027: not exercised, probe matched nothing
OPT-038: not exercised, probe matched nothing
OPT-039: not exercised, probe matched nothing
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
OPT-130: not exercised, probe matched nothing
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
OPT-197: not exercised, probe matched nothing
OPT-198: not exercised, probe matched nothing
OPT-199: not exercised, probe matched nothing
OPT-200: not exercised, probe matched nothing
OPT-203: not exercised, probe matched nothing
OPT-205: not exercised, probe matched nothing
OPT-206: not exercised, probe matched nothing
OPT-207: not exercised, probe matched nothing
OPT-209: not exercised, probe matched nothing
OPT-213: not exercised, probe matched nothing
OPT-214: not exercised, probe matched nothing
OPT-217: not exercised, probe matched nothing
OPT-218: not exercised, probe matched nothing
OPT-219: not exercised, probe matched nothing
OPT-221: not exercised, probe matched nothing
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
OPT-260: not exercised, probe matched nothing
OPT-261: not exercised, probe matched nothing
OPT-262: not exercised, probe matched nothing
OPT-264: not exercised, probe matched nothing
OPT-265: not exercised, probe matched nothing
OPT-266: not exercised, probe matched nothing
OPT-267: not exercised, probe matched nothing
OPT-268: not exercised, probe matched nothing
OPT-269: not exercised, probe matched nothing
