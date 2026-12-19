# The design search's spend estimate

**Status:** IDEA (2026-12-18). Written by the follow-ups refill `follow-ups-refill-2026-12-17` (area 4) from one follow-up item on the spending guard.

**Related:** [`scripts/lib/design-search/spending.ts`](../../../../scripts/lib/design-search/spending.ts) (`priceUsd`, `guardSpend`), [`scripts/lib/design-search/estimate.ts`](../../../../scripts/lib/design-search/estimate.ts) (`estimateCost`), [`scripts/lib/token-report-story.ts`](../../../../scripts/lib/token-report-story.ts) (`INPUT_USD_PER_TOKEN`), [design search spending](../../../meta/design-search.md#spending).

## Problem

Every paid step of the design search prints an estimate and refuses above the $100 cap (`guardSpend`, `spending.ts:28`). The first paid step's estimate ran at about 40% of its spend:

- 2026-12-17 (`design-search-frequency`, phase 1): the guard's estimate for `npm run job-frequency` was $1.21 against $3.02 spent on the full run, and $0.04 against $0.06 on a 3-key fixture. `priceUsd` prices at `INPUT_USD_PER_TOKEN`, which is fitted to cached sessions, so an uncached `claude -p` call costs more per input token; price the guard's estimate at list input and output rates, or scale it by each paid step's recorded spend-to-estimate ratio, so the $100 cap holds for a larger step.

The price may not be the whole gap. `INPUT_USD_PER_TOKEN` (`token-report-story.ts:387`) prices opus input at $4 per million, about 80% of the list rate, which explains a factor of about 1.25, not 2.5. The token counts are guesses too: `estimateCost` (`estimate.ts:84`) adds `CALL_OVERHEAD` 2500 input tokens a call for what `claude -p` carries besides the prompt, and 20 output tokens a key plus a 200-token frame, with no thinking tokens.

## Sketch

Record, for the full `job-frequency` run, each call's billed input, cache and output tokens beside the estimate's, and fit what is off: the overhead, the output, or the price. Then price the guard so its estimate is at or above the spend: list rates in `spending.ts` beside the token report's fitted ones, the fitted overhead and output, or a ratio from the recorded runs.

## Open questions

1. **How to price.** (a) List input and output rates per model family, a new table in `spending.ts`; (b) the token report's rates times each step's recorded spend-to-estimate ratio; (c) fix the token guesses first and keep the rates. **Recommendation:** (c) then (a): measure before pricing, and keep the guard on rates the API states rather than on a ratio that moves with each run (confidence: low; the one run's tokens are not split out yet).
2. **Who decides.** The guard holds the design search's budget, so its pricing is a spending rule; the user rules on a change that lowers what it would let through.
3. **Open stories it would trim.** `design-search-oracle.md`, `design-search-backtest.md` and the later design-search stories add paid steps that call `guardSpend`; each would inherit the fixed estimate.
