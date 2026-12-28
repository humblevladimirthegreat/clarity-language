# Tips from the run of `cache-folders-listed-by-git.md`

**Status:** IDEA, 2026-12-28

## Problem

One phase of 25 minutes, $2.15, 662k weighted tokens, no subagents. No token cause reached 50k.

1. **`read-records` records every test to answer a question about a few (about 14 critical-path minutes).** Phase 1, calls 23 to 25: `npm run full-check -- --check read-records` took 997 s, and the owner had nothing else to do meanwhile. It ran for two items of the Definition of Done: that the check names no file for `procedure-at-edit.test.ts`, and which other tests list the checkout through `scripts/lib/git-files.ts`. Of the 960 tests with a record, the keys of 22 lead to that module (counted for this retro with `testCovers`), and 5 of those have no key, so they always run. Recording the other 17 should take 1 to 3 minutes. The check has no way to say which tests, though `readRecords` in `scripts/lib/full-check-records.ts` can already run on named ones for `--blame`. The open story `cache-unread-marks.md` has the same item for one test, so it is set to pay the same again.

## Sketch

1. **Let `full-check` run `read-records` on some tests** (for Problem 1). Add `--only FILE` to `scripts/full-check.ts`, valid only with `--check read-records`: it records and compares FILE when it is a test, and each test whose key holds FILE when it is a module. `readRecords` has those keys in `held` before it records anything, so the choice is a filter there. Such a run prints its failures and how many tests it compared, and keeps no result in `tmp/logs/full-check.json`, so `--save-passes` can't take it for a pass of the whole check. Say so in the `read-records` bullet of `docs/meta/full-check.md`, with a test in `scripts/lib/full-check-records.test.ts` and one that the kept results are unchanged. Confidence: high for a test, medium for a module, since a record out of date can miss a script that reaches it.
   - **Tier:** unattended
   - **Probe:** `bash /full-check -- --check read-records/`
2. **Name the narrow run where stories are written** (for Problem 1, after sketch 1). Step 3 of *The stories* in `docs/backlog/epics/full-check.md` already asks for "the check's run on the failing cases": add that for `read-records` this is `--check read-records --only FILE`. Change the item of `cache-unread-marks.md` for `src/forms/moved-inventory.test.ts` the same way, if it is still open. Confidence: high.
   - **Tier:** needs-user: it changes an epic's recipe and an open story's Definition of Done

## Open questions

- **Should `--only` take a module, or test files alone?** Test files alone is simpler, but this run also had to find the tests that reach a module, and that was the reason for the full recording. **Recommendation:** both, as in sketch 1 (medium).

## Ledger watch

OPT-051: helped, 1 `diagnose-background` fire (P1, as `read-records` moved to the background after call 23); the owner waited on its output (calls 24 and 25), killed nothing and started no second run; 0 `deny-stdin-read` fires, and no heredoc hung
OPT-152: not exercised, no *Machine stops* section, and the heavy lock was waited on for only 0.2 min
OPT-161: not exercised, trigger not met: the full `verify` passed
OPT-195: not exercised, trigger not met: no list of examples was sorted
OPT-237: helped, `read-records` took 17 min at 4 jobs, beside another story's builds, in place of 52; the least memory available was 8.7 GB, and the check finished with no job stopped
OPT-245: not exercised, the owner recorded its tests itself (calls 22 and 28), and the full `verify` passed
OPT-276: not exercised, the owner let the backgrounded check finish, since it needed the result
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
OPT-259: not exercised, probe matched nothing
OPT-260: not exercised, probe matched nothing
OPT-261: not exercised, probe matched nothing
OPT-262: not exercised, probe matched nothing
OPT-264: not exercised, probe matched nothing
OPT-265: not exercised, probe matched nothing
OPT-266: not exercised, probe matched nothing
OPT-268: not exercised, probe matched nothing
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
