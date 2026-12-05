# Tips from the grammar-tables-predication-questions run

**Status:** IDEA, 2026-12-05. Written by the run reviewer after the queued run of `grammar-tables-predication-questions.md` (planning and phases P1 to P4, 2026-12-05 04:39 to 05:39).
**Related:** [conductor.md](../../../../.claude/agents/conductor.md), [conducting.md](../../../meta/procedures/conducting.md#running-with-subagents)

## Problem

The run cost about 8.9M weighted tokens: the planner, the plan checkers and the reviser 2.0M, the four conductors 2.5M, and ten workers 4.4M. It took 60 minutes: planning 14, P1 13, P2 12.5, P3 12 and P4 8. Workers within each phase finished within a minute of each other (P1 4.3 to 4.9 min, P2 4.0 to 4.6, P3 3.6 to 4.0), so no single slow worker held a phase up. One token cause and one time cause passed the bar. The phase reports' own *Inefficient* lines (a stub path in `npm run brief`, and a rebase that replayed 158 commits with nothing new on `origin/main`) each cost under a minute and a few thousand tokens, so neither is a finding here.

**Time**

2. **Tests run twice at each phase end** (cause key `tests-run-twice-at-phase-end`). Each conductor ran `npm test` (70 s, 71 s, 75 s and 93 s in P1 to P4) and then the full `npm run verify -- --allow-generate` (96 to 114 s), whose `test` job runs the same suite again. All four `npm test` runs failed only on the known `optimization-ledger.test.ts:196` baseline failure, so the first run found nothing the verify would have missed. That is **about 5.2 critical-path minutes**, against about 0 had the verify's test job been the only one. This is the fifth retro that finds it.

## Open questions

- **How should sketch 2 avoid the second run?** Options: (a) drop `npm test` and let the full verify's `test` job report failures, which fixes them a little later in the phase; (b) keep `npm test` and have `verify` skip its test job when `tmp/logs/test-last.log` passed on the same tree hash; (c) leave it as it is, as a deliberate trade-off. **Recommendation:** (b). It keeps the early, cheaper failure signal that `conductor.md` relies on and removes the repeat. Confidence: medium.
