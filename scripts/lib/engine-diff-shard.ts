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
import { loadDefaultTables, parseWithTables } from "../../src/parse/index.js";
import type { ClassifyTables } from "../../src/parse/classify.js";
import type { ParseResult } from "../../src/parse/types.js";
import { morphGlossLine } from "../../src/parse/morph-gloss.js";
import type { MeaningReading } from "../../src/realize/meaning.js";
import { realize, type Line, type Realized } from "../../src/realize/realize.js";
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
  } catch (error) {
    return { value: parseValue({ rejection: rejectionOf(error) }) };
  }
  let gloss: string;
  try {
    gloss = morphGlossLine(text, tables, { strict: true, parsed: result });
  } catch (error) {
    gloss = `gloss error ${rejectionOf(error)}`;
  }
  return { value: parseValue({ gloss }), result };
}

/** A probe case's solver value: the verdict lines `npm run reading -- probe` prints, compacted. */
export async function solveValue(probe: ProbeCase, tables: ClassifyTables): Promise<string> {
  const result = await runProbeCase(probe, tables, {});
  return textValue({ text: formatProbe(result, 0).slice(1).join("\n") });
}

/** A round-trip text to realize: its projected readings, and whether it is a phrase (`isPhrase`). */
export type RealizeItem = { meanings: MeaningReading[]; phrase: boolean };

/**
 * A text's readings realized in order, as the round trip realizes them (`realizeAll`, src/round-trip/round-trip.ts):
 * each spelled with the lines before it as context, the last of a phrase with no end mark; the joined glosses and
 * spellings, or the first gap.
 */
function realizeItem(item: RealizeItem, tables: ClassifyTables): Realized {
  const lines: Line[] = [];
  for (const [index, view] of item.meanings.entries()) {
    const out = realize(view, tables, { phrase: item.phrase && index === item.meanings.length - 1, context: lines });
    if ("gap" in out) return out;
    lines.push(out);
  }
  return { gloss: lines.map((line) => line.gloss).join(" | "), ageben: lines.map((line) => line.ageben).join(" ") };
}

/** A text's realize value: the realized spelling and gloss, the gap's kind and key, or the throw's first line. */
export function realizeOne(item: RealizeItem, tables: ClassifyTables): string {
  try {
    return realizeValue(realizeItem(item, tables));
  } catch (error) {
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

/** Forks `jobs` children of this file; they load the tables while the parent parses. */
export function startShards(jobs: number): Shards {
  const entry = fileURLToPath(import.meta.url);
  const children = Array.from({ length: jobs }, () => fork(entry, [], { execArgv: process.execArgv, serialization: "advanced" }));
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
