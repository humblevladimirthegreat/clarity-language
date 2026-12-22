/**
 * The paid frequency run (docs/meta/procedures/design-search.md): a model estimates each classification key's rate
 * from its section's agent summary, its English gloss and its band, five times in separate calls with the key order
 * shuffled, and the row keeps the median and the spread. A job not yet in the language is estimated the same way from
 * its English job. The caller is passed in, so the tests and the dry run call no model.
 */
import { loadSections, loadSectionSummaries } from "../../../src/english-helper/load.js";
import { CLASSES } from "../../../src/interpret/classes.js";
import { classNotes } from "../../../src/interpret/read-rows.js";
import type { CompleteResult } from "../models/provider.js";
import { rng, shuffle } from "../seeded-random.js";
import { keyBands, median, memberKeys, type FrequencyRow, type KeyBand } from "./frequency.js";
import { estimateCallUsd, type PlannedCall } from "./spending.js";

/** What the model reads about one key. */
export type KeyBrief = { key: string; band: KeyBand; title: string; summary: string; gloss: string };

/** How many separate calls estimate each key. */
export const PASSES = 5;
/** Keys asked for in one call. */
export const BATCH = 40;

export const ESTIMATE_SYSTEM =
  "You estimate how often speakers would use grammatical constructions of a constructed language in everyday talk and journal writing, " +
  "as uses per 1,000 sentences. Judge by how often an English speaker expresses the same meaning, not by the form. " +
  "Beginner constructions are the ones a learner needs first, and are usually the most frequent; advanced ones are usually rarer. " +
  "Answer with one number for each key you are given, and no other key.";

/** A camelCase job id as words. */
const words = (job: string): string => job.replace(/([a-z])([A-Z])/g, "$1 $2").toLowerCase();

/** Each key's brief: its section's title and agent summary, its band, and as its gloss its reader note and the jobs of the members it covers. */
export function keyBriefs(keys: readonly string[] = Object.keys(CLASSES)): KeyBrief[] {
  const sections = loadSections();
  const summaries = loadSectionSummaries();
  const notes = classNotes();
  const bands = keyBands();
  const jobs = new Map<string, Set<string>>();
  for (const byJob of memberKeys().values()) for (const [job, ks] of byJob) for (const k of ks) jobs.set(k, (jobs.get(k) ?? new Set()).add(words(job)));
  return keys.map((key) => {
    const row = CLASSES[key];
    if (!row) throw new Error(`no classification key ${key}`);
    const band = bands.get(key);
    if (band === undefined) throw new Error(`no band for key ${key}`);
    const jobList = [...(jobs.get(key) ?? [])].sort();
    const gloss = [notes.get(key), jobList.length ? `jobs: ${jobList.slice(0, 30).join(", ")}` : undefined].filter(Boolean).join("; ");
    return { key, band, title: sections.get(row.anchor)?.title ?? "", summary: summaries.get(row.anchor)?.summary ?? "", gloss };
  });
}

/** The prompt of one call: each key's brief, in the order given. */
export function estimatePrompt(briefs: readonly KeyBrief[]): string {
  const blocks = briefs.map((b) => [`KEY ${b.key}`, `band: ${b.band}`, `section: ${b.title || "(none)"}`, b.summary && `summary: ${b.summary}`, b.gloss && `gloss: ${b.gloss}`].filter(Boolean).join("\n"));
  return `Estimate the rate of each key below, as uses per 1,000 sentences.\n\n${blocks.join("\n\n")}\n`;
}

export const RATES_SCHEMA = {
  type: "object",
  properties: { rates: { type: "array", items: { type: "object", properties: { key: { type: "string" }, rate: { type: "number" } }, required: ["key", "rate"] } } },
  required: ["rates"],
};

/** One model call: a prompt in, the reply out. */
export type Caller = (prompt: string) => Promise<CompleteResult>;

/** The calls of a run: each pass shuffles the keys and splits them into batches, so each of a key's estimates is a separate call. */
export function planCalls(briefs: readonly KeyBrief[], seed: number, passes = PASSES, batch = BATCH): KeyBrief[][] {
  const random = rng(seed);
  const calls: KeyBrief[][] = [];
  for (let p = 0; p < passes; p++) {
    const order = shuffle([...briefs], random);
    for (let i = 0; i < order.length; i += batch) calls.push(order.slice(i, i + batch));
  }
  return calls;
}

/** Output tokens one key's answer takes, with the reply's frame. */
const OUTPUT_PER_KEY = 20;
const OUTPUT_FRAME = 200;

/** One call as the estimator reads it: its system prompt and prompt's characters, and its output guess. */
export function plannedCall(asked: readonly KeyBrief[]): PlannedCall {
  return { promptChars: ESTIMATE_SYSTEM.length + estimatePrompt(asked).length, output: OUTPUT_FRAME + OUTPUT_PER_KEY * asked.length };
}

/** The estimated dollars of some calls, from the shared estimator. */
export function estimateCost(model: string, calls: readonly KeyBrief[][]): number {
  return estimateCallUsd(model, calls.map(plannedCall));
}

/** The rates a reply gives, each key of the call exactly once; any other reply throws, so the call is retried. */
export function readRates(reply: CompleteResult, asked: readonly KeyBrief[]): Map<string, number> {
  const rates = (reply.structured as { rates?: { key?: unknown; rate?: unknown }[] } | undefined)?.rates;
  if (!Array.isArray(rates)) throw new Error("reply holds no rates");
  const out = new Map<string, number>();
  for (const r of rates) {
    if (typeof r.key !== "string" || typeof r.rate !== "number" || !Number.isFinite(r.rate) || r.rate < 0) throw new Error(`bad rate ${JSON.stringify(r)}`);
    out.set(r.key, r.rate);
  }
  const missing = asked.filter((b) => !out.has(b.key)).map((b) => b.key);
  if (missing.length) throw new Error(`reply leaves out ${missing.join(", ")}`);
  return new Map(asked.map((b) => [b.key, out.get(b.key)!]));
}

/** Runs the calls `concurrency` at a time, and returns each key's estimates and the dollars spent. */
export async function runCalls(calls: readonly KeyBrief[][], call: (c: KeyBrief[]) => Promise<{ rates: Map<string, number>; cost: number }>, concurrency = 6): Promise<{ estimates: Map<string, number[]>; spent: number }> {
  const estimates = new Map<string, number[]>();
  let spent = 0;
  let next = 0;
  const worker = async () => {
    while (next < calls.length) {
      const c = calls[next++]!;
      const { rates, cost } = await call(c);
      spent += cost;
      for (const [k, r] of rates) estimates.set(k, [...(estimates.get(k) ?? []), r]);
    }
  };
  await Promise.all(Array.from({ length: Math.min(concurrency, calls.length) }, worker));
  return { estimates, spent };
}

/** A row per key: the median of its estimates and their lowest and highest. */
export function summarize(estimates: ReadonlyMap<string, readonly number[]>, model: string, date: string): FrequencyRow[] {
  const round = (n: number) => Math.round(n * 100) / 100;
  return [...estimates].map(([key, xs]) => ({ key, rate: round(median(xs)), low: round(Math.min(...xs)), high: round(Math.max(...xs)), source: "model" as const, model, date }));
}

/** The brief of a job not yet in the language: its English job and band, with no key. */
export function jobBrief(english: string, band: KeyBand): KeyBrief {
  return { key: "job", band, title: english, summary: "", gloss: english };
}

/** One call of a run: the rates its reply gives, and its dollars. */
export type EstimateCall = (asked: KeyBrief[]) => Promise<{ rates: Map<string, number>; cost: number }>;

/**
 * The estimate of a job not yet in the language, made the same way as a key's from its English job and band, five
 * separate calls: returned to the caller, never written to the file.
 */
export async function estimateJob(english: string, band: KeyBand, call: EstimateCall, model: string, date: string): Promise<{ row: FrequencyRow; spent: number }> {
  const { estimates, spent } = await runCalls(planCalls([jobBrief(english, band)], 1), call);
  return { row: summarize(estimates, model, date)[0]!, spent };
}
