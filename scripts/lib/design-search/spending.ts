/**
 * The spending guard every paid step of the design search calls (docs/meta/design-search.md#spending): it prints the
 * step's estimated cost in dollars before any call, proceeds under the cap, and refuses above it unless the caller
 * passes `--over-cap`. One estimator (`estimateCallUsd`) prices every prompt-priced step's calls at the model's rates
 * from the table `npm run token-report` uses, fitted from the per-call log `logCall` writes.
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

/** A model's price per weighted token: the token report's input price; a model it does not price throws. */
function pricePerToken(model: string): number {
  const price = INPUT_USD_PER_TOKEN[modelFamily(model)];
  if (price === undefined) throw new Error(`no price for model ${model}: the token report prices ${Object.keys(INPUT_USD_PER_TOKEN).join(", ")}`);
  return price;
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

// Fitted from the 2026-12-20 fixture's call log (5 calls, 6,373 prompt characters each): each call billed 4,193 input
// tokens, all but 2 of them a 1 h cache write, 108 output tokens with no thinking, one iteration though `num_turns` was
// 2, and about $0.0004 on a helper model besides.

/** Input tokens a `claude -p` call carries besides its system prompt and prompt. */
const CALL_OVERHEAD = 2600;
/** Characters a token, for a prompt's length. */
const CHARS_PER_TOKEN = 4;
/** Dollars a call spends on the CLI's helper model besides the model asked for. */
const HELPER_USD_PER_CALL = 0.0004;

/** A call's estimated tokens: its prompt's characters (system prompt included) as input with the overhead, and the step's output guess. */
export function callTokens(promptChars: number, output: number): { input: number; output: number } {
  return { input: CALL_OVERHEAD + Math.ceil(promptChars / CHARS_PER_TOKEN), output };
}

/** One planned call, as the estimator reads it: its prompt's characters, system prompt included, and the step's output guess. */
export type PlannedCall = { promptChars: number; output: number };

/**
 * The estimated dollars of some planned calls: the one estimator every prompt-priced step calls. A cold `claude -p`
 * call writes its whole input to the 1 h cache, so the input is priced as that write (`weight`'s 2×), the output at
 * its weight, at the model's token-report rate, with the helper model's share per call.
 */
export function estimateCallUsd(model: string, calls: readonly PlannedCall[]): number {
  const price = pricePerToken(model);
  let usdTotal = 0;
  for (const c of calls) {
    const t = callTokens(c.promptChars, c.output);
    usdTotal += weight({ cache_creation: { ephemeral_1h_input_tokens: t.input }, output_tokens: t.output }) * price + HELPER_USD_PER_CALL;
  }
  return usdTotal;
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
