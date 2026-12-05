# Tips from the grammar-tables-clause run

**Status:** IDEA, 2026-12-04. Written by the retro after `npm run run-queue` ran `grammar-tables-clause.md` (planner, plan check, phases P1 to P3, 2026-12-05 00:22 to 01:26).
**Related:** [queues.md](../../../meta/procedures/queues.md#the-planner), [planner.md](../../../../.claude/agents/planner.md), [conductor.md](../../../../.claude/agents/conductor.md), [conducting.md](../../../meta/procedures/conducting.md#running-with-subagents)

## Problem

The run cost about 8.5M weighted tokens over 64 minutes. The planner cost 1.8M (12 min) and the plan check 0.3M (2 min). The three conductors cost 0.72M, 0.71M and 0.93M, and 12 workers 4.1M. The phases took 16.9, 16.7 and 16.7 minutes. Each phase spent 3 to 4 minutes before its units started, 5 to 6.5 minutes on its slowest unit, and 6.5 to 7.5 minutes merging and checking. No worker held up its phase by much: E3, the slowest of P3, ran 1.4 minutes past E2. The workers' reads were sliced and fit their items.

**Tokens**

1. **Every conductor reads the steps of *Running with workers* that do not apply to it** (open opportunity `conductor-reads-unused-procedure-steps`). Each conductor read `conducting.md` lines 25–98 and 162–300 (about 12.4k tokens) as its third or fourth call. This happened in P1 call 3 (carry 101k), P2 call 3 (91k) and P3 call 4 (105k), 297k in all. Steps 2–4, 6–8, 13 and 15 (brief files, model choice, forks and the like) are about 23% of that text. They are built by `npm run brief` or do not apply to a `claude -p` conductor. That makes about **70k weighted** this run. The first retro estimated 130k.

**Time**

2. **Tests run twice at each phase end** (open opportunity `tests-run-twice-at-phase-end`). Each conductor ran `npm test` (1.1, 1.3 and 1.3 min) and then `npm run verify -- --allow-generate`, whose build runs the same suite again. That costs **3.7 critical-path minutes** this run. The procedure means it as a fast fail before a four-minute verify, and no `npm test` at a phase end failed this run.
