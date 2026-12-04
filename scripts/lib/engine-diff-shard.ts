/**
 * The child entry of `npm run engine-diff -- --jobs N` (scripts/engine-diff.ts), and the per-sentence
 * work the parent and its children share. The parent forks this file once per job with its own
 * `execArgv` (so `tsx` loads it), then sends each child its share of a kind: `sub` sentences to parse,
 * or `solve` probe cases to run. The child answers each share with its values, in the share's order,
 * and exits when the parent disconnects.
 */
import { fork, type ChildProcess } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";

import { formatProbe, runProbeCase, type ProbeCase } from "../../src/interpret/probe.js";
import { ConstructionError } from "../../src/parse/enforce.js";
import { loadDefaultTables, parseWithTables } from "../../src/parse/index.js";
import type { ClassifyTables } from "../../src/parse/classify.js";
import { morphGlossLine } from "../../src/parse/morph-gloss.js";
import { dealShares, mergeShares, parseValue, textValue } from "./engine-diff-record.js";

/** A throw's rejection id, or its class when it carries none. */
function rejectionOf(error: unknown): string {
  if (error instanceof ConstructionError) return error.rejection;
  return error instanceof Error ? error.name || "Error" : "error";
}

export type Parsed = { value: string; result?: unknown };

/** A sentence's parse value, and the parse result when it was accepted. */
export function parseOne(text: string, tables: ClassifyTables): Parsed {
  let result: unknown;
  try {
    result = parseWithTables(text, tables);
  } catch (error) {
    return { value: parseValue({ rejection: rejectionOf(error) }) };
  }
  let gloss: string;
  try {
    gloss = morphGlossLine(text, tables, { strict: true });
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

/** One share of a kind's work. */
export type ShardJob = { kind: "sub"; texts: string[] } | { kind: "solve"; probes: ProbeCase[] };

/** A share's values, in its order. */
export async function runShardJob(job: ShardJob, tables: ClassifyTables): Promise<string[]> {
  if (job.kind === "sub") return job.texts.map((text) => parseOne(text, tables).value);
  const out: string[] = [];
  for (const probe of job.probes) out.push(await solveValue(probe, tables));
  return out;
}

/** The forked children: each kind's items dealt round robin, the values put back in serial order. */
export type Shards = {
  jobs: number;
  sub(texts: string[]): Promise<string[]>;
  solve(probes: ProbeCase[]): Promise<string[]>;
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
