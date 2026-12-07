# Tips from the shared-interpretation run

**Status:** IDEA, 2026-12-07. Written by the retro after `npm run run-queue` ran `shared-interpretation.md` (planner, phases P1 to P3, 2026-12-07 07:05 to 13:32 UTC, with a stop for the user's decisions between P1 and P2).
**Related:** [worker.md](../../../../.claude/agents/worker.md), [conductor.md](../../../../.claude/agents/conductor.md), [planner.md](../../../../.claude/agents/planner.md), [conducting.md](../../../meta/procedures/conducting.md#running-with-subagents), [planning.md](../../../meta/procedures/planning.md)

## Problem

The run cost about 13.8M weighted tokens over 92 minutes of work. The four main sessions cost 3.8M. The workers cost 10.0M: the planner's 8 research units 0.6M, P1's 6 units 2.6M, P2's 9 workers 4.3M and P3's 11 workers 2.5M. Planning took 7.7 minutes, P1 16.0, P2 50.8 and P3 17.5.

Planning, P1 and P3 show no finding. The planner started its 8 research units in one message, ran `brief` and `plan-check` before its commit, and needed no revision. P1 and P3 each launched their units in one message and spent under 2 minutes on any one check.

P2 is where the cost sits. Two of its five units stopped at the call cap: R1 took three workers (747k, 459k and 608k) and S1 two (890k and 599k). The R1 chain ran from 12:29:53 to 13:00:51, 31.0 of the phase's 50.8 minutes, while S2, F1 and G1 were done by 12:35 and S1 by 12:55. A restart itself is not the waste: a fresh worker at 40k of context costs less per call than the stopped one would have at 120k. The two findings below are what the restarts and the first workers paid beyond that.

Below the threshold, so no finding: Y1 ran `verify` twice (178 s and 132 s) because a stale read-by block failed the first run, about 2.5 critical-path minutes.

**Tokens**

1. **Two first workers corrected facts they were handed, late and at 80k to 120k of context** (about 265k weighted tokens, about 1 critical-path minute).
   - R1, first worker, calls 16 to 24 (125k): the plan told it to move `sayRules` to `src/interpret/solve-say.ts`. That would close an import cycle (`translate` to `solve-say` to `solve-questions` to `translate`), which `deps` fails. The worker spent 9 calls on imports and on the `deps` and `move-decl` tools before it chose `translate-helpers.ts`.
   - S1, first worker, calls 31 to 38 (139k): it wrote a scratch script to check its 40 row anchors, found 8 that no page has (one of them, `joins.md#everything-ua`, is in the plan's table from K1), and ran 7 greps over headings to find the right ones.
   - Both units stopped at the cap soon after. Checked where the fact was written, each would have cost about 15k: one `npm run -s deps` call in the planner's research unit, and one loop over the anchors in K1 as it wrote its table.

**Time**

2. **A worker that stops at its cap runs the unit's whole end check, and the next worker's brief tells it to save the engine record again** (about 6.5 critical-path minutes, about 80k weighted tokens).
   - R1, first worker, calls 48 to 50: with half of item 1 done it ran `verify --changed` (53 s), `engine-diff --diff` (209 s) and `round-trip --check` (76 s), 5.7 minutes before its handback. The third R1 worker ran all three again at the unit's end (calls 67 to 70: 38 s, 93 s, 156 s). S1's first worker did the same (calls 47 to 49: 56 s, 106 s, 85 s), off the critical path.
   - R1, second worker, call 13: its brief still held the line *`npm run engine-diff -- --save --reuse` before your first edit*. The conductor had committed the first worker's edits in the worktree, so `HEAD` was no longer the fork commit, and the command ran for 89 s and saved a new record. `--diff` refused that record at call 43, and the conductor copied the fork commit's record back into both worktrees (conductor call 63). This is the P2 report's first *Inefficient* line.
   - A stop needs the tree green, which `verify --changed` gives in about a minute. The engine diff and the round trip judge the finished unit, and the worker that finishes it runs them. That leaves about 4.8 minutes avoidable in the first R1 worker and about 1.8 in the second.

## Sketch

1. **Checked facts in a plan** (finding 1). A sentence in [planner.md](../../../../.claude/agents/planner.md): when a unit moves a declaration, the planner or its research unit runs `npm run -s deps` on the target first; and a research unit that reports a table of page anchors checks that each one resolves before it reports. Confidence **medium**: one case of each.
   **Tier:** deferred: a later retro finds another unit that spent 5 or more calls correcting a move target or an anchor that its plan or a research table gave it

2. **No second save in a continuation** (finding 2, the second worker). A sentence in [conductor.md](../../../../.claude/agents/conductor.md), where it covers briefs: *A continuation's notes say not to run `engine-diff --save --reuse`. Once you commit the first worker's edits in the worktree, `HEAD` is no longer the fork commit, so the command saves a new record and `--diff` refuses it (R1 of `shared-interpretation.md`, 89 s).* Confidence **high**.
   **Tier:** unattended

3. **A cap stop checks with `verify --changed` only** (finding 2, the first workers). A sentence in the *Stop* section of [worker.md](../../../../.claude/agents/worker.md): at a stop with items left, run `verify --changed` and report its line; leave `engine-diff --diff` and `round-trip --check` to the worker that finishes the unit, and say in **left:** that they are still to run. Confidence **medium**.
   **Tier:** needs-user: it moves two checks from every stop to the unit's end, so a difference the first worker caused is found by a worker that did not write it

## Open questions

1. **Should a stopped worker skip the engine diff?** The options are: `verify --changed` only at a stop (sketch 3); keep all three checks, as today; or keep the engine diff only when the stopped worker edited rules that go into every program, as R1's first worker did. **Recommendation:** `verify --changed` only, confidence **medium**. The first R1 worker's diff came back with 0 differences, and the conductor's phase-end diff covers the merged tree either way.

2. **What should a conductor do when its own added item makes `brief` warn `split`?** At launch the P2 conductor added item 3 to R1 (the pair row from the user's answer 2), the brief line showed `[split]`, and R1 was launched as one unit. The third R1 worker then spent 10.5 critical-path minutes on that item. The options are: launch as is, and let a continuation take the item (today); make the item its own unit of the phase; or report `BLOCKED`. Item 3 edits `translate.ts` and the goldens, as items 1 and 2 do, so the rule that units share no file would have put it after R1 in any case, and a continuation is what that order costs. **Recommendation:** no change, confidence **low**: this run gives no basis to prefer another option.

## Ledger watch

- OPT-003: not exercised, R1 (the run's one row unit, a solver row in a code unit) read engine code for 36 calls before its first edit and stopped at its cap, but its notes carried the conductor's probe output, so the trigger (a rows unit with no probe) was not met
- OPT-011: not exercised, no Bash call of the 3 conductors ran to its timeout (the longest was P2's full verify, 112 s), and each process ended 0.3 s after its transcript's last entry
