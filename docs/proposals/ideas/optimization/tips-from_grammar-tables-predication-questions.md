# Tips from the grammar-tables-predication-questions run

**Status:** IDEA, 2026-12-05. Written by the run reviewer after the queued run of `grammar-tables-predication-questions.md` (planning and phases P1 to P4, 2026-12-05 04:39 to 05:39).
**Related:** [conductor.md](../../../../.claude/agents/conductor.md), [conducting.md](../../../meta/procedures/conducting.md#running-with-subagents)

## Problem

The run cost about 8.9M weighted tokens: the planner, the plan checkers and the reviser 2.0M, the four conductors 2.5M, and ten workers 4.4M. It took 60 minutes: planning 14, P1 13, P2 12.5, P3 12 and P4 8. Workers within each phase finished within a minute of each other (P1 4.3 to 4.9 min, P2 4.0 to 4.6, P3 3.6 to 4.0), so no single slow worker held a phase up. One token cause and one time cause passed the bar. The phase reports' own *Inefficient* lines (a stub path in `npm run brief`, and a rebase that replayed 158 commits with nothing new on `origin/main`) each cost under a minute and a few thousand tokens, so neither is a finding here.

**Tokens**

1. **Conductors read the steps of *Running with workers* that a process conductor never uses** (cause key `conductor-reads-unused-procedure-steps`). All four conductors opened with the same read, `sed -n '25,98p;162,300p' conducting.md`. Its 53.7k characters went to a saved output, and each conductor then read that output whole (about 15k tokens: P1 call 3, P2 call 3, P3 call 4, P4 call 3). The read stayed in context to the end of each phase, at a carry of 87k, 108k, 106k and 91k weighted tokens (392k in total, plus about 16k for the reads). About a quarter of it is steps that `npm run brief` or `conductor.md` already covers, or that only a worker uses: step 2's brief contents (lines 201 to 222, about 8k characters), and steps 3, 4, 6, 7, 8, 10, 13 and 15 (about 5k characters). That is roughly 3.5k tokens per conductor, or **about 70k to 90k weighted tokens** this run. It should have cost the remaining three quarters. Four earlier retros found the same cause at 70k to 150k per run.

**Time**

2. **Tests run twice at each phase end** (cause key `tests-run-twice-at-phase-end`). Each conductor ran `npm test` (70 s, 71 s, 75 s and 93 s in P1 to P4) and then the full `npm run verify -- --allow-generate` (96 to 114 s), whose `test` job runs the same suite again. All four `npm test` runs failed only on the known `optimization-ledger.test.ts:196` baseline failure, so the first run found nothing the verify would have missed. That is **about 5.2 critical-path minutes**, against about 0 had the verify's test job been the only one. This is the fifth retro that finds it.

## Sketch

1. **Name the steps to read in `.claude/agents/conductor.md`.** In the opening paragraph (line 10), replace *Running with workers* in the list of sections with: *of Running with workers read steps 1, 5, 9, 11, 12, 14 and 16 (`grep -n '^[0-9]*\. \*\*' docs/meta/procedures/conducting.md` gives their lines); skip step 2's list of brief contents and steps 3, 4, 6, 7, 8, 10, 13 and 15, which `npm run brief` and this file cover.* Each conductor then reads about 11k tokens instead of 15k. The risk is a conductor that needs step 2's stub or reserved-list rules, but `conductor.md` already restates both (its bullets on stubs and on `npm run brief`). Confidence: medium.
   **Tier:** unattended
2. **Drop the separate `npm test` before the phase's full verify**, or make the verify reuse a passing `npm test` run on the same tree. This touches `conducting.md` (*Commits* step 6 and *Running with workers* step 11) and `.claude/agents/conductor.md`. It removes a step, so it is for the user. Confidence: medium.
   **Tier:** opportunity: tests-run-twice-at-phase-end, about 5.2 critical-path minutes per run

## Open questions

- **How should sketch 2 avoid the second run?** Options: (a) drop `npm test` and let the full verify's `test` job report failures, which fixes them a little later in the phase; (b) keep `npm test` and have `verify` skip its test job when `tmp/logs/test-last.log` passed on the same tree hash; (c) leave it as it is, as a deliberate trade-off. **Recommendation:** (b). It keeps the early, cheaper failure signal that `conductor.md` relies on and removes the repeat. Confidence: medium.

## Ledger watch

- OPT-003: not exercised, no `probe` warning on the 7 brief summary lines (P2, P3), and no rows unit ran out its cap (R1 to R5 finished in 39 to 51 calls)
- OPT-004: not exercised, 0 `guard-wait-loop` fires and no `for` wait loop in any transcript
- OPT-005: helped, the planner found 1 earlier plan in 3 calls (one failed because `tmp/scratch/` did not exist), against 10 `git log` searches for 2 plans before
- OPT-006: helped, all 5 rows units (R1 to R5) failed the scoped verify on 67 to 74 stale-block lines, ran one combined `grep -n stale` and `--last` filter (R4 two), and then reported, against 2 to 6 calls each before
- OPT-007: helped, 3 `no matches found` failures in 10 workers (S2, S3, R5, one each) against 30 before, and 0 in the 4 conductors
- OPT-008: helped, every `grammar-rows --page` call (planner, plan checker, S1, S3) used the `.md` form, and 0 calls were spent finding it. The one `0 ids` result was `fill-ask-roles.md`, which had no rows yet
