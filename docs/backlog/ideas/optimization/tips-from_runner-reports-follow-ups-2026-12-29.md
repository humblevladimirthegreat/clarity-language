# Tips from the run of `runner-reports-follow-ups-2026-12-29.md`

**Status:** IDEA, 2027-01-01

Two phases in four owner sessions, 102 minutes, 5.1M weighted tokens, $15.35, no subagents. Phase 1 took three sessions: `a259f96d` and `a0bdac1d` parked on the runner's update, `ae81d23a` built C1 and C2. Phase 2 is `ae32d712`.

## Problem

Token findings:

1. **Two owners were launched before the runner they needed was installed** (sessions `a259f96d`, all 34 calls, and `a0bdac1d`, calls 5 to 13 and 28 to 40): about 900k weighted tokens and 10 minutes. It should have cost next to nothing (high confidence on the cause, medium on the amount).
   - The story's text asks for `"target": "runner"` before it gets a priority. It was taken up without the key, while the installed version refused it. Session `a259f96d` (576k) found at call 9 that `runner-machinery-follow-ups-2026-12-29` had parked on the same question minutes before. Its work map was of some use later.
   - The update then failed, and `tmp/state/queues/update-failed.json` said so. Session `a0bdac1d` (801k) was launched all the same, read that file at call 9 and traced the fault through call 13. It built C3, which needed no update, and parked again.
   - This is the second run with the cause of finding 1 in `tips-from_runner-machinery-follow-ups-2026-12-29.md`.

Time findings:

3. **Retro reports of `follow-ups.md` stories take 325 to 437 s each, and the owner waited for them again and again** (P1 `ae81d23a`, calls 55 to 67): 21 minutes and about 200k weighted tokens, where about 3 minutes would do (high confidence on the time, medium on the cause in the code).
   - Call 55 ran six reports one after another and was stopped at its timeout of 500 s. Calls 58 to 60 looked for the stall in three runs with time limits (5 minutes). Call 61 ran four more in the background, and call 67 waited 8.1 minutes for them.
   - The owner needed only *Cluster growth* and *File closure*. By the follow-up it logged, the time goes to `skippedStories`, which resolves each of the epic's 81 done stories for one section at the end.
   - The retro pack of every story of that epic pays the same once: 6.2 minutes passed between phase 2's end and this retro.

Not counted: the first full `verify` of P1 (call 68, 375 s) failed on `runner setup`, a real fault of a story that changes an agent file of the runner. The run fixed it (`2b51223` in the runner's repository).

## Sketch

1. **For finding 1:** the sibling's sketch 1, one line in the launch prompt when `update-failed.json` stands (`.runner/node_modules/story-runner/src/conduct.ts`). It would have spared about half of this. For the other half, the installed version now takes the `target` key, so a story can carry it from the start. Medium confidence.
   **Tier:** `needs-user: conduct.ts is the runner's machinery, and the known failure of the update is fixed, so it may not come back`
3. **For finding 3, the cause:** no new fix. `docs/backlog/follow-ups.md` holds it since this run: resolve the epic's done stories without their runner sessions, or read the transcripts once. It saves about 5 minutes for each retro of a `follow-ups.md` story. Medium confidence.
   **Tier:** `needs-user: the fix waits as an item of follow-ups.md, so a second one is not to be applied from here`

## Sizes

First estimate 1, ran 2; phase 1's map also forecast 1. The miss came from what the map could not see: a worktree of the runner's clone made by hand, two faults of a story's own install, and the slow reports of finding 3. No story was resized.

- `follow-ups-refill-2027-01-01`, `mind-map-node-font`: left alone, other work (a refill; one display setting)
- `agent-event-log`, `agent-guards`, `agent-runtime`, `agent-runtime-docs`: left alone. They change the runner too, but each builds a layer of a design at a size of its own, where this story fixed twelve small faults.
- `runner-language-verdict`: left alone, a report and a decision
- `effect-foundation`, `effect-llm-clients`, `typescript-6`, `forms-tree-trade-trial-13`, `simplify-joins-adjective-swap`, `simplify-joins-front-joins`: left alone, none fixes the runner's reports
