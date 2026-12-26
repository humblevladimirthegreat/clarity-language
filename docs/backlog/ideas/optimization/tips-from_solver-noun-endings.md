# Tips from solver-noun-endings

**Status:** IDEA, 2026-12-26 (retro of `solver-noun-endings.md`).
**Related:** [the solver](../../../meta/solver.md)

One phase, no subagents: 1.0M weighted tokens, $3.14, 27 minutes, all on the critical path. The effort (`high`) fitted: `solver-verb-senses` had settled the design, and the full `verify` passed the first time. All calls are of the phase 1 owner (`ae61daa9`). Savings are estimates. No token cause reached 50k.

## Problem

1. **The full laws and the truth check ran in the foreground with other work left to do: about 5 critical-path minutes avoidable** (high confidence on the times, medium on the saving).
   - The engine code was final when the owner started the sweep and the claims in the background (calls 24 and 25, 05:53:36). It passed the tests, then ran the full `solver-laws -- --jobs 9` in the foreground (call 32, 5.9 minutes). After fixing the law's questions it ran `truth-check` in the foreground too (call 42, 2.6 minutes).
   - The owner did nothing else during either run. The records, the generators and the two commits (calls 43 to 46, 3 minutes) came after both, and the full `verify` after those.
   - `truth-check` could have run straight after the first laws run: only `src/solver-laws/` and records changed between the two, and a comment in `match.ts` after them.
   - The `interpret-tests` warning says to run the sweep and the claims in the background, and the owner did. It says nothing of the full laws or the full truth check.
   - A smaller cost beside it: call 37 joined the laws' own test and the full laws with `;`, so the laws ran for about a minute on code whose new test had just failed.
2. **The changed solver asked every question again: 8.5 critical-path minutes in the two runs above, about 6 of them avoidable** (high confidence on the cause, low on the saving).
   - `truth-check` kept 0 answers of its 20,709 questions. The first laws run took 5.9 minutes; the last one, with the solver unchanged, kept 127,664 answers and took 31 seconds.
   - The change renames only words on `-m` and words that resume one, so most questions probably build the same program as before (not measured).
   - These are the same minutes as in finding 1, so the two savings do not add up: a fix of either leaves less for the other.

## Sketch

1. **For finding 1:** in `scripts/hooks/procedure-at-edit.mjs` (the `interpret-tests` warning), add to the sentences on the sweep and the claims: when the story runs the full laws or the full truth check, start both once the tests pass, in one call with `run_in_background`, one after the other (`npm run solver-laws -- --jobs 9 > tmp/scratch/laws.txt 2>&1; npm run truth-check > tmp/scratch/truth.txt 2>&1`), write the records meanwhile, and read both before the full `verify`. Tighten the text around it so that it grows by one sentence at most, and update the case in `scripts/hooks/procedure-at-edit.test.ts`. This extends OPT-233's wording and does not replace it.
   - **Confidence:** medium: this owner followed the same wording for the sweep and the claims
   - **Tier:** `unattended`
   - **Probe:** `phase-owner: bash /npm run (?:-s )?solver-laws -- --jobs/` or `phase-owner: bash /npm run (?:-s )?truth-check(?! -- --(?:rows|sentences))/`
2. **For finding 2:** no new fix; the ledger's opportunity already has one, which keys each kept answer by the program the solver builds.
   - **Confidence:** low on the saving
   - **Tier:** `opportunity: solver-change-asks-every-question, about 6 critical-path minutes`

## Open questions

1. **When should the laws and the truth check start?**
   - (a) With the sweep and the claims, as soon as the engine code is final. This could save up to 3 minutes more, but three solver checks and the tests then share 12 cores and the memory, and a failed test may still change the engine.
   - (b) Once the tests pass, as sketched.
   - **Recommendation:** (b) (medium confidence): here the claims had 33 seconds left and the sweep about 2 minutes when the laws started, and the memory guard stopped nothing.

## Ledger watch

OPT-051: not exercised, 13 or more heredoc calls by the owner, none hung or timed out; 0 `deny-stdin-read` and 0 `diagnose-background` fires
OPT-152: not exercised, no *Machine stops* section; the heavy lock was waited on for 0.0 min
OPT-161: not exercised, trigger not met: the full `verify` (call 47) after `test-doc-reads -- --write` (call 45) passed
OPT-195: not exercised, trigger not met: the scratch scripts were edits and one probe of a few sentences, and no long list was sorted by hand
OPT-218: not exercised, trigger not met: call 7 printed the summaries of two pages (17k of carry with a page slice), and call 21 filtered one page's with `grep`
OPT-230: not exercised, the edit of `src/solver-laws/lists.ts` (call 30) only removed two known breaks and added no quote; `page-readers -- --write` ran with the other generators (call 45) and the full `verify` passed
OPT-233: helped, the sweep (4.6 min) and the claims (3.3 min) each ran in a background call of its own (calls 24 and 25) beside the tests and the laws; both were read at call 32, before the full `verify`, and only a comment of the engine changed after they started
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
OPT-219: not exercised, probe matched nothing
OPT-221: not exercised, probe matched nothing
OPT-222: not exercised, probe matched nothing
OPT-223: not exercised, probe matched nothing
OPT-224: not exercised, probe matched nothing
OPT-225: not exercised, probe matched nothing
OPT-226: not exercised, probe matched nothing
OPT-227: not exercised, probe matched nothing
OPT-228: not exercised, probe matched nothing
OPT-229: not exercised, probe matched nothing
OPT-231: not exercised, probe matched nothing
OPT-232: not exercised, probe matched nothing
