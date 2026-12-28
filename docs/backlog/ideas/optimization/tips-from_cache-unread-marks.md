# Tips from the run of `cache-unread-marks.md`

**Status:** IDEA, 2026-12-28

## Problem

One phase of 36 minutes, $2.51, 771k weighted tokens, no subagents. No token cause reached 50k.

1. **The whole `read-records` check ran to answer a question about one test (about 19 critical-path minutes).** Phase 1, calls 30 and 31: `npm run full-check -- --check read-records` took 19:57 (1,197 s), first in the foreground until its 600 s timeout moved it, then behind a loop that polled its output. The owner did nothing else meanwhile. The item of the Definition of Done is that the check names no file for `src/forms/moved-inventory.test.ts`. With `--only` that is seconds: the same owner's `--only` run on another test (call 36) took 1 s.
   - **Not a missing tool.** `--only` (`OPT-295`) was in this worktree, and the help that names it was in the result of call 29, just before. The item gave the command with no `--only`, and the owner ran it as written.
   - **What the whole run gave.** It found three files missing for `runner/src/hooks/deny-merge-main.test.ts`, a fault older than the branch, now an urgent follow-up. The next refill of `full-check.md` would have found it too, since it runs every check.
   - **Second run with this cause:** `cache-folders-listed-by-git` paid 997 s for it. Its tips file foresaw this one, but its sketch 2 (the story's wording) waits for the user, and the story ran first.

## Sketch

1. **Say it before the check is started** (for Problem 1). Add a warning `read-records-only` to `WARNINGS` in `scripts/hooks/edit-advice.mjs`, with a case in `scripts/hooks/edit-advice.test.ts`. It should come before the run, since a hook's context arrives with the call's result, here 10 minutes late (`solver-long-checks` in that file is timed early for the same reason). So give it on an edit of `scripts/lib/test-cache.ts`, `scripts/lib/test-imports.ts`, `scripts/lib/doc-reads.ts`, `scripts/test-doc-reads.ts` or `scripts/lib/full-check-records.ts`, or on a call that runs `full-check -- --help`, whichever is first. Text, roughly: *read-records-only: an item of the Definition of Done that asks what `read-records` says of one test is met by `npm run full-check -- --check read-records --only TEST`, in seconds, also when the item gives the command without `--only`. The whole check takes about 20 minutes, and the refill of its epic runs it.* Confidence: medium, since this owner had read the help and still ran the whole check.
   - **Tier:** unattended
   - **Probe:** `phase-owner: bash /full-check -- --check read-records/`

The cause's other half is the story's wording. Sketch 2 of `tips-from_cache-folders-listed-by-git.md` covers it for the refill's recipe, and this run is a second reason to take it. Its part about `cache-unread-marks.md` is now moot.

## Open questions

- **Should a story that changes how a test's key is made run the whole check?** This one took names out of keys (paths in a quoted note's backticks), so a gap could have opened in any test, not only the one its item names.
  - Leave it to the refill, as `docs/meta/full-check.md` says: a gap then waits until the next refill.
  - Let the item ask for it in so many words, and start it in the background as soon as the code is final.

  **Recommendation:** leave it to the refill unless the item asks for every test. Confidence: medium.

## Ledger watch

OPT-051: no effect, 1 `diagnose-background` fire (call 30, `read-records` past its 600 s timeout), then one loop that polled the output file (call 31, 22k); 0 `deny-stdin-read` fires, and no heredoc call hung
OPT-152: not exercised, no *Machine stops* section, and the 10.8 and 9.2 minute gaps are the `read-records` run
OPT-161: not exercised, no test failed while recorded (call 28), and the full `verify` passed
OPT-186: not exercised, the match is a grep for `createRequire`; no copied checkout was built
OPT-195: not exercised, the scratch scripts counted tests and merges, and no long list of examples was sorted by hand
OPT-237: helped, `read-records` at 4 jobs took 20 min for 960 tests at a load of about 10 to 13, against 49 min for 853 tests before; it ran to its end and no test failed while recorded
OPT-245: not exercised, the owner recorded its two edited tests (call 28) with no scoped check before, and no gate refused the phase
OPT-259: not exercised, the match is a commit message; the one direct recording named its two files
OPT-268: not exercised, the second run of `marks-cost.ts` (call 27) measured changed code
OPT-276: not exercised, the owner let the moved call finish, since it wanted the result
OPT-295: no effect, the whole check ran for 20 min for an item about one test (call 30), with `--only` in the help just read (call 29); a later `--only` run (call 36) took 1 s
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
OPT-154: not exercised, probe matched nothing
OPT-158: not exercised, probe matched nothing
OPT-162: not exercised, probe matched nothing
OPT-173: not exercised, probe matched nothing
OPT-176: not exercised, probe matched nothing
OPT-179: not exercised, probe matched nothing
OPT-180: not exercised, probe matched nothing
OPT-182: not exercised, probe matched nothing
OPT-183: not exercised, probe matched nothing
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
OPT-222: not exercised, probe matched nothing
OPT-223: not exercised, probe matched nothing
OPT-224: not exercised, probe matched nothing
OPT-226: not exercised, probe matched nothing
OPT-229: not exercised, probe matched nothing
OPT-231: not exercised, probe matched nothing
OPT-239: not exercised, probe matched nothing
OPT-240: not exercised, probe matched nothing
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
OPT-260: not exercised, probe matched nothing
OPT-261: not exercised, probe matched nothing
OPT-262: not exercised, probe matched nothing
OPT-264: not exercised, probe matched nothing
OPT-265: not exercised, probe matched nothing
OPT-266: not exercised, probe matched nothing
OPT-269: not exercised, probe matched nothing
OPT-271: not exercised, probe matched nothing
OPT-272: not exercised, probe matched nothing
OPT-273: not exercised, probe matched nothing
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
OPT-285: not exercised, probe matched nothing
OPT-286: not exercised, probe matched nothing
OPT-287: not exercised, probe matched nothing
OPT-288: not exercised, probe matched nothing
OPT-289: not exercised, probe matched nothing
OPT-290: not exercised, probe matched nothing
OPT-291: not exercised, probe matched nothing
OPT-292: not exercised, probe matched nothing
OPT-293: not exercised, probe matched nothing
OPT-294: not exercised, probe matched nothing
