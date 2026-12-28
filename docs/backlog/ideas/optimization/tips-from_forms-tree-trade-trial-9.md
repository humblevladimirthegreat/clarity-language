# Tips from forms-tree-trade-trial-9

**Status:** IDEA, 2026-12-28 (retro of `forms-tree-trade-trial-9.md`).
**Related:** [the memory guard](../../../../runner/src/lib/mem-guard.mjs), [the build](../../../../scripts/build.mjs), [its job table](../../../../scripts/lib/build-jobs.ts), [the retie](../../../../scripts/retie-docs.ts)

One phase, no subagents, in a cloud session of 16 GB: 1.6M weighted tokens, $4.89, 62 minutes. The effort (`high`) fitted: the steps were settled, and the owner had to judge each failure and each word the retie left. The retro pack failed (the clone has no backlog store), so the figures come from `token-report -- --session`. Savings are estimates.

## Problem

Token findings:

1. **The owner wrote the scan for left words by hand** (high confidence on the cost, medium on the saving). About 500k weighted tokens went to it, of which a tool would have saved about 200k.
   - The story describes four passes over the retie's commit, and no tool does them. Call 24 wrote `scan.py` (5,000 characters), call 25 corrected it, and calls 35, 48 and 57 wrote more scripts, two of them on top of it.
   - Calls 23, 26, 29, 44 and 45 printed about 29k tokens of candidates, most of them no gap, and the later calls carried them.
   - The scan still counts by its author's rules: it found 106 lines where the tenth run counted 8, and those looked up stood in the tenth run's tree too. So the two counts do not compare.
   - The next trial, `forms-tree-trade-trial-10`, asks for the same passes. Whether earlier trials each wrote their own script was not checked.

Time findings:

2. **The build does not fit a 16 GB machine, and has no setting that makes it fit** (high confidence on the cause, low on the minutes). About 10 critical-path minutes and 170k weighted tokens, beside finding 3.
   - The memory guard stopped `npm run build` at 9.5 GB, over its limit of 9.4 GB (60% of the machine), at 20:47:31, and again at 20:49:57 with `BUILD_SKIP_TEST=1`. `runBuildJobs` starts every job but `test` at once.
   - Calls 36 to 43 and 50 to 53 looked for a setting, stopped a build with `TEST_SHARDS=2` in it, and wrote a script that ran the 11 jobs left one at a time: 22 minutes, 6.6 of them for `test`, which alone fits (8.5 GB). A build that holds a few jobs at once should take about 16 minutes from the start, by these jobs' times.
3. **A wait went on for 9 minutes after its build had been stopped** (high confidence; the overwriting was reproduced with a small script). About 9.1 critical-path minutes, where nothing was needed.
   - Call 43 ran `npm run build > ../build1.log 2>&1; echo "exit $?" >> ../build1.log; tail …` in the background, and call 49 waited for a last line that starts with `exit`, for at most 590 s. The guard stopped the build 41 s into that wait, and the wait ran to its limit.
   - The guard kills the job first and writes its report after. The shell is no member of the job, so it appended its `exit` line at once; the report then went to the place where the `>` file stood, over that line. Neither build log holds an `exit` line.
   - The closing `tail` also made the completion notice say *exit code 0* for both stopped builds.
4. **Two checks of one tree, one after the other** (high confidence). About 5 critical-path minutes, where nothing was needed.
   - Call 68 ran `verify -- --changed` (297 s), which the story's Definition of Done names. Call 69 committed that tree and ran `verify -- --since main` (319 s). Both ran 5 test files and no page, for a change to backlog files only, and both passed.

Not findings: the 5.6 minutes of `grammar-rows -- --confirm-claims` in call 19, which the story asks for and most of which was not looked into; and the reads of the procedure pages at the start.

## Sketch

1. **For finding 1:** add a mode to `scripts/retie-docs.ts`, `--forms MAP --scan BASE..REV --log FILE`, that does the four passes of `forms-tree-trade-trial-10.md` (*Read what fails nothing, too*) and leaves out what a `review` line names. It prints the count by kind and folder, and saves the lines to `tmp/logs/`. Add the kinds that story lists as missed: CSV cells that are no form, IPA and syllable hints, `-nx`, an ending after a payload, patterns and templates in tests. The story then names the command in place of the passes, and counts compare from run to run.
   - **Confidence:** medium
   - **Tier:** `needs-user: a new mode of well over 80 lines, which may read the forms code under src/`
   - **Probe:** `phase-owner: bash /retie-docs -- --forms/`
2. **For finding 2:** add an env var `BUILD_JOBS_AT_ONCE=N` to `scripts/build.mjs`, which `runBuildJobs` in `scripts/lib/build-jobs.ts` keeps to for every job but `test`; without it nothing changes. A job with `after` still waits for the job it names. Describe it in `--help`, where this owner looked (call 37), with the guard's limit as the reason to set it, and cover it in the job table's test. Try N = 3 on a 16 GB machine first: no run has measured which N fits. Then the *On a small machine* paragraph of `forms-tree-trade-trial-10.md` names the variable.
   - **Confidence:** medium
   - **Tier:** `unattended`
   - **Probe:** `bash /BUILD_JOBS_AT_ONCE/` or `report /memory guard|mem-guard/i`
3. **For finding 3, the cause:** in `runner/src/lib/mem-guard.mjs`, split `stopJob` into its two passes, and when stderr is a regular file write the report between them, after the job is frozen and before it is killed. The shell's own line then comes last. When stderr is a pipe, keep today's order, since a frozen reader could block the write. A test runs a guarded job with `> FILE`, appends an exit line, and expects both the report and that line, the line last.
   - **Confidence:** medium
   - **Tier:** `needs-user: it changes how the memory guard stops a job, which is no kind on the unattended list`
   - **Probe:** `report /memory guard|mem-guard/i`
4. **For finding 3, until then:** add an advisory `exit-line` warning to `scripts/hooks/edit-advice.mjs`, on a full `npm run build`, `npm test` or `verify` that is redirected with `>` and followed by an `echo` of `$?` into the same file: *a job the memory guard stops can lose this line, so do not wait for it. End the command with the check itself, so that its completion notice carries the exit code, and act on that notice; a wait loop also stops at `mem-guard: stopped`.*
   - **Confidence:** medium
   - **Tier:** `unattended`
   - **Probe:** `bash /npm run (?:-s )?(?:build|verify)[^\n]*>[^\n]*echo "?exit[^\n]*>>/`
5. **For finding 4:** as the ledger's opportunity says, a story whose phase ends with the full check names no `verify -- --changed` in its Definition of Done. `forms-tree-trade-trial-10.md` and `forms-trade-retie-gaps-9.md` were written in this run, so check their last items when the sentence is added.
   - **Confidence:** medium
   - **Tier:** `opportunity: done-item-repeats-full-build, about 5 critical-path minutes`

## Open questions

1. **Should the build choose how many jobs run at once by itself?** (a) Only the variable of sketch 2. (b) The build reads the guard's limit and holds jobs back when it is under what a whole build needs. **Recommendation:** (a) first, then (b) once a run has shown which N fits; **medium** confidence. With (a) alone, a cloud session still loses its first build unless its story or the guard's report names the variable.

## Ledger watch

Triage could not run (no backlog store in this clone), so the probes were matched by hand against the one phase session and its report.

OPT-051: not exercised, 0 fires of either hook; the heredoc calls did not hang
OPT-060: not exercised, no refill and no `follow-ups-prune`
OPT-065: helped, 1 `lookup-chain` fire (after call 48); later independent lookups came in pairs (calls 50 and 51, 54 and 55, 62 and 63, 64 and 65), and no chain of three followed
OPT-071: helped, the same fire; no later chain came up to fire it again
OPT-080: not exercised, no `english-helper-recall` run
OPT-094: not exercised, no `guard-long-read` fire and no subagents
OPT-097: not exercised, no leaves
OPT-152: not exercised, no retro pack was made
OPT-154: not exercised, `verify -- --changed` ran once (call 68), without `--lints`, and passed
OPT-161: not exercised, no `test-doc-reads -- --write`
OPT-196: not exercised, no plain full `verify`; call 69 ran `verify -- --since main` after a commit that passed
OPT-207: no effect, the warning came with call 20, and call 64 still put `;` between `npm test`, its log's `tail` and `grammar-rows -- --check`, though redirected and with the exit codes printed; it cost nothing
OPT-209: not exercised, no commit joined to a piped test
OPT-224: not exercised, no leaves
OPT-241: not exercised, no message reworded
OPT-247: not exercised, no probe scripts of that kind
OPT-262: not exercised, no script that writes a commit
OPT-279: not exercised, no Done item that a measurement ends
OPT-280: not exercised, no timings compared
OPT-281: not exercised, no leaves
OPT-282: not exercised, no search for sentences with no claim
OPT-283: not exercised, claims were stamped (call 19, 327 ids in one call), but from the retie's list, with no reader's brief
OPT-284: not exercised, no build timed
OPT-285: not exercised, no refusal added
OPT-286: not exercised, no `grammar-rows -- --claims`
OPT-287: not exercised, call 67 only touched up an idea already in `root-cause/`, through a script, and the hook did not give the section
OPT-288: not exercised, no leaves
OPT-289: not exercised, no leaves
OPT-290: not exercised, no unit worktrees
OPT-291: not exercised, none of those files edited
