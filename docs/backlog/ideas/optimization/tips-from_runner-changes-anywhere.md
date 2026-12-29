# Tips from runner-changes-anywhere

**Status:** IDEA, 2026-12-29 (retro of `runner-changes-anywhere.md`).
**Related:** [the context hook](../../../../.runner/node_modules/story-runner/src/hooks/context-threshold.mjs), [this project's phase owner rules](../../../../.runner/agents/phase-owner.md)

Five phases in seven owner sessions, no subagents: 10.8M weighted tokens, $33.19, 133 minutes of phase time, and 172 minutes in which the story waited for the user. The effort (`xhigh`) fitted: the story built runner machinery with a lock and a landing journal over two repositories. Below, W is the worktree of the runner's clone that the story worked in. Savings are estimates.

## Problem

Token findings:

1. **An owner that commits in W is not told what context it has left** (high confidence on the cause, medium on the cost). About 230k weighted tokens.
   - `committed` in the context hook reads the HEAD of the owner's own checkout, so a commit in W gives no *Context after this commit* line. P2 and P3 never got one. P4 got one only for its handoff's commit, at 278k.
   - P3 committed C4 at 279k (call 49), then read for C5 (calls 50 to 54, up to 305k). The warning came, and it handed C5 over unbuilt. About 140k is avoidable, since only the design in the handoff was of use.
   - P4 committed C5 at 234k (call 63), sized C6, and read its page and agents (calls 65 and 66). It then measured its own context with a script over its transcript (call 67) and handed over, since C6 was sized at 101k. About 90k is avoidable: P5 read those files again.
   - With 21k and 66k reported as left, both owners could have handed over at the commit.
2. **P1 read the runner's code whole to make the map** (high confidence on the cause, medium on the cost). About 130k weighted tokens. Calls 21 to 26, 30 and 34 to 38 printed two modules, the state table, the hook files, `settings.json` and long outlines, about 210k of carry. Greps and the named declarations would have cost about 80k.
3. **A test hid that its child process was waiting for memory** (medium confidence). About 115k weighted tokens and 3 minutes: P2, calls 58 to 60, at 314k of context. `sample-runner-story.test.ts` ran into its time limit. The rehearsal it had started was waiting for free memory, as a heavy run does, and the failure did not say so. The owner timed the parts by hand to find it. The test now skips that wait.

Time findings:

4. **The story parked on a push that the map had seen coming** (medium confidence). About 22 critical-path minutes, between the first two sessions of P5.
   - P1's report names the clash: the phase owner's file forbids a push, while `docs/meta/code-layout.md` asks for one. The handoff settled it as the owner's own step, for the last phase. P5 saw that it was the user's and parked before C8 was built.
   - The user chose that the owner pushes. Auto mode denied the push, so the story parked again, for 150 minutes.
   - One stop was needed whatever the answer, for the user's push once all was built and checked. Had the map planned that stop, the first park would not have happened. The 150 minutes are not counted as avoidable.
5. **The runner's whole test suite ran where a few files would have done** (medium confidence). About 8 critical-path minutes. P2 ran it at calls 62, 66 and 71 (2.2 to 2.7 minutes each), and P3 at call 41 (3.3 minutes) and again at its end. The early runs failed on tests of files just changed (`backlog.test.ts`, `backlog-files.test.ts`) and on lint-like ones (`runner-script-names.test.ts`). The runner's repository has no check scoped to a change, so an owner picks the files by hand or runs all.

Not findings:

- the full `verify` of the last session (7 minutes), which closed the story
- that session's comparison of the two ledgers, which found 60 lost verdicts
- P4's long runs of the sample test (calls 29 and 30), which showed a real fault in the merge

## Sketch

1. **For finding 1:** `committed` in `src/hooks/context-threshold.mjs` of the runner's repository also takes a `git commit` that the command runs in another checkout: the one its `cd` or `git -C` names, told by that checkout's reflog as now. The report's text stays as it is. A test uses P3's call 49, a commit in W.
   - **Confidence:** high on the change, medium on the saving.
   - **Tier:** `needs-user: a hook of the runner that speaks after each commit is not on the unattended list, and the installed version cannot land a change in the runner's repository`
   - **Probe:** `phase-owner: bash /story-runner\/worktrees\/[\s\S]*git commit/`
2. **For finding 2:** nothing new. It is the open opportunity's cause again.
   - **Confidence:** high on the cause, low on a fix.
   - **Tier:** `opportunity: owner-reads-code-whole-while-mapping, about 130k weighted tokens`
3. **For finding 3:** when a sample test runs out of time, its failure prints the last lines of the logs that its sample project wrote under `tmp/logs/`, where a heavy run says what it waits for. It would go in the runner's `src/lib/sample-project.ts`, which the sample tests share.
   - **Confidence:** medium.
   - **Tier:** `opportunity: sample-test-hides-heavy-wait, about 115k weighted tokens and 3 critical-path minutes`
4. **For finding 4:** one sentence in `.runner/agents/phase-owner.md`: a step of the map that your rules forbid you, or that auto mode is likely to deny (a push to another repository's `main`), is the user's; plan it as the story's one stop, after everything else is built and checked.
   - **Confidence:** medium. The runner now lands a story's change of the runner itself, so this case should not come back; another kind of step might.
   - **Tier:** `deferred: a later retro finds a park on a step that an earlier phase's report or handoff had named as forbidden or likely to be denied`
   - **Probe:** `report /auto mode denied|says an owner never/i`
5. **For finding 5:** `npm test -- --changed` in the runner's repository: the tests of the changed files, those that import them, and the lint-like tests that read every file. An owner runs it before a cluster's commit, and `npm run check` once at the phase's end.
   - **Confidence:** medium.
   - **Tier:** `opportunity: runner-repository-has-no-scoped-check, about 8 critical-path minutes`

## Open questions

- **How should the context hook find a commit in another checkout?** (a) From the command's own `cd` or `git -C`. (b) From the runner's worktree that the launch request names, whose HEAD it then reads beside the run worktree's. **Recommendation:** (b) if the request holds that path, since a commit made inside a script is then seen too, else (a) (medium confidence).

## Ledger watch

OPT-154: not exercised, two clusters' scoped checks passed at once (P5, first session call 44 and the last session), so no lint round was needed
OPT-195: not exercised, trigger not met: the long list was of ledger entries, not examples, and a script sorted it
OPT-025: not exercised, probe matched nothing
OPT-039: not exercised, probe matched nothing
OPT-040: not exercised, probe matched nothing
OPT-045: not exercised, probe matched nothing
OPT-046: not exercised, probe matched nothing
OPT-066: not exercised, probe matched nothing
OPT-069: not exercised, probe matched nothing
OPT-072: not exercised, probe matched nothing
OPT-073: not exercised, probe matched nothing
OPT-080: not exercised, probe matched nothing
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
OPT-199: not exercised, probe matched nothing
OPT-200: not exercised, probe matched nothing
OPT-207: not exercised, probe matched nothing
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
OPT-249: not exercised, probe matched nothing
OPT-252: not exercised, probe matched nothing
OPT-254: not exercised, probe matched nothing
OPT-257: not exercised, probe matched nothing
OPT-258: not exercised, probe matched nothing
OPT-260: not exercised, probe matched nothing
OPT-261: not exercised, probe matched nothing
OPT-264: not exercised, probe matched nothing
OPT-265: not exercised, probe matched nothing
OPT-266: not exercised, probe matched nothing
OPT-271: not exercised, probe matched nothing
OPT-272: not exercised, probe matched nothing
OPT-275: not exercised, probe matched nothing
OPT-277: not exercised, probe matched nothing
OPT-278: not exercised, probe matched nothing
OPT-281: not exercised, probe matched nothing
OPT-282: not exercised, probe matched nothing
OPT-284: not exercised, probe matched nothing
OPT-286: not exercised, probe matched nothing
OPT-291: not exercised, probe matched nothing
OPT-293: not exercised, probe matched nothing
OPT-294: not exercised, probe matched nothing
OPT-295: not exercised, probe matched nothing
OPT-296: not exercised, probe matched nothing
OPT-297: not exercised, probe matched nothing
OPT-299: not exercised, probe matched nothing
OPT-301: not exercised, probe matched nothing
OPT-302: not exercised, probe matched nothing

## Sizes

- `agent-runtime`: 3 to 5. It changes the same launch code (`conduct.ts`, `run-queue-procs.ts`, `optimize.ts`), now in the runner's repository, so it too works in two worktrees with the runner's suite and samples, and it adds a second adapter and a trial.
- `agent-event-log`: left at 3. It also changes the runner, but its cost is in the readers of one log, with no landing or second install to build.
- `agent-guards`: left at 3. Its hooks are many small ones of one shape, not one value threaded through the launches.
- `runner-language-verdict`: left at 1. It writes a report and changes no code.
- The other open stories change grammar, the recall check, TypeScript or Effect, or one rule of `conduct.ts`: another kind of work.
