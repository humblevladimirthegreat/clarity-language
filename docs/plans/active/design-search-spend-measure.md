**Status:** IN PROGRESS, 2026-12-20, phase 1 preflight

**Landable cut:** none (no cluster committed yet)

## Work map

- D1 (the fixture run's `calls.jsonl` has one line per attempt; the commit message gives its spend beside the old and new estimate): C1, then the run, then C2; open
- D2 (`npm run job-frequency -- --dry-run` prints an estimate of at least $3.02): C2; open
- D3 (`npm test`): every cluster; open
- D4 (`npm run verify -- --changed`): every cluster; open

- C1 (D1, D3, D4): landable. The client's raw `usage` and `num_turns`, `logCall` in `spending.ts`, and its calls in the three paid wrappers; then the fixture run.
- C2 (D1, D2, D3, D4): landable. `estimateCallUsd` in `spending.ts`, fitted from the log; `estimateCost`, `estimateLearner`, `estimateStructural` call it.
- C3 (D3, D4): landable. The two docs.

Forecast: about 35k tokens for C1 and C2 by `outline --cluster`, plus docs; one phase, matching `size` 1.

## Done items that hold

none yet

## Closed files

none yet

## Clusters left

1. C1 (D1, D3, D4): `scripts/lib/claude-cli.ts`, `scripts/lib/design-search/spending.ts`, `scripts/lib/design-search/spending.test.ts`, `scripts/job-frequency.ts`, `scripts/lib/design-search/learner.ts`, `scripts/lib/design-search/structural.ts`; then the fixture run.
2. C2 (D1, D2, D3, D4): `scripts/lib/design-search/spending.ts`, `scripts/lib/design-search/estimate.ts`, `scripts/lib/design-search/learner.ts`, `scripts/lib/design-search/structural.ts`, and their tests `spending.test.ts`, `estimate.test.ts`, `learner.test.ts`, `structural.test.ts`.
3. C3 (D3, D4): `docs/meta/design-search.md`, `docs/meta/procedures/design-search.md`.

## Open files

none

## Facts

- Open decisions the story leaves, each conditional, class Spending (the user's): if the fixture fit leaves the full run's dry-run estimate under $3.02, park with the log and ask whether to spend about $3.50 on a logged full run; if any step's new estimate falls below its old one, park for the user's word. Neither has arisen yet.

## Decisions settled

none yet
