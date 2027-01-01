# Tips from the run of `runner-machinery-follow-ups-2026-12-29.md`

**Status:** IDEA, 2027-01-01

One phase in three owner sessions, 79 minutes, 5.0M weighted tokens, $15.35, no subagents. Sessions `a897ce9d` and `a10e3e58` both parked at preflight; `a57a06c7` built all four clusters in 65 minutes. Calls below are `a57a06c7`'s unless said.

## Problem

Token findings:

1. **An owner was launched again before its runner was updated** (session `a10e3e58`, all 39 calls): 605k weighted tokens, $2.00, 5 minutes. It should have cost nothing (high confidence).
   - The first session parked because the installed runner could not build a story that changes the runner. The user chose to update first. The update failed on 2026-12-30, and `tmp/state/queues/update-failed.json` said so.
   - The runner launched the next owner all the same. That owner found the file at about its 20th call, traced why the update fails, and parked again with a second decision.
   - The failure itself is fixed in the runner's `529abe9`. Nothing yet tells an owner, or the runner before a launch, that an update failed.
2. **The last large cluster was built past the context threshold** (C3, calls 63 to 75): about 700k weighted tokens, of which about 200k avoidable (medium confidence on the cause, low on the amount).
   - C2's commit (call 62) came at 285k of 300k. C3 then grew the context to 367k, where it was compacted (73 s).
   - The owner got no *Context after this commit* line at any of its four commits in the runner's worktree. It got one at each of the two commits in its own checkout (21:18, 21:24). The warning at 315k came after the large reads of C3.
3. **A crash on a closed pipe was traced in twelve experiments and then logged as a follow-up** (calls 94 to 105): 264k weighted tokens and 7.5 minutes, where about 90k and 2.5 minutes would do (medium confidence).
   - The first comparison showed 0 of 8 crashes on the pinned runner and crashes on the changed one, so it looked like the story's own fault. The difference was the `tsx` cache: cold for one, warm for the other. Call 103 emptied it for the pinned runner, and that crashed 3 of 3.
   - Calls 104 and 105 went on after that answer. Call 99 printed 5k tokens of a `diff -rq` between the two installs.
4. **One new run scene was recorded through a hand-written wrapper, with every other scene** (calls 39 to 42): 112k weighted tokens, of which about 60k avoidable (medium confidence).
   - The runner's own folder has `npm run record-git` and no `npm run record-runs`, though `docs/run-recordings.md` and the replay test's message name that command. The owner wrote `recruns.mjs`, a copy of `src/record.mjs`.
   - It ran it with `--all` for one new scene, `merge-gate`. 79 recordings changed for another reason (a follow-up), and were looked at and put back.

Time findings:

5. **A runner test hung on stale git recordings** (calls 30 to 34): 6.5 minutes (300 s, then 90 s) and about 56k weighted tokens. It should have cost about half a minute (high confidence on the time, medium on why it hung).
   - C1 changed the git calls of a merge. Call 30 ran `npm test -- src/lib/run-queue-merge.test.ts` with no `timeout`, and `| tail -80` hid the output until Bash moved it to the background.
   - The advice on hung tests came with that same call, too late for it, and names `--test-timeout=20000`. Call 32 followed it, and the runner's `npm test` refused the flag.
   - Call 33 hung too, to its limit of 90 s. After `record-git -- run-queue-merge` the file ran in seconds.
6. **The runner's whole suite served as a cluster's check** (calls 36 and 75): 5.0 minutes in two runs (131 s and 170 s), of which about 4 avoidable (medium confidence). The closing `npm run check` ran it a third time. C1's run did find three failing tests, which a check scoped to the changed files would also have found. The open opportunity holds the cause.

## Sketch

1. **For finding 1:** when `tmp/state/queues/update-failed.json` stands, the launch prompt of a phase owner says so in one line with the file's reason (`.runner/node_modules/story-runner/src/conduct.ts`; the file is read in `src/lib/runner-update.ts` there), so an owner that needs the newer runner parks at once. Medium confidence: the known failure is fixed, so it may not come back.
   **Tier:** `deferred: a later retro finds an owner launched for a story that needs a newer runner while update-failed.json stands`
   **Probe:** `phase-owner: bash /update-failed\.json/`
2. **For finding 2:** no new fix. `docs/backlog/follow-ups.md` already holds it, from `tips-from_runner-changes-anywhere.md` sketch 1: `committed` in `.runner/node_modules/story-runner/src/hooks/context-threshold.mjs` also takes a `git commit` in another checkout. This is a further run with the same cause. High confidence that the line was missing, medium that the owner would have handed off.
   **Tier:** `needs-user: the fix waits as an item of follow-ups.md, so a second one is not to be applied from here`
3. **For finding 3:** a sentence in `.runner/node_modules/story-runner/agents/phase-owner.md`: when a fault no item asks for shows in one of two installs, compare them from the same state first (empty caches for both), and once the older one shows it too, log the follow-up and stop. Low confidence, from one run.
   **Tier:** `deferred: a later retro finds another owner that spent eight or more calls tracing a fault that no item asks for and that it then logged as a follow-up`
4. **For finding 4:** `.runner/node_modules/story-runner/src/record.mjs` takes `--runs`, which starts `record-runs.ts` in the made project and copies `src/lib/run-recordings` back, and the runner's `package.json` gets `"record-runs": "node src/record.mjs --runs"`. The other arguments pass through, so one scene is `npm run record-runs -- merge-gate`. High confidence that it works, medium on the saving.
   **Tier:** `unattended`
   **Probe:** `phase-owner: bash /record-runs/`
5. **For finding 5:** `.runner/node_modules/story-runner/src/test.mjs` takes `--test-timeout MS` and hands it to `node --test`, in place of the fixed 60000, and its default for named files becomes 30000. The project's `npm test` already takes the flag, and the advice names it. Medium confidence: the flag makes the second try work, and the lower default shortens the first.
   **Tier:** `unattended`
   **Probe:** `phase-owner: bash /story-runner\/worktrees\/[^]*npm test -- /`
6. **For finding 6:** the open opportunity's fix, `npm test -- --changed` in the runner's repository.
   **Tier:** `opportunity: runner-repository-has-no-scoped-check, about 4 critical-path minutes per run`

## Open questions

- **Finding 1: tell the owner, or hold the launch?**
  - (a) One line in the launch prompt (sketch 1).
  - (b) The runner does not take such a story on while a failed update stands.
  - **Recommendation:** (a), medium confidence: the runner can't tell which parked story waits for the update, and in this run the story had no `"target": "runner"` yet.

## Ledger watch

OPT-154: not exercised, the one match is the handoff's text; no `verify -- --changed` ran
OPT-161: not exercised, `test-doc-reads -- --write` ran on one test, no test failed while recording, and the full `verify` passed
OPT-176: not exercised, the story edit was a dropped-items record at a park, with no scoped `verify` after it; the closing `verify` passed
OPT-186: not exercised, the matches are a grep and a trace script; no copied checkout was built
OPT-195: not exercised, no list of over 100 examples was sorted; the matches are small scratch scripts
OPT-266: not exercised, one grep by id found its section at once
OPT-295: helped, call 119 passed `--only` for its one test and answered in 0 s
OPT-296: not exercised, the owner passed `--only` unprompted, so no warning was due
OPT-299: not exercised, the matched imports are in scratch probes, none in a tracked file
OPT-317: not exercised, no scoped check ran before the full `verify`
OPT-327: not exercised, one test recorded
RUN-051: helped, 1 `diagnose-background` fire (call 30, a hung test at 300 s); the owner stopped it at once and reran with a limit; 0 `deny-stdin-read` fires, and no heredoc hung
RUN-060: not exercised, the owner read `follow-ups.md` for its own items; no refill ran
RUN-065: helped, 1 `lookup-chain` fire (20:55, call 87); the next call read two files at once, and no chain of three single lookups followed
RUN-071: helped, the same fire, and no later chain
RUN-110: not exercised, `record-git -- --all --check` ran for changed git calls; the store version was not raised
RUN-123: not exercised, the one fire came at about 82k of context
RUN-152: not exercised, the pack has no *Machine stops* section, and no long wait was unexplained
RUN-209: not exercised, call 117 was already refused for its piped lint, and its checks had not failed
RUN-262: not exercised, the matched `commit` is a call of the sample project's own `git` in a test that had it before
RUN-276: helped, `TaskStop` went in the same message as the next call (calls 31 and 32); no `pkill`, no pid listing
RUN-298: not exercised, `performance.now()` timed output lines while tracing a pipe; no item asked for a faster step
OPT-025: not exercised, probe matched nothing
OPT-039: not exercised, probe matched nothing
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
OPT-179: not exercised, probe matched nothing
OPT-180: not exercised, probe matched nothing
OPT-182: not exercised, probe matched nothing
OPT-183: not exercised, probe matched nothing
OPT-187: not exercised, probe matched nothing
OPT-199: not exercised, probe matched nothing
OPT-200: not exercised, probe matched nothing
OPT-207: not exercised, probe matched nothing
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
OPT-249: not exercised, probe matched nothing
OPT-252: not exercised, probe matched nothing
OPT-254: not exercised, probe matched nothing
OPT-257: not exercised, probe matched nothing
OPT-258: not exercised, probe matched nothing
OPT-261: not exercised, probe matched nothing
OPT-264: not exercised, probe matched nothing
OPT-265: not exercised, probe matched nothing
OPT-271: not exercised, probe matched nothing
OPT-272: not exercised, probe matched nothing
OPT-277: not exercised, probe matched nothing
OPT-278: not exercised, probe matched nothing
OPT-281: not exercised, probe matched nothing
OPT-282: not exercised, probe matched nothing
OPT-284: not exercised, probe matched nothing
OPT-286: not exercised, probe matched nothing
OPT-293: not exercised, probe matched nothing
OPT-297: not exercised, probe matched nothing
OPT-303: not exercised, probe matched nothing
OPT-310: not exercised, probe matched nothing
OPT-311: not exercised, probe matched nothing
OPT-313: not exercised, probe matched nothing
OPT-315: not exercised, probe matched nothing
OPT-316: not exercised, probe matched nothing
OPT-319: not exercised, probe matched nothing
OPT-320: not exercised, probe matched nothing
OPT-321: not exercised, probe matched nothing
OPT-322: not exercised, probe matched nothing
OPT-323: not exercised, probe matched nothing
OPT-324: not exercised, probe matched nothing
OPT-325: not exercised, probe matched nothing
OPT-326: not exercised, probe matched nothing
OPT-328: not exercised, probe matched nothing
OPT-329: not exercised, probe matched nothing
OPT-330: not exercised, probe matched nothing
OPT-331: not exercised, probe matched nothing
OPT-332: not exercised, probe matched nothing
OPT-333: not exercised, probe matched nothing
OPT-334: not exercised, probe matched nothing
OPT-335: not exercised, probe matched nothing
RUN-026: not exercised, probe matched nothing
RUN-027: not exercised, probe matched nothing
RUN-038: not exercised, probe matched nothing
RUN-062: not exercised, probe matched nothing
RUN-074: not exercised, probe matched nothing
RUN-075: not exercised, probe matched nothing
RUN-081: not exercised, probe matched nothing
RUN-083: not exercised, probe matched nothing
RUN-084: not exercised, probe matched nothing
RUN-085: not exercised, probe matched nothing
RUN-093: not exercised, probe matched nothing
RUN-094: not exercised, probe matched nothing
RUN-095: not exercised, probe matched nothing
RUN-096: not exercised, probe matched nothing
RUN-097: not exercised, probe matched nothing
RUN-098: not exercised, probe matched nothing
RUN-101: not exercised, probe matched nothing
RUN-103: not exercised, probe matched nothing
RUN-104: not exercised, probe matched nothing
RUN-111: not exercised, probe matched nothing
RUN-112: not exercised, probe matched nothing
RUN-119: not exercised, probe matched nothing
RUN-121: not exercised, probe matched nothing
RUN-132: not exercised, probe matched nothing
RUN-150: not exercised, probe matched nothing
RUN-151: not exercised, probe matched nothing
RUN-196: not exercised, probe matched nothing
RUN-197: not exercised, probe matched nothing
RUN-198: not exercised, probe matched nothing
RUN-206: not exercised, probe matched nothing
RUN-214: not exercised, probe matched nothing
RUN-242: not exercised, probe matched nothing
RUN-247: not exercised, probe matched nothing
RUN-248: not exercised, probe matched nothing
RUN-250: not exercised, probe matched nothing
RUN-251: not exercised, probe matched nothing
RUN-253: not exercised, probe matched nothing
RUN-259: not exercised, probe matched nothing
RUN-268: not exercised, probe matched nothing
RUN-269: not exercised, probe matched nothing
RUN-273: not exercised, probe matched nothing
RUN-274: not exercised, probe matched nothing
RUN-279: not exercised, probe matched nothing
RUN-280: not exercised, probe matched nothing
RUN-285: not exercised, probe matched nothing
RUN-287: not exercised, probe matched nothing
RUN-288: not exercised, probe matched nothing
RUN-289: not exercised, probe matched nothing
RUN-300: not exercised, probe matched nothing
