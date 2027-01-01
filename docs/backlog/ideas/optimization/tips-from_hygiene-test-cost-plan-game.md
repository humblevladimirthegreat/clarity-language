# Tips from hygiene-test-cost-plan-game

**Status:** IDEA, 2027-01-01 (retro of `hygiene-test-cost-plan-game.md`).
**Related:** [the full check](../../../meta/full-check.md), [testing](../../../meta/testing.md), [`edit-advice.mjs`](../../../../scripts/hooks/edit-advice.mjs)

Two phases, no subagents: 3.2M weighted tokens, $9.42, 63 minutes. The effort (`high`) fitted: the owners chose how to make each test cheaper, and no decision or phase was redone. Savings are estimates.

## Problem

Token findings:

1. **P1 read the test files of later clusters whole while mapping** (high confidence). About 75k weighted tokens was avoidable.
   - Calls 11, 21 and 22 printed the two plan-command test files, `descriptions.test.ts`, `quest-model.test.ts` and most of `application.test.ts`, all files its own map gave to C2 and C3. With `driver.test.ts` they carried about 88k. An outline of each, about 10k in all, would have done for the map.
   - P2 read them again (calls 7, 8, 25 and 26), as it had to before it edited them.
2. **P2 made `quest-model.ts` faster, then found that its slow test was not needed** (high confidence on the cause, medium on the amount). About 75k weighted tokens and 2 minutes were avoidable.
   - Calls 36 and 37 profiled and changed the model. Call 38 then read `src/game/lint.ts`, where `lint game` runs the same reachability check in every build. Call 39 undid the change, and the test was deleted.
   - One `grep` for the callers of `checkReachability`, before the profile, would have shown it.
3. **Both phases wrote their own readers of a CPU profile** (high confidence on the cause, medium on the amount). About 70k weighted tokens was avoidable.
   - P1 wrote `prof.mjs`, `anon.mjs` and `tree.mjs` (calls 24, 30 and 35, with a repair in 36), and P2 wrote `cpu.py` (call 27), which does what `prof.mjs` did.
   - One error in call 30 printed about 5k tokens of a profile, which carried 28k.

Time findings:

4. **Full runs were used to time a few test files** (medium confidence). About 7.5 critical-path minutes were avoidable.
   - P1 call 9 ran the whole suite with `--no-cache`, then the hygiene check, to time ten files: 5.5 minutes with nothing beside it. `npm test -- --times` on the ten files should take about a minute.
   - P2 call 53 ran a second full `verify` (2.7 minutes with its lints), since two tests took 0.6 s and 0.5 s in the first. Call 22 had already timed one of them at 935 ms alone. The owner changed its file after that and did not time its tests again before the `verify`.
5. **P1's full `verify` failed on a missing entry for the new full check** (high confidence). About 6 critical-path minutes and 90k weighted tokens were avoidable.
   - C1 added `trial-copies` to `CHECKS` in `scripts/full-check.ts`, but not to `scripts/lib/full-check-passes.json`. The cluster's own tests (call 59) took in `full-check-output.test.ts` and not `full-check-run.test.ts`, which holds the two together and takes under a second.
   - After the fix, call 64 ran that test and `verify -- --changed` (66 s), and call 67 ran `verify -- --since main` (209 s, and 48 s waiting for memory) over 55 test files that the failed `verify` had just run.

Not findings: the three closed files P2 read (4k tokens), all of which it had to edit for its own full check; and C3's growth ratio of 14.2, which is high because P2 read C3's files during C2 (calls 25 and 26).

## Sketch

1. **For finding 1:** the fix the ledger already describes for this cause.
   - **Confidence:** low on the fix
   - **Tier:** `opportunity: owner-reads-code-whole-while-mapping, about 75k weighted tokens`
2. **For finding 2:** in `.runner/agents/phase-owner.md`, a sentence: before you profile or speed up what a slow test calls, `grep` for its other callers, since a lint of the build may run the same check, and then the test can go.
   - **Confidence:** medium
   - **Tier:** `deferred: a later retro finds another owner that sped up code for a slow test which a lint or another test already repeats`
   - **Probe:** `phase-owner: bash /--cpu-prof/`
3. **For finding 3:** the script the ledger already describes, `scripts/cpu-profile.mjs`. Phase owners need it as well as the scouts, so the *Budget* line of `docs/meta/testing.md` should name it too. It should cut each printed line at about 200 characters.
   - **Confidence:** medium
   - **Tier:** `opportunity: scratch-cpu-profile-harness, about 70k weighted tokens`
4. **For finding 4:** a warning in `scripts/hooks/edit-advice.mjs`, shown once, when a command runs `npm test -- --no-cache` with no file: to time files you can name, run `npm test -- --times FILE…`, and run it again after your last edit of them, before the full `verify`; a test near 0.5 s there can pass it in a full run. Its test uses the command of P1 call 9.
   - **Confidence:** medium
   - **Tier:** `unattended`
   - **Probe:** `phase-owner: bash /npm test -- --no-cache/` or `phase-owner: bash /npm test -- --times/`
5. **For finding 5:** a warning in `scripts/hooks/edit-advice.mjs` on an edit of `scripts/full-check.ts`: a new check in `CHECKS` also needs its name, with `null`, in `scripts/lib/full-check-passes.json`; run `npm test -- scripts/lib/full-check-run.test.ts` before the full `verify`. The root-cause idea `one-every-case-check.md` would remove this edit for test files that leave cases out, but not for other new checks.
   - **Confidence:** high
   - **Tier:** `unattended`
   - **Probe:** `phase-owner: edit scripts/full-check.ts`

## Open questions

- **Where should finding 4's fix go?** The warning reaches only an owner that types `--no-cache`. The other choice is for `npm test -- --times` to mark each test over about 0.35 s, which would also have helped P2, but changes what the command prints. **Recommendation:** the warning first (medium confidence).

## Ledger watch

- OPT-072: helped, P1 timed single tests with `npm test -- --times` (calls 58 and 60 among others), and neither phase piped a spec reporter through `npm test`; P2 calls 28 and 34 ran test files under `node` or `tsx` and grepped their times
- OPT-073: helped, P2 timed old against new with `test-times -- --compare` (calls 15, 22 and 29), with no old copy made by hand and none left in the tree
- OPT-154: not exercised, the owners ran the lints by name before their scoped checks, and no scoped check failed on a lint; the one `--changed --lints` (P2 call 55, 6 s) was on a backlog-only commit
- OPT-158: not exercised, `hygiene -- --check test-cost` had already given each file's seconds alone; the one `--alone` run (P2 call 22) was of `scripts/plan.test.ts`, not a file of the story
- OPT-161: not exercised, trigger not met: the full `verify` that failed (P1 call 61) failed on a test no recording step had named
- OPT-187: not exercised, the one file timed with `--alone` was neither tuned nor given a row
- OPT-195: not exercised, trigger not met: no list of examples was sorted; the probe matched other scratch scripts
- OPT-240: not exercised, trigger not met: the profiles were of slow tests, and no change was judged by a build
- OPT-311: not exercised, trigger not met: no full `verify` failed on stale read-by blocks
- OPT-317: not exercised, trigger not met: the longest scoped check took 209 s and came after the full `verify`
- OPT-327: not exercised, at most 5 test files recorded at once
- OPT-331: helped, both phases ran the two lints before each `verify` that followed a test edit (P1 call 59; P2 calls 24, 47, 48 and 53), and no `verify` failed on either
- OPT-025: not exercised, probe matched nothing
- OPT-039: not exercised, probe matched nothing
- OPT-040: not exercised, probe matched nothing
- OPT-045: not exercised, probe matched nothing
- OPT-046: not exercised, probe matched nothing
- OPT-066: not exercised, probe matched nothing
- OPT-069: not exercised, probe matched nothing
- OPT-082: not exercised, probe matched nothing
- OPT-086: not exercised, probe matched nothing
- OPT-087: not exercised, probe matched nothing
- OPT-088: not exercised, probe matched nothing
- OPT-090: not exercised, probe matched nothing
- OPT-099: not exercised, probe matched nothing
- OPT-107: not exercised, probe matched nothing
- OPT-108: not exercised, probe matched nothing
- OPT-124: not exercised, probe matched nothing
- OPT-125: not exercised, probe matched nothing
- OPT-129: not exercised, probe matched nothing
- OPT-131: not exercised, probe matched nothing
- OPT-137: not exercised, probe matched nothing
- OPT-143: not exercised, probe matched nothing
- OPT-145: not exercised, probe matched nothing
- OPT-153: not exercised, probe matched nothing
- OPT-162: not exercised, probe matched nothing
- OPT-173: not exercised, probe matched nothing
- OPT-176: not exercised, probe matched nothing
- OPT-179: not exercised, probe matched nothing
- OPT-180: not exercised, probe matched nothing
- OPT-182: not exercised, probe matched nothing
- OPT-183: not exercised, probe matched nothing
- OPT-186: not exercised, probe matched nothing
- OPT-199: not exercised, probe matched nothing
- OPT-200: not exercised, probe matched nothing
- OPT-207: not exercised, probe matched nothing
- OPT-217: not exercised, probe matched nothing
- OPT-218: not exercised, probe matched nothing
- OPT-222: not exercised, probe matched nothing
- OPT-224: not exercised, probe matched nothing
- OPT-226: not exercised, probe matched nothing
- OPT-229: not exercised, probe matched nothing
- OPT-231: not exercised, probe matched nothing
- OPT-239: not exercised, probe matched nothing
- OPT-244: not exercised, probe matched nothing
- OPT-249: not exercised, probe matched nothing
- OPT-252: not exercised, probe matched nothing
- OPT-254: not exercised, probe matched nothing
- OPT-257: not exercised, probe matched nothing
- OPT-258: not exercised, probe matched nothing
- OPT-261: not exercised, probe matched nothing
- OPT-264: not exercised, probe matched nothing
- OPT-265: not exercised, probe matched nothing
- OPT-266: not exercised, probe matched nothing
- OPT-271: not exercised, probe matched nothing
- OPT-272: not exercised, probe matched nothing
- OPT-277: not exercised, probe matched nothing
- OPT-278: not exercised, probe matched nothing
- OPT-281: not exercised, probe matched nothing
- OPT-282: not exercised, probe matched nothing
- OPT-284: not exercised, probe matched nothing
- OPT-286: not exercised, probe matched nothing
- OPT-293: not exercised, probe matched nothing
- OPT-295: not exercised, probe matched nothing
- OPT-296: not exercised, probe matched nothing
- OPT-297: not exercised, probe matched nothing
- OPT-299: not exercised, probe matched nothing
- OPT-303: not exercised, probe matched nothing
- OPT-310: not exercised, probe matched nothing
- OPT-313: not exercised, probe matched nothing
- OPT-315: not exercised, probe matched nothing
- OPT-316: not exercised, probe matched nothing
- OPT-319: not exercised, probe matched nothing
- OPT-320: not exercised, probe matched nothing
- OPT-321: not exercised, probe matched nothing
- OPT-322: not exercised, probe matched nothing
- OPT-323: not exercised, probe matched nothing
- OPT-324: not exercised, probe matched nothing
- OPT-325: not exercised, probe matched nothing
- OPT-326: not exercised, probe matched nothing
- OPT-328: not exercised, probe matched nothing
- OPT-329: not exercised, probe matched nothing
- OPT-330: not exercised, probe matched nothing
- OPT-332: not exercised, probe matched nothing
