# Tips from the run of `ageben-marked-in-tests.md`

**Status:** IDEA, 2026-12-31 (retro of `ageben-marked-in-tests.md`).

Two phases, no subagents: 5.0M weighted tokens, $15.19, 188 minutes of phases. P1 had three sessions: P1a (`a040078b`, parked on a decision), P1b (`a1ece18c`) and P1c (`abc126f2`, the gate fix). P2 is `ad0db4a4`. Savings are estimates.

## Problem

Token findings:

1. **The gate charged the branch with a failure of its base** (high confidence on the cause).
   - `scripts/backlog-data.test.ts` failed in P1's start baseline, and P1b's full `verify` named it *baseline only*. `main` fixed it in `1f08037a2` at 19:21:57, seconds after P1b's launch.
   - The gate runs a failing test again on `main` and drops it when it fails there too. `main` passed by then, so the failure counted as the branch's, and a fix session started. It took over `main`'s patch, which the rebase before P2 would have brought.
   - The whole of P1c: 211k and about 19 minutes. It should have cost nothing.
2. **P1 read code whole for a few declarations** (high confidence on the cause, medium on the saving).
   - P1a, call 8: `src/forms/retie-source.ts` whole, before it parked without a code change (46k of carry). Call 9: `test-spelling.ts` and its test (21k).
   - P1b, call 11: `src/forms/retie-source.test.ts` whole (60k). Call 14: `scripts/lib/retie-forms.ts` whole (48k), after call 12 had outlined it.
   - About 175k of carry, where outlines and the needed ranges would have cost about 45k: 130k avoidable. P1b's own read of `retie-source.ts` is left out, since C1 moved most of it.
3. **A shell function named as an alias, twice** (high confidence on the cause).
   - P2, calls 49 and 50, defined `g() {…}` and then `gg() {…}`. Both are git aliases in this zsh, so each command stopped at a parse error (*defining function based on alias*). Call 51 worked, with `function showlines`.
   - About 59k for the two calls after the first. The first error should have been enough, at about 28k.

Time findings:

4. **A scoped check of 488 test files ran in one shard** (high confidence on the cause).
   - P1c, call 8 (347 s), ran out of the 2 GB heap. Call 13 passed with `TEST_HEAP_MB=6144` (528 s). The fix prompt asks for this check.
   - 14.6 minutes, where P1b's full `npm test` ran for 4.4 in the default shards: about 10 avoidable. They lie inside finding 1's 19, and come back in any branch that changes many tests.
   - This is the third run with the crash, after `tips-from_event-roots-walking-walks.md` and `tips-from_every-day-and-per-day.md`.
5. **Waits behind other stories on the heavy slot** (high confidence on the cause).
   - P1b's full `verify` waited 1.7 minutes. In P2, the builds of `form-trades` waited 5.5, 5.4, 0.5 and 1.7, and the full `verify` 0.7. The stories ahead included `matcher-compares-verbs-first` and `hygiene-dead-exports-3`.
   - About 15.5 minutes. P2's other wait, 7.2 minutes, was behind its own build and is in finding 7.
6. **The whole of `form-trades` ran twice** (high confidence on the cause, medium on the saving).
   - P2, call 66 (34 minutes, 12 failures), started before call 67 wrote `full-check.md#form-trades`, which the new code cites. That missing section caused 4 of the 12 failures, and it was all that failed in the vowels trade.
   - The other 8 were in the endings trade. Call 78 then ran both trades again (25 minutes), since `--check form-trades` cannot run one.
   - About 11 minutes avoidable: with the section written first, only the endings trade needed a second run.
7. **`npm test` with an empty list of files ran the whole suite** (high confidence).
   - P2, call 41, took its files from a log into the array `F`, which came out empty (it printed 0), and ran `npm test -- $F`. The suite waited 7.2 minutes for the slot behind P2's own traded build, ran for 1.1, and was stopped by its `timeout 500`. Call 42 ran the right files.
   - About 8 minutes avoidable.
8. **451 tests were recorded three at a time** (high confidence on the cause, medium on the saving).
   - P1b, call 51, ran `test-doc-reads -- --write` with its default of 3 jobs, on a machine with 12 cores. It passed the call's time limit, and nothing else ran in the gap of 12.3 minutes.
   - The tool's help gives about 8 minutes for 882 files at 8 jobs, so these should take about 5: about 7 avoidable.

Not findings:

- **P1a's 12 minutes before it parked:** its measurement showed that a Done item could not hold as written, which the user then settled.
- **P2 reading five files P1 had closed** (8k): it fixed faults in most of them.

## Sketch

1. **For finding 1:** in the runner's `src/lib/gate-test-reruns.ts`, a test that fails on the branch and passes on `main` runs once more on the commit the branch forked from. When it fails there too, the gate drops it with a log line (*the base's, fixed on `main` since*). The rebase before the next phase brings the fix, and the merge still runs the `full` check. Confidence: medium.
   - **Tier:** needs-user: it changes what the runner's gate lets through, in an installed package
   - **Probe:** `phase-owner: report /gate.*(?:base|main)/i`
2. **For finding 2:** the open opportunity holds this cause; its fix is a read hook that answers a long read of a code file with its outline. Confidence: medium on the cause, low on the fix.
   - **Tier:** opportunity: owner-reads-code-whole-while-mapping, about 130k weighted tokens per run
3. **For finding 3:** in `scripts/hooks/edit-advice.mjs`, an advisory warning for a Bash command that defines a function with `name() {` where the name is `g` or starts with `g` and has at most three letters: these are git aliases in this zsh, so the definition is a parse error; write `function show_lines {…}` with a longer name. It comes with the first error, so it saves the second try. Its test uses call 49's `g() { grep -n "$1" $2 | cut -c1-700; }`. Confidence: medium.
   - **Tier:** unattended
   - **Probe:** `bash /(?:^|[;\s])g[a-z]{0,2}\(\) *\{/`
4. **For finding 4:** `testJob` in `scripts/lib/changed-scope.ts` sets `TEST_SHARDS` to 1 for any number of files. Above about 100 files, leave it at the default of 4. The optimization epic left this out for rank on 2026-12-26 as `scoped-check-more-shards`; this run raises its cost. Confidence: high on the cause, medium on the number.
   - **Tier:** needs-user: it changes how a check runs, which is on no unattended list
   - **Probe:** `phase-owner: bash /verify -- --(?:changed|since)/`
5. **For finding 5:** the open opportunity holds this cause. Confidence: high on the cause, low on a fix.
   - **Tier:** opportunity: heavy-slot-wait, about 15.5 critical-path minutes per run
6. **For finding 6:** a flag `--trade NAME` on `scripts/full-check.ts`, which goes with `--check form-trades` and runs one trade (`formTrades` in `scripts/lib/full-check-trades.ts` already takes the list). Like `--only`, it keeps no result, so it is no pass of the check. Its help says to commit the docs first, since a trade builds the commit. Confidence: medium.
   - **Tier:** unattended
   - **Probe:** `bash /full-check -- --check form-trades/`
7. **For finding 7:** a deny rule in the project's `hooks.bash` for an `npm test --` whose only file operand is an unquoted variable, which zsh drops when it is empty. Its reason: test the list first, as in `(( $#F )) && npm test -- $F`; a command that holds such a test passes. `deny-stdin-read.mjs` has the same check for `grep` and the other filters. An advisory warning would come too late, with the result. Confidence: medium.
   - **Tier:** needs-user: a new deny hook
   - **Probe:** `bash /npm test -- \$\{?\w+/`
8. **For finding 8:** the `test-doc-reads` warning in `scripts/hooks/edit-advice.mjs` also says: for more than about 100 test files add `--jobs 8` when the machine has the cores and the memory, and run it in the background. Confidence: medium.
   - **Tier:** unattended
   - **Probe:** `phase-owner: bash /test-doc-reads -- --write/`

## Open questions

1. **What should the gate do with a base's failure that `main` has fixed?**
   - (a) Drop it, as sketch 1 says.
   - (b) Rebase onto `main` and run the gate again, before any fix session.
   - **Recommendation:** (a) (medium confidence). It costs one more run of the failing files, where (b) can bring conflicts and a new full check into the gate.

## Ledger watch

OPT-039: not exercised, the worktrees were for trades of form members; no round-trip runs were compared
OPT-154: not exercised, no cluster had a scoped check before its commit, and no full `verify` failed on a lint job
OPT-161: not exercised, trigger not met: no full `verify` failed on a test a recording step had named
OPT-195: not exercised, trigger not met: a script sorted the unmarked texts, and the owner printed samples
OPT-207: no effect, the warning came in P2 at 01:49, and call 62 still piped `npm test` into `tail` and went on with `&&`; `form-trades` started on a commit without the fixes and was stopped at once; call 65 redirected and joined with `&&`
OPT-249: no effect, the traded build's footer gave one `rerun:` line of every failing file; P2 cut it out of `build-last.log` by a pattern that found nothing (call 41), then listed the files with its own script (call 42)
OPT-254: not exercised, `--render --write` ran only inside the traded trees, with no row edit
OPT-261: not exercised, trigger not met: `engine-diff` showed 0 differences
OPT-297: not exercised, no job named as running with no record was looked at
OPT-311: not exercised, trigger not met: no full `verify` failed on stale read-by blocks
OPT-317: not exercised, trigger not met: the long scoped checks (347 s and 528 s) were in the gate fix, after the full `verify`
OPT-323: not exercised, `coverage.test.ts` did not fail
OPT-025: not exercised, probe matched nothing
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
OPT-199: not exercised, probe matched nothing
OPT-200: not exercised, probe matched nothing
OPT-213: not exercised, probe matched nothing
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
OPT-257: not exercised, probe matched nothing
OPT-258: not exercised, probe matched nothing
OPT-260: not exercised, probe matched nothing
OPT-264: not exercised, probe matched nothing
OPT-265: not exercised, probe matched nothing
OPT-266: not exercised, probe matched nothing
OPT-271: not exercised, probe matched nothing
OPT-272: not exercised, probe matched nothing
OPT-277: not exercised, probe matched nothing
OPT-278: not exercised, probe matched nothing
OPT-281: not exercised, probe matched nothing
OPT-282: not exercised, probe matched nothing
OPT-284: not exercised, probe matched nothing
OPT-286: not exercised, probe matched nothing
OPT-293: not exercised, probe matched nothing
OPT-295: not exercised, probe matched nothing
OPT-296: not exercised, probe matched nothing
OPT-299: not exercised, probe matched nothing
OPT-303: not exercised, probe matched nothing
OPT-310: not exercised, probe matched nothing
OPT-312: not exercised, probe matched nothing
OPT-313: not exercised, probe matched nothing
OPT-314: not exercised, probe matched nothing
OPT-315: not exercised, probe matched nothing
OPT-316: not exercised, probe matched nothing
OPT-318: not exercised, probe matched nothing
OPT-319: not exercised, probe matched nothing
OPT-320: not exercised, probe matched nothing
OPT-321: not exercised, probe matched nothing
OPT-322: not exercised, probe matched nothing
