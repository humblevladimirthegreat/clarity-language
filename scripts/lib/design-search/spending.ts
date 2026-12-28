/**
 * The spending guard every paid step of the design search calls (docs/meta/design-search.md#spending): it prints the
 * step's estimated cost in dollars before any call, proceeds under the cap, and refuses above it unless the caller
 * passes `--over-cap`. One estimator (`estimateCallUsd`) prices every prompt-priced step's calls at the model's rates
 * from the table `npm run token-report` uses, fitted from the per-call log `logCall` writes.
 */
import { appendFileSync, mkdirSync } from "node:fs";
import { dirname } from "node:path";

import { tmpPath } from "../../../src/tmp-paths.js";
import type { CompleteResult } from "../models/provider.js";
import { costKnown, resolveModelName, UnknownModelError, type RegistryEnv, type ResolvedModel } from "../models/registry.js";
import { INPUT_USD_PER_TOKEN, modelFamily } from "../../../runner/src/lib/token-report-story.js";
import { weight } from "../../../runner/src/lib/token-report-parse.js";

/** The one cap a paid step's estimate is held to, in dollars. */
export const SPENDING_CAP_USD = 100;

/** A paid step's estimate above the cap, refused because the call carried no `--over-cap`. */
export class OverCapError extends Error {}

/** A paid step refused before any call: its model's cost would be unknown (no price, and a provider that reports none). */
export class CostUnknownError extends Error {}

/**
 * A model's price per weighted token. The name is a tier or an alias, resolved by the registry, or a concrete id. The
 * price is the token report's input price for the concrete id's family, else the alias's input price; a model whose
 * cost would be unknown throws `CostUnknownError`, and a concrete id the token report does not price throws.
 */
function pricePerToken(model: string, registry: RegistryEnv): number {
  let resolved: ResolvedModel | undefined;
  try {
    resolved = resolveModelName(model, registry);
  } catch (e) { // fallback: a concrete id (as job-frequency passes), priced by the token report below
    if (!(e instanceof UnknownModelError)) throw e;
  }
  if (resolved && !costKnown(resolved)) throw new CostUnknownError(`model ${model} (${resolved.id}) has no price and its provider reports no cost, so a paid step cannot be guarded`);
  const price = INPUT_USD_PER_TOKEN[modelFamily(resolved?.id ?? model)] ?? (resolved?.price ? resolved.price.input / 1e6 : undefined);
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

/** A reply's dollars; a reply with no cost throws, naming the step and the model, since the guard let only a model with a known cost start. */
export function replyCost(step: string, reply: Pick<CompleteResult, "cost" | "model">): number {
  if (reply.cost === null) throw new CostUnknownError(`${step}: the reply of ${reply.model} carries no cost`);
  return reply.cost;
}

/** The line a paid step prints after its run: what it spent beside what it estimated. */
export function spentLine(step: string, estimateUsd: number, spentUsd: number): string {
  return `${step}: spent ${usd(spentUsd)}, estimated ${usd(estimateUsd)}`;
}

// Fitted from two fixtures' call logs, two call sizes: the 2026-12-20 fixture (3 keys, 5 calls of 6,373 prompt
// characters) billed 4,193 input tokens a call, and the 2026-12-21 one (40 keys, 5 calls of about 62,760 characters)
// 26,887. All but 2 of them were a 1 h cache write, with no thinking in the output, one iteration though `num_turns` was
// 2. A helper model spent besides, about $0.00037 on the small call and $0.0027 on the large one, so its share grows
// with the prompt. The two sizes give the overhead and the characters a token apart, and the helper's two terms.

/** Input tokens a `claude -p` call carries besides its system prompt and prompt. */
const CALL_OVERHEAD = 1630;
/** Characters a token, for a prompt's length. */
const CHARS_PER_TOKEN = 2.48;
/** Dollars a call spends on the CLI's helper model besides the model asked for, whatever its prompt. */
const HELPER_USD_PER_CALL = 0.0001;
/** Dollars the helper model spends a prompt character. */
const HELPER_USD_PER_CHAR = 4.1e-8;

/** The helper model's estimated dollars on one call of this many prompt characters. */
export function helperUsd(promptChars: number): number {
  return HELPER_USD_PER_CALL + HELPER_USD_PER_CHAR * promptChars;
}

/** A call's estimated tokens: its prompt's characters (system prompt included) as input with the overhead, and the step's output guess. */
export function callTokens(promptChars: number, output: number): { input: number; output: number } {
  return { input: CALL_OVERHEAD + Math.ceil(promptChars / CHARS_PER_TOKEN), output };
}

/** One planned call, as the estimator reads it: its prompt's characters, system prompt included, and the step's output guess. */
export type PlannedCall = { promptChars: number; output: number };

/**
 * The estimated dollars of some planned calls: the one estimator every prompt-priced step calls. A cold `claude -p`
 * call writes its whole input to the 1 h cache, so the input is priced as that write (`weight`'s 2×), the output at
 * its weight, at the model's token-report rate, with the helper model's share of each call (`helperUsd`). Since every
 * paid step estimates before its first call, a model whose cost would be unknown is refused here (`CostUnknownError`).
 */
export function estimateCallUsd(model: string, calls: readonly PlannedCall[], registry: RegistryEnv = {}): number {
  const price = pricePerToken(model, registry);
  let usdTotal = 0;
  for (const c of calls) {
    const t = callTokens(c.promptChars, c.output);
    usdTotal += weight({ cache_creation: { ephemeral_1h_input_tokens: t.input }, output_tokens: t.output }) * price + helperUsd(c.promptChars);
  }
  return usdTotal;
}

/** The per-call usage log the estimator is fitted from (docs/meta/design-search.md#spending). */
export const CALLS_LOG = tmpPath("state", "design-search", "calls.jsonl");

/**
 * Appends one line to the call log for one attempt of a paid call, a reply that then fails to parse included: the step,
 * the model, the date, the estimated tokens, the CLI's raw `usage`, `num_turns`, the cost and the attempt's number.
 */
export function logCall(step: string, estimate: { input: number; output: number }, reply: CompleteResult, attempt: number, file: string = CALLS_LOG): void {
  mkdirSync(dirname(file), { recursive: true });
  const line = { step, model: (reply.models ?? [reply.model]).join(","), date: new Date().toISOString(), estimate, usage: reply.usage, turns: reply.turns, cost: reply.cost, attempt };
  appendFileSync(file, `${JSON.stringify(line)}\n`);
}
