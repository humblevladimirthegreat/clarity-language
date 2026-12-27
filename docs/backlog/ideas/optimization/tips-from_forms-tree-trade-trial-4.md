# Tips from forms-tree-trade-trial-4

**Status:** IDEA, 2026-12-26 (retro of `forms-tree-trade-trial-4.md`).

One phase, no subagents: 988k weighted tokens, $3.11, 39 minutes. The effort (`high`) fitted: the trial's steps were settled, and the owner had to judge the cause of each failure. Savings are estimates.

## Problem

Time findings:

1. **The build's log lost the end of a test shard, so the whole suite ran twice more** (high confidence). About 9.3 critical-path minutes and 100k weighted tokens, where nothing extra was needed.
   - `scripts/test.mjs` writes a failed shard's output to a pipe (line 319), then calls `process.exit` (line 386), which drops what the pipe has not taken. The build's footer counted 8 failing tests in 6 files, where there were 9 in 7.
   - Call 31 ran a full `npm test` on the tree call 17 had just built, only to get the whole list: 4.5 minutes waiting for the heavy slot and 1.5 running.
   - Call 41 ran a full `npm test` right after its second build, on the same tree: 1.1 minutes waiting and 2.2 running. It found the same two failures as the build.
   - Tokens: calls 24, 26, 29 and 30 searched the log for the missing shard, and calls 33, 36 and 44 found out why it was cut (estimate from the API calls' costs, some shared with other work).

Not findings: the second build, which showed that no failure hid another; and the prints of test diffs and `src/forms/retie-source.ts`, which the causes in the gap story came from. The search of the ledger for the last trial's name was waste, but under the threshold.

## Sketch

1. **For finding 1:** in `scripts/test.mjs`, set `process.exitCode` in place of the last `process.exit`, or wait for stdout to drain before it; give the exit at line 139 of `scripts/build.mjs` the same look. A test has a child write over 1 MB to a pipe and fail, and expects its last line. The phase owner already logged this as an urgent item of `docs/backlog/follow-ups.md`, so build it from there and drop this sketch then. The same change should take the advice to run `npm test` after the build out of `forms-tree-trade-trial-5.md`, or the next trial pays for the second run anyway.
   - **Confidence:** high
   - **Tier:** `needs-user: it changes how the shared test runner ends, which is no kind on the unattended list`
   - **Probe:** `phase-owner: bash /npm run build[^\n]*;\s*npm test >/`

## Open questions

None.
