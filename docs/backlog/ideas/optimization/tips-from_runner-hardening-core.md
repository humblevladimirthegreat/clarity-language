# Tips from the runner-hardening-core run

**Status:** IDEA, 2026-12-08. Written by the retro after a queue run of `runner-hardening-core.md` (planned 04:17 to 04:25 UTC on 2026-12-08, then P1 to 04:37, P2 to 04:46, P3 to 05:17 and P4 to 05:37).
**Related:** [brief.ts](../../../../scripts/brief.ts), [planning.md](../../../meta/procedures/planning.md), [planner.md](../../../../.claude/agents/planner.md), [worker.md](../../../../.claude/agents/worker.md), [conductor.md](../../../../.claude/agents/conductor.md)

## Problem

The run cost about 10.0M weighted tokens and 80.6 minutes: planning 8.1 minutes (the planner and its 8 research units, started in one round), P1 12.3, P2 9.2, P3 30.6 and P4 20.1. Planning, P1 and P2 spent about what their tasks needed: no revision, no trim, no wait on the heavy slot, each full verify about 62 s. Two units of P3 and P4 hold the findings.

1. **F3 and M4 were each planned as one worker and took ten workers between them (about 700k weighted tokens of 4.0M, and about 5 to 8 minutes of P3's critical path).**
   - **The plan.** F3's **May edit** line named 22 files and M4's 24; the largest unit that one worker finished (K2) named 11. The planner knew: F3's item 5 began *This unit is large* and planned for continuations. `npm run brief` printed `[split]` on 8 of the plan's 10 units (planner calls 32 and 43), so the tag marked nothing about these two, and the planner split none.
   - **F3 (P3).** Six workers ran one after another, 04:48:13 to 05:15:39 (27.4 of P3's 30.6 minutes), for 2.35M tokens: 414k, 235k, 487k, 560k, 525k and 130k. Items 1, 2 and 4 could not be green until all three were done, so three handovers passed on a red worktree with nothing committed.
     - The first worker read for all four items (20 calls, 80k of context before its first edit) and landed only item 3: about 150k of its 414k.
     - Two of the six were extra cold starts: the first continuation stopped at 59k of context after the life transitions, and the fifth ran 2.0 minutes on fixtures. With the edits they made taken out, about 200k.
     - Each continuation read the life module again (first continuation call 3, second calls 4 and 5, third call 5), and the fourth read `run-queue-planning.ts` whole (call 6, 9k tokens, 44k carried) after the third had worked in it: about 120k.
     - The conductor wrote five continuation notes (calls 23, 26, 29, 32 and 35, 18k to 24k each): about 105k.
     - Should have cost about 1.75M: four workers, each ending green.
   - **F3's time.** The five handovers took the conductor 2.3 minutes, and the continuations spent 6.7 minutes before their first edits. A sequence planned around a compatibility layer (the life transitions first, then `run-queue.ts`, the phases module and the planning module as three units at once, then the world and the tests) comes to about 19 to 22 minutes against 27.4.
   - **M4 (P4).** Four workers, 05:18:31 to 05:35:31 (17.0 of P4's 20.1 minutes), for 1.68M. The first ran to 130k of context, 30k past its bound, began item 2 at 115k and stopped with only item 1 done: about 100k (low confidence). The conductor then ran items 2 and 3 at once and item 4 after them, which the plan could have named from the start. The order itself was needed, so M4 lost about a minute.
   - **A side effect.** The plan's *Commits* section and F3's item 5 told units to commit in their worktrees, against the conductor's notes. The first continuation stopped to ask, and M4's first worker committed.

2. **M4's first worker read `scripts/run-queue.ts` whole (about 120k weighted tokens; should be about 40k).** Calls 7 to 10 read the file's 1,400 lines in four consecutive ranges (15k tokens, about 42k in call cost and 81k carried over its 39 later calls), though the unit's item gave the line ranges item 1 needed (`Deps` 138-177). The P4 conductor then wrote *Do not read `scripts/run-queue.ts` in full* into M4-D's notes by hand. The worker's agent file already says to list headings and read ranges.

## Sketch

1. **A rule for a unit that cannot be split by file.** In `docs/meta/procedures/planning.md`, beside the `split` rule: a unit whose items cannot each end green on their own (a rewrite of a module's core types, say) is planned as a sequence of units over phases, never as one unit with continuations. The first unit adds the new types beside the old ones, the next units convert the callers and share no file, so they run at once, and the last removes the old types. The same sentence says that a plan never tells a unit to commit. Confidence: medium (the P3 conductor's *Inefficient* line asks for the same).
   **Tier:** needs-user: a rule on what a plan holds, in `planning.md`

2. **Whole reads of a long code file.** A sentence in `.claude/agents/conductor.md`: when a unit's list holds a code file of over 1,000 lines, the notes say to list it with `npm run -s outline -- FILE` and read ranges, never the whole file. Confidence: low (one worker in 18; the rule is already in the worker's file).
   **Tier:** deferred: a later retro finds another worker that read a code file of over 1,000 lines whole, in one Read or in consecutive ranges
