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
Measures, with one paid `job-frequency` run that records each call's billed tokens beside the guard's estimate, where the design search's spend estimate falls short, then prices the guard so its estimate is at or above the spend.

**Ideas:**

- `design-search-spend-estimate.md`, *The design search's spend estimate*:

  > Every paid step of the design search prints an estimate and refuses above the $100 cap (`guardSpend`, `spending.ts:28`). The first paid step's estimate ran at about 40% of its spend:
  >
  > - 2026-12-17 (`design-search-frequency`, phase 1): the guard's estimate for `npm run job-frequency` was $1.21 against $3.02 spent on the full run, and $0.04 against $0.06 on a 3-key fixture. `priceUsd` prices at `INPUT_USD_PER_TOKEN`, which is fitted to cached sessions, so an uncached `claude -p` call costs more per input token; price the guard's estimate at list input and output rates, or scale it by each paid step's recorded spend-to-estimate ratio, so the $100 cap holds for a larger step.
  >
  > The price may not be the whole gap. `INPUT_USD_PER_TOKEN` (`token-report-story.ts:387`) prices opus input at $4 per million, about 80% of the list rate, which explains a factor of about 1.25, not 2.5. The token counts are guesses too: `estimateCost` (`estimate.ts:84`) adds `CALL_OVERHEAD` 2500 input tokens a call for what `claude -p` carries besides the prompt, and 20 output tokens a key plus a 200-token frame, with no thinking tokens.

**State at the refill (2026-12-19):** holds. `priceUsd` (`scripts/lib/design-search/spending.ts:16-20`) still prices at `INPUT_USD_PER_TOKEN` times a weight; `guardSpend` is line 28; `CALL_OVERHEAD = 2500` is `scripts/lib/design-search/estimate.ts:81` and `estimateCost` 84-88. `4d405f6c2` changed the token report's sonnet and haiku rates, not this gap. The open stories `design-search-moves.md`, `design-search-audit.md`, `design-search-feature.md` and `design-search-dossier.md` add paid steps that call `guardSpend`; each inherits the fixed estimate.

**The run.** `npm run job-frequency` over the full key set, with each `claude -p` call's billed input, cache-read, cache-write and output tokens logged beside the estimate's guess for that call. Its estimate today is about $1.21, and the last full run spent $3.02, so budget about $3.50; the 3-key fixture (about $0.06) checks the logging first. What each result decides:

- the billed input per call exceeds the prompt plus 2500: `CALL_OVERHEAD` is fitted from the log;
- the billed output exceeds 20 a key plus 200 (thinking tokens): the output guess is fitted;
- the token counts match and the dollars do not: the price is the gap, and decision 1 picks the rates.

**Decisions:**

1. **How to price the guard.** (a) List input and output rates per model family, a new table in `spending.ts`; (b) the token report's rates times each step's recorded spend-to-estimate ratio; (c) fix the token guesses from the run first and keep the rates. **Recommended:** (c) then (a), low: measure before pricing, and keep the guard on rates the API states rather than on a ratio that moves with each run.
2. **Who rules on the pricing.** The guard holds the design search's budget, so a change that lowers what it lets through is a spending rule: the user approves the new estimate against the run's log before it lands. **Recommended:** yes, high; the story parks once more if the fitted estimate is below the spend.

**The change.**

1. Add per-call token logging to the paid path of `npm run job-frequency` (`scripts/job-frequency.ts` and the client it calls), writing under `tmpPath()`; run it on the 3-key fixture, then on the full key set, inside the guard.
2. Fit what is off from the log, as **The run** says, and change `scripts/lib/design-search/estimate.ts` (`CALL_OVERHEAD` line 81, the guesses at 84-88) and, under decision 1(a), a list-rate table in `scripts/lib/design-search/spending.ts` used by `priceUsd` (16-20).
3. Check that the new estimate of the run is at or above its spend, and record both in the commit message.

**Files:** `scripts/job-frequency.ts`, `scripts/lib/design-search/estimate.ts`, `scripts/lib/design-search/spending.ts`.

## Definition of Done

- the full `npm run job-frequency` run, with its per-call log, spent at most the new estimate
- `npm test`
- `npm run verify -- --changed`
