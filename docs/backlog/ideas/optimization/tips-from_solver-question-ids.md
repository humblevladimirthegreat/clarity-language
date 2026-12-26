# Tips from solver-question-ids

**Status:** IDEA, 2026-12-26 (retro of `solver-question-ids.md`).
**Related:** [the solver](../../../meta/solver.md), [conducting.md](../../../meta/procedures/conducting.md)

One phase, no subagents: 1.21M weighted tokens, $3.90, 25 minutes, all on the critical path. The effort (`high`) fitted: the story settled the fix, the owner chose how to build it, and nothing was redone. All calls are of the phase 1 owner (`a6892470`). Savings are estimates.

## Problem

1. **Wide greps while mapping: about 70k weighted tokens avoidable** (medium confidence on the cause, low on the amount).
   - Five search calls carried about 115k: every `asked`/`qid` hit (call 11, 25k), every id field in the reader's types (call 12, 19k), every place that builds an id (call 13, 22k), the callers of eight solver functions over `src` and `scripts` (call 17, 26k), and every `.to` (call 20, 23k). Calls 11 and 20 also printed file slices the owner needed.
   - Counting hits per file first, then printing the files that matter, would have cost about 45k. The phase report names two of these greps itself.
2. **The sweep diff and the solver's claims ran one after the other, in the foreground, before the full `verify`: about 5 critical-path minutes avoidable** (high confidence on the times).
   - Call 52 chained `sweep -- --diff` (about 3.8 minutes) and `claims -- --solver` (1.6 minutes), and only then did call 53 start the full `verify` (4.4 minutes). Nothing else ran meanwhile. The engine code had been final since call 47.
   - Neither command takes the heavy slot, so both could have run in the background beside calls 48 to 51 and the `verify`.
   - The `interpret-tests` warning had reached the owner at its first engine edit, 11 minutes earlier. It says to run the sweep in the background, but it names `claims -- --solver` earlier, among the checks to run before the `verify`, with nothing on running it beside the sweep. The `engine-diff` warning's sentence on the sweep (OPT-135) did not change this either.

## Sketch

1. **For finding 1:** no new fix; the ledger's opportunity already lists the shapes one could take.
   - **Confidence:** medium
   - **Tier:** `opportunity: wide-greps-while-mapping, about 70k weighted tokens`
2. **For finding 2:** in `scripts/hooks/procedure-at-edit.mjs` (the `interpret-tests` warning), join the two long checks in one sentence: once the engine code is final, start `npm run sweep -- --diff > tmp/scratch/sweep-diff.txt 2>&1` and `npm run claims -- --solver > tmp/scratch/claims.txt 2>&1`, each in its own call with `run_in_background`, go on with the tests, records and commit, and read both results before the phase ends. Take `claims -- --solver` out of the list of checks before the `verify`, so the text gets no longer. Update the case in `scripts/hooks/procedure-at-edit.test.ts`.
   - **Confidence:** medium: the claims have no such wording today, but the owner did not follow the wording the sweep already has
   - **Tier:** `unattended`
   - **Probe:** `phase-owner: bash /claims -- --solver/`

## Open questions

1. **Should the full `verify` wait for the claims?**
   - (a) No: start it while both checks run. A claim that fails then also fails the `verify`, whose `claims for the solver` job tries the same claims.
   - (b) Yes: start both checks at the last engine edit and collect the claims before the `verify`. This costs up to 1.6 minutes when no other work is left, and saves a failed `verify` of about 4 minutes.
   - **Recommendation:** (b) (medium confidence): there is usually other work to do meanwhile, as calls 48 to 51 were here.

## Ledger watch

OPT-051: not exercised, 13 heredoc calls by the owner, none hung or timed out; 0 `deny-stdin-read` and 0 `diagnose-background` fires
OPT-152: not exercised, no *Machine stops* section; the heavy lock was waited on for 0.0 min
OPT-161: not exercised, trigger not met: the full `verify` after `test-doc-reads -- --write` passed
OPT-195: not exercised, trigger not met: a script compared the programs of the page examples, and no list was sorted by hand
OPT-228: not exercised, trigger not met: the context ended at 266k, under the 300k threshold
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
OPT-154: not exercised, probe matched nothing
OPT-158: not exercised, probe matched nothing
OPT-162: not exercised, probe matched nothing
OPT-173: not exercised, probe matched nothing
OPT-174: not exercised, probe matched nothing
OPT-176: not exercised, probe matched nothing
OPT-179: not exercised, probe matched nothing
OPT-180: not exercised, probe matched nothing
OPT-182: not exercised, probe matched nothing
OPT-183: not exercised, probe matched nothing
OPT-185: not exercised, probe matched nothing
OPT-186: not exercised, probe matched nothing
OPT-187: not exercised, probe matched nothing
OPT-190: not exercised, probe matched nothing
OPT-196: not exercised, probe matched nothing
OPT-197: not exercised, probe matched nothing
OPT-198: not exercised, probe matched nothing
OPT-199: not exercised, probe matched nothing
OPT-200: not exercised, probe matched nothing
OPT-203: not exercised, probe matched nothing
OPT-205: not exercised, probe matched nothing
OPT-206: not exercised, probe matched nothing
OPT-207: not exercised, probe matched nothing
OPT-208: not exercised, probe matched nothing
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
OPT-225: not exercised, probe matched nothing
OPT-226: not exercised, probe matched nothing
OPT-227: not exercised, probe matched nothing
OPT-229: not exercised, probe matched nothing
OPT-230: not exercised, probe matched nothing
OPT-231: not exercised, probe matched nothing
OPT-232: not exercised, probe matched nothing
