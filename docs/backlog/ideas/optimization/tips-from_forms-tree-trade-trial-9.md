# Tips from forms-tree-trade-trial-9

**Status:** IDEA, 2026-12-28 (retro of `forms-tree-trade-trial-9.md`).
**Related:** [the memory guard](../../../../.runner/node_modules/story-runner/src/lib/mem-guard.mjs), [the retie](../../../../scripts/retie-docs.ts)

One phase, no subagents, in a cloud session of 16 GB: 1.6M weighted tokens, $4.89, 62 minutes. The effort (`high`) fitted: the steps were settled, and the owner had to judge each failure and each word the retie left. The retro pack failed (the clone has no backlog store), so the figures come from `token-report -- --session`. Savings are estimates.

## Problem

Token findings:

1. **The owner wrote the scan for left words by hand** (high confidence on the cost, medium on the saving). About 500k weighted tokens went to it, of which a tool would have saved about 200k.
   - The story describes four passes over the retie's commit, and no tool does them. Call 24 wrote `scan.py` (5,000 characters), call 25 corrected it, and calls 35, 48 and 57 wrote more scripts, two of them on top of it.
   - Calls 23, 26, 29, 44 and 45 printed about 29k tokens of candidates, most of them no gap, and the later calls carried them.
   - The scan still counts by its author's rules: it found 106 lines where the tenth run counted 8, and those looked up stood in the tenth run's tree too. So the two counts do not compare.
   - The next trial, `forms-tree-trade-trial-10`, asks for the same passes. Whether earlier trials each wrote their own script was not checked.

Time findings:

3. **A wait went on for 9 minutes after its build had been stopped** (high confidence; the overwriting was reproduced with a small script). About 9.1 critical-path minutes, where nothing was needed.
   - Call 43 ran `npm run build > ../build1.log 2>&1; echo "exit $?" >> ../build1.log; tail …` in the background, and call 49 waited for a last line that starts with `exit`, for at most 590 s. The guard stopped the build 41 s into that wait, and the wait ran to its limit.
   - The guard kills the job first and writes its report after. The shell is no member of the job, so it appended its `exit` line at once; the report then went to the place where the `>` file stood, over that line. Neither build log holds an `exit` line.
   - The closing `tail` also made the completion notice say *exit code 0* for both stopped builds.

Not findings: the 5.6 minutes of `grammar-rows -- --confirm-claims` in call 19, which the story asks for and most of which was not looked into; and the reads of the procedure pages at the start.

## Sketch

1. **For finding 1:** add a mode to `scripts/retie-docs.ts`, `--forms MAP --scan BASE..REV --log FILE`, that does the four passes of `forms-tree-trade-trial-10.md` (*Read what fails nothing, too*) and leaves out what a `review` line names. It prints the count by kind and folder, and saves the lines to `tmp/logs/`. Add the kinds that story lists as missed: CSV cells that are no form, IPA and syllable hints, `-nx`, an ending after a payload, patterns and templates in tests. The story then names the command in place of the passes, and counts compare from run to run.
   - **Confidence:** medium
   - **Tier:** `needs-user: a new mode of well over 80 lines, which may read the forms code under src/`
   - **Probe:** `phase-owner: bash /retie-docs -- --forms/`
3. **For finding 3, the cause:** in `runner/src/lib/mem-guard.mjs`, split `stopJob` into its two passes, and when stderr is a regular file write the report between them, after the job is frozen and before it is killed. The shell's own line then comes last. When stderr is a pipe, keep today's order, since a frozen reader could block the write. A test runs a guarded job with `> FILE`, appends an exit line, and expects both the report and that line, the line last.
   - **Confidence:** medium
   - **Tier:** `needs-user: it changes how the memory guard stops a job, which is no kind on the unattended list`
   - **Probe:** `report /memory guard|mem-guard/i`
