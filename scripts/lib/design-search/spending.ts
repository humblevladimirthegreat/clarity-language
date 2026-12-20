/**
 * The spending guard every paid step of the design search calls (docs/meta/design-search.md#spending): it prints the
 * step's estimated cost in dollars before any call, proceeds under the cap, and refuses above it unless the caller
 * passes `--over-cap`. The estimate is priced at the model's rates from the table `npm run token-report` uses.
 */
import { appendFileSync, mkdirSync } from "node:fs";
import { dirname } from "node:path";

import { tmpPath } from "../../../src/tmp-paths.js";
import type { CallResult } from "../claude-cli.js";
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

/** Input tokens a `claude -p` call carries besides its system prompt and prompt. */
const CALL_OVERHEAD = 2500;
/** Characters a token, for a prompt's length. */
const CHARS_PER_TOKEN = 4;

/** A call's estimated tokens: its prompt's characters (system prompt included) as input with the overhead, and the step's output guess. */
export function callTokens(promptChars: number, output: number): { input: number; output: number } {
  return { input: CALL_OVERHEAD + Math.ceil(promptChars / CHARS_PER_TOKEN), output };
}

/** One planned call, as the estimator reads it: its prompt's characters, system prompt included, and the step's output guess. */
export type PlannedCall = { promptChars: number; output: number };

/** The estimated dollars of some planned calls at the model's rates: the one estimator every prompt-priced step calls. */
export function estimateCallUsd(model: string, calls: readonly PlannedCall[]): number {
  let input = 0;
  let output = 0;
  for (const c of calls) {
    const t = callTokens(c.promptChars, c.output);
    input += t.input;
    output += t.output;
  }
  return priceUsd(model, input, output);
}

/** The per-call usage log the estimator is fitted from (docs/meta/design-search.md#spending). */
export const CALLS_LOG = tmpPath("state", "design-search", "calls.jsonl");

/**
 * Appends one line to the call log for one attempt of a paid call, a reply that then fails to parse included: the step,
 * the model, the date, the estimated tokens, the CLI's raw `usage`, `num_turns`, the cost and the attempt's number.
 */
export function logCall(step: string, estimate: { input: number; output: number }, reply: CallResult, attempt: number, file: string = CALLS_LOG): void {
  mkdirSync(dirname(file), { recursive: true });
  const line = { step, model: reply.models.join(","), date: new Date().toISOString(), estimate, usage: reply.usage, turns: reply.turns, cost: reply.cost, attempt };
  appendFileSync(file, `${JSON.stringify(line)}\n`);
}
