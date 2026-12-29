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
   - **Tier:** unattended
   - **Probe:** `agent researcher` or `agent worker`

## Open questions

1. **Should the sentence cover every call, or only long ones?** (a) Every call; (b) only a call with a long body. **Recommendation:** (a), since a dropped check or commit is easy to miss and the order costs nothing (medium confidence). Not tested: whether a call placed before the `Agent` call always runs.

## Ledger watch

OPT-153: not exercised, no grammar page edited; the matches are text in story bodies and a scratch script
OPT-154: not exercised, no lint fault came up: both `verify -- --changed` runs passed at once (57 s and 93 s), with no `--lints` round
OPT-195: not exercised, trigger not met: no list of examples was sorted by hand; the matches are the scripts that wrote the stories and printed summaries
OPT-218: no effect, the owner did not use `--grep`: it saved the summaries of `docs/grammar` (call 31) and wrote its own `sum.mjs` to print the sections it needed (calls 32 and 33, about 5k tokens, 19k of carry)
OPT-261: not exercised, trigger not met: no `engine-diff` ran; the matches are text in story bodies
OPT-302: not exercised, no `claims -- --solver` ran; the match is text in a story body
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
OPT-303: not exercised, probe matched nothing
