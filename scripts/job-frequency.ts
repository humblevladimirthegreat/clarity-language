#!/usr/bin/env tsx
/**
 * The paid frequency run of the design search (docs/meta/procedures/design-search.md): a model estimates each
 * classification key's rate, five times in separate calls with the key order shuffled, and `data/job-frequency.csv`
 * keeps the median and the spread. The spending guard prints the estimate before any call and refuses above the cap
 * unless given `--over-cap`; `--dry-run` calls no model.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

import { defineCli } from "../src/define-cli.mjs";
import { BANDS, type Band } from "../src/lint/learning-order.js";
import { REPO_ROOT } from "../src/repo-paths.js";
import { tmpPath } from "../src/tmp-paths.js";
import { withRetry } from "./lib/models/provider.js";
import { costKnown, modelCaller, ModelIdUnsetError, UnknownModelError, type ModelCaller } from "./lib/models/registry.js";
import { BATCH, ESTIMATE_SYSTEM, estimateCost, estimateJob, estimatePrompt, keyBriefs, jobBrief, PASSES, planCalls, plannedCall, RATES_SCHEMA, readRates, runCalls, summarize, type EstimateCall } from "./lib/design-search/estimate.js";
import { FREQUENCY_FILE, formatFrequency, parseFrequency } from "./lib/design-search/frequency.js";
import { callTokens, guardSpend, logCall, OverCapError, spentLine } from "./lib/design-search/spending.js";

const cli = defineCli({
  summary:
    "The paid frequency run of the design search (docs/meta/procedures/design-search.md): a model estimates each\n" +
    "classification key's rate per 1,000 sentences from its section's agent summary, its English gloss and its band,\n" +
    `${PASSES} times in separate calls with the key order shuffled, and ${FREQUENCY_FILE} keeps the median, the lowest\n` +
    "and the highest. Prints the estimated cost before any call and refuses above the cap without --over-cap.",
  flags: {
    "dry-run": { type: "boolean", help: "print the calls and the estimated cost, and call no model" },
    keys: { type: "string", gathers: true, value: "KEY", help: "estimate only these keys (a fixture); their rows replace theirs in the file" },
    job: { type: "string", value: "ENGLISH", help: "estimate a job not yet in the language from its English job, and print it; writes nothing" },
    band: { type: "string", value: "BAND", choices: [...BANDS], help: "the band of --job" },
    out: { type: "string", path: true, help: `the file to write (default ${FREQUENCY_FILE})` },
    model: { type: "string", value: "M", default: "standard", help: "the model that estimates: a tier or an alias (npm run models)" },
    seed: { type: "string", value: "S", default: "1", check: (v: string) => /^\d+$/.test(v) || "a whole number", help: "the shuffle's seed" },
    "over-cap": { type: "boolean", help: "run although the estimate is over the cap; a phase owner never passes it" },
  },
  exits: { 0: "the run is written, or the dry run printed", 1: "a call failed", 2: "a bad flag", 3: "the estimate is over the cap" },
});

const today = (): string => new Date().toISOString().slice(0, 10);

async function run(argv: string[]): Promise<void> {
  const { flags } = cli.read(argv);
  const keys: string[] = flags.keys ?? [];
  const band = flags.band as Band;
  if (flags.job !== undefined && !flags.band) cli.refuse("--job needs --band");
  if (flags.job !== undefined && keys.length) cli.refuse("give --job or --keys, not both");
  const empty = tmpPath("state", "job-frequency", "empty");
  let caller: ModelCaller;
  try {
    caller = modelCaller(flags.model, { cwd: empty });
  } catch (error) {
    if (error instanceof UnknownModelError || error instanceof ModelIdUnsetError) cli.refuse(`--model: ${error.message}`);
    throw error;
  }
  // The guard prices the run before any call, so a model whose cost would be unknown is refused here.
  if (!costKnown(caller.model)) cli.refuse(`--model ${flags.model}: ${caller.model.id} has no price and its provider reports no cost, so the spending guard cannot count it`);
  // The concrete id: the estimate prices it by its family, and the rows and the log name it.
  const model = caller.model.id;
  const briefs = flags.job !== undefined ? [jobBrief(flags.job, band)] : keyBriefs(keys.length ? keys : undefined);
  const calls = flags.job !== undefined ? planCalls(briefs, 1, PASSES, 1) : planCalls(briefs, Number(flags.seed));
  const step = flags.job !== undefined ? "job-frequency --job" : "job-frequency";
  const estimate = estimateCost(model, calls);
  console.log(`${step}: ${briefs.length} keys, ${PASSES} passes, ${calls.length} calls of up to ${BATCH} keys, model ${model}`);
  try {
    guardSpend(step, estimate, flags["over-cap"]);
  } catch (error) {
    if (!(error instanceof OverCapError)) throw error;
    console.error(error.message);
    process.exit(3);
  }
  if (flags["dry-run"]) {
    console.log(`dry run: no call made; the first call's prompt is ${estimatePrompt(calls[0]!).length} characters`);
    return;
  }
  mkdirSync(empty, { recursive: true });
  let spent = 0;
  const call: EstimateCall = (asked) =>
    withRetry(async (attempt) => {
      const completed = await caller.complete({ system: ESTIMATE_SYSTEM, prompt: estimatePrompt(asked), schema: RATES_SCHEMA });
      // The models billed and the cost as the call log and the rates reader read them; costKnown above rules out a null cost.
      const reply = { ...completed, models: completed.models ?? [completed.model], cost: completed.cost ?? 0 };
      spent += reply.cost;
      const planned = plannedCall(asked);
      logCall(step, callTokens(planned.promptChars, planned.output), reply, attempt);
      return { rates: readRates(reply, asked), cost: reply.cost };
    });
  if (flags.job !== undefined) {
    const { row } = await estimateJob(flags.job, band, call, model, today());
    console.log(`job "${flags.job}" (${flags.band}): rate ${row.rate}, low ${row.low}, high ${row.high}`);
    console.log(spentLine(step, estimate, spent));
    return;
  }
  const { estimates } = await runCalls(calls, call);
  const fresh = summarize(estimates, model, today());
  const out = flags.out ?? join(REPO_ROOT, FREQUENCY_FILE);
  // A fixture's --out may name a file not yet written: then it keeps no rows. The default file must exist.
  const kept = keys.length && (flags.out === undefined || existsSync(out)) ? parseFrequency(readFileSync(out, "utf8"), out).filter((r) => !estimates.has(r.key)) : [];
  writeFileSync(out, formatFrequency([...kept, ...fresh]));
  console.log(`wrote ${fresh.length} rows to ${out}${kept.length ? ` (${kept.length} kept)` : ""}`);
  console.log(spentLine(step, estimate, spent));
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) await run(process.argv.slice(2));
