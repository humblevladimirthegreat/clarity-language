# Tips from the run-story-in-cloud run

**Status:** IDEA, 2026-12-07. Written by the retro after `npm run run-queue` ran `run-story-in-cloud.md` (planning and phases P1 to P4, 2026-12-07 15:29 to 16:22).
**Related:** [brief.ts](../../../../scripts/brief.ts), [planner.md](../../../../.claude/agents/planner.md)

## Problem

The run cost about 6.0M weighted tokens: the planner 1.0M and its seven research units 0.5M, the four conductors and the merger 1.6M, and the 14 workers 2.9M (P1 0.8M, P2 0.7M, P3 0.8M, P4 0.5M). It took 53 minutes: planning 11, P1 9.7, P2 12, P3 11 and P4 7.7.

1. **The planner worked out two heading slugs by hand (about 127k weighted tokens, about 105k avoidable).** Its plan cited two sections of the story whose headings hold code: `2. Launch: npm run run-story -- <id> --cloud [--ceiling N]` and `3. Run: …`. It guessed the anchors, and `npm run brief` and `npm run -s plan-check` answered `cite run-story-in-cloud.md#2-launch-…: no such section` for seven units (planner call 28). The message names the anchor that failed, not the ones the page has. So the planner searched `scripts/lib/brief-plan.ts` for the slug rule, wrote `tmp/scratch/slug-probe.ts`, found that the function it imported was not exported, rewrote the script's imports with `sed`, ran it, and then fixed the plan (calls 29 to 35). Each of those seven calls carried about 178k of context, so they cost 19k to 23k each. With the page's nearest anchors in the message, the fix is the one `sed` and re-check of call 35: about 22k. The planner did run both checks before its commit, so no revision was spent.

No time finding. Planning was two long turns (4.2 min of design after the research units, 2.6 min writing the plan), and the research units ran at once for 1 minute. In each phase the workers started in one message and the slowest took 3.6 to 5.6 minutes. Each phase's final `verify` took 1.3 to 2.3 minutes, and no transcript had a gap over 4.2 minutes. The start baselines held the conductor about 1 minute each in P1 and P2. The costs in the phase reports' *Inefficient* lines are small: three calls the `deny-run-queue` hook refused (about 30k in total), and one extra `verify --changed` each for A1 and C3, off the critical path.

## Sketch

1. **Name the page's nearest anchors in the cite warning.** In `citedSections` of `scripts/brief.ts` (line 267), when the file is found and the id is not, append up to three of the page's section ids that share the longest prefix with the id: `run-story-in-cloud.md#2-launch-…--id---cloud…: no such section (nearest: #2-launch-npm-run-run-story-------cloud---ceiling-n)`. `npm run -s plan-check` passes the same string on as its issue, so the planner and the runner's revise prompt both get it. Three tests compare the old string whole: `scripts/brief.test.ts` (lines 500 and 522) and `scripts/lib/plan-check.test.ts` (line 55). No other code reads the message. Confidence: **medium** (the fix is sure where the cause comes up; this is its first measured case).
   **Tier:** unattended

## Open questions

- **Should the fix be in the message or in the planner's instructions?** The options are: (a) the message names the nearest anchors, as above; (b) a sentence in `.claude/agents/planner.md` telling the planner how to print a heading's anchor before it cites it; (c) story headings with code in them get an explicit `{#id}`. (b) costs a call on every plan, and no script prints a page's anchors today; (c) is a rule for whoever writes stories. **Recommendation:** (a), **medium** confidence: it costs nothing when the anchors are right, and it also reaches a worker or a conductor whose brief has the warning.

## Ledger watch

- OPT-003: not exercised, no rows unit in the plan
- OPT-011: not exercised, no Bash call ran to its timeout, and each of the 4 conductors exited within 1 s of its last call
- OPT-016: not exercised, no continuation and no worker ran `engine-diff`
- OPT-017: not exercised, no unit corrected a move target or an anchor; the two wrong cite anchors were the planner's own, caught by its `brief` run before the commit (finding 1)
- OPT-018: not exercised, the planner applied nothing in the worktree and the plan gave no count from a trial
- OPT-019: helped, 3 refused Edits in 2 of 14 workers (A3 two, B1 one, one extra Read each), against 11 in 5 of 13; A3's second (call 16) came after its own scratch-script edit of `run-queue-phases.ts` (call 13), the case the wording names
