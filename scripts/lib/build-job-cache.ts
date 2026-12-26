/**
 * The build job cache (docs/meta/test-caches.md#build-job-cache): `npm run build` skips a job of scripts/lib/build-jobs.ts
 * whose inputs are unchanged since it last passed, and prints `↷ <label> (cached)` where its `✓` line would be.
 *
 * A job's key hashes the import closure of its entry, of the preload that seeds its parser (`seeds` in the job table) and
 * of each file its record saw esbuild bundle, the files its
 * record saw it read, the files listed by hand for a process it starts that the record cannot follow, its command line,
 * and the inputs every job shares ({@link SHARED_INPUTS}, Node's version). The tree, the hashes and the key recipe are
 * the result cache's of `npm test` (scripts/lib/test-cache.ts, `readTree` and `unitKeys`).
 *
 * The record (scripts/lib/build-job-reads.json) is written by `npm run build-job-reads -- --write`, never by a build. A
 * job has no key, and always runs, when its record is missing or older than its entry or its command line, when the
 * scan is blind to part of its closure, when the record saw it read git, `tmp/` outside the caches, or the network, or
 * start a process it cannot follow that the job table lists no inputs for, and when an output it states is missing.
 */
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";

import { tmpRel } from "../../src/tmp-paths.ts";
import { sourceHash } from "./doc-reads.ts";
import { gitRaw, type GitRun } from "./git-run.ts";
import { exampleView } from "./example-view.ts";
import { BUILD_JOBS, commandLine, SEED_PRELOAD, type BuildJob, type JobCache } from "./build-jobs.ts";
import { blobHash, readJson, readTree, unitKeys, writeJson, type FileKey, type KeyUnit } from "./test-cache.ts";
import { scanImports, scanKey, type ImportScan } from "./test-imports.ts";

/** Bumped when the key's recipe or the stored shape changes, so every stored key misses. */
const CACHE_VERSION = 1;

/** The files every job depends on: a change to one runs every job. */
export const SHARED_INPUTS = ["package-lock.json", "package.json", "tsconfig.json", "scripts/build.mjs", "scripts/lib/build-jobs.ts", "scripts/lib/build-job-cache.ts", "scripts/lib/test-cache.ts", "scripts/lib/git-status.ts"] as const;

/** Runs every job, and still saves the passes. */
export const NO_CACHE_ENV = "BUILD_NO_CACHE";

/** Where each job's last passing key is kept, and each module's import scan by blob hash, from the checkout's root. */
export const RESULTS_FILE = tmpRel("cache", "build-jobs.json");
export const SCANS_FILE = tmpRel("cache", "build-job-imports.json");

/** The record of what each job reads, from the repo root. */
export const READS_FILE = "scripts/lib/build-job-reads.json";

/** The command that records a job's reads. */
export const RECORD_COMMAND = "npm run build-job-reads -- --write";

/** Where a cache the jobs read lives: a read under it is hashed by its content, a read elsewhere under tmp/ runs the job. */
const CACHE_DIR = "tmp/cache/";

/** The program esbuild runs as: a transform hands it source text a Node process read, and a bundle is recorded by its entry. */
const ESBUILD = "esbuild";

/**
 * What one recorded run of a job saw (scripts/build-job-reads.ts): the hash of its entry and its command line when it
 * was recorded, the files it read and the directories it listed (less its entry's import closure and its outputs), the
 * entries esbuild bundled, the programs it started that the record could not follow, the directories it read whole,
 * and its reads of git, `tmp/` and the network. A listed directory's key part is the names in it, since the record
 * logs each file read under it.
 */
export type JobRecord = {
  hash: string;
  command: string;
  reads: string[];
  bundles: string[];
  spawns: string[];
  /** Directories it read whole (a glob's start, a recursive copy's source): every file under each is an input. */
  trees: string[];
  git: boolean;
  tmp: string[];
  net: string[];
  /** The job failed while it was recorded. */
  failed?: true;
};
export type JobRecords = Record<string, JobRecord>;

/** The cached form of {@link JobCache}. */
type Cached = Extract<JobCache, { entry: string }>;

/** Whether the cache can ever skip a job: it has an entry and no reason to always run. */
export function cacheable(job: BuildJob): job is BuildJob & { cache: Cached } {
  return "entry" in job.cache && job.cache.always === undefined;
}

/**
 * Why the record says the job must always run, whatever the key: it read git, the network, or `tmp/` outside the
 * caches, or it started a process the record cannot follow and the job table lists no inputs for; undefined when none.
 */
export function recordedReason(record: JobRecord, cache: Cached): string | undefined {
  if (record.git) return "it reads git";
  if (record.net.length) return `it uses the network (${record.net.join(", ")})`;
  const tmp = record.tmp.find((path) => !path.startsWith(CACHE_DIR));
  if (tmp !== undefined) return `it reads ${tmp}, outside tmp/cache/`;
  const spawn = record.spawns.find((program) => program !== ESBUILD && !cache.spawns?.[program]);
  if (spawn !== undefined) return `it starts ${spawn}, which the read record cannot follow, and the job table lists no inputs for it`;
  if (record.bundles.includes("<stdin>")) return "esbuild bundles text it is handed, whose imports the scan cannot see";
  return undefined;
}

/** What {@link jobUnits} reads besides the jobs: each job's record, a file's text, and whether a path exists on disk. */
export type JobInputs = { records: JobRecords; source: (path: string) => string; exists: (path: string) => boolean };

/** Whether a read is a grammar page, whose examples alone a job with `pages: "examples"` reads. */
const isGrammarPage = (path: string): boolean => path.startsWith("docs/grammar/") && path.endsWith(".md");

/** The key line of the pages a job reads the examples of: a hash of each page's view, by its path. */
function examplesLine(pages: readonly string[], inputs: JobInputs): string {
  const views = pages.filter(inputs.exists).map((path) => `${path}\n${exampleView(inputs.source(path))}`);
  return `examples ${sourceHash(views.join("\n"))}`;
}

/** The tsconfig.json files esbuild may read for a bundle of `entry`: one in each folder from the entry's up to the root. */
function tsconfigsAbove(entry: string): string[] {
  const out: string[] = [];
  for (let dir = dirname(entry); ; dir = dirname(dir)) {
    out.push(dir === "." ? "tsconfig.json" : `${dir}/tsconfig.json`);
    if (dir === ".") return out;
  }
}

/** Each cacheable job of `jobs` as a key unit, with the reason it has no key when its record or outputs give one. */
export function jobUnits(jobs: readonly BuildJob[], inputs: JobInputs): KeyUnit[] {
  const units: KeyUnit[] = [];
  for (const job of jobs) {
    if (!cacheable(job)) continue;
    const { entry, outputs = [], caches = [], spawns = {}, pages } = job.cache;
    const record = inputs.records[job.label];
    const unit = (reason: string): KeyUnit => ({ name: job.label, entries: [entry], reads: [], reason });
    if (!record) {
      units.push(unit(`no record of what it reads: ${RECORD_COMMAND} ${job.label}`));
      continue;
    }
    if (record.hash !== sourceHash(inputs.source(entry)) || record.command !== commandLine(job)) {
      units.push(unit(`its record of what it reads is older than ${entry} or its command line: ${RECORD_COMMAND} ${job.label}`));
      continue;
    }
    const reason = recordedReason(record, job.cache);
    const missing = outputs.find((output) => !inputs.exists(output));
    if (reason !== undefined || missing !== undefined) {
      units.push(unit(reason ?? `its output ${missing} is missing`));
      continue;
    }
    const byHand = record.spawns.flatMap((program) => spawns[program] ?? []);
    const cacheReads = record.tmp.filter((path) => path.startsWith(CACHE_DIR) && !caches.includes(path));
    const bundleConfigs = record.bundles.flatMap(tsconfigsAbove);
    const reads = [...new Set([...record.reads, ...byHand, ...cacheReads, ...bundleConfigs])].sort();
    const viewed = pages ? reads.filter(isGrammarPage) : [];
    const extra = [`command ${commandLine(job)}`, ...(pages ? [examplesLine(viewed, inputs)] : [])];
    units.push({ name: job.label, entries: [entry, ...(job.seeds ? [SEED_PRELOAD] : []), ...record.bundles], reads: reads.filter((path) => !viewed.includes(path)), trees: record.trees, extra });
  }
  return units;
}

// ── The stored keys ──

export type JobResults = { version: number; jobs: Record<string, string> };
export const EMPTY_RESULTS: JobResults = { version: CACHE_VERSION, jobs: {} };

export const readResults = (file: string): JobResults => readJson(file, EMPTY_RESULTS, (value) => value?.version === CACHE_VERSION && typeof value.jobs === "object" && value.jobs !== null);

/**
 * The stored keys after a build: each job that ran and passed gets its key, each job that ran and failed loses its
 * entry, a skipped job keeps its own, and a job no longer in `keys` keeps nothing.
 */
export function updateResults(results: JobResults, keys: ReadonlyMap<string, FileKey>, outcomes: ReadonlyMap<string, "passed" | "failed" | "skipped">): JobResults {
  const out: JobResults = { version: CACHE_VERSION, jobs: {} };
  for (const [label, key] of keys) {
    const outcome = outcomes.get(label);
    if (outcome === "skipped" && results.jobs[label] !== undefined) out.jobs[label] = results.jobs[label]!;
    else if (outcome === "passed" && "key" in key) out.jobs[label] = key.key;
  }
  return out;
}

// ── A build's plan ──

/** A build's plan: each cacheable job's key or why it has none, the jobs to skip, and the stored keys it read. */
export type JobPlan = { keys: Map<string, FileKey>; skip: Set<string>; results: JobResults };

/**
 * The plan of a build in the checkout at `root`: reads the tree and the record, scans the modules (from the scan cache
 * where it can), and keys each cacheable job. With `use` false (BUILD_NO_CACHE) it skips nothing, but still keys every
 * job, so the build saves its passes. An error when git fails, so the build runs every job.
 */
export function planJobs(root: string, use: boolean, jobs: readonly BuildJob[] = BUILD_JOBS, git: GitRun = gitRaw): JobPlan | { error: string } {
  const read = readTree(root, git);
  if ("error" in read) return read;
  const { tree } = read;
  const records = readJson<JobRecords>(join(root, READS_FILE), {}, (value) => typeof value === "object" && value !== null);
  const outsideHashes = new Map<string, string | undefined>();
  const outside = (path: string): string | undefined => {
    if (!outsideHashes.has(path)) {
      const full = join(root, path);
      outsideHashes.set(path, existsSync(full) && !path.endsWith("/") ? blobHashOf(full) : undefined);
    }
    return outsideHashes.get(path);
  };
  const stored = readJson<Record<string, ImportScan>>(join(root, SCANS_FILE), {}, (value) => typeof value === "object" && value !== null);
  const scans: Record<string, ImportScan> = {};
  const scan = (path: string): ImportScan => {
    const hash = tree.get(path) ?? outside(path)!;
    const key = scanKey(hash);
    scans[key] ??= stored[key] ?? scanImports(readFileSync(join(root, path), "utf8"));
    return scans[key]!;
  };
  const units = jobUnits(jobs, { records, source: (path) => readFileSync(join(root, path), "utf8"), exists: (path) => existsSync(join(root, path)) });
  const keys = unitKeys(units, { tree, scan, node: process.version, outside, shared: SHARED_INPUTS, listing: "names" });
  writeJson(join(root, SCANS_FILE), scans);
  const results = readResults(join(root, RESULTS_FILE));
  const skip = new Set<string>();
  if (use) for (const [label, key] of keys) if ("key" in key && results.jobs[label] === key.key) skip.add(label);
  return { keys, skip, results };
}

/** The blob hash of a file on disk outside the tree; undefined for a directory. */
function blobHashOf(full: string): string | undefined {
  let bytes: Buffer;
  try {
    bytes = readFileSync(full);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "EISDIR") return undefined; // fallback: optional data: a folder has no hash of its own
    throw error;
  }
  return blobHash(bytes);
}

/**
 * Saves the keys of some jobs' outcomes, planned with `planJobs` on those jobs alone (`verify --since`), as
 * {@link saveResults} does, and keeps every other job's stored key.
 */
export function savePartResults(root: string, plan: JobPlan, outcomes: ReadonlyMap<string, "passed" | "failed" | "skipped">): void {
  const part = updateResults(plan.results, plan.keys, outcomes);
  const kept = Object.entries(readResults(join(root, RESULTS_FILE)).jobs).filter(([label]) => !plan.keys.has(label));
  writeJson(join(root, RESULTS_FILE), { ...part, jobs: { ...Object.fromEntries(kept), ...part.jobs } });
}

/** Saves the keys of a build's outcome (see {@link updateResults}). */
export function saveResults(root: string, plan: JobPlan, outcomes: ReadonlyMap<string, "passed" | "failed" | "skipped">): void {
  writeJson(join(root, RESULTS_FILE), updateResults(plan.results, plan.keys, outcomes));
}
