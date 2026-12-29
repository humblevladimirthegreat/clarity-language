# Tips from agent-ideas-refill-2026-12-29

**Status:** IDEA, 2026-12-29 (retro of `agent-ideas-refill-2026-12-29.md`).
**Related:** [leaves and specialists](../../../../.runner/node_modules/story-runner/docs/conducting.md#running-with-subagents)

One phase, one owner (`a681866a`), one `researcher`, then the auditor: 2.5M weighted tokens, $8.41, 19 minutes for the phase. The effort (`xhigh`) fitted: the refill settles rulings itself, and no check judges whether a ruling is right.

## Problem

1. **A long call sent after a foreground `Agent` call in the same message was dropped and written again** (P1 calls 37 to 39): **about 100k weighted and 1.2 critical-path minutes avoidable** (high confidence on the cause, medium on the amount). It should have cost nothing beyond the first writing.
   - Call 37 started the `researcher`, and call 38, in the same message, wrote the bodies of the seven root-cause stories (about 29,000 characters). Call 38 waited for the `researcher`. Then the report came as a message, and call 38 returned *This call has not run, because a message for you came first*.
   - The owner wrote the batch again as call 39 (11k output tokens, 105k for the API call), and the dropped copy stayed in its context (25k of carry).
   - Not a single case: a search of the saved transcripts found the same error in 15 others since 2026-12-18, nearly always for a Bash call sent beside an `Agent` call. Those calls were under 1,000 characters, so each cost little.

Below the threshold:

- The owner's *Inefficient* line names about 60k tokens of procedure prints. They were rules the refill needed.
- The one gap over 2 minutes is finding 1: 1.3 minutes of writing call 38, then the wait for the `researcher`.
- The `timeout` flag on call 23 is false, by the fault `docs/backlog/follow-ups.md` already lists.

## Sketch

1. **For finding 1:** in `.runner/node_modules/story-runner/agents/phase-owner.md`, add to the **Driver worktree** rule, where it says to wait for leaves in the foreground: *In a message with a foreground `Agent` call, put any other call before it, or send it in the next message: a call after it can wait for the agent and then be dropped when the report arrives.* No hook can carry this: it would run only once the long call is written.
   - **Confidence:** medium
   - **Tier:** needs-user: the file it names is the queue runner's, an installed package that git does not track and nobody edits here (`AGENTS.md`). Add the sentence in the runner's own repository, then run `npm run update`; or, if it should hold for this project alone, put it in `.runner/agents/phase-owner.md`
   - **Probe:** `agent researcher` or `agent worker`

## Open questions

1. **Should the sentence cover every call, or only long ones?** (a) Every call; (b) only a call with a long body. **Recommendation:** (a), since a dropped check or commit is easy to miss and the order costs nothing (medium confidence). Not tested: whether a call placed before the `Agent` call always runs.
