/**
 * Records what each job of the build reads, for the build job cache (scripts/lib/build-job-cache.ts,
 * docs/meta/test-caches.md#build-job-cache).
 *
 * Each job runs as the build runs it, under scripts/lib/doc-reads-preload.cjs, which logs the files of the checkout it
 * reads, in its own process and in the Node processes it starts, and with DOC_READS_EVENTS what a read log cannot show:
 * the processes it starts, the entries esbuild bundles, the directories it reads whole, and its reads of git, `tmp/` and
 * the network. Of the reads, the record keeps those outside the entry's import closure (which the key hashes already)
 * and outside the job's outputs: each file, and each directory it listed, which the key hashes by the names in it.
 * The result goes to scripts/lib/build-job-reads.json. A job that fails is still recorded, and named with
 * the last lines it printed. Only a person runs this; a build never records.
 */
import { spawn } from "node:child_process";
import { closeSync, existsSync, mkdirSync, openSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";
import { pathToFileURL } from "node:url";

import { defineCli } from "../src/define-cli.mjs";
import { REPO_ROOT } from "../src/repo-paths.js";
import { tmpPath } from "../src/tmp-paths.js";
import { sourceHash } from "./lib/doc-reads.ts";
import { BUILD_JOBS, commandLine, type BuildJob } from "./lib/build-jobs.ts";
import { READS_FILE, recordedReason, type JobRecord, type JobRecords } from "./lib/build-job-cache.ts";
import { readImportGraph } from "./lib/test-imports.ts";

const PRELOAD = join(REPO_ROOT, "scripts", "lib", "doc-reads-preload.cjs");
const RECORD_FILE = join(REPO_ROOT, READS_FILE);

/** The jobs that are recorded: every job with an entry, those that always run included, so their reason is checked. */
const RECORDED = BUILD_JOBS.filter((job): job is BuildJob & { cache: { entry: string } } => "entry" in job.cache);

/** The path a job's command runs: a tool under node_modules/.bin, or the command itself. */
export function commandPath(command: string, root = REPO_ROOT): string {
  const bin = join(root, "node_modules", ".bin", command);
  return existsSync(bin) ? bin : command;
}

/** The record of one run from its read log and event log (the preload's lines), less the closure and the outputs. */
export function recordOf(job: BuildJob & { cache: { entry: string; outputs?: readonly string[] } }, readLines: readonly string[], eventLines: readonly string[], closure: ReadonlySet<string>, entrySource: string, failed: boolean): JobRecord {
  const outputs = job.cache.outputs ?? [];
  const inOutput = (path: string) => outputs.some((output) => path === output || (output.endsWith("/") && (path.startsWith(output) || path === output.slice(0, -1))));
  // Each file read is kept, under a listed directory too: the key hashes a listing by the names in it alone.
  const reads = [...new Set(readLines.map((line) => line.trim()).filter(Boolean))].filter((path) => !closure.has(path) && !inOutput(path)).sort();
  const events = eventLines.map((line) => line.trim()).filter(Boolean);
  const words = (kind: string) => [...new Set(events.filter((line) => line.startsWith(`${kind} `)).map((line) => line.slice(kind.length + 1)))].sort();
  const spawns = words("spawn").filter((program) => !program.endsWith(" followed"));
  const record: JobRecord = {
    hash: sourceHash(entrySource),
    command: commandLine(job),
    reads,
    bundles: words("bundle"),
    spawns,
    trees: words("tree").filter((path) => !inOutput(path)),
    git: words("git").length > 0,
    tmp: words("tmp"),
    net: words("net"),
  };
  if (failed) record.failed = true;
  return record;
}

/** How many of a failed job's last lines are printed. */
const FAILED_LINES = 15;

/** Runs a job under the preload. What it prints, stdout and stderr, goes to the file `output`, beside its read log. */
function recordOne(job: (typeof RECORDED)[number], dir: string): Promise<{ readLines: string[]; eventLines: string[]; ok: boolean; output: string }> {
  const base = join(dir, job.label.replace(/[^\w-]+/g, "_"));
  const reads = `${base}.reads.txt`;
  const events = `${base}.events.txt`;
  const output = `${base}.output.txt`;
  rmSync(reads, { force: true });
  rmSync(events, { force: true });
  const out = openSync(output, "w");
  return new Promise((resolve) => {
    const child = spawn(commandPath(job.command), [...job.args], {
      cwd: REPO_ROOT,
      stdio: ["ignore", out, out],
      env: {
        ...process.env,
        FORCE_COLOR: "0",
        ...job.env,
        DOC_READS_OUT: reads,
        DOC_READS_EVENTS: events,
        DOC_READS_ROOT: REPO_ROOT,
        NODE_OPTIONS: `${process.env["NODE_OPTIONS"] ?? ""} --require ${PRELOAD}`.trim(),
      },
    });
    closeSync(out);
    child.on("close", (code) => {
      const lines = (file: string) => (existsSync(file) ? readFileSync(file, "utf8").split("\n") : []);
      resolve({ readLines: lines(reads), eventLines: lines(events), ok: code === 0, output });
    });
  });
}

const cli = defineCli({
  summary:
    "Record what each job of the build reads, for the build job cache, in scripts/lib/build-job-reads.json: each job run\n" +
    "as the build runs it, under the read-logging preload. Alone it lists the jobs with no current record (none, or one\n" +
    "made before the job's entry or command line last changed), and each job's reason to always run.",
  flags: {
    write: { type: "boolean", help: "record the jobs named, or every job when none is named (about 2 minutes at 3 jobs)" },
    jobs: { type: "string", value: "N", default: "3", check: (value) => /^[1-9]\d*$/.test(value) || "a positive whole number", help: "how many jobs to record at once; 1 on a machine short of memory" },
  },
  args: [
    {
      name: "LABEL",
      optional: true,
      variadic: true,
      check: (value) => RECORDED.some((job) => job.label === value) || `a recorded job's label: ${RECORDED.map((job) => job.label).join(", ")}`,
      help: "with --write: record only these jobs, by their build labels",
    },
  ],
  exits: { 0: "the list printed, or the jobs recorded (a job that fails is still recorded, and named with its last lines)" },
});

async function main(): Promise<void> {
  const { flags, args } = cli.parse(process.argv.slice(2));
  const records: JobRecords = existsSync(RECORD_FILE) ? (JSON.parse(readFileSync(RECORD_FILE, "utf8")) as JobRecords) : {};
  const source = (path: string) => readFileSync(join(REPO_ROOT, path), "utf8");

  if (!flags.write) {
    const stale = RECORDED.filter((job) => records[job.label]?.hash !== sourceHash(source(job.cache.entry)) || records[job.label]?.command !== commandLine(job));
    console.log(`build-job-reads: ${RECORDED.length - stale.length} of ${RECORDED.length} jobs recorded`);
    for (const job of stale) console.log(`  not recorded: ${job.label}`);
    if (stale.length) console.log("  record them: npm run build-job-reads -- --write LABEL…");
    for (const job of RECORDED) {
      const record = records[job.label];
      const reason = record && recordedReason(record, job.cache);
      if (reason) console.log(`  always runs: ${job.label}: ${reason}`);
    }
    return;
  }

  const todo = args.LABEL.length ? RECORDED.filter((job) => args.LABEL.includes(job.label)) : RECORDED;
  const graph = readImportGraph(todo.map((job) => job.cache.entry), REPO_ROOT);
  const closureOf = (entry: string): Set<string> => {
    const seen = new Set<string>();
    for (const queue = [entry]; queue.length; ) {
      const file = queue.pop()!;
      if (seen.has(file)) continue;
      seen.add(file);
      queue.push(...(graph.get(file) ?? []));
    }
    return seen;
  };
  const dir = tmpPath("scratch", "build-job-reads");
  mkdirSync(dir, { recursive: true });
  const failed: { label: string; output: string }[] = [];
  let next = 0;
  const worker = async () => {
    while (next < todo.length) {
      const job = todo[next++]!;
      const result = await recordOne(job, dir);
      records[job.label] = recordOf(job, result.readLines, result.eventLines, closureOf(job.cache.entry), source(job.cache.entry), !result.ok);
      if (!result.ok) failed.push({ label: job.label, output: result.output });
    }
  };
  await Promise.all(Array.from({ length: Number(flags.jobs) }, worker));
  // Drop jobs no longer recorded, and keep the build's order.
  const sorted: JobRecords = {};
  for (const job of RECORDED) if (records[job.label]) sorted[job.label] = records[job.label]!;
  writeFileSync(RECORD_FILE, `${JSON.stringify(sorted, null, 2)}\n`);
  console.log(`build-job-reads: recorded ${todo.length} job(s)`);
  for (const job of todo) {
    const reason = recordedReason(sorted[job.label]!, job.cache);
    if (reason) console.log(`  always runs: ${job.label}: ${reason}`);
  }
  for (const { label, output } of failed.sort((a, b) => (a.label < b.label ? -1 : 1))) {
    console.log(`  failed while recording (record kept): ${label}; its last lines, from ${relative(REPO_ROOT, output)}:`);
    for (const line of readFileSync(output, "utf8").trimEnd().split("\n").slice(-FAILED_LINES)) console.log(`    ${line}`);
  }
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) void main();
