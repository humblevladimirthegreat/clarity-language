---
{
  "epic": "agent-ideas.md",
  "after": [],
  "related": [],
  "effort": "medium",
  "size": 1,
  "defer_until": null,
  "areas": [
    "tooling"
  ],
  "kind": "measure",
  "audit": "review"
}
---
Makes the design search's spend estimates hold: one shared estimator in `spending.ts` that prices a `claude -p` call's input as the cache write it is billed as, fitted from a per-call usage log that one $0.06 fixture run of `npm run job-frequency` fills.

**Ideas:**

- `design-search-spend-estimate.md`, *The design search's spend estimate*:

  > Every paid step of the design search prints an estimate and refuses above the $100 cap (`guardSpend`, `spending.ts:28`). The first paid step's estimate ran at about 40% of its spend:
  >
  > - 2026-12-17 (`design-search-frequency`, phase 1): the guard's estimate for `npm run job-frequency` was $1.21 against $3.02 spent on the full run, and $0.04 against $0.06 on a 3-key fixture. `priceUsd` prices at `INPUT_USD_PER_TOKEN`, which is fitted to cached sessions, so an uncached `claude -p` call costs more per input token; price the guard's estimate at list input and output rates, or scale it by each paid step's recorded spend-to-estimate ratio, so the $100 cap holds for a larger step.
  >
  > The price may not be the whole gap. `INPUT_USD_PER_TOKEN` (`token-report-story.ts:387`) prices opus input at $4 per million, about 80% of the list rate, which explains a factor of about 1.25, not 2.5. The token counts are guesses too: `estimateCost` (`estimate.ts:84`) adds `CALL_OVERHEAD` 2500 input tokens a call for what `claude -p` carries besides the prompt, and 20 output tokens a key plus a 200-token frame, with no thinking tokens.

**What the review found (2026-12-20):**

- **The rate is not the gap.** The run was sonnet (`job-frequency`'s default, and the model column of `data/job-frequency.csv`), and sonnet's `INPUT_USD_PER_TOKEN` matched the CLI's recorded `cost_usd` exactly on two sonnet subagents (`token-report-story.ts:389-399`). The idea's opus factor does not apply, and the user ruled out both a list-rate table and a spend-to-estimate ratio.
- **The estimate prices all input as plain input.** `priceUsd` (`spending.ts:16-20`) weighs input at 1×, but a cold `claude -p` call writes its prompt to the cache, which `weight` (`token-report-parse.ts:266-271`) bills at 1.25× (5 min) or 2× (1 h). Input is 78% of the full run's estimate: 30 calls, 479,646 input and 27,200 output tokens by today's guesses. With input at 2× the estimate is $2.19, still under the $3.02 spent, so something else is missing too: thinking in the output, retries (`withRetry` adds a failed attempt's cost to `spent`, `job-frequency.ts:68-73`; the estimate assumes none), extra turns from `--json-schema`, or a token undercount at four characters a token.
- **Three copies of the same guess.** `CALL_OVERHEAD = 2500` and four characters a token are written out in `estimate.ts:81,84-92`, `learner.ts:136-149` (`estimateLearner`) and `structural.ts:129-138` (`estimateStructural`), each calling `priceUsd`. A fix in `estimate.ts` alone leaves two. The structural builds (`build-run.ts:80`) estimate from recorded real costs and are out of scope.
- **The client drops the split.** `claude()` (`scripts/lib/claude-cli.ts:44-46`) adds input, cache-write and cache-read tokens into one `tokens.input` and keeps no `cache_creation` TTL split and no turn count.
- **The stakes are small.** Every prompt-priced step spends cents to a few dollars against a $100 cap, so this story spends at most the fixture run; it does not rerun the full key set.

**The run.** `npm run job-frequency -- --keys K1 K2 K3 --out <tmpPath file>` with any 3 keys (the 2026-12-17 fixture's are not recorded), estimated $0.04 and spent $0.06 last time. `--out` keeps `data/job-frequency.csv` unchanged. The log answers, per call:

1. **Cache writes:** the input billed as `cache_creation` and its TTL, so the estimator's input multiplier is 1.25 or 2;
2. **Input count:** billed input (all three input fields) against `CALL_OVERHEAD` plus the prompt at four characters a token, so the overhead or the characters a token is refitted;
3. **Output:** billed output against 20 a key plus 200, so the output guess gets a thinking allowance;
4. **Turns and retries:** `num_turns` above 1 or a retried attempt, so the estimate counts the extra turn's input as a cache read and the output again.

**The change.**

1. **The client.** In `scripts/lib/claude-cli.ts`, add to `CallResult` the reply's raw `usage` object and its `num_turns`, and leave `tokens` as it is for its readers.
2. **The log.** In `scripts/lib/design-search/spending.ts`, add `logCall(step, estimate: { input: number; output: number }, reply: CallResult, attempt: number)`, which appends one JSON line to `tmpPath("state", "design-search", "calls.jsonl")`: the step, the model, the date, the call's estimated input and output tokens, the raw `usage`, `num_turns`, `cost` and the attempt. Each paid step's call wrapper calls it on every attempt, a failed parse included: `job-frequency.ts:68-73`, the structural caller in `structural.ts` (line 171), and the learner's calls in `learner.ts`.
3. **The run.** Run the fixture (**The run**) inside the guard, then read `calls.jsonl`.
4. **One estimator.** In `spending.ts`, add `estimateCallUsd(model, calls: { promptChars: number; output: number }[])`, holding the one `CALL_OVERHEAD`, characters a token and output allowance, each fitted from the log as items 1-4 of **The run** say, and pricing input with `weight` at the logged cache write's multiplier. `estimateCost`, `estimateLearner` and `estimateStructural` call it and drop their own constants. `priceUsd` stays for any other reader; `npm run deps` first if it has none left.
5. **The check.** `npm run job-frequency -- --dry-run` at the default seed (1) plans the full run's 30 calls over today's 212 keys: their new estimate must be at least $3.02, and the fixture's at least what the log says it spent. If a fit from the fixture leaves the full run's estimate under $3.02, the phase parks with the log and the gap, and asks the user whether to spend about $3.50 on a logged full run; it never scales by a ratio.
6. **The doc.** Update `docs/meta/design-search.md#spending` (the estimate's pricing, the log) and `docs/meta/procedures/design-search.md` line 94 (the whole file costs about $3, not about a dollar).

**Landing.** An estimate that only rises makes the guard stricter and lands with the story. If any step's new estimate is below its old one, the phase parks for the user's word, since that is a spending change.

**Files:** `scripts/lib/claude-cli.ts`, `scripts/lib/design-search/spending.ts`, `scripts/lib/design-search/estimate.ts`, `scripts/lib/design-search/learner.ts`, `scripts/lib/design-search/structural.ts`, `scripts/job-frequency.ts`, their tests (`spending.test.ts`, `estimate.test.ts`, `learner.test.ts`, `structural.test.ts`), `docs/meta/design-search.md`, `docs/meta/procedures/design-search.md`.

## Definition of Done

- the fixture run's `calls.jsonl` has one line per attempt, and the commit message gives its spend beside the old and new estimate
- `npm run job-frequency -- --dry-run` prints an estimate of at least $3.02
- `npm test`
- `npm run verify -- --changed`

## Open decisions

1. **How to fit the estimator past the fixture.** The fixture's 5 calls all have the same size, so its log can only fit the call overhead and the characters per token together. With the fit it gives, the full run's dry run estimates $2.22 against the $3.02 that run spent (it was $1.23 before). The fixture's own estimate went from $0.05 to $0.10, against $0.09 spent.
   - (a) Spend about $3.50 on a logged full run (`--out` a tmp file) and fit from its 30 calls.
   - (b) Fit from the fixture plus the 2026-12-17 run's recorded $3.02, with no spend.
   - (c) Land at $2.22 and drop D2.
   - (d) Spend about $0.50 on a logged 40-key fixture (5 calls of 40 keys) and fit from both call sizes.

   **Class:** blocking, Spending.
   **Recommendation (medium):** (d). It measures a call as large as the full run's for a seventh of (a)'s cost. (b) fits to the very number the check measures against, and (c) leaves the guard's estimate below what the run spends.

   **User decision (2026-12-21):** (d). It measures a call as large as the full run's for a seventh of (a)'s cost. (b) fits to the very number the check measures against, and (c) leaves the guard's estimate below what the run spends.
