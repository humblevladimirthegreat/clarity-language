**Status:** IN PROGRESS, 2026-12-20, phase 1 parked on a Spending decision

**Landable cut:** C3: D1, D3 and D4 hold through it

## Work map

- D1 (the fixture run's `calls.jsonl` has one line per attempt; the commit message gives its spend beside the old and new estimate): C1, C2; holds
- D2 (`npm run job-frequency -- --dry-run` prints an estimate of at least $3.02): C4; open, $2.22 today
- D3 (`npm test`): holds through C3; C4 again
- D4 (`npm run verify -- --changed`): holds through C3; C4 again

- C1 (D1, D3, D4): landable. Done.
- C2 (D1, D3, D4): landable. Done.
- C3 (D3, D4): landable. Done.
- C4 (D2, D3, D4): landable. The refit the user's answer allows.

## Done items that hold

- D1: phase 1, C2's commit (5 lines, attempt 1 each; spent $0.0911, estimate $0.05 before and $0.10 after)
- D3: phase 1's full `verify` (its test job)
- D4: phase 1, `verify --changed` and full `verify` PASS

## Closed files

- `scripts/lib/claude-cli.ts`
- `scripts/lib/design-search/estimate.ts`
- `scripts/lib/design-search/learner.ts`
- `scripts/lib/design-search/structural.ts`
- `scripts/job-frequency.ts`
- `docs/meta/design-search.md`
- `docs/meta/procedures/design-search.md`

## Clusters left

1. C4 (D2, D3, D4): `scripts/lib/design-search/spending.ts:50-62` (the fitted constants and their comment), `scripts/lib/design-search/spending.test.ts` (the fixture test's numbers). Per the user's answer: (a) or (d) run the logged step, read `tmp/state/design-search/calls.jsonl`, refit `CALL_OVERHEAD` and `CHARS_PER_TOKEN` from two call sizes, check the dry run is at least $3.02; (b) refit from the 2026-12-17 spend with no run.

## Open files

- `scripts/lib/design-search/spending.ts`: only the constants `CALL_OVERHEAD` (2600), `CHARS_PER_TOKEN` (4), `HELPER_USD_PER_CALL` (0.0004) and the fit comment above them change.
- `scripts/lib/design-search/spending.test.ts`: the test *estimates the logged fixture at no less than it spent* keeps passing; add a line for the new run's calls.

## Facts

- `spending.ts` exports `callTokens(promptChars, output)`, `PlannedCall = { promptChars; output }`, `estimateCallUsd(model, calls)`, `CALLS_LOG`, `logCall(step, estimate, reply, attempt, file = CALLS_LOG)`; `priceUsd` is deleted (no reader was left).
- `estimateCallUsd` prices each call's input as a 1 h cache write (`weight`'s 2×), output at 5×, at `INPUT_USD_PER_TOKEN`, plus `HELPER_USD_PER_CALL`.
- `estimate.ts` exports `plannedCall(asked)`; `learner.ts` exports `learnerCalls(record, count)`; `claudeCaller(model, count)` and structural `claudeCall(model)` log each attempt.
- `CallResult` gained optional `usage` (raw) and `turns` (`num_turns`); `withRetry` passes the attempt number to its callback.
- The fixture log (keys `anaphor:asOf anaphor:content anaphor:landmark`): each of 5 calls had 6,373 prompt characters, billed 2 input + 4,191 1 h cache-write tokens, 108 output, 0 thinking, `num_turns` 2 with one iteration in `usage`, $0.01822, of which about $0.0004 was a haiku helper.
- The full run plans 30 calls, 1,622,395 prompt characters, 27,200 output tokens guessed; the 2026-12-17 run spent $3.02 on it (206 keys then).
- With one call size, the fixture cannot separate `CALL_OVERHEAD` from `CHARS_PER_TOKEN`; fitted together with the 2026-12-17 spend they come to about 1,630 tokens and 2.5 characters a token, which would put the dry run near $3.02.
- Every step's estimate rose (input 2×, overhead 2500 to 2600, the helper's share): full run $1.23 to $2.22, fixture $0.05 to $0.10, so the landing rule's park on a falling estimate does not apply.

## Decisions settled

- The fixture's `--out` naming a missing file crashed after the paid calls; `job-frequency.ts` now keeps no rows then (Autonomous, Code shape: a bug in a file the story changes).
- `priceUsd` deleted, its rate lookup kept as the private `pricePerToken` (Autonomous, Code shape: the story allows it once `deps` shows no reader).

## Decisions for the user

1. **How to fit the estimator past the fixture.** The fixture's 5 calls are one size, so its log fits overhead and characters a token only together; the full run's dry run is $2.22 against the $3.02 spent.
   - (a) Spend about $3.50 on a logged full run (`--out` a tmp file) and fit from its 30 calls.
   - (b) Fit from the fixture with the 2026-12-17 run's recorded $3.02, no spend.
   - (c) Land at $2.22 and drop D2.
   - (d) Spend about $0.50 on a logged 40-key fixture (5 calls of 40 keys) and fit from both sizes.

   **Class:** blocking, Spending.
   **Recommendation (medium):** (d). It measures a call the full run's size for a seventh of (a)'s cost; (b) fits to the very number the check measures, and (c) leaves the guard under the spend.
