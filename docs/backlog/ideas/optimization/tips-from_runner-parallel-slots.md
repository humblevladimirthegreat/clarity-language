# Tips from the runner-parallel-slots run

**Status:** IDEA, 2026-12-07. Written by the retro after `npm run run-queue` ran `runner-parallel-slots.md` (planner, phases P1 to P4, 2026-12-07 14:29 to 15:21 UTC).
**Related:** [worker.md](../../../../.claude/agents/worker.md)

## Problem

The run cost about 5.9M weighted tokens over 51 minutes: 5 sessions, 21 subagents, 502 API calls. The planner took 8.6 minutes and 30 calls, with 8 research units in one round (0.69M, each done within 1.1 minutes); `plan-check` passed first time, with no revision and no trim. The four phases took 8.1, 9.7, 13.7 and 10.6 minutes and all came back `DONE`.

There is no time finding. No transcript had a gap over 4.9 minutes, and each conductor's long gaps were waits for its slowest worker. Each phase ran one full `verify` at its end (60 to 75 s). C1's continuation (P3) started 22 s after the first worker stopped.

Three costs were measured and left out, since the task needed them:

- **C1's second worker (282k).** It ran its 31 calls at 10k to 60k of context. The first worker had stopped at 104k, so the same calls there would have cost more.
- **`scripts/run-queue.ts` read whole by B1 and C1 (13k tokens, about 61k of carry each).** Both units changed the `QueueRun` class from end to end.
- **The `tsc runner-ui` error in P2's baseline.** P2's *Inefficient* line says P1's full verify missed it. It did not: main's commit `0778b3352` (*clearer runner UI*, 14:39 UTC, during P1) added a read of `status.story` to `scripts/runner-ui/page.ts`, and the runner's rebase before P2 put it under A5's type change. The baseline caught it 2 minutes later and B2 fixed it.

**1. Edit refused because the file's Read was missing or out of date (about 100k weighted tokens in 5 of 13 workers; about 85k avoidable).**

Eleven Edit calls were refused, and each refusal was followed by a Read of a few lines in a call of its own and then the same Edits again.

| Worker | Refused | Why | Refused call | Read call after |
|--------|---------|-----|--------------|-----------------|
| B1 (P2) | calls 17 and 18 | the python edit at call 16 changed `run-queue.ts` after the Read at call 3 | 19k | call 19, 10k |
| C1 (P3) | calls 18 to 22 | the scratch script at call 17 changed `run-queue.ts` after the Read at call 3 | 17k | call 23, 12k |
| D2 (P4) | calls 5 and 6 | two pages read only with `outline` and `sed -n` | 14k | calls 7 and 8, 6k |
| A4 (P1) | call 5 | `run-queue-prompts.ts` read only through Bash | 7k | call 7, 6k |
| C1 continuation (P3) | call 8 | `run-queue.ts` read only through Bash (`sed -n`, `sed -i`) | 6k | call 10, 8k |

That is 63k in refused calls and 42k in the Read calls after them. A4's and the continuation's refused calls also carried one useful Bash call each, so about 100k was spent on the cause. A Read of a few lines sent in the response that runs the script, or as the first read of the file, would have cost about 15k in all. It also cost about a minute of wall-clock time, half of it in B1 and C1, the slowest workers of their phases.

`worker.md` names the second case (a file never opened with Read) and three workers still hit it: the same file tells them to read line ranges, and they read them with `sed -n`. It does not name the first case at all. Its edit rule sends a worker to a script for a large change and to Edit for a short one, so a worker that follows it uses both on one file, as B1 and C1 did.

## Sketch

**1.** In `.claude/agents/worker.md`, extend the bullet that starts *Write and Edit refuse a file you have not opened with the Read tool* with two sentences:

- Edit also refuses a file that a Bash command changed after your last Read of it (a scratch script, `sed -i`, a heredoc append). Read a few lines of that file in the response that runs the command, before the next Edit.
- Read the ranges of a file you will Edit with the Read tool (`offset` and `limit`), not with `sed -n`, so the Edit is accepted.

Expected saving: about 85k weighted tokens in a run of this size, about 7k for each worker that would have hit it. To watch it, count the tool results that hold *modified since read* or *has not been read yet* in each worker's transcript.

Confidence: medium. The sentence on a changed file names a failure the file does not name yet. The rule on an unread file is already there and was missed three times, so the second sentence may not catch every case.

**Tier:** unattended

## Open questions

**Should a hook back the wording up?**

- **Wording only.** Two sentences in `worker.md`, as sketched.
- **A nudge after the first refused Edit.** A `PostToolUse` hook that adds the rule as context when an Edit result holds one of the two refusal messages. It would save only a second refusal in the same worker, and no worker in this run had one of the same kind.
- **A nudge after a Bash call that writes a tracked file.** It would fire before the refusal, but a hook cannot tell cheaply which Bash calls write a file the worker will Edit next.

**Recommendation:** wording only, with **medium** confidence. Each worker hit each case once, so a nudge after the refusal saves nothing, and the nudge before it has no cheap trigger. If a later retro counts 5 or more refused Edits again with the wording in place, look at the hook then.

## Ledger watch

- OPT-003: not exercised, no rows unit: all 13 units edited runner scripts or procedure pages
- OPT-011: not exercised, no Bash call ran to its timeout (the longest was the full verify, 75 s), and the 4 conductors exited within 6 s of their last call
- OPT-016: not exercised, the one continuation (C1, P3) belongs to a unit that runs no `engine-diff`: 0 `engine-diff` calls in either C1 worker
- OPT-017: not exercised, no phase report names a move target or an anchor that a worker had to correct, and the page units D1 and D2 finished in 23 and 16 calls
- OPT-018: not exercised, the planner wrote only the plan and its state file in 31 calls, and applied nothing under `scripts/`
