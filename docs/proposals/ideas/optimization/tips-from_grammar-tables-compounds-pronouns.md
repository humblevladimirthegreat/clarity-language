# Tips from the run of grammar-tables-compounds-pronouns

**Status:** IDEA, 2026-12-04

**Related:** [conducting.md](../../../meta/procedures/conducting.md), [conductor.md](../../../../.claude/agents/conductor.md), [optimization-ledger.md](../../../meta/optimization-ledger.md)

The run had 8 sessions (planner, plan checker twice, the planner's revision, and 4 phase conductors), 13 workers, 830 API calls and 10.2M weighted tokens. Its phases took 16.4, 16.0, 21.7 and 16.4 minutes. In each phase the workers ran for 4 to 6.5 minutes. The rest was the conductor's own steps. Both findings are causes the ledger already holds as open opportunities.

## Problem

### Tokens

1. **Every conductor reads the whole procedure, including steps that do not apply to it** (`conductor-reads-unused-procedure-steps`). In all 4 phases the conductor's first calls read `conducting.md` lines 25 to 98 and 162 to 300, plus `runs.md` lines 65 to 87. That is 13.6k tokens. The output was too long, so it was saved to a file, and the conductor then read the saved file whole. P1, P2 and P3 did that in call 3. P4 read it in slices in calls 4 to 7. Each conductor then read lines 99 to 161 (*Audited proposals*, 1.5k) separately. The read stays in context for the rest of the phase. It carried 91k (P1), 108k (P2), 106k (P3) and 139k (P4), about 444k weighted tokens for the run. Most of it is needed. The part that is not is *Running with workers* steps 2 to 4, 6 to 8, 13 and 15: a `claude -p` conductor does not use them, or `npm run brief` already builds what they describe. That part is about 100k to 150k weighted tokens per run. This is the fourth retro to find the cause.

### Time

1. **At every phase end the tests run twice** (`tests-run-twice-at-phase-end`). Each conductor ran `npm test` and then `npm run verify -- --allow-generate`, and verify runs the same suite again as its `test` job. The `npm test` runs took 1.6 min (P1 call 39), 1.9 (P2 call 51), 1.9 (P3 call 46) and 1.4 (P4 call 69). That is 6.8 minutes, all on the critical path: no worker was running, and the engine-diff and sweep in the background finished first. None of the 4 runs found anything: each reported only the known baseline failure, `scripts/optimization-ledger.test.ts`. Without the duplicate run, each phase end would have cost one verify, about 2 to 2.5 min. Four retros in a row have found this cause.

## Sketch

1. **Point the conductor at the steps it uses.** Add one line to `.claude/agents/conductor.md` naming the line ranges, or the steps of *Running with workers*, that a process conductor reads. Alternatively, have `npm run brief` print those steps for the phase. Confidence: low. Which steps a process conductor can skip has not been checked step by step, and a conductor that misses a step costs more than the read.
   **Tier:** opportunity: conductor-reads-unused-procedure-steps, about 100k to 150k weighted tokens per run

2. **Run the suite once at phase end.** Either drop `npm test` from `conducting.md` *Commits* step 6 and let the full verify's `test` job report failures, or keep the fast first run and let verify reuse its result (see Open questions). The files are `docs/meta/procedures/conducting.md` and `.claude/agents/conductor.md`, plus `scripts/verify.ts` for the reuse shape. It removes or weakens a step, so it is for the user. Confidence: medium.
   **Tier:** opportunity: tests-run-twice-at-phase-end, about 6.8 critical-path minutes per run

## Open questions

1. **Which shape for a single test run at phase end?**
   - (a) Drop `npm test` and rely on verify's `test` job. It is the simplest fix. The cost is that a real test failure is found about 2 minutes later, after the rest of verify.
   - (b) Keep `npm test`. Add a `--reuse-tests` flag so verify skips its `test` job when `tmp/logs/test-last.log` passed, or failed only on baseline files, on the same HEAD and tree. It keeps the early failure and saves the duplicate run. It is a change to `scripts/verify.ts`.
   - **Recommendation:** (b), medium confidence. It saves the same minutes and keeps the early failure that step 6's own text gives as its reason.

## Ledger watch

- OPT-001: helped. 8 `count-calls-idle` fires (S1 to S4, R1, R2, R4, R5). R4 and R5 wrote within 4 and 5 calls of the nudge, R1 within 8 and R2 within 15. S1 to S4 wrote their surveys at calls 40 to 50, as surveys do. No worker hit the cap with nothing written, and none needed a continuation.
- OPT-003: not exercised. R1 to R5 first wrote at calls 24 to 37, and their early reads were the row schema and `judged` handling, not engine sites. The P2 and P3 notes carried probe output.
- OPT-004: not exercised. 0 `guard-wait-loop` fires.
- OPT-005: helped. The planner looked up 1 earlier plan with a single `git log --grep -1` (call 10) and a single `git show` (call 11). It read about 12k tokens and started no wider search.
- OPT-006: helped. 7 units (R1 to R5, E1, E3) had a `verify --changed` FAIL of 58 to 68 new lines. Each ran the one `grep -n 'stale'` on the next call and dug no further. No dismissed failure surfaced later: P3's stale block on `pronouns.md` came after the conductor's own post-merge edit.
- OPT-007: helped. There were 2 `no matches found` failures across 13 workers (S1, R3) and 0 in the conductors, against 30 in the workers of the run it came from.
- OPT-008: helped. 6 `grammar-rows --page` calls in S1, S3, R1 and R2 all passed the `.md` name. Their `0 ids` lines were for pages with no ids (`root-tails.md`, `resume-sense.md`), and no worker spent a call looking for the right form.
