# Tips from the run of `runner-reports-follow-ups-2026-12-29.md`

**Status:** IDEA, 2027-01-01

Two phases in four owner sessions, 102 minutes, 5.1M weighted tokens, $15.35, no subagents. Phase 1 took three sessions: `a259f96d` and `a0bdac1d` parked on the runner's update, `ae81d23a` built C1 and C2. Phase 2 is `ae32d712`.

## Problem

Token findings:

1. **Two owners were launched before the runner they needed was installed** (sessions `a259f96d`, all 34 calls, and `a0bdac1d`, calls 5 to 13 and 28 to 40): about 900k weighted tokens and 10 minutes. It should have cost next to nothing (high confidence on the cause, medium on the amount).
   - The story's text asks for `"target": "runner"` before it gets a priority. It was taken up without the key, while the installed version refused it. Session `a259f96d` (576k) found at call 9 that `runner-machinery-follow-ups-2026-12-29` had parked on the same question minutes before. Its work map was of some use later.
   - The update then failed, and `tmp/state/queues/update-failed.json` said so. Session `a0bdac1d` (801k) was launched all the same, read that file at call 9 and traced the fault through call 13. It built C3, which needed no update, and parked again.
   - This is the second run with the cause of finding 1 in `tips-from_runner-machinery-follow-ups-2026-12-29.md`.
2. **The warning about a git commit in a script is silent in the runner's own repository** (P2, calls 47 to 55): about 65k weighted tokens and 2.7 minutes. It should have cost one test run of a second (high confidence).
   - Call 47 added a `git add` and a `git commit` to `src/lib/rehearsal.ts`. The runner's whole check failed at call 52 on `main-commit-scan.test.ts` alone. Call 54 read that test (3k tokens), and call 55 ran the whole check again.
   - `committerScanned` in `src/hooks/procedure-at-edit.mjs` asks for a path under `runner/src/`. In the worktree of the runner's clone the path is `src/lib/rehearsal.ts`.
   - `GIT_WRITE` there wants the word `git` on the same line as the verb. The code was `for (const args of [["add", "--", ...files], ["commit", …]])`, which the test finds and the warning does not.

Time findings:

3. **Retro reports of `follow-ups.md` stories take 325 to 437 s each, and the owner waited for them again and again** (P1 `ae81d23a`, calls 55 to 67): 21 minutes and about 200k weighted tokens, where about 3 minutes would do (high confidence on the time, medium on the cause in the code).
   - Call 55 ran six reports one after another and was stopped at its timeout of 500 s. Calls 58 to 60 looked for the stall in three runs with time limits (5 minutes). Call 61 ran four more in the background, and call 67 waited 8.1 minutes for them.
   - The owner needed only *Cluster growth* and *File closure*. By the follow-up it logged, the time goes to `skippedStories`, which resolves each of the epic's 81 done stories for one section at the end.
   - The retro pack of every story of that epic pays the same once: 6.2 minutes passed between phase 2's end and this retro.
4. **The runner's whole suite served to check one small fix** (P1, calls 76 and 79): 7.8 minutes in two runs, of which about 6 avoidable (medium confidence). Both were on the `setup` fix, which has one test file, and call 80 ran `npm run check` once more.

Not counted: the first full `verify` of P1 (call 68, 375 s) failed on `runner setup`, a real fault of a story that changes an agent file of the runner. The run fixed it (`2b51223` in the runner's repository).

## Sketch

1. **For finding 1:** the sibling's sketch 1, one line in the launch prompt when `update-failed.json` stands (`.runner/node_modules/story-runner/src/conduct.ts`). It would have spared about half of this. For the other half, the installed version now takes the `target` key, so a story can carry it from the start. Medium confidence.
   **Tier:** `needs-user: conduct.ts is the runner's machinery, and the known failure of the update is fixed, so it may not come back`
2. **For finding 2:** in `.runner/node_modules/story-runner/src/hooks/procedure-at-edit.mjs`:
   - have `committerScanned` also take `src/…` when the checkout is the runner's own repository, known by the name `story-runner` in its `package.json`. Two more warnings there compare with a `runner/src/…` path and look silent for the same reason: `STORE_SCHEMAS`, and the one on `run-queue-settings.ts`.
   - have `GIT_WRITE` also match a list that opens with the verb, `["commit",` or `["add",`.
   - test both with the line quoted above and the path `src/lib/rehearsal.ts` in a clone's worktree.

   High confidence.
   **Tier:** `unattended`
   **Probe:** `phase-owner: bash /story-runner\/worktrees\/[^]*["'](?:commit|add)["'],/`
3. **For finding 3, the cause:** no new fix. `docs/backlog/follow-ups.md` holds it since this run: resolve the epic's done stories without their runner sessions, or read the transcripts once. It saves about 5 minutes for each retro of a `follow-ups.md` story. Medium confidence.
   **Tier:** `needs-user: the fix waits as an item of follow-ups.md, so a second one is not to be applied from here`
4. **For finding 3, the wait:** a flag `--no-skipped` of `token-report`, with `--retro` only: it does not call `skippedStories` and leaves out the *Skipped since the epic's last retro* section (`.runner/node_modules/story-runner/src/token-report.mjs`, and its help). An owner that tries a change of the report on real stories then does not wait for that section. Without the flag nothing changes. Medium confidence, since the saving rests on the follow-up's cause.
   **Tier:** `unattended`
   **Probe:** `phase-owner: bash /token-report[^;&|]*--retro/`
5. **For finding 4:** the open opportunity's fix, `npm test -- --changed` in the runner's repository.
   **Tier:** `opportunity: runner-repository-has-no-scoped-check, about 6 critical-path minutes per run`

## Open questions

- **Finding 3: is the flag still worth it once the follow-up is built?**
  - (a) Apply sketch 4 now, and drop the flag if the report gets fast.
  - (b) Wait for the follow-up alone.
  - **Recommendation:** (a), medium confidence: the flag is a few lines, and the follow-up has no date.

## Sizes

First estimate 1, ran 2; phase 1's map also forecast 1. The miss came from what the map could not see: a worktree of the runner's clone made by hand, two faults of a story's own install, and the slow reports of finding 3. No story was resized.

- `follow-ups-refill-2027-01-01`, `mind-map-node-font`: left alone, other work (a refill; one display setting)
- `agent-event-log`, `agent-guards`, `agent-runtime`, `agent-runtime-docs`: left alone. They change the runner too, but each builds a layer of a design at a size of its own, where this story fixed twelve small faults.
- `runner-language-verdict`: left alone, a report and a decision
- `effect-foundation`, `effect-llm-clients`, `typescript-6`, `forms-tree-trade-trial-13`, `simplify-joins-adjective-swap`, `simplify-joins-front-joins`: left alone, none fixes the runner's reports

## Ledger watch

OPT-066: not exercised, trigger not met: each call that ran `token-report.test.ts` ended in under a minute
OPT-154: not exercised, no `verify -- --changed` ran; the matches are texts written to a handoff and a test
OPT-161: not exercised, one recording (`a0bdac1d`, call 27), no test failed while recording
OPT-186: not exercised, the match is a read of `own-install.ts`; no copied checkout was built for a test
OPT-195: not exercised, no list of over 100 examples was sorted; the matches are P2's scratch copy of the rehearsal
OPT-240: not exercised, the profile (call 58) looked for a stall in a report; no build judged the change
OPT-317: not exercised, trigger not met: no scoped check ran before a full `verify`
OPT-323: not exercised, no run of `coverage.test.ts` failed
OPT-327: not exercised, one small recording, far under 100 tests
OPT-335: not exercised, trigger not met: the profile was of a slow report, not of a slow test
RUN-051: helped, 1 `diagnose-background` fire (`ae81d23a` call 55, at 500 s); the owner stopped the call at once; 0 `deny-stdin-read` fires, and no heredoc hung
RUN-060: not exercised, the owners read `follow-ups.md` for their own items; no refill ran
RUN-093: not exercised, the match is a script that edits a test; no line of `full-runs.jsonl` was corrected
RUN-110: not exercised, `record-git` ran for changed git calls; the store version was not raised
RUN-152: not exercised, the pack has no *Machine stops* section, and each long wait has its command
RUN-209: not exercised, trigger not met: the piped test joined to a commit was refused before it ran
RUN-262: no effect, P2 wrote a `commit` call into `src/lib/rehearsal.ts` (call 47), no warning fired, and the runner's whole check failed on `main-commit-scan.test.ts` (2.7 minutes, 65k weighted)
RUN-276: helped, `TaskStop` went in the same message as the next two calls (call 56); no `pkill`, no pid listing
RUN-285: not exercised, the match sized clusters before the park; no cluster made a shared function refuse more
OPT-025: not exercised, probe matched nothing
OPT-039: not exercised, probe matched nothing
OPT-040: not exercised, probe matched nothing
OPT-045: not exercised, probe matched nothing
OPT-046: not exercised, probe matched nothing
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
OPT-244: not exercised, probe matched nothing
OPT-249: not exercised, probe matched nothing
OPT-252: not exercised, probe matched nothing
OPT-254: not exercised, probe matched nothing
OPT-257: not exercised, probe matched nothing
OPT-258: not exercised, probe matched nothing
OPT-261: not exercised, probe matched nothing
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
OPT-297: not exercised, probe matched nothing
OPT-299: not exercised, probe matched nothing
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
RUN-026: not exercised, probe matched nothing
RUN-027: not exercised, probe matched nothing
RUN-038: not exercised, probe matched nothing
RUN-062: not exercised, probe matched nothing
RUN-065: not exercised, probe matched nothing
RUN-071: not exercised, probe matched nothing
RUN-074: not exercised, probe matched nothing
RUN-075: not exercised, probe matched nothing
RUN-081: not exercised, probe matched nothing
RUN-083: not exercised, probe matched nothing
RUN-084: not exercised, probe matched nothing
RUN-085: not exercised, probe matched nothing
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
RUN-123: not exercised, probe matched nothing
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
RUN-287: not exercised, probe matched nothing
RUN-288: not exercised, probe matched nothing
RUN-289: not exercised, probe matched nothing
RUN-298: not exercised, probe matched nothing
RUN-300: not exercised, probe matched nothing
