/**
 * The spending guard every paid step of the design search calls (docs/meta/design-search.md#spending): it prints the
 * step's estimated cost in dollars before any call, proceeds under the cap, and refuses above it unless the caller
 * passes `--over-cap`. The estimate is priced at the model's rates from the table `npm run token-report` uses.
 */
import { INPUT_USD_PER_TOKEN, modelFamily } from "../token-report-story.js";
import { weight } from "../token-report-parse.js";

/** The one cap a paid step's estimate is held to, in dollars. */
export const SPENDING_CAP_USD = 100;

/** A paid step's estimate above the cap, refused because the call carried no `--over-cap`. */
export class OverCapError extends Error {}

/** Dollars for some input and output tokens at a model's rates: the token report's input price, output at its weight. */
export function priceUsd(model: string, input: number, output: number): number {
  const price = INPUT_USD_PER_TOKEN[modelFamily(model)];
  if (price === undefined) throw new Error(`no price for model ${model}: the token report prices ${Object.keys(INPUT_USD_PER_TOKEN).join(", ")}`);
  return weight({ input_tokens: input, output_tokens: output }) * price;
}

const usd = (n: number): string => `$${n.toFixed(2)}`;

/**
 * Prints a paid step's estimate, then returns under the cap and throws `OverCapError` above it unless `overCap`. Call it
 * before the step's first call.
 */
export function guardSpend(step: string, estimateUsd: number, overCap: boolean, log: (line: string) => void = console.log): void {
  log(`${step}: estimated ${usd(estimateUsd)} (cap ${usd(SPENDING_CAP_USD)})`);
  if (estimateUsd <= SPENDING_CAP_USD) return;
  if (overCap) {
    log(`${step}: over the cap, run with --over-cap`);
    return;
  }
  throw new OverCapError(`${step}: the estimate ${usd(estimateUsd)} is over the cap of ${usd(SPENDING_CAP_USD)}; it runs only with --over-cap`);
}

/** The line a paid step prints after its run: what it spent beside what it estimated. */
export function spentLine(step: string, estimateUsd: number, spentUsd: number): string {
  return `${step}: spent ${usd(spentUsd)}, estimated ${usd(estimateUsd)}`;
}
