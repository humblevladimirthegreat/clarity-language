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

## Sketch

1. **For finding 1:** when `tmp/state/queues/update-failed.json` stands, the launch prompt of a phase owner says so in one line with the file's reason (`.runner/node_modules/story-runner/src/conduct.ts`; the file is read in `src/lib/runner-update.ts` there), so an owner that needs the newer runner parks at once. Medium confidence: the known failure is fixed, so it may not come back.
   **Tier:** `deferred: a later retro finds an owner launched for a story that needs a newer runner while update-failed.json stands`
   **Probe:** `phase-owner: bash /update-failed\.json/`
2. **For finding 2:** no new fix. `docs/backlog/follow-ups.md` already holds it, from `tips-from_runner-changes-anywhere.md` sketch 1: `committed` in `.runner/node_modules/story-runner/src/hooks/context-threshold.mjs` also takes a `git commit` in another checkout. This is a further run with the same cause. High confidence that the line was missing, medium that the owner would have handed off.
   **Tier:** `needs-user: the fix waits as an item of follow-ups.md, so a second one is not to be applied from here`
3. **For finding 3:** a sentence in `.runner/node_modules/story-runner/agents/phase-owner.md`: when a fault no item asks for shows in one of two installs, compare them from the same state first (empty caches for both), and once the older one shows it too, log the follow-up and stop. Low confidence, from one run.
   **Tier:** `deferred: a later retro finds another owner that spent eight or more calls tracing a fault that no item asks for and that it then logged as a follow-up`

## Open questions

- **Finding 1: tell the owner, or hold the launch?**
  - (a) One line in the launch prompt (sketch 1).
  - (b) The runner does not take such a story on while a failed update stands.
  - **Recommendation:** (a), medium confidence: the runner can't tell which parked story waits for the update, and in this run the story had no `"target": "runner"` yet.
