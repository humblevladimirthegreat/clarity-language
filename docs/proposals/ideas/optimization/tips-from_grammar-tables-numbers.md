# Tips from the grammar-tables-numbers run

**Status:** IDEA, 2026-12-05. Written by the retro after `npm run run-queue` ran `grammar-tables-numbers.md`: two planners side by side (tag `a` and `trial`), two plan checks, then phases P1 to P3, 2026-12-05 08:17 to 09:18 (61 min, about 9.9M weighted tokens).
**Related:** [conducting.md](../../../meta/procedures/conducting.md), [conductor.md](../../../../.claude/agents/conductor.md), [verify.ts](../../../../scripts/verify.ts)

## Problem

No token cause passed the bar. The four surveys (0.51M to 0.57M each) and six rows units (0.22M to 0.40M) cost what the sizing in `docs/meta/grammar-tables.md` expects, or less.

1. **`npm test` runs before the full verify, which runs the suite again** (`tests-run-twice-at-phase-end`, about **4.8 critical-path minutes**). Each conductor followed *Commits* steps 6 and 7 of `conducting.md`: a foreground `npm test`, then `npm run verify -- --allow-generate`, whose `test` job runs the same suite again.
   - P1 (`bed7e8da`): call 47, `npm test`, 67 s, on a diff that only touched docs (the four survey worklists), then the full verify (call 50, 96 s).
   - P2 (`fd98777b`): call 39, 72 s, then the full verify (call 40, 108 s).
   - P3 (`bd3055a5`): call 65, 69 s, then call 66 ran `npm test` again with no edit, only to count its failures (77 s). The failure was the existing `scripts/optimization-ledger.test.ts` one, and the counts were in `tmp/logs/test-last.log`. Its *Inefficient* line names this. `conductor.md` line 18 already says to read the footer instead of rerunning.
   - It should cost about 0: the verify's `test` job finds the same failures and prints the same `rerun: npm test -- …` line. The three first runs cost 3.5 min, and the P3 rerun 1.3 min more. This is the eighth retro to see this cause.

## Sketch

1. **Let the full verify's test job stand in for step 6.** In `conducting.md` *Commits*, drop step 6's `npm test`, or keep it only when the phase changed `src/` or `scripts/` and skip it for a phase whose diff only touches docs (as P1's did). Change *Running with workers* step 11 ("after the merge and one passing `npm test`") and the harness-diff sentence of `.claude/agents/conductor.md` (line 40, "right before the post-merge `npm test`") to match. Confidence **medium**: it removes a step and moves failures from a 1-min run to a 1.5-min run, and the ledger already holds it as an opportunity for the user.
   **Tier:** opportunity: tests-run-twice-at-phase-end, about 4.8 critical-path minutes per run

## Open questions

1. Which shape removes the second run? (a) Drop step 6 and read the verify's `rerun:` line. (b) Keep step 6, and have `scripts/verify.ts` reuse a green `npm test` result recorded for the same tree, the way `--baseline --reuse` reuses a baseline. (c) Keep both only for phases whose diff touches `src/` or `scripts/`. (b) keeps the fast early failure and needs no change to the procedure, but it adds a tree stamp to the test log. **Recommendation:** (b), confidence **low**: (a) is smaller, and it is the better choice if the user does not value the early failure.

## Ledger watch

- OPT-003: not exercised, no rows unit spent its cap on engine code: R1 to R6 finished in 22 to 32 calls with 0 to 3 engine reads each
- OPT-004: not exercised, 0 `guard-wait-loop` fires, and no `for` wait loop on `pgrep -f` in 3 conductors and 12 workers
- OPT-009: helped, all 3 conductors read *Running with workers* by its step lines or one short range (P1: 237–239, 243–251; P2: 237–258; P3: 200, 225, 237, 243–247, 251, 253–258), and the opening read was about 9k to 10k
- OPT-010: helped, P1 (call 46) and P2 (call 38) gated on `git rev-list -1 HEAD..origin/main`, with no rebase and no `reset`
- OPT-011: not exercised, no Bash call ran to its timeout, and the 3 conductors exited 0.3 s to 5 s after writing their reports

## Below the bar

Two time causes came to under 5 minutes each in this run. They are noted here for a later retro to sum.

- **Worktree creation waits for the baseline verify** on the heavy lock: `unit-worktree add` took 89 s in P1 (call 22) and 85 s in P2 (call 20), against under 5 s in P3, where the baseline was reused. That is 2.9 min.
- **A stale `scripts/lib/test-doc-reads.json`:** 94 of its test files have hashes that no longer match, so each scoped verify of a docs-only edit ran all 94 (P1 call 55, 61 s; P2 call 45, 62 s; P3 call 72, 64 s). The same kind of check took 23 s when those tests were skipped. That is about 2 min.
