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
2. **The first build waited for the heavy slot** (high confidence on the cause). 4.5 critical-path minutes. With the two waits already counted in finding 1 (4.5 and 1.1), the run waited 10.1 minutes.
   - Call 17's build waited 268 s behind a build of `rulings-claims-hope-should`, which had itself waited for this run's `engine-diff -- --forms`. Sorting the retie's review lines took the owner a few seconds of that time.
   - The retro pack says 0.0 minutes, since it leaves out heavy runs asked from a scratch worktree inside the run's own. `docs/backlog/follow-ups.md` already has that fault. These numbers are from `tmp/state/heavy-runs.jsonl`.

Not findings: the second build, which showed that no failure hid another; and the prints of test diffs and `src/forms/retie-source.ts`, which the causes in the gap story came from. The search of the ledger for the last trial's name was waste, but under the threshold.

## Sketch

1. **For finding 1:** in `scripts/test.mjs`, set `process.exitCode` in place of the last `process.exit`, or wait for stdout to drain before it; give the exit at line 139 of `scripts/build.mjs` the same look. A test has a child write over 1 MB to a pipe and fail, and expects its last line. The phase owner already logged this as an urgent item of `docs/backlog/follow-ups.md`, so build it from there and drop this sketch then. The same change should take the advice to run `npm test` after the build out of `forms-tree-trade-trial-5.md`, or the next trial pays for the second run anyway.
   - **Confidence:** high
   - **Tier:** `needs-user: it changes how the shared test runner ends, which is no kind on the unattended list`
   - **Probe:** `phase-owner: bash /npm run build[^\n]*;\s*npm test >/`
2. **For finding 2:** no new fix; the open opportunity's fixes stand.
   - **Confidence:** high on the cause
   - **Tier:** `opportunity: heavy-slot-wait, 10.1 critical-path minutes (5.6 of them also in finding 1)`

## Open questions

None.

## Ledger watch

OPT-039: not exercised, the detached worktree held the current tree for the trial, not an earlier commit, and no round-trip runs were compared
OPT-051: not exercised, neither hook fired, and none of the heredoc calls hung
OPT-060: not exercised, the owner read the head and tail of `follow-ups.md` to add an item, and this was no refill
OPT-101: not exercised, the owner read the last trial's handoff for its steps, and wrote no parked handoff
OPT-143: not exercised, the copied log was a full `npm test` on the traded tree, and no scoped verify failed
OPT-152: not exercised, no *Machine stops* section; `heavy-runs.jsonl` accounts for the 10.1 min of lock waits
OPT-154: no effect, the change added files and edited docs, but the owner never ran `--changed --lints`; its scoped check (call 50, 86 s) passed first time
OPT-195: not exercised, trigger not met: the scratch scripts were edits and one pipe probe, and no list of over 100 examples was sorted by hand
OPT-207: no effect, the warning came on call 14, and call 41 still put `;` between `grammar-rows -- --check` and the build; the row check had passed, so it cost nothing
OPT-227: helped, the oracle (call 11, 3.8 min) ran in the background on the untraded tree while the trade, the retie and the stamps were done in the scratch tree (calls 12 to 16), and its result was read at call 18
OPT-237: not exercised, no `full-check` ran; the match is the text of an edit to an idea
OPT-249: no effect, the first build's `test` footer was cut, and the owner searched `build-last.log` in 6 calls and ran the whole suite, not the `rerun:` line; the footer's count was itself one test short (finding 1), and the owner did not take it as whole
OPT-254: not exercised, the render (call 14) named no cite, and no check failed on one
OPT-025: not exercised, probe matched nothing
OPT-026: not exercised, probe matched nothing
OPT-027: not exercised, probe matched nothing
OPT-038: not exercised, probe matched nothing
OPT-040: not exercised, probe matched nothing
OPT-045: not exercised, probe matched nothing
OPT-046: not exercised, probe matched nothing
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
OPT-250: not exercised, probe matched nothing
OPT-251: not exercised, probe matched nothing
OPT-252: not exercised, probe matched nothing
OPT-253: not exercised, probe matched nothing
OPT-255: not exercised, probe matched nothing
OPT-256: not exercised, probe matched nothing
OPT-257: not exercised, probe matched nothing
OPT-258: not exercised, probe matched nothing
OPT-259: not exercised, probe matched nothing
