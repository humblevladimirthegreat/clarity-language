# Tips from the run of every-day-and-per-day

**Status:** IDEA, 2026-12-26

The run took two phases and one style editor: $12.45, 4.2M weighted tokens, 74 minutes of phase time. Effort `xhigh` fits: it added a grammar row with its solver reading and settled decisions of its own.

## Problem

Token findings:

1. **The phase 1 owner read rows and pages wider than it used while mapping** (medium confidence on the amount).
   - Calls 13, 14 and 16 printed most of `src/grammar/restrictors/core.ts` (58k of carry), where the row ids and one sample row would have done.
   - Calls 20 and 21 read the sections of `number-roles.md`, `say-amounts.md` and `say-tense.md` that clusters C4 and C5 edit (41k of carry). Phase 2 built both clusters and read those sections again (its calls 5, 6 and 34).
   - About 100k spent, about 70k of it avoidable.
2. **A background check stopped early and reported success** (high confidence).
   - Phase 2's call 33 joined `npm test`, `grammar-rows -- --check` and `verify -- --changed` with `&&`, then ended with `; tail -5 tmp/scratch/t.log`. The row check failed and the verify never started, but the call ended with code 0 and printed only the passing tests.
   - The owner looked for the missing verify in calls 43 and 44. Call 45 printed the end of the row check's log, whose finding is at the top, so call 46 ran the check again. Calls 43, 44 and 46 cost 69k, all avoidable with the exit code printed and the top of the log read.

Time findings:

3. **Scoped verifies failed on checks that take seconds** (high confidence on phase 2, medium on phase 1). About 9.6 minutes over two runs.
   - Phase 2, call 49 (296 s): it failed only on `lint table sources` (a new table with no marker) and on `lint ageben`'s core-vocabulary check (*day* used in a drill before the page that introduces it).
   - Phase 1, call 85 (282 s): it failed on the same two lints, and on `src/interpret/coverage.test.ts`, so the lints alone would not have saved it. No edit-time warning names that test, which runs in 1.4 s.
   - Phase 2 had run `lint:ageben -- <pages>` twice before its verify (calls 30 and 32), as the `grammar-markdown` warning says. With pages named, the lint skips the core-vocabulary, drill-coverage and checkpoint checks and does not say so. The whole lint took 2 s in the finished tree, and `lint:table-sources` 0.5 s. The warning does not name the second.
4. **A scoped check of 217 test files ran out of heap** (high confidence on the crash, medium on the cause).
   - Phase 1, call 87 (274 s): shard 1 of 2 reached its 2 GB heap limit after 224 s and gave no result for its files. The owner looked for the cause in calls 88 to 90 (71k), then committed on named tests.
   - About 4.6 minutes and 71k avoidable. `tips-from_event-roots-walking-walks.md` has the same crash as its finding 5.

Not findings: phase 1's 3.6 minutes on the heavy lock (under 5), and the four closed files phase 2 read again (7k), two of them to fix a fault in them.

## Sketch

1. **For finding 1:** the open opportunity already holds this cause, and its fix is a read hook that answers a long read of a code file with its outline.
   - **Confidence:** medium on the cause, low on the fix
   - **Tier:** `opportunity: owner-reads-code-whole-while-mapping, about 70k weighted tokens per run`
2. **For finding 2:** in `runner/src/hooks/procedure-at-edit.mjs`, the `check-then-verify` warning also says: put `echo "exit $?"` right after the last check, before any `tail`, since a trailing command makes a stopped chain end with code 0; and read a failed row check's log from its top. The warning had reached this owner at call 30, and call 33 followed the part on `&&`.
   - **Confidence:** high on the cause, medium on the fix
   - **Tier:** `unattended`
   - **Probe:** `phase-owner: bash /&& npm run (?:-s )?verify -- --changed[^;\n]*; *(?:tail|cat|head|grep)/`
3. **For finding 3:** two warnings in `runner/src/hooks/procedure-at-edit.mjs`.
   - `grammar-markdown`: replace `npm run -s lint:ageben -- <pages>` with the whole `npm run -s lint:ageben`, saying that a run on named pages skips the core-vocabulary and drill-coverage checks, and add `npm run -s lint:table-sources` after a new table. Time the whole lint just after a page edit first, since the 2 s may come from a cache.
   - `interpret-tests`: add `src/interpret/coverage.test.ts` to the tests it names.
   - **Confidence:** high on the cause, medium on the saving
   - **Tier:** `unattended`
   - **Probe:** `phase-owner: bash /lint:ageben|lint:table-sources|coverage\.test\.ts/`
4. **For finding 4:** `testJob` in `scripts/lib/changed-scope.ts` sets `TEST_SHARDS` to 1 for any number of files. Set it by the number of files, as sketch 5 of `tips-from_event-roots-walking-walks.md` says. This run lowers the known limit: 217 files selected were too many, where that run had 376.
   - **Confidence:** high on the cause, medium on the number
   - **Tier:** `needs-user: it changes how a check runs, which is on no unattended list`
   - **Probe:** `phase-owner: bash /verify -- --changed/`

## Open questions

1. **From how many files should a scoped check use more shards?**
   - (a) 100, the guess of the earlier tips file.
   - (b) A number measured with `npm test -- --memory`.
   - **Recommendation:** (a) now, corrected by (b) later (medium confidence). Both crashes were well above 100, and more shards cost only memory while the check runs.

## Ledger watch

OPT-051: not exercised, no `deny-stdin-read` or `diagnose-background` fire, and no heredoc call ran to its timeout
OPT-107: not exercised, no wave of leaves; phase 1's owner raised `TABLE_ROWS` once, for its own row
OPT-152: not exercised, the pack has no *Machine stops* section, and each long gap had a check running in it
OPT-153: not exercised, no foreign-word fence was written; `lint-md-balance.mjs` ran twice, for seconds
OPT-154: no effect, neither owner ran `--lints`, and phase 2's scoped check (call 49, 296 s) failed only on two lint jobs
OPT-161: not exercised, both full verifies passed
OPT-173: not exercised, no question with *we* was probed or tested; the probe matched a test's asker
OPT-195: not exercised, no list of over 100 examples was sorted by hand
OPT-196: not exercised, no full verify was sent in the same message as a commit
OPT-207: helped, after the warning phase 1's call 87 and phase 2's calls 33, 49 and 55 joined their checks with `&&`, and in call 33 the failed row check stopped the verify; its lost exit code is finding 2
OPT-228: not exercised, phase 1 passed the threshold (301k) finishing C1 and C2, but their files (72k by `outline --cluster`, times `CLUSTER_FACTOR`) had not fitted the room left at 144k
OPT-232: helped, phase 2 ran `solver-laws -- --law same differ --sentences` on its new pairs before the commit (call 30, 24 s, no new break)
OPT-236: helped, both phases ran the sweep and the claims in the background beside other work (P1 call 93, P2 calls 36 and 37); phase 2 read all before its full verify, phase 1 read the claims only after it (call 104), with 0 failures
OPT-238: helped, phase 1 edited `src/parse/` and ran the `translate*` tests before its first scoped verify (call 73), and no full verify failed on one
OPT-245: not exercised, both owners recorded their changed tests before the scoped check, and the two unrecorded files it named were not the story's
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
OPT-158: not exercised, probe matched nothing
OPT-162: not exercised, probe matched nothing
OPT-176: not exercised, probe matched nothing
OPT-179: not exercised, probe matched nothing
OPT-180: not exercised, probe matched nothing
OPT-182: not exercised, probe matched nothing
OPT-183: not exercised, probe matched nothing
OPT-185: not exercised, probe matched nothing
OPT-186: not exercised, probe matched nothing
OPT-187: not exercised, probe matched nothing
OPT-190: not exercised, probe matched nothing
OPT-197: not exercised, probe matched nothing
OPT-198: not exercised, probe matched nothing
OPT-199: not exercised, probe matched nothing
OPT-200: not exercised, probe matched nothing
OPT-203: not exercised, probe matched nothing
OPT-205: not exercised, probe matched nothing
OPT-206: not exercised, probe matched nothing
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
OPT-231: not exercised, probe matched nothing
OPT-237: not exercised, probe matched nothing
OPT-239: not exercised, probe matched nothing
OPT-240: not exercised, probe matched nothing
OPT-241: not exercised, probe matched nothing
OPT-242: not exercised, probe matched nothing
OPT-243: not exercised, probe matched nothing
OPT-244: not exercised, probe matched nothing
