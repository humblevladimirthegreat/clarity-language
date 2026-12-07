# Tips from the cloud-launch-hold run

**Status:** IDEA, 2026-12-07. Written by the retro after `npm run run-queue` ran `cloud-launch-hold.md` (planning and phases P1 to P3, 2026-12-07 22:59 to 23:41 UTC).
**Related:** [planner.md](../../../../.claude/agents/planner.md), [worker.md](../../../../.claude/agents/worker.md), [test.mjs](../../../../scripts/test.mjs)

## Problem

The run cost about 3.7M weighted tokens: the planner 0.7M and its four research units 0.4M, the three conductors 1.0M, and the eight workers 1.6M. It took 42 minutes: planning 6.3, P1 8.3, P2 8.7 and P3 18.5. The plan needed no revision and no trim, and every phase came back `DONE`.

Outside the two findings, nothing passed a threshold. Each phase started its workers in one message and ran the full `verify` once (2.0 to 2.1 minutes). P1's cold baseline (153 s, which its report names) held `unit-worktree add` for 124 s. No conductor had an idle gap: the 7.7-minute gap in P3 is the wait for W1.

**1. The planner read the files its research units were reading (about 160k weighted tokens, about 120k avoidable).**

- **Where:** planner session `3422e152`, calls 13 to 21 (23:00:16 to 23:01:12): 117k of call cost and 41k of carry, at 60k to 92k of context.
- **What happened:** the planner started four research units in one message (calls 7 to 10), with good prompts: a question each, the files to look at, and *paths, symbols and line numbers, no file contents*. The units ran from 23:00:09 to 23:01:09. During that minute the planner read the same files itself: `run-queue-slots.ts` 155 to 232, `run-story-launch.ts` 1 to 186, `run-story-record.ts` 1 to 107, three ranges of `run-story-watch.ts` and `run-story.ts`, and three ranges of `run-queue.ts` and `backlog-queue.ts`. Each range belongs to one unit's question.
- **What it should have cost:** nothing until the answers came, then the few slices an answer left open (calls 22 to 26 are of that kind, and are not counted here): about 40k.
- **Why:** *Research* step 3 in `planner.md` says to write the plan from the answers and names when to read source, but it says nothing about the minute the units run, and the planner filled it. The reading cost no time, since the units ran beside it. It cost tokens twice: the units' 360k covered the same ground.

**2. One hung test run held P3 for 5.6 minutes (about 4.6 avoidable with a time limit, and about 40k weighted tokens).**

- **Where:** P3, worker W1 (agent `ac2b5794`), calls 19 to 23 (23:26:23 to 23:31:59). W1 was P3's critical path: U1 had finished at 23:26:56, and D1 and the phase's `verify` waited for the merge.
- **What happened:** W1 wrote a test fake with `onPause?.(++pauses)`. With no `onPause` the counter never advanced, and the watcher under test looped. Call 19 ran `npm test -- scripts/run-story.test.ts 2>&1 | tail -30` with no time limit. Bash moved it to the background at 120 s. Call 20 then waited 200 s more for the output file to fill, which a pipe into `tail` never lets it do before the end. W1 killed the run at 23:31:59, by then at 8 GB.
- **What it should have cost:** that file runs in about 2 s, and the slowest test file in `scripts/lib/test-times.tsv` takes 32 s. Under `timeout 60` the run would have ended a minute in.
- **After the kill:** W1 found the test and the cause in 1.7 minutes and about 100k (calls 24 to 34), with `--test-name-pattern` runs under `timeout 40` and a scratch probe. That part was needed as the tooling stands. A test runner that named the hung file would shorten it.

## Sketch

**1.** One sentence in `.claude/agents/planner.md`, *Research* step 2 or 3: while the units run, read none of the files you named in their prompts; wait for the answers, then read only what step 3 allows. Confidence: **medium**. It is one run, but the rule it sharpens is already there and the cost is plain in the calls.

**Tier:** unattended

**2.** Two sentences in `.claude/agents/worker.md`, beside the rule on `npm test -- FILE`: run it as `timeout 90 npm test -- FILE`, since a test file runs in seconds; a run that reaches the limit, or that Bash moves to the background, is hung, most often on a loop in a fake you just wrote, so kill it and find the test with `--test-name-pattern`, and never wait for it or poll its output file. Confidence: **medium**. The 90 s leaves room over the slowest file (32 s).

**Tier:** unattended

## Open questions

1. **Should the test runner stop a hung file itself?** The worker wording only helps a worker that follows it.
   - (a) The wording of sketch 2 alone.
   - (b) Also a limit in `scripts/test.mjs` for a run with file arguments: stop a shard at about ten times its files' recorded seconds (90 s at least), print the files it held, and exit non-zero. This changes what a script does by default, so it is the user's to decide.
   - (c) A cap in the shared fake `git` of `scripts/run-story.test.ts`, which throws after some 50 calls. W1 added that line to find the loop and removed it. It covers one test file only.

   **Recommendation:** (a) now, and (b) if a later retro finds another hung test run. Confidence: **medium**.

## Ledger watch

- OPT-003: not exercised, no rows unit (8 workers, all on `scripts/` code and procedure pages)
- OPT-011: not exercised, 0 Bash calls ran to their timeout in 3 conductors, and each process exited within 0.4 s of its report with no background task left
- OPT-016: not exercised, no continuation and no unit that ran `engine-diff`
- OPT-017: not exercised, no unit moved a declaration or spent calls correcting an anchor
- OPT-018: not exercised, the planner edited only the plan (32 calls) and no check was spent on a planner's count
- OPT-019: helped, 0 refused Edits in 8 workers over 53 Edit calls; W1 read the file again after each Bash edit (calls 9 to 11 and 32 to 34)
