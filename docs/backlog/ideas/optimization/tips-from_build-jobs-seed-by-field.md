# Tips from build-jobs-seed-by-field

**Status:** IDEA, 2026-12-26 (retro of `build-jobs-seed-by-field.md`).
**Related:** [the lookahead cache](../../../meta/parser-pipeline.md#lookahead-cache), [dependency sync](../../../meta/procedures/queues.md#dependency-sync), [`procedure-at-edit.mjs`](../../../../scripts/hooks/procedure-at-edit.mjs)

One phase, one owner (`44604e9d`), no subagents: 1.14M weighted tokens, $3.51, 64 minutes. The effort (`high`) fitted: the design was settled, and the owner chose how to build it. Timing set the length of the run: the last batch ran from 20:32 to 21:02, and from 20:39 the owner had little to do but wait for it.

## Problem

Token findings:

1. **The linked packages lacked `xstate`** (P1 calls 27 to 29, 33 and 34): **about 95k weighted, and about 2 critical-path minutes** (high confidence on the cause, medium on the amount, since some of those calls did other work too). It should have cost nothing.
   - `typecheck` failed on `src/plan/xstate.ts`, which the story does not touch. The owner traced the error, the baseline and the install rules, then removed the link and ran `npm ci` in its worktree (1.7 minutes).
   - This is finding 1 of `tips-from_hygiene-dead-exports-2.md` again. The main checkout still has no `node_modules/xstate` at the time of this retro.
2. **Two timing rounds ran with a lookahead file that seeded nothing** (P1 calls 19 to 23): **about 60k weighted and about 4 critical-path minutes** (medium confidence on the amount). One check of the file, about 25k and under a minute, would have done.
   - The saved file did not fit the grammar, so `seedLookahead` returned false and said nothing. The rounds of call 19 (47 s, whose cold side also filled `tsx`'s cache) and call 20 (1.9 minutes) compared cold with cold.
   - The owner then wrote `probe-seed.ts`, `key.ts` and `key.mjs` in three turns (66k) to find that out, and had `round-trip` save a new file.
   - Call 20 was not all waste: it also showed which jobs never build the parser.

Time findings:

3. **A batch run in turn met another story's load and was thrown away** (P1 calls 24, 31, 32 and 34): **about 12 critical-path minutes** (high confidence on the waste, medium on the amount). Timed as call 35 did it, the batch would have been kept.
   - It ran cold and seeded one after the other, as the `timed-pairs` warning says to. Another story's `engine-diff` started beside it, and user CPU for the same cold command ranged from 30 to 63 s (`claims`) and from 92 to 155 s (`word test`).
   - The owner waited 10.4 minutes on it in call 31, stopped it in call 34, and measured the same jobs again in call 36.
   - From call 35 on, `pairs.sh` ran both sides of a pair at the same moment. Under load as heavy, the gains of the pairs then stayed within a few points: `claims` -2 to 2%, `word test` 6 to 10%, `grammar rows` 20 to 23%.
4. **Pairs went on after the answer was plain** (P1 call 36): **about 5.5 critical-path minutes** (medium confidence). The bar was a gain of 10%.
   - `claims` gained 1% in each of its first two pairs, and four more pairs took 3.8 minutes.
   - The solver's claims gained 0 and -1%, and a third pair took 1.8 minutes. It was the last job, so the run waited for it.

Below the threshold:

- Call 9 read three slices whose output was too large to print, and calls 10 and 11 asked for most of it again.
- Call 35 timed four jobs in the foreground for 5.2 minutes while C1's docs and records were still to do. The batch of call 36 had to follow it either way, so the wait did not lengthen the run.
- The final full `verify` (301 s) was needed.

## Sketch

1. **For finding 1:** sketch 1 of `tips-from_hygiene-dead-exports-2.md`, which has `lockDrift` in `scripts/lib/node-modules-sync.ts` look for each package's folder. Until it lands, `node scripts/npm-ci.mjs` in the main checkout, with no slot busy, stops the cost (already an urgent item in `docs/backlog/follow-ups.md`).
   - **Confidence:** high
   - **Tier:** needs-user: it changes the check the runner installs packages by, and the sketch already waits in that file
2. **For finding 2:** the open opportunity's own fix, in `src/parse/lookahead-cache.ts`: with an environment variable set, `useLookaheadCache` prints one line on stderr at exit, with whether the file fits the grammar, the states it held and the states learned beyond it. This run is a second case, and it shows that *does not fit* is the part to print first.
   - **Confidence:** high
   - **Tier:** opportunity: scratch-lookahead-probe-harness, about 60k weighted tokens and 4 critical-path minutes per run that measures what a seeded parser gains
3. **For findings 3 and 4:** reword the `timed-pairs` warning in `scripts/hooks/procedure-at-edit.mjs`, a refinement of OPT-185. No new warning, and the pattern stays as it is.
   - **Both sides at once:** when one checkout can hold both sides (a flag, a preload, an environment variable) and they write no file in common, start the two runs of a pair at the same moment and compare user CPU pair by pair, so both meet the same load. Otherwise run them in turn, as now.
   - **When to stop:** with a bar to pass, stop a job once two pairs both stand 5 points or more off it on the same side.
   - The `start-baseline` warning in the same file speaks of *timings that compare user CPU in pairs run in turn*: change it to *in pairs*, so the two agree.
   - The case in `scripts/hooks/procedure-at-edit.test.ts` tests when the warning fires, so it needs no change.
   - **Confidence:** medium
   - **Tier:** unattended
   - **Probe:** `phase-owner: bash /TIMEFORMAT=/`

## Open questions

1. **Should the warning give the both-at-once way for old against new source too?** (a) No: it needs a second checkout, so those stay in turn. (b) Yes, with a worktree of the base commit. **Recommendation:** (a), since a second worktree costs packages and caches of its own, and this run did not try it (medium confidence).

## Ledger watch

OPT-046: not exercised, the match is only the report's text; the one scoped check passed with 0 new keys
OPT-051: not exercised, 0 `deny-stdin-read` and 0 `diagnose-background` fires; about 15 heredoc calls, none hung or timed out
OPT-065: helped, 1 fire (20:25, call 33, after the lookup turns of calls 31 and 32); no chain of three one-lookup turns came after it
OPT-071: not exercised, no chain of three or more turns came after the one fire, so no second nudge was due
OPT-123: not exercised, trigger not met: the one fire came at 164k context after about three turns, far from 10 turns and 200k weighted
OPT-152: not exercised, no *Machine stops* section, and the heavy lock waited 0.9 min in all
OPT-154: not exercised, the one scoped check (call 42, 139 s) ran without `--lints` first and passed at once
OPT-161: not exercised, trigger not met: the recording step (call 41) named no failing test, and the full `verify` passed (301 s)
OPT-185: helped, the `timed-pairs` warning fired at call 19; call 20 warmed both sides and ran them in turn in one script, and no batch timed old source before an edit. Its *in turn* did not hold up under another story's load (finding 3), so sketch 3 refines it
OPT-195: not exercised, trigger not met: no list of examples was sorted by hand
OPT-203: not exercised, both `build-job-reads -- --write` calls (41 and 45) recorded their jobs with no failure
OPT-223: not exercised, `pairs.sh` here is a timing script, and no solver pair was checked
OPT-228: not exercised, trigger not met: the cluster was sized at about 10k and the phase ended at 204k of context
OPT-238: not exercised, no file under `src/parse/` was edited; the matches are scratch scripts that import from it
OPT-243: promote, trigger met as worded: call 35 timed four jobs in the foreground for 5.2 min while C1's docs, records and scoped check (calls 39 to 42) were still to do; here the wait did not lengthen the run, since the next batch had to follow it
OPT-245: not exercised, the owner recorded its five changed tests (call 41) before the scoped check, whose warning named 2 files that were not only of its change
OPT-247: not exercised, trigger not met: calls 21 to 23 wrote three probes for one fault, about 40k avoidable, under the 50k it asks for
OPT-251: not exercised, no leaf ran; the owner found the missing package itself (call 27) and ran `npm-ci.mjs` (call 34)
OPT-025: not exercised, probe matched nothing
OPT-026: not exercised, probe matched nothing
OPT-027: not exercised, probe matched nothing
OPT-038: not exercised, probe matched nothing
OPT-039: not exercised, probe matched nothing
OPT-040: not exercised, probe matched nothing
OPT-045: not exercised, probe matched nothing
OPT-060: not exercised, probe matched nothing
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
OPT-190: not exercised, probe matched nothing
OPT-196: not exercised, probe matched nothing
OPT-197: not exercised, probe matched nothing
OPT-198: not exercised, probe matched nothing
OPT-199: not exercised, probe matched nothing
OPT-200: not exercised, probe matched nothing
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
OPT-224: not exercised, probe matched nothing
OPT-225: not exercised, probe matched nothing
OPT-226: not exercised, probe matched nothing
OPT-227: not exercised, probe matched nothing
OPT-229: not exercised, probe matched nothing
OPT-231: not exercised, probe matched nothing
OPT-232: not exercised, probe matched nothing
OPT-236: not exercised, probe matched nothing
OPT-237: not exercised, probe matched nothing
OPT-239: not exercised, probe matched nothing
OPT-240: not exercised, probe matched nothing
OPT-241: not exercised, probe matched nothing
OPT-242: not exercised, probe matched nothing
OPT-244: not exercised, probe matched nothing
OPT-246: not exercised, probe matched nothing
OPT-248: not exercised, probe matched nothing
OPT-249: not exercised, probe matched nothing
OPT-250: not exercised, probe matched nothing
