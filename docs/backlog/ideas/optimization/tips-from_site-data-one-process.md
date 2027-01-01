# Tips from the run of `site-data-one-process.md`

**Status:** IDEA, 2027-01-01

One phase, 33 minutes, 828k weighted tokens, $2.69, owner alone. All calls below are the phase 1 owner's.

## Problem

Token finding:

1. **The owner read four code files whole while mapping** (calls 6, 8, 10 and 11, all by `cat` in Bash, before its preflight commit): about 78k weighted tokens of carry, about 55k of it avoidable (medium confidence).
   - The files: `scripts/lib/build-jobs.ts` (22k), `scripts/lib/build-job-cache.ts` (20k), `scripts/lib/doc-reads-preload.cjs` (17k) and `scripts/lib/build-jobs.test.ts` (19k, with a few small reads in the same call).
   - The change needed one row of the job table, and the answer to one question: which reads make a job run again. Outlines, the row, and `recordedReason` and `recordOf` would have cost about 20k.

Time finding:

2. **Old and new publish were timed in turn while other stories ran** (call 29): 8.3 critical-path minutes, 08:15:13 to 08:23:28, for figures the owner could not use.
   - The one-minute load was 9.35 and 9.23 at the start of the two rounds. The new publish took 140.0 s of user CPU in one round and 179.9 s in the other, so one pair showed a gain of 46 s and the other a loss of 3 s.
   - Call 33 then ran three pairs, each started together in two checkouts (the old one a `unit-worktree`), in under 4.8 minutes. They gave the figures of the commit. Done first, they make call 29 unneeded.
   - The owner had done what it was told. The `timed-pairs` warning came at call 28. It advises a simultaneous start only when one checkout holds both sides and they write no file in common, and *in turn* otherwise. Both sides of this pair write `dist/`.

The heavy slot's waits come to 3.4 minutes over two runs, under the bar for a finding.

## Sketch

1. **For finding 1:** the fix the ledger already describes under this key, a read hook that answers a whole read of a code file before the preflight commit with its outline. This run adds that `cat` of two files in one command is the common form (low confidence on the fix).
   **Tier:** `opportunity: owner-reads-code-whole-while-mapping, about 55k weighted tokens`
2. **For finding 2:** in the `timed-pairs` warning of `.runner/node_modules/story-runner/src/hooks/procedure-at-edit.mjs`, replace the *Otherwise* sentence. When the two sides write a file in common, give the old source a checkout of its own (`npm run -s unit-worktree -- add <id>`, then check out the base there) and start both runs of a pair together. Run them in turn only when memory can't hold both, or when a run must have the machine to itself (high confidence on the cause, medium on the wording).
   **Tier:** `needs-user: the file belongs to the runner's own repository; here it sits in the ignored folder .runner/node_modules, so an edit would not reach main`
   **Probe:** `phase-owner: bash /\bTIMEFORMAT=/`

## Open questions

- **Finding 2: where does the advice go?**
  - (a) In the runner's `timed-pairs` warning (sketch 2).
  - (b) In a warning of this project in `scripts/hooks/edit-advice.mjs`, on a timing batch that names `docs:publish` or `npm run build`. The applier could land it unattended.
  - **Recommendation:** (a), medium confidence: with (b) the owner gets two warnings at one call, and the runner's still says *in turn*.

## Ledger watch

OPT-158: helped, the owner ran `test-times -- --alone` on `site-data.test.ts` (call 20: 15.9 s against 5 s) before it added the row (call 30)
OPT-161: not exercised, trigger not met: the recording step (call 24) was followed by a full `verify` that passed
OPT-187: helped, `--alone` said to add a row when no removable part reaches the budget, and the owner added it with no tuning (call 30)
OPT-195: not exercised, no list of examples was sorted; the matches are timing and comparison scripts
OPT-249: not exercised, no build failed; the match is a grep of a passing build's log (call 31)
OPT-258: not exercised, trigger not met: the whole builds (calls 31 and 32) were the full check and a test of what the next build skips, and no design was replaced
OPT-284: not exercised, nobody timed the claims; the match is page text that the edit script quotes (call 24)
OPT-297: not exercised, no `build cache:` line named a job with no record; `docs:publish` ran in the `verify` and was skipped in the next build (call 32)
OPT-311: not exercised, trigger not met: the one full `verify` passed
OPT-319: not exercised, no leaves; the unit worktree held the old source for timing (call 33)
OPT-323: not exercised, `coverage.test.ts` did not fail; the matches name the `english-helper` loader
OPT-324: not exercised, no refill; the owner read its own story's evidence in `S1.md` (call 7)
OPT-327: not exercised, three test files recorded at once (call 24)
OPT-025: not exercised, probe matched nothing
OPT-039: not exercised, probe matched nothing
OPT-040: not exercised, probe matched nothing
OPT-045: not exercised, probe matched nothing
OPT-046: not exercised, probe matched nothing
OPT-066: not exercised, probe matched nothing
OPT-069: not exercised, probe matched nothing
OPT-072: not exercised, probe matched nothing
OPT-073: not exercised, probe matched nothing
OPT-082: not exercised, probe matched nothing
OPT-086: not exercised, probe matched nothing
OPT-087: not exercised, probe matched nothing
OPT-088: not exercised, probe matched nothing
OPT-090: not exercised, probe matched nothing
OPT-099: not exercised, probe matched nothing
OPT-107: not exercised, probe matched nothing
OPT-108: not exercised, probe matched nothing
OPT-124: not exercised, probe matched nothing
OPT-125: not exercised, probe matched nothing
OPT-129: not exercised, probe matched nothing
OPT-131: not exercised, probe matched nothing
OPT-137: not exercised, probe matched nothing
OPT-143: not exercised, probe matched nothing
OPT-145: not exercised, probe matched nothing
OPT-153: not exercised, probe matched nothing
OPT-154: not exercised, probe matched nothing
OPT-162: not exercised, probe matched nothing
OPT-173: not exercised, probe matched nothing
OPT-176: not exercised, probe matched nothing
OPT-179: not exercised, probe matched nothing
OPT-180: not exercised, probe matched nothing
OPT-182: not exercised, probe matched nothing
OPT-183: not exercised, probe matched nothing
OPT-186: not exercised, probe matched nothing
OPT-199: not exercised, probe matched nothing
OPT-200: not exercised, probe matched nothing
OPT-207: not exercised, probe matched nothing
OPT-217: not exercised, probe matched nothing
OPT-218: not exercised, probe matched nothing
OPT-222: not exercised, probe matched nothing
OPT-224: not exercised, probe matched nothing
OPT-226: not exercised, probe matched nothing
OPT-229: not exercised, probe matched nothing
OPT-231: not exercised, probe matched nothing
OPT-239: not exercised, probe matched nothing
OPT-240: not exercised, probe matched nothing
OPT-244: not exercised, probe matched nothing
OPT-252: not exercised, probe matched nothing
OPT-254: not exercised, probe matched nothing
OPT-257: not exercised, probe matched nothing
OPT-261: not exercised, probe matched nothing
OPT-264: not exercised, probe matched nothing
OPT-265: not exercised, probe matched nothing
OPT-266: not exercised, probe matched nothing
OPT-271: not exercised, probe matched nothing
OPT-272: not exercised, probe matched nothing
OPT-277: not exercised, probe matched nothing
OPT-278: not exercised, probe matched nothing
OPT-281: not exercised, probe matched nothing
OPT-282: not exercised, probe matched nothing
OPT-286: not exercised, probe matched nothing
OPT-293: not exercised, probe matched nothing
OPT-295: not exercised, probe matched nothing
OPT-296: not exercised, probe matched nothing
OPT-299: not exercised, probe matched nothing
OPT-303: not exercised, probe matched nothing
OPT-310: not exercised, probe matched nothing
OPT-313: not exercised, probe matched nothing
OPT-315: not exercised, probe matched nothing
OPT-316: not exercised, probe matched nothing
OPT-317: not exercised, probe matched nothing
OPT-320: not exercised, probe matched nothing
OPT-321: not exercised, probe matched nothing
OPT-322: not exercised, probe matched nothing
OPT-325: not exercised, probe matched nothing
OPT-326: not exercised, probe matched nothing
OPT-328: not exercised, probe matched nothing
OPT-329: not exercised, probe matched nothing
OPT-330: not exercised, probe matched nothing
OPT-331: not exercised, probe matched nothing
OPT-332: not exercised, probe matched nothing
OPT-333: not exercised, probe matched nothing
