# Tips from the grammar-tables-close-tables run

**Status:** IDEA, 2026-12-05. Written by the retro after `npm run run-queue` ran `grammar-tables-close-tables.md`: one planner, three model plan checks (`a`, `a-r1` after the revision, `trial`), then phases P1 to P7.
**Related:** [conductor.md](../../../../.claude/agents/conductor.md), [conducting.md](../../../meta/procedures/conducting.md#running-with-subagents), [planning.md](../../../meta/procedures/planning.md)

## Problem

The run cost about 20.5M weighted tokens over 158 minutes, from 18:11 to 20:50. Planning took 36 minutes and 4.2M. The phases took 28, 15, 17, 15, 14, 17 and 16 minutes, and cost 4.1M, 2.5M, 2.2M, 1.6M, 1.7M, 1.5M and 2.6M. No token cause reached 50k weighted on its own.

**Time**

1. **One survey unit covered four independent shapes, and its continuations ran one after another** (**about 12.8 critical-path minutes**, P1). The plan's S3 (*Survey: the four shapes of the refactor*) had two items covering shapes A, B, C and E. Each shape reads different code (`enforce-binding.ts` and `enforce-structure.ts` for A and B, `LexWord.plural` and `enforceWord` for C, `Slot.set` and `sets.generated.ts` for E). It writes one worklist file, though, so the rule in `conducting.md` step 1 that *items that all write one file stay one unit* kept it whole. P1 launched 4 units, under a unit cap of 8.
   - S3 (`a7166ec7`) ran 18:51:03 to 18:55:21 and stopped at 42 tool calls with B, C and E left. The conductor briefed one continuation for all three (`aad7db0a`, 18:55:42 to 19:04:15, 43 tool calls), which stopped again with E left. A second continuation (`a421a6c8`, *shape E and Order*) ran 19:04:34 to 19:10:38.
   - S1, S2 and F1 were done by 18:57:51. From then until 19:10:38 the phase waited on S3's chain alone. The conductor sat idle in gaps of 4.3, 6.3 and 6.0 minutes. The phase report's *Inefficient* line names this too.
   - **Should have cost:** four shape units at launch, each about the length of S3's first run or of the others (4 to 7 minutes), done by about 18:58. That saves about 12.8 minutes. Briefing B, C and E as three continuations at once at 18:55 would alone have saved about 7.
   - Tokens: the chain cost 1.68M, and the two continuations spent about 150k on their first 10 calls finding their place again. Four split units would each pay a start of their own, so the tokens are not counted.

**Not counted.** The 2.1M and 17.6 minutes of the three model plan checks have already been addressed. That includes the re-check `a-r1`, which went over the whole plan again (50 calls, 1.0M, 7.3 minutes) rather than only the revised items. So has the planner reading alone into a 178k context before writing (2.0M, no research units). Commit `fc44ac5f` landed at 20:05 UTC, during this run, after its planning. It replaced the model check with the `plan-check` script, which the planner now runs before its commit, and gave the planner research units in `.claude/agents/planner.md`. P6's extra full verify (Inefficient line 6) cost about 2.5 minutes, under the bar.

## Sketch

1. **Split a survey by subject, and continue in parallel.** Add two sentences to `.claude/agents/conductor.md`, after the line on running a phase's units at once (line 33):
   > *A survey or census writes one worklist but is sized by what it reads: when its items cover subjects that read different code (shapes, row ranges, modules) and the phase is under the unit cap, split it into one unit per subject, each with its own worklist file. When a worker stops with several such subjects left, brief one continuation per subject, all in one message.*

   This narrows the *items that all write one file stay one unit* rule of `conducting.md` step 1 for read-heavy units only. A rows unit still writes its one file alone. Confidence medium: the split costs a few extra conductor turns (briefs, merges of separate worklist files) and saves the phase's longest worker chain.
   **Tier:** unattended

## Open questions

1. **Should the planner split it too?** S3 was written by the planner, and `planning.md` (line 161, the *more than two items over more than one file* rule) and `planner.md` have no survey-sizing sentence. Options: the conductor rule alone, which splits at brief time; or the same sentence in `planning.md` as well, so the plan's phases show the real unit count. **Recommendation:** start with the conductor rule. Add the planning sentence if a later retro finds a plan whose survey split would have passed the unit cap. Confidence medium.

## Ledger watch

OPT-003: not exercised, trigger not met: the rows units (R1, R4 to R7, Q1 to Q5) first wrote at calls 7 to 22 and peaked at 29k to 85k. None needed a continuation, and R1 (57 tool calls) spent its early calls on row schema and grammar files.
OPT-011: not exercised, no Bash call in the 7 conductors ran to its timeout, and each process exited within 0.35 s of its transcript's last entry.
OPT-013: helped, after each of the 6 consolidations (`7a964950` to `9576f48e`) the Phases list held only the phases still to run, and the runner launched each of P1 to P7 once.
