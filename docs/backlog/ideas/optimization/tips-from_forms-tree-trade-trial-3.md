# Tips from forms-tree-trade-trial-3

**Status:** IDEA, 2026-12-26 (retro of `forms-tree-trade-trial-3.md`).
**Related:** [dependency sync](../../../meta/procedures/queues.md#dependency-sync), [`scripts/lib/build-output.ts`](../../../../scripts/lib/build-output.ts), [`scripts/lib/design-search/oracle.ts`](../../../../scripts/lib/design-search/oracle.ts), [`scripts/lib/node-modules-sync.ts`](../../../../scripts/lib/node-modules-sync.ts)

One phase, one owner (`02488ffa`), no subagents: 1.49M weighted tokens, $4.40, 36 minutes. The effort (`high`) fitted: the trade was fixed, and the owner chose only how to trace and sort its failures.

## Problem

1. **Tracing the oracle's failure took a scratch script that failed or misled five times** (P1 calls 36 to 41): **about 80k weighted avoidable** of about 135k (high confidence on the cause, medium on the saving). One script run and the read of `src/forms/drill.ts` that settled it (calls 42 and 43) would have been enough.
   - The oracle printed 5 of its 82 changed cases, each with `got accept gloss error UnknownWordError`, and did not name the word that was unknown.
   - The owner rebuilt the oracle's setup in `tmp/scratch/c.ts` to find it. The later runs repaired the script: the drill context, a filter on the joins, a throw to skip, the candidate's reader, and the file that reader is in.
2. **The build's footer hid ten of 13 failing tests** (P1 calls 48, 50, 52 and 53): **about 70k weighted avoidable** (high confidence on the cause, medium on the saving). One read of the failure blocks, about 25k, should have been enough.
   - `jobFooter` cuts the `test` job's lines at 30, so it showed 3 tests, and `rerun:` lines for 2 of 12 files. Its last line, *89 more in* the log, counts lines and not tests.
   - The owner printed 100 lines of the build log, then listed the failures, then ran two filters over the log, the first of them too wide (3k tokens).
3. **The run started without a package that its lockfile names** (P1 calls 16, 28 to 32, 71 and 72): **about 11 critical-path minutes and 90k weighted avoidable** (high confidence on the cause, medium on the saving). It should have cost the owner nothing.
   - The cause is finding 1 of `tips-from_hygiene-dead-exports-2.md`: `lockDrift` trusts the hidden lockfile, which lists `xstate`, while the main checkout has no such folder. It still had none when this retro ran.
   - **The first build, about 6 minutes.** It got the heavy slot at 18:05:13 UTC and stopped at `tsc` after 27 s. During the repair, a build of `plan-resume` took the slot, so the second build waited 5.0 minutes and ended at 18:16:28. The first would have ended at about 18:10:20. The owner had nothing else to do for most of that time (the gap of 8.9 minutes).
   - **The end of the phase, about 5 minutes.** At call 32 the owner installed the packages in the scratch tree only, though call 28 had shown that the run worktree lacked `xstate` too. So the first `verify -- --changed` (call 71) failed, and the `npm ci` after it waited 2.8 minutes behind a baseline of `plan-resume`, to run for 7 s. At call 32 the slot was free.

Below the threshold:

- Apart from the waits in finding 3, the owner stood still for the heavy slot for only about 1.4 minutes (call 23): the first oracle's wait of 3.3 minutes passed beside the retie.
- The two *Procedure misses* (`conducting.md#a-plan-that-lands` and `#phase-end`, call 70) are about 0.8k tokens together. The owner had cut one of them off itself with `head -60`.

## Sketch

1. **For finding 1:** have the oracle's report (`scripts/lib/design-search/oracle.ts`) count its changed cases by what they got, and for `UnknownWordError` name the unknown words with their counts. The recorded value holds only the error's class, and a change to it would show as a reading change, so the report parses the failing cases again to get the word (`UnknownWordError.raw`). `forms-trade-oracle-compounds.md` adds a test that should catch this kind of failure earlier, which may make this fix unneeded.
   - **Confidence:** medium
   - **Tier:** `opportunity: oracle-failure-traced-by-script, about 80k weighted tokens per run whose oracle fails on a cause it does not name`
2. **For finding 2:** in `jobFooter` (`scripts/lib/build-output.ts`), when the `test` job's lines are cut, print two lines after the cut: how many tests failed in how many files, and one `rerun: npm test -- FILE…` that names every failing file. `parseTestFailures` already gives both. Nothing changes when the lines are not cut, and verify's keys come from the full log. Add a case to `scripts/lib/build-output.test.ts`, and remove the item on this from `docs/backlog/follow-ups.md` (`forms-tree-trade-trial-3`, phase 1).
   - **Confidence:** high
   - **Tier:** `unattended`
   - **Probe:** `phase-owner: bash /build-last\.log/`
3. **For finding 3, the cause:** sketch 1 of `tips-from_hygiene-dead-exports-2.md`, which has `lockDrift` (`scripts/lib/node-modules-sync.ts`) look for each package's folder. This is the third run to pay for it, and the dearest. Until it lands, `node scripts/npm-ci.mjs` in the main checkout stops the cost for new worktrees (already an urgent item in `docs/backlog/follow-ups.md`).
   - **Confidence:** high
   - **Tier:** `needs-user: it changes the check the runner installs packages by, and the sketch already waits in that file`
   - **Probe:** `phase-owner: bash /npm-ci\.mjs/`
4. **For finding 3, the second install:** a warning in `scripts/hooks/procedure-at-edit.mjs`, once per context, on a call that runs `npm-ci.mjs` in a tree under `tmp/scratch/` while the run worktree's own `node_modules` is a link: the run worktree lacks the same package, so install there in the same call. Sketch 3 removes most of the need for it.
   - **Confidence:** medium
   - **Tier:** `deferred: a later retro finds another owner that installed packages in a scratch tree and then failed a check in its run worktree for want of the same package`
   - **Probe:** `phase-owner: bash /tmp\/scratch\/[^\n]*npm-ci\.mjs/`

## Open questions

- **What should the cut footer keep?**
  - (a) The first 30 lines, then the count and one `rerun:` line for every file.
  - (b) Every failing test's name and location, with the assertion texts cut first.
  - **Recommendation:** (a) (medium confidence). It is the smaller change, and the one rerun prints each assertion again.

## Ledger watch

OPT-039: not exercised, trigger not met: the two `git worktree add --detach` calls made scratch trees for the trade at the current commit, and no round-trip runs were compared
OPT-051: not exercised, 0 `deny-stdin-read` and 0 `diagnose-background` fires; about 13 heredoc calls, none hung or timed out
OPT-101: not exercised, no parked handoff; the match is a read of the fourth run's handoff (call 7)
OPT-152: not exercised, no *Machine stops* section; the long lock waits were `plan-resume`'s builds and baselines, and the run's own build
OPT-154: not exercised, no scoped check failed on a lint job: the first `verify -- --changed` (call 71) failed for want of `xstate`, and the second passed in 34 s
OPT-195: not exercised, trigger not met: no list of over 100 examples was sorted by hand
OPT-207: no effect, the warning came once, and calls 56 and 57 still put `;` after `grammar-rows -- --check`; in call 56 the row check failed and the named tests ran on, which the owner wanted, so it cost nothing
OPT-225: no effect, the warning came with the retie; the owner read the retie's last lines, but went to the whole build (call 16) with no test file run first; no failure was one error in most tests, so it cost nothing
OPT-227: helped, both oracles (calls 12 and 45) ran in the background, the first beside the retie; of its 7.0 minutes the owner waited about 1.4, in one foreground call (call 23)
OPT-243: not exercised, trigger not met: no scratch script ran for 3 minutes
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
OPT-161: not exercised, probe matched nothing
OPT-162: not exercised, probe matched nothing
OPT-173: not exercised, probe matched nothing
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
OPT-226: not exercised, probe matched nothing
OPT-228: not exercised, probe matched nothing
OPT-229: not exercised, probe matched nothing
OPT-231: not exercised, probe matched nothing
OPT-232: not exercised, probe matched nothing
OPT-236: not exercised, probe matched nothing
OPT-237: not exercised, probe matched nothing
OPT-238: not exercised, probe matched nothing
OPT-239: not exercised, probe matched nothing
OPT-240: not exercised, probe matched nothing
OPT-241: not exercised, probe matched nothing
OPT-242: not exercised, probe matched nothing
OPT-244: not exercised, probe matched nothing
OPT-245: not exercised, probe matched nothing
OPT-246: not exercised, probe matched nothing
OPT-247: not exercised, probe matched nothing
OPT-248: not exercised, probe matched nothing
