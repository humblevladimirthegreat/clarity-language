/**
 * The child entry of `npm run engine-diff -- --jobs N` (scripts/engine-diff.ts), and the per-sentence
 * work the parent and its children share. The parent forks this file once per job with its own
 * `execArgv` (so `tsx` loads it), then sends each child its share of a kind: `sub` sentences to parse,
 * `solve` probe cases to run, or `realize` texts' projected readings to realize. The child answers each share with its values, in the share's order,
 * and exits when the parent disconnects.
 */
import { fork, type ChildProcess } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";

import { formatProbe, runProbeCase, type ProbeCase } from "../../src/interpret/probe.js";
import { ConstructionError } from "../../src/parse/enforce.js";
import { parseWithTables } from "../../src/parse/index.js";
import { loadDefaultTables } from "../../src/parse/default-tables.js";
import type { ClassifyTables } from "../../src/parse/classify.js";
import type { ParseResult } from "../../src/parse/types.js";
import { morphGlossLine } from "../../src/parse/morph-gloss.js";
import { carriedParts, markCarried, type MeaningReading } from "../../src/realize/meaning.js";
import type { Realized } from "../../src/realize/realize.js";
import { realizeViews } from "../../src/round-trip/round-trip.js";
import { dealShares, mergeShares, parseValue, realizeValue, textValue } from "./engine-diff-record.js";

/** A throw's rejection id, or its class when it carries none. */
function rejectionOf(error: unknown): string {
  if (error instanceof ConstructionError) return error.rejection;
  return error instanceof Error ? error.name || "Error" : "error";
}

export type Parsed = { value: string; result?: unknown };

/** A sentence's parse value, and the parse result when it was accepted. */
export function parseOne(text: string, tables: ClassifyTables): Parsed {
  let result: ParseResult;
  try {
    result = parseWithTables(text, tables);
  } catch (error) { // fallback: reported: any throw's id or class is the recorded value, so a new crash shows as an engine-diff change
    return { value: parseValue({ rejection: rejectionOf(error) }) };
  }
  let gloss: string;
  try {
    gloss = morphGlossLine(text, tables, { strict: true, parsed: result });
  } catch (error) { // fallback: reported: a gloss throw's id or class is the recorded value, so a new crash shows as an engine-diff change
    gloss = `gloss error ${rejectionOf(error)}`;
  }
  return { value: parseValue({ gloss }), result };
}

/** A probe case's solver value: the verdict lines `npm run reading -- probe` prints, compacted. */
export async function solveValue(probe: ProbeCase, tables: ClassifyTables): Promise<string> {
  const result = await runProbeCase(probe, tables, {});
  return textValue({ text: formatProbe(result, 0).slice(1).join("\n") });
}

/**
 * A round-trip text to realize: its projected readings, whether it is a phrase (`isPhrase`), and for each reading the
 * parts a short reply carries (`carriedParts`), which `project` keeps beside the view and a child's copy would lose.
 */
export type RealizeItem = { meanings: MeaningReading[]; phrase: boolean; carried: (object[] | undefined)[] };

/** A text's realize item: its readings with the carried parts of each, so the item realizes the same in a child. */
export function realizeItemOf(meanings: MeaningReading[], phrase: boolean): RealizeItem {
  return { meanings, phrase, carried: meanings.map((view) => opt(carriedParts(view), (parts) => [...parts])) };
}

const opt = <T, U>(value: T | undefined, fn: (value: T) => U): U | undefined => (value === undefined ? undefined : fn(value));

/**
 * A text's readings realized in order, by the round trip's own loop (`realizeViews`, src/round-trip/round-trip.ts):
 * the joined glosses and spellings, or the first gap. A child's copy of a reply's view gets its carried parts back
 * first; the copy keeps them the same objects as the view's own, since one message carries both.
 */
function realizeItem(item: RealizeItem, tables: ClassifyTables): Realized {
  item.meanings.forEach((view, index) => opt(item.carried[index], (parts) => markCarried(view, new Set(parts))));
  return realizeViews(item.meanings, tables, item.phrase);
}

/** A text's realize value: the realized spelling and gloss, the gap's kind and key, or the throw's first line. */
export function realizeOne(item: RealizeItem, tables: ClassifyTables): string {
  try {
    return realizeValue(realizeItem(item, tables));
  } catch (error) { // fallback: reported: the throw's first line is the recorded value, so a new crash shows as an engine-diff change
    return realizeValue({ error: (error instanceof Error ? error.message : String(error)).split("\n")[0]! });
  }
}

/** One share of a kind's work. */
export type ShardJob = { kind: "sub"; texts: string[] } | { kind: "solve"; probes: ProbeCase[] } | { kind: "realize"; items: RealizeItem[] };

/** A share's values, in its order. */
export async function runShardJob(job: ShardJob, tables: ClassifyTables): Promise<string[]> {
  if (job.kind === "sub") return job.texts.map((text) => parseOne(text, tables).value);
  if (job.kind === "realize") return job.items.map((item) => realizeOne(item, tables));
  const out: string[] = [];
  for (const probe of job.probes) out.push(await solveValue(probe, tables));
  return out;
}

/** The forked children: each kind's items dealt round robin, the values put back in serial order. */
export type Shards = {
  jobs: number;
  sub(texts: string[]): Promise<string[]>;
  solve(probes: ProbeCase[]): Promise<string[]>;
  realize(items: RealizeItem[]): Promise<string[]>;
  close(): void;
};

/** One child: sends a share and waits for its answer; rejects when the child dies first. */
function ask(child: ChildProcess, job: ShardJob): Promise<string[]> {
  return new Promise((resolve, reject) => {
    const onMessage = (message: { values: string[] }): void => {
      child.off("exit", onExit);
      resolve(message.values);
    };
    const onExit = (code: number | null): void => {
      child.off("message", onMessage);
      reject(new Error(`engine-diff: a shard exited (${code}) before it answered`));
    };
    child.once("message", onMessage);
    child.once("exit", onExit);
    child.send(job);
  });
}

/** Node's test-runner flags that take their value as the next argument when written without `=`. */
const TEST_VALUE_FLAGS = new Set([
  "--test-reporter",
  "--test-reporter-destination",
  "--test-name-pattern",
  "--test-skip-pattern",
  "--test-isolation",
  "--test-concurrency",
  "--test-timeout",
  "--test-shard",
  "--test-global-setup",
  "--test-coverage-include",
  "--test-coverage-exclude",
  "--test-coverage-branches",
  "--test-coverage-functions",
  "--test-coverage-lines",
]);

/**
 * `execArgv` without node's test-runner flags. Inside `npm test` a shard's `execArgv` holds `--test` and its
 * reporters; a child forked with it runs as a test file, prints its own summary into the shard's output and
 * rewrites the shard's times log. The `tsx` loader flags stay.
 */
export function childExecArgv(execArgv: readonly string[] = process.execArgv): string[] {
  const kept: string[] = [];
  for (let i = 0; i < execArgv.length; i++) {
    const arg = execArgv[i]!;
    if (!arg.startsWith("--test") && arg !== "--experimental-test-coverage") kept.push(arg);
    else if (TEST_VALUE_FLAGS.has(arg)) i++;
  }
  return kept;
}

/** Forks `jobs` children of this file; they load the tables while the parent parses. */
export function startShards(jobs: number): Shards {
  const entry = fileURLToPath(import.meta.url);
  const children = Array.from({ length: jobs }, () => fork(entry, [], { execArgv: childExecArgv(), serialization: "advanced" }));
  const run = async (shares: ShardJob[]): Promise<string[]> => mergeShares(await Promise.all(shares.map((job, i) => ask(children[i]!, job))));
  return {
    jobs,
    sub: (texts) => run(dealShares(texts, jobs).map((share) => ({ kind: "sub", texts: share }))),
    solve: (probes) => run(dealShares(probes, jobs).map((share) => ({ kind: "solve", probes: share }))),
    realize: (items) => run(dealShares(items, jobs).map((share) => ({ kind: "realize", items: share }))),
    close: () => {
      for (const child of children) if (child.connected) child.disconnect();
    },
  };
}

if (process.send && import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const tables = loadDefaultTables();
  process.on("message", (job: ShardJob) => {
    void runShardJob(job, tables).then((values) => process.send!({ values }));
  });
}
