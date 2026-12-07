# Tips from the word-shape-leftovers run

**Status:** IDEA, 2026-12-07. Written by the retro after `npm run run-queue` ran `word-shape-leftovers.md` (planning 19:38 to 19:43 UTC, phase P1 20:33 to 21:10 UTC, 2026-12-07), in one of four slots beside `ageben-spec`, `bounded-evaluator` and `who-knows-what`.
**Related:** [heavy-lock.mjs](../../../../scripts/lib/heavy-lock.mjs), [queues.md, slots](../../../meta/procedures/queues.md#slots), [queues.md, overload](../../../meta/procedures/queues.md#overload), [planner.md](../../../../.claude/agents/planner.md)

## Problem

The run cost about 1.7M weighted tokens: the planner 0.37M and its four research units 0.27M, the conductor 0.5M, and the five workers 0.57M. Planning took 5.2 minutes and P1 36.8. Not counted here: a first P1 conductor (session `bdc610c6`, 12 calls, 3.2 minutes) ended when the runner was restarted at 20:17, and the phase started again at 20:33.

**Tokens**

1. **Unit C's plan stated an output that nothing had shown, so C needed a continuation (about 180k weighted tokens, about 120k avoidable, and 1 critical-path minute).** The plan told C to print a row file through `renderBlocks`, and to test that `--render src/grammar/hooks/joined.ts` prints the row `reserved.hookCompound.threeLetterRoot` with a `shape` line. That row is a word rule, and `renderBlocks` never shows word rules. The fix needed `src/grammar/render.ts`, which was outside C's *May edit*.
   - The research unit (*read-only: grammar-rows --render*, 7 calls) was asked for the first 5 lines of `--render` on the row file, which is the error today. Nobody ran `renderBlocks` on `joined.ts` to see what it prints. The planner's call 14 grepped the row id across `docs/grammar` and `docs/meta`, which was the hint.
   - C's first worker (17 calls, 133k) stopped and reported it, as it should. The conductor spent calls 26 to 29 (about 52k) reading `render.ts` and `joined.ts` and writing the continuation notes. The second worker (19 calls, 127k) added `wordRuleLines`.
   - With the right premise, one worker would have done both parts in about 190k, with no conductor calls on it. C's second worker ended 58 s after D, the slowest of the other units.

**Time**

1. **Waits on the machine's one heavy-build slot took about 17.6 of P1's 36.8 minutes.** `HEAVY_SLOTS` went from 2 to 1 in `190ce4210`, minutes before the phase, because two full verifies beside four phases left under 1 GB free. The runner's `parallel` stayed 4. In this window the main checkout's `tmp/state/heavy-runs.jsonl` lists 29 heavy runs from six checkouts, and the slot was held in 68 of the 69 samples in `machine-load.jsonl`. The waits on this run's critical path:
   - Conductor call 12, `engine-diff --save --reuse`: waited 78 s, ran 114 s.
   - The start baseline (call 11, in the background): waited 451 s, ran 149 s, 794 s in all. Call 17, `unit-worktree add A B C D`, waited on it for 534 s of its 600 s timeout. The workers started 13.6 minutes into the phase; the two runs alone take about 4.4.
   - The workers' round: B's `engine-diff --diff` waited 107 s for the slot, D's waited behind B's on the checkout lock, and the C continuation's `verify --changed` (59 s of work) waited 247 s behind both. That is about 3.2 minutes on the critical path.
   - Conductor call 39, the full verify: its build waited 337 s and ran 97 s (438 s in all).

   With a free slot each time, the phase would have taken about 19 minutes. Memory was not short in the window: `MemAvailable` had a minimum of 8.3 GB and a median of 16.9 GB of 31 GB, with no OOM kill. The 1-minute load had a median of 9.6 and a peak of 22 on 12 cores.

No other finding. The planner made 20 calls in two long turns and started its four research units in one message. The four workers' scoped verifies ran 123 to 152 s side by side, against 59 s for one alone, which is machine load and under the bar.

## Sketch

1. **A research unit runs the function whose output the plan will assert.** In `.claude/agents/planner.md`, where it says what a research unit returns: when the plan will tell a unit to test that a named function or command prints a given row, id or line, a research unit runs it on that input and returns the matching line, or reports that it is absent. Here that was one scratch probe of `renderBlocks` on `joined.ts`. Confidence: medium. It is one case, and it is the third kind of plan fact that a worker corrected late, after the move targets and anchors of OPT-017.
   **Tier:** deferred: a later retro finds another unit that needed a continuation, or spent 5 or more calls, because its plan asserted an output of a function or command that no planner or research probe had run

2. **Fit the heavy slots to the stories run at once.** Four stories each need an `engine-diff` save, a baseline and a full verify per phase, plus their workers' `engine-diff --diff` runs, and all of them pass through one slot. So the four phases advance at the pace of that slot. The fix is one of the shapes under *Open questions*; each changes how much runs at once, so it is for the user. Confidence: medium that a second slot gated on memory would remove most of the wait.
   **Tier:** opportunity: heavy-slot-wait, 17.6 critical-path minutes

## Open questions

- **How should the slots and the stories fit?**
  - (a) A second slot gated on memory: in `scripts/lib/heavy-lock.mjs`, a heavy run takes a second slot only while `MemAvailable` in `/proc/meminfo` is above a floor, such as 12 GB. One full verify peaks at about 4.8 GB. The overrun that led to one slot came when `engine-diff` saves took no slot; they take one now.
  - (b) Lower `parallel` to 2 in the runner's settings file while `HEAVY_SLOTS` is 1. Each story waits less, and the queue's throughput stays bound by the slot.
  - (c) Take fewer slots: let a worker's `engine-diff --diff` on an engine unit wait for the conductor's one run on the merged tree. That removes two of this phase's six slot holds, and it weakens a per-unit check.
  - (d) Leave it, and take the waits as the price of the memory cap.

  **Recommendation:** (a), with **medium** confidence. It keeps the cap's protection and uses the memory the window shows free. If the floor is hard to set, (b) is the cheap interim.

## Ledger watch

- OPT-003: not exercised, D (the one rows unit) finished in 25 tool calls at a 30k peak, and the 4 brief summary lines carried no `probe` warning
- OPT-011: not exercised, no Bash call ran to its timeout (the longest, `unit-worktree add`, took 534 s of 600 s), and the conductor's process ended 0.3 s after its last transcript entry
- OPT-016: not exercised, the one continuation (C) belongs to a unit that runs no `engine-diff`; its notes still said *Do not run `engine-diff`*, and it ran none
- OPT-017: not exercised, C's wrong plan fact was an expected output, not a move target or an anchor, and no unit corrected either
- OPT-018: not exercised, the planner wrote only the plan and its state file in 20 calls, and applied nothing under `src/` or `scripts/`
- OPT-019: helped, 1 refused Edit in 5 workers (the C continuation, call 19, on a test file its first worker wrote; one 6-line Read and a second Edit, about 7k), against 11 in 5 of 13 workers in the run that raised it; A, B, D and C's first worker had none
