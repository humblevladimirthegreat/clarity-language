# Tips from the grammar-tables-clause run

**Status:** IDEA, 2026-12-04. Written by the retro after `npm run run-queue` ran `grammar-tables-clause.md` (planner, plan check, phases P1 to P3, 2026-12-05 00:22 to 01:26).
**Related:** [queues.md](../../../meta/procedures/queues.md#the-planner), [planner.md](../../../../.claude/agents/planner.md), [conductor.md](../../../../.claude/agents/conductor.md), [conducting.md](../../../meta/procedures/conducting.md#running-with-subagents)

## Problem

The run cost about 8.5M weighted tokens over 64 minutes. The planner cost 1.8M (12 min) and the plan check 0.3M (2 min). The three conductors cost 0.72M, 0.71M and 0.93M, and 12 workers 4.1M. The phases took 16.9, 16.7 and 16.7 minutes. Each phase spent 3 to 4 minutes before its units started, 5 to 6.5 minutes on its slowest unit, and 6.5 to 7.5 minutes merging and checking. No worker held up its phase by much: E3, the slowest of P3, ran 1.4 minutes past E2. The workers' reads were sliced and fit their items.

**Tokens**

1. **The planner searched git history for earlier batch plans** (key `planner-hunts-landed-plans`). Landed plans are deleted from the tree. To use an earlier batch's plan as a worked example, the planner ran five `git log` searches (calls 13 to 17, about 43k) before it found the queue's `<id>.md: planned by the run queue` commit of `grammar-tables-first-leftovers.md`. Later it ran five more (calls 64 to 68, about 94k, with context at 157k) to find `grammar-tables-knowing-frames.md`, which was planned before the queue existed. Total about **137k weighted**. One lookup command would have cost about 15k. Nothing tells the planner where a landed plan lives.
2. **Every conductor reads the steps of *Running with workers* that do not apply to it** (open opportunity `conductor-reads-unused-procedure-steps`). Each conductor read `conducting.md` lines 25–98 and 162–300 (about 12.4k tokens) as its third or fourth call. This happened in P1 call 3 (carry 101k), P2 call 3 (91k) and P3 call 4 (105k), 297k in all. Steps 2–4, 6–8, 13 and 15 (brief files, model choice, forks and the like) are about 23% of that text. They are built by `npm run brief` or do not apply to a `claude -p` conductor. That makes about **70k weighted** this run. The first retro estimated 130k.

**Time**

3. **Tests run twice at each phase end** (open opportunity `tests-run-twice-at-phase-end`). Each conductor ran `npm test` (1.1, 1.3 and 1.3 min) and then `npm run verify -- --allow-generate`, whose build runs the same suite again. That costs **3.7 critical-path minutes** this run. The procedure means it as a fast fail before a four-minute verify, and no `npm test` at a phase end failed this run.

## Sketch

1. **Tell the planner where a landed plan is.** Add two sentences to *The planner* in `docs/meta/procedures/queues.md`:
   > A landed plan is gone from the tree. Read one the queue planned with `git show $(git log --all --format=%h -1 --grep='^<id>.md: planned'):docs/plans/ready/<id>.md`. A plan from before the queue has no such commit, so use the last batch the queue planned instead.

   I tested the command: it finds `grammar-tables-first-leftovers.md` (`fa49c1a3`) and this plan (`d777cca8`). Confidence **medium**.
   **Tier:** unattended
2. **Name the steps a conductor reads.** One line of `.claude/agents/conductor.md` would list the steps of *Running with workers* to read (1, 5, 9 to 12, 14, 16), in place of the whole section. This is unchanged from the first retro. Confidence **low**, because I have not checked each skipped step against what a process conductor still does.
   **Tier:** opportunity: conductor-reads-unused-procedure-steps, about 70k weighted tokens per run
3. **Run the suite once at a phase end.** Either drop step 6 of *Commits* in `conducting.md` and let the full verify's `test` job fail first, or let `scripts/verify.ts` skip its test job when `npm test` passed on the same tree. Either one removes or weakens a check, so it is for the user. Confidence **medium**.
   **Tier:** opportunity: tests-run-twice-at-phase-end, about 3.7 critical-path minutes per run

## Open questions

1. **Lookup line or no earlier plan at all?** The batch template in `docs/meta/grammar-tables.md` may be enough without an earlier plan. Options: (a) the lookup line above; (b) a line telling the planner to plan from the template alone. **Recommendation:** (a), since the planner read the earlier plan's digest and checks as a model, which the template does not show. Confidence **medium**.

## Ledger watch

- OPT-001: helped. 7 `count-calls-idle` fires (S1–S3, R1–R3, E2). R2, S2 and E2 wrote within 1–3 calls after their nudge, and R1, R3 and S3 within 7–12. No worker reached the 40-call cap with nothing written, and none needed a continuation.
- OPT-002: no effect. In the rows units, R1 and R3 first wrote at call 32 (of 46 and 64), after about 30 reading calls. R2 first wrote at 23 and R4 at 12, a median of about 27 against 11 last run. None reached its cap.
- OPT-003: not exercised. No rows unit spent its cap reading engine code.
- OPT-004: not exercised. 0 `guard-wait-loop` fires, and no wait loops in any transcript.
