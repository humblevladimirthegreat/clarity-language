/**
 * The build job cache (docs/meta/test-caches.md#build-job-cache): `npm run build` skips a job of scripts/lib/build-jobs.ts
 * whose inputs are unchanged since it last passed, and prints `↷ <label> (cached)` where its `✓` line would be.
 *
 * Each job that runs logs what it reads ({@link openRecording}, scripts/lib/doc-reads-preload.cjs), and a pass is saved
 * with that record. So the record is never older than the pass: what a job reads can change only when a file it read has
 * changed, and that file is in the key. The key hashes the files the record names, the import closure of the job's entry,
 * of the preload that seeds its parser (`seeds` in the job table) and of each file esbuild bundled, the files listed by
 * hand for a process the record cannot follow, the command line, and the inputs every job shares ({@link SHARED_INPUTS},
 * Node's version). The tree, the hashes and the key recipe are the result cache's of `npm test`
 * (scripts/lib/test-cache.ts, `readTree` and `unitKeys`).
 *
 * A job has no key, and always runs, when it has no saved pass, when the scan is blind to part of its closure, when it
 * read git, `tmp/` outside the caches, or the network, or started a process the record cannot follow that the job table
 * lists no inputs for, when an output it states is missing, and when a file it read changed while it ran.
 */
import { existsSync, mkdtempSync, readFileSync, rmSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";

import { tmpRel } from "../../src/tmp-paths.ts";
import { sourceHash } from "./doc-reads.ts";
import { gitRaw, type GitRun } from "./git-run.ts";
import { sharedStoreDir } from "./shared-store.ts";
import { exampleView } from "./example-view.ts";
import { BUILD_JOBS, commandLine, SEED_PRELOAD, type BuildJob, type JobCache } from "./build-jobs.ts";
import { blobHash, readJson, readTree, unitKeys, writeJson, type FileKey, type KeyUnit } from "./test-cache.ts";
import { scanImports, scanKey, type ImportScan } from "./test-imports.ts";

/** Bumped when the key's recipe or the stored shape changes, so every stored key misses. */
const CACHE_VERSION = 2;

/** The files every job depends on: a change to one runs every job. */
export const SHARED_INPUTS = ["package-lock.json", ".runner/package-lock.json", "package.json", "tsconfig.json", "scripts/build.mjs", "scripts/lib/build-jobs.ts", "scripts/lib/build-job-cache.ts", "scripts/lib/test-cache.ts", "scripts/lib/git-files.ts", "scripts/lib/git-status.ts", "scripts/lib/doc-reads-preload.cjs"] as const;

/** Runs every job, and still saves the passes. */
export const NO_CACHE_ENV = "BUILD_NO_CACHE";

/** Where each job's last passing key and the record it was made from are kept, and each module's import scan by blob hash, from the checkout's root. */
export const RESULTS_FILE = tmpRel("cache", "build-jobs.json");
export const SCANS_FILE = tmpRel("cache", "build-job-imports.json");

/** Where a cache the jobs read lives: a read under it is hashed by its content, a read elsewhere under tmp/ runs the job. */
const CACHE_DIR = "tmp/cache/";

/** The program esbuild runs as: a transform hands it source text a Node process read, and a bundle is recorded by its entry. */
const ESBUILD = "esbuild";

/**
 * What one run of a job read: the files (one it looked for in vain too) and the directories it listed, less its outputs,
 * the entries esbuild bundled, the programs it started that the log could not follow, the directories it read whole,
 * and its reads of git, `tmp/` and the network. A listed directory's key part is the names in it, since each file read
 * under it is logged.
 */
export type JobRecord = {
  reads: string[];
  bundles: string[];
  spawns: string[];
  /** Directories it read whole (a glob's start, a recursive copy's source): every file under each is an input. */
  trees: string[];
  git: boolean;
  tmp: string[];
  net: string[];
};
export type JobRecords = Readonly<Record<string, JobRecord>>;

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
  const page = cache.pages === "none" ? record.reads.find((path) => isGrammarPage(path) || path === "docs/grammar/") : undefined;
  if (page !== undefined) return `it reads ${page}, though the job table says it reads no page`;
  return undefined;
}

/** What {@link jobUnits} reads besides the jobs: each job's record, a file's text, and whether a path exists on disk. */
export type JobInputs = { records: JobRecords; source: (path: string) => string; exists: (path: string) => boolean };

/** Whether a read is a grammar page (`pages` in the job table). */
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
      units.push(unit("no passing run"));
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
    const viewed = pages === "examples" ? reads.filter(isGrammarPage) : [];
    const extra = [`command ${commandLine(job)}`, ...(pages === "examples" ? [examplesLine(viewed, inputs)] : [])];
    units.push({ name: job.label, entries: [entry, ...(job.seeds ? [SEED_PRELOAD] : []), ...record.bundles], reads: reads.filter((path) => !viewed.includes(path)), trees: record.trees, extra });
  }
  return units;
}

// ── What a run reads ──

/** The preload that logs a job's reads, in its own process and in the Node processes it starts. */
const PRELOAD = join(import.meta.dirname, "doc-reads-preload.cjs");

/** The logs of the jobs one build runs: `env` starts a job under the preload, `record` reads what it logged once it has ended. */
export type Recording = { env: (job: BuildJob) => Record<string, string>; record: (job: BuildJob) => JobRecord | undefined; close: () => void };

/** Opens the logs of a build in the checkout at `root`, in a temp folder of their own that `close` removes. */
export function openRecording(root: string): Recording {
  const dir = mkdtempSync(join(tmpdir(), "job-reads-"));
  const file = (job: BuildJob, kind: "reads" | "events") => join(dir, `${job.label.replace(/[^\w-]+/g, "_")}.${kind}.txt`);
  const lines = (path: string) => (existsSync(path) ? readFileSync(path, "utf8").split("\n").filter(Boolean) : []);
  return {
    env: (job) => ({
      DOC_READS_OUT: file(job, "reads"),
      DOC_READS_EVENTS: file(job, "events"),
      DOC_READS_ROOT: root,
      NODE_OPTIONS: `${process.env["NODE_OPTIONS"] ?? ""} --require ${PRELOAD}`.trim(),
      ...sharedStoreEnv(root, job),
    }),
    record: (job) => recordOf(job, lines(file(job, "reads")), lines(file(job, "events"))),
    close: () => rmSync(dir, { recursive: true, force: true }),
  };
}

/** The variable that names a job's shared store to it (the table's `shared`); none for a job with no store, or outside git. */
function sharedStoreEnv(root: string, job: BuildJob): Record<string, string> {
  const shared = "entry" in job.cache ? job.cache.shared : undefined;
  const dir = shared && sharedStoreDir(root, shared.store);
  return shared && dir ? { [shared.env]: dir } : {};
}

/** The record of one run from its read log and event log (the preload's lines), less the job's outputs; undefined with no line logged. */
export function recordOf(job: BuildJob, readLines: readonly string[], eventLines: readonly string[]): JobRecord | undefined {
  if (!readLines.length) return undefined;
  const outputs = "entry" in job.cache ? (job.cache.outputs ?? []) : [];
  const shared = "entry" in job.cache ? job.cache.shared : undefined;
  const inOutput = (path: string) => outputs.some((output) => path === output || (output.endsWith("/") && (path.startsWith(output) || path === output.slice(0, -1))));
  const words = (kind: string) => [...new Set(eventLines.filter((line) => line.startsWith(`${kind} `)).map((line) => line.slice(kind.length + 1)))].sort();
  return {
    reads: [...new Set(readLines)].filter((path) => !inOutput(path)).sort(),
    bundles: words("bundle"),
    spawns: words("spawn").filter((program) => !program.endsWith(" followed")),
    trees: words("tree").filter((path) => !inOutput(path)),
    git: words("git").some((path) => !(shared && path.startsWith(`.git/${shared.store.name}`))),
    tmp: words("tmp").filter((path) => !inOutput(path)),
    net: words("net"),
  };
}

// ── The stored passes ──

/** Each job's last pass: the record of what that run read, which the next build keys the job on, and its key, left out when it had none to save. */
export type JobResults = { version: number; jobs: Record<string, { key?: string; record: JobRecord }> };
export const EMPTY_RESULTS: JobResults = { version: CACHE_VERSION, jobs: {} };

export const readResults = (file: string): JobResults => readJson(file, EMPTY_RESULTS, (value) => value?.version === CACHE_VERSION && typeof value.jobs === "object" && value.jobs !== null);

// ── A build's plan ──

type Tree = ReadonlyMap<string, string>;

/** A build's plan: each cacheable job's key or why it has none, the jobs to skip, and what {@link saveResults} compares with: the jobs, the tree, the hashes of the files outside it that the last records name, and the time it was made. */
export type JobPlan = { keys: Map<string, FileKey>; skip: Set<string>; jobs: readonly BuildJob[]; tree: Tree; outside: ReadonlyMap<string, string | undefined>; at: number };

/** Keys jobs from their records over a tree, with each module's scan from the scan cache where it can. */
function jobKeyer(root: string): { keys: (jobs: readonly BuildJob[], records: JobRecords, tree: Tree) => Map<string, FileKey>; outside: ReadonlyMap<string, string | undefined>; save: () => void } {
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
  return {
    keys: (jobs, records, tree) => {
      const scan = (path: string): ImportScan => {
        const key = scanKey(tree.get(path) ?? outside(path)!);
        scans[key] ??= stored[key] ?? scanImports(readFileSync(join(root, path), "utf8"));
        return scans[key]!;
      };
      const units = jobUnits(jobs, { records, source: (path) => readFileSync(join(root, path), "utf8"), exists: (path) => existsSync(join(root, path)) });
      return unitKeys(units, { tree, scan, node: process.version, outside, shared: SHARED_INPUTS, listing: "names" });
    },
    outside: outsideHashes,
    save: () => writeJson(join(root, SCANS_FILE), { ...stored, ...scans }),
  };
}

/**
 * The plan of a build in the checkout at `root`: reads the tree and each job's last pass, and keys each cacheable job on
 * what that pass read. With `use` false (BUILD_NO_CACHE) it skips nothing. An error when git fails, so the build runs
 * every job.
 */
export function planJobs(root: string, use: boolean, jobs: readonly BuildJob[] = BUILD_JOBS, git: GitRun = gitRaw): JobPlan | { error: string } {
  const at = Date.now();
  const read = readTree(root, git);
  if ("error" in read) return read;
  const passes = readResults(join(root, RESULTS_FILE)).jobs;
  const keyer = jobKeyer(root);
  const keys = keyer.keys(jobs, Object.fromEntries(Object.entries(passes).map(([label, { record }]) => [label, record])), read.tree);
  keyer.save();
  const skip = new Set<string>();
  if (use) for (const [label, key] of keys) if ("key" in key && passes[label]?.key === key.key) skip.add(label);
  return { keys, skip, jobs, tree: read.tree, outside: keyer.outside, at };
}

/** How a job of a plan ended, with what its run read (undefined when it logged nothing). */
export type JobRun = { passed: boolean; record: JobRecord | undefined };

/**
 * Saves each job of `runs` that passed, with its record and the key made from it, and drops the pass of each other job
 * that ran; every job that did not run keeps its own. Returns why a job that passed has no key to save, by its label: its
 * record is still kept, so the next plan hashes what it read before the job runs.
 * A key vouches for the files as they were when the plan was made, so a job that read one changed since has none.
 */
export function saveResults(root: string, plan: JobPlan, runs: ReadonlyMap<string, JobRun>, git: GitRun = gitRaw): Map<string, string> {
  const why = new Map<string, string>();
  const out: JobResults = { version: CACHE_VERSION, jobs: { ...readResults(join(root, RESULTS_FILE)).jobs } };
  for (const label of runs.keys()) delete out.jobs[label];
  const passed = plan.jobs.filter((job) => cacheable(job) && runs.get(job.label)?.passed);
  const now = readTree(root, git);
  if ("error" in now) for (const { label } of passed) why.set(label, now.error);
  else {
    const records: Record<string, JobRecord> = {};
    for (const { label } of passed) {
      const record = runs.get(label)!.record;
      if (record) records[label] = record;
      else why.set(label, "its run logged nothing it reads");
    }
    const recorded = passed.filter(({ label }) => records[label]);
    const moved = new Set([...plan.tree.keys(), ...now.tree.keys()].filter((path) => plan.tree.get(path) !== now.tree.get(path)));
    const keyer = jobKeyer(root);
    const keys = keyer.keys(recorded, records, now.tree);
    const before = moved.size ? keyer.keys(recorded, records, plan.tree) : keys;
    keyer.save();
    for (const job of recorded) {
      const { label } = job;
      const [record, key, old] = [records[label]!, keys.get(label)!, before.get(label)!];
      const changed = record.reads.find((path) => moved.has(path)) ?? writtenSince(root, job, record, plan, keyer.outside);
      if ("reason" in key) why.set(label, key.reason);
      else if (changed !== undefined) why.set(label, `${changed}, which it reads, changed while it ran`);
      else if (!("key" in old) || old.key !== key.key) why.set(label, "a file it depends on changed while it ran");
      out.jobs[label] = why.has(label) || !("key" in key) ? { record } : { key: key.key, record };
    }
  }
  writeJson(join(root, RESULTS_FILE), out);
  return why;
}

/** What each job of the plan read when it last ran: in this build, or in the pass kept for one that was skipped. */
export function lastRecords(root: string, plan: JobPlan, runs: ReadonlyMap<string, JobRun>): JobRecords {
  const passes = readResults(join(root, RESULTS_FILE)).jobs;
  const records: Record<string, JobRecord> = {};
  for (const { label } of plan.jobs) {
    const record = runs.has(label) ? runs.get(label)!.record : passes[label]?.record;
    if (record) records[label] = record;
  }
  return records;
}

/**
 * A file outside the tree (ignored, or a cache under tmp/cache/) that the job read and that was written since the plan was
 * made, unless the plan hashed the same content: nothing says what the job read.
 */
function writtenSince(root: string, job: BuildJob, record: JobRecord, plan: JobPlan, now: ReadonlyMap<string, string | undefined>): string | undefined {
  const own = "entry" in job.cache ? (job.cache.caches ?? []) : [];
  return [...record.reads, ...record.tmp].find((path) => {
    if (path.endsWith("/") || plan.tree.has(path) || own.includes(path)) return false;
    const stat = statSync(join(root, path), { throwIfNoEntry: false });
    if (stat?.isFile() !== true || stat.mtimeMs <= plan.at + 1) return false;
    const before = plan.outside.get(path);
    return before === undefined || before !== now.get(path);
  });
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
