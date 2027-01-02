#!/usr/bin/env node
// Test runner: splits the test files across a few shards that run in parallel. Each
// shard runs its files in one process, so a module is loaded once per shard instead of once per file.
// The files whose imports reach the sentence parser are packed into shards apart from the rest, so
// a shard with none never loads or builds it (scripts/lib/test-imports.ts).
// The files are packed by their recorded times (scripts/lib/test-times.tsv), so the shards
// finish together; a full run leaves each file's seconds in tmp/logs/test-times-N.json for
// `npm run test-times` (scripts/lib/test-shards.ts).
// One process per shard also means a top-level beforeEach / afterEach in a test file runs
// around every test of every file in its shard: register hooks inside a describe.
// A file with a `// test-process: own` line (one that starts many short processes, such as git) runs instead in
// one more shard, each file in a small process of its own: a child forked from a shared shard, gigabytes once the
// parser is built, costs several times one forked from a small process (docs/meta/testing.md#test-hooks).
// Each shard's output is buffered and saved to tmp/logs/test-last.log. stdout carries the shard lines
// and, on failure, each failing test's file:line, name, assertion, and the command to rerun it. It also carries each
// warning a test prints for whoever ran it (testWarnings, scripts/lib/test-shard-line.ts).
// BUILD_VERBOSE=1 prints every shard's full output instead; TEST_REPORT=raw (set by build.mjs)
// prints failing shards' full output, so the build log keeps it for `npm run verify`.
// TEST_SHARDS sets the shard count (a positive integer; otherwise 4), and TEST_SHARDS_AT_ONCE how many of the shards run
// side by side (a positive integer; otherwise all).
// TEST_HEAP_MB caps a shared shard's V8 heap (a positive integer; otherwise HEAP_MB).
// A full run takes this checkout's heavy lock (.runner/node_modules/story-runner/src/lib/heavy-lock.mjs). A run of named files never waits for that
// lock: it holds one of the machine's test slots (default 2) from before its first shard to its exit, and
// waits for one, saying so on stderr, while that many named runs are under way on the machine. Its shards get
// TEST_SLOT_HELD=1, so nothing a test starts asks for a second slot.
// A full run skips each test file whose inputs are unchanged since it last passed, and carries its times over
// (scripts/lib/test-cache.ts, docs/meta/test-caches.md#result-cache); --no-cache runs every file.
// Each run makes its own temp folder and points TMPDIR at it for everything it starts, then removes it on exit, so a
// test's temp folders never pile up in the machine's; a run started by a build or verify uses theirs
// (scripts/lib/test-tmpdir.ts).
import { spawn } from "node:child_process";
import { globSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { defineCli } from "../src/define-cli.mjs";
import { testFailureClose, testFailureLines } from "./lib/build-output.ts";
import { fullRunRefusal } from "../.runner/node_modules/story-runner/src/exports/plain.mjs";
import { guardJob, holdHeavyLock, holdTestSlot } from "../.runner/node_modules/story-runner/src/exports/plain-locks.mjs";
import { TEST_PATTERNS, expandTestArgs, testEnv } from "./lib/test-files.ts";
import { keepFailedLog } from "./lib/failed-log.ts";
import { fewAtOnce } from "./lib/few-at-once.ts";
import { crashFilesLine, namesReporter, shardLine, testWarnings } from "./lib/test-shard-line.ts";
import { parserFilesOf, readParserFiles } from "./lib/test-imports.ts";
import { cacheMode, carriedTimes, planFromCache, updateCache, writeResults } from "./lib/test-cache.ts";
import { NO_LOADS, parseLoads, parseTimes, planShards, processPlanFlag, readOwnProcessFiles, readRunTimes, readShardGroups, slowestTestLines } from "./lib/test-shards.ts";
import { testCostReport, timeAlone } from "./lib/test-cost.ts";
import { PRELOAD, summarizeLog } from "./lib/test-processes.ts";
import { sweepScratch, tmpPath, tmpRel } from "../src/tmp-paths.ts";
import { holdRunTmp } from "./lib/test-tmpdir.ts";


const cli = defineCli({
  summary:
    "Run the test files, split across shards that run in parallel (TEST_SHARDS=N, default 4; those that import the sentence\n" +
    "parser packed apart from the rest; TEST_SHARDS_AT_ONCE=N runs at most N side by side, default all), and one more for the files\n" +
    "marked `// test-process: own`, each in a process of its own. With no FILE, every test\n" +
    "file: that takes this checkout's heavy lock, and refuses in a unit worktree (FULL_RUN_IN_WORKTREE=1 overrides).\n" +
    "With FILEs, the run holds one of the machine's test slots (default 2; shared by every checkout of every\n" +
    "project, .runner/node_modules/story-runner/docs/slots.md#one-machine): while that many named runs are under way it waits, printing `waiting for a test slot` on stderr. A run that\n" +
    "holds its slot past TEST_RUN_TIMEOUT_MS (default 15 minutes; 0: no cap) is stopped and exits 124.\n" +
    "A run of named files fails a test past 60 s unless given --test-timeout (--test-timeout=0: no limit).\n" +
    "Env vars (UPDATE_GOLDEN=1) pass through to the tests.\n\n" +
    "A full run skips each test file whose inputs (its imports, the files it is recorded as reading, and what every test\n" +
    "shares) are unchanged since it last passed, and carries its times over; the files that ran and why are in\n" +
    "tmp/logs/test-cache.txt. --no-cache, --budgets, a flag for node, and UPDATE_GOLDEN, TEST_BUDGETS, TEST_NO_CACHE,\n" +
    "TEST_EVERY_CASE, AGEBEN_TRACE or AGEBEN_DEBUG set run every file (docs/meta/test-caches.md#result-cache).\n" +
    "TEST_EVERY_CASE=1 also runs the cases a slow test file leaves to npm run full-check (docs/meta/testing.md#full-check-cases).\n\n" +
    "Each flag below passes through to node's test runner. Any other node flag goes after a second separator:\n" +
    "npm test -- FILE -- --test-force-exit.\n\n" +
    "A full run refuses a flag that changes how its processes are planned (--test-isolation, its older name\n" +
    "--experimental-test-isolation, and --test-concurrency), given here, after the second separator or in\n" +
    "NODE_OPTIONS: a full run with --test-isolation=process crashed the machine. A run of named FILEs may use them.\n\n" +
    "On failure, stdout ends with a footer: each shard that crashed, with its files, then each failing test's file:line, name and assertion (the fix and the rule's\n" +
    "docs/meta/ anchor where the test states them), and the command that reruns its file. Read it instead of rerunning.\n" +
    "Full output: tmp/logs/test-last.log, and the last failed run's, which a run that passes leaves, tmp/logs/test-last-failed.log; BUILD_VERBOSE=1 prints every shard's full output.\n" +
    "A bare `tsx --test` or `node --test` is refused by a hook when its output reaches the transcript (a failed\n" +
    "assert.match prints its whole input): use npm test -- FILE. Vitest is not installed: never run `npx vitest`.\n" +
    "Every file of a shard runs in one process: register beforeEach / afterEach inside a describe, never at top level.\n" +
    "A memory guard stops a run that runs away, with every process it started, and says why on stderr and in the\n" +
    "main checkout's tmp/state/mem-guard.jsonl: over 250 processes, over 60% of the machine's memory, or the machine nearly out of it\n" +
    "(MEM_GUARD_MAX_PROCS, MEM_GUARD_MAX_MB, MEM_GUARD_FLOOR_MB; MEM_GUARD=0 turns it off; .runner/node_modules/story-runner/src/lib/mem-guard.mjs).",
  flags: {
    "test-name-pattern": { type: "string", value: "NAME", multiple: true, help: "run only the tests whose name matches NAME (a regular expression): one test of a file" },
    "test-skip-pattern": { type: "string", value: "NAME", multiple: true, help: "skip the tests whose name matches NAME" },
    "test-only": { type: "boolean", help: "run only the tests marked `only`" },
    "test-concurrency": { type: "string", value: "N", check: (value) => /^[1-9]\d*$/.test(value) || "a positive whole number of files", help: "how many test files node runs at once in a shard; only with FILE" },
    "test-timeout": { type: "string", value: "MS", check: (value) => /^\d+$/.test(value) || "a whole number of milliseconds", help: "fail a test that runs longer than MS milliseconds (0: no limit); a run of named files fails a test past 60 s unless given --test-timeout" },
    "test-reporter": { type: "string", value: "NAME", multiple: true, help: "node's reporter (spec, dot, tap, …, or a module), its output printed whole; a full run with one records no times" },
    "test-reporter-destination": { type: "string", value: "DEST", multiple: true, help: "where the matching --test-reporter writes (stdout, stderr, or a file)" },
    budgets: { type: "boolean", help: "a full run: print the test cost warnings, which are otherwise only hygiene findings (npm run hygiene): files and tests over their budgets, and a run over the suite record (not passed to node; TEST_BUDGETS=1 does the same through the build and verify)" },
    "no-cache": { type: "boolean", help: "a full run: run every test file, even one whose inputs are unchanged since it passed (not passed to node; TEST_NO_CACHE=1 does the same through the build and verify)" },
    memory: { type: "boolean", help: "a full run: record the heap each test file keeps past its tests, read after a full collection, for npm run test-times -- --memory; the collections slow the shards, so the run records no times and uses no result cache (not passed to node; TEST_MEMORY=1 does the same)" },
    times: { type: "boolean", help: "with FILE: then print each test's milliseconds, slowest first (not passed to node); to compare old and new, npm run test-times -- --compare FILE" },
  },
  args: [
    {
      name: "FILE",
      optional: true,
      variadic: true,
      help: "only these test files, as paths from the repo root (a directory stands for the test files under it); never waits for the heavy lock, only for a test slot",
    },
  ],
  exits: {
    0: "every test passed",
    1: ["a test failed", "a full run asked for in a unit worktree"],
    2: ["a bad argument", "a named path is not on disk", "a named directory holds no test file", "a full run given a flag that changes its process plan"],
    124: "a run of named files held its test slot past TEST_RUN_TIMEOUT_MS and was stopped",
  },
});

// The words after a second `--` go to node's test runner as they are.
const argv = process.argv.slice(2);
const separator = argv.indexOf("--");
const { args: parsed, flags: opts, given } = cli.parse(separator < 0 ? argv : argv.slice(0, separator));
const nodeArgs = separator < 0 ? [] : argv.slice(separator + 1);

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const tsx = join(root, "node_modules", ".bin", "tsx");
const LOG = tmpRel("logs", "test-last.log");
const verbose = Boolean(process.env.BUILD_VERBOSE);
const raw = process.env.TEST_REPORT === "raw";

const requested = Number(process.env.TEST_SHARDS);
const SHARDS = Number.isInteger(requested) && requested > 0 ? requested : 4;
const atOnce = process.env.TEST_SHARDS_AT_ONCE;
if (atOnce && !/^[1-9]\d*$/.test(atOnce)) cli.refuse(`TEST_SHARDS_AT_ONCE=${atOnce}: give a whole number of 1 or more`);
const SHARDS_AT_ONCE = atOnce ? Number(atOnce) : Infinity;

const flags = [...given.filter(({ name }) => name !== "times" && name !== "budgets" && name !== "no-cache" && name !== "memory").map(({ name, value }) => (value === true ? `--${name}` : `--${name}=${value}`)), ...nodeArgs];
const named = parsed.FILE;
// A named reporter's output is printed whole, and stands in for the failure footer, which reads spec's.
const reporter = namesReporter(flags);
// A run of named files fails a test past 60 s unless given --test-timeout (0: no limit), so a hung test costs a
// minute, not the whole slot. Kept out of `flags`, which also decides the record and the cache mode.
const timeoutGiven = given.some(({ name }) => name === "test-timeout") || nodeArgs.some((arg) => arg === "--test-timeout" || arg.startsWith("--test-timeout="));
const defaultTimeout = named.length && !timeoutGiven ? ["--test-timeout=60000"] : [];
if (opts.times && (!named.length || opts["test-reporter"].length)) cli.refuse("--times goes with FILE and no --test-reporter; a full run's slowest tests: npm run test-times -- --tests");
// A full run plans its own processes (one per shard, two at a time in the own-process shard); a flag that overrides
// that plan across every file can start hundreds of processes at once, as --test-isolation=process did in a crash.
const planFlag = named.length ? null : processPlanFlag([...flags, ...(process.env.NODE_OPTIONS ?? "").split(/\s+/)]);
if (planFlag) cli.refuse(`${planFlag} changes how a full run's processes are planned, which every file shares: name the files to run with it (npm test -- FILE -- ${planFlag}=…)`);
// The build's own test job runs under the build's lock, in a checkout the build already accepted.
const refusal = named.length || process.env.HEAVY_LOCK_HELD ? null : fullRunRefusal(root, "A full test run");
if (refusal) {
  console.error(refusal);
  process.exit(1);
}
// Before the slot: a run that names a path not on disk is refused at once.
let files;
try {
  files = named.length ? expandTestArgs(root, named) : globSync(TEST_PATTERNS, { cwd: root }).sort();
} catch (error) {
  console.error(error.message);
  process.exit(2);
}
// Before any process starts: the guard stops the run, and everything it started, if it runs away (.runner/node_modules/story-runner/src/lib/mem-guard.mjs).
guardJob(named.length ? `npm test -- ${named.join(" ")}` : "npm test");
if (!named.length) await holdHeavyLock(root);
// A run of named files waits here for a test slot, and runs again under it; under a slot already, it goes on.
else await holdTestSlot(root);

sweepScratch();
// After the slot: a run that waits holds no folder. Before any shard: each inherits TMPDIR.
holdRunTmp(root);

let times = new Map();
let loads = NO_LOADS;
try {
  const text = readFileSync(join(root, "scripts", "lib", "test-times.tsv"), "utf8");
  times = parseTimes(text);
  loads = parseLoads(text);
} catch (error) {
  if (error?.code !== "ENOENT") throw error;
  // fallback: optional data: no recorded times, so every file weighs the same
}
// A full run with --memory (or TEST_MEMORY=1) records the heap each file keeps (scripts/lib/test-memory-preload.mjs)
// and no times, since its collections slow the shards.
const memory = !named.length && !flags.length && (opts.memory || process.env.TEST_MEMORY === "1");
if (opts.memory && !memory) cli.refuse("--memory goes with a full run and no flag for node");
// A full run with the default reporter also records each file's seconds.
const record = !named.length && !flags.length && !memory;
// The result cache: the files whose inputs are unchanged since they passed are skipped (scripts/lib/test-cache.ts).
const mode = cacheMode({ named: named.length > 0, nodeFlags: flags.length > 0, noCache: opts["no-cache"], budgets: opts.budgets, memory, env: process.env });
let cache = null;
let cacheLine = null;
if (mode.save) {
  const planned = planFromCache(root, files);
  if ("error" in planned) cacheLine = `result cache off: ${planned.error}`;
  else cache = planned;
}
const runFiles = cache && mode.use ? cache.run : files;
const skipped = cache && mode.use ? cache.skip : [];
const parserFiles = cache ? parserFilesOf(cache.graph, runFiles) : readParserFiles(runFiles, root);
const plan = planShards(runFiles, times, SHARDS, readShardGroups(runFiles, root), readOwnProcessFiles(runFiles, root), parserFiles, loads);
const shards = plan.length;
const TIMES_REPORTER = join(root, "scripts", "lib", "test-times-reporter.mjs");
// Preloaded into a test file's own process (runShard): its stdout, a pipe to the shard, written blocking. A stdout that
// is a file has no handle and writes in sync already.
const BLOCKING_STDOUT = "--import=data:text/javascript,process.stdout._handle?.setBlocking?.(true)";
// Preloaded into a shard whose files share one process (runShard): its sentence parser seeds from the lookahead cache
// and saves once at exit. A file in its own process starts cold, so a run does not rewrite the cache per file.
const LOOKAHEAD_PRELOAD = `--import=${join(root, "scripts", "lib", "lookahead-preload.ts")}`;
// A shared shard's heap cap. Uncapped, V8 lets a shard's garbage grow toward its limit (4.3 GB on a 31 GB machine):
// the parser shards peaked at 3.5 to 4.1 GB while they kept at most 1.2 GB past a full collection (npm test -- --memory,
// 2026-12-19), most of a full verify's 12 to 13 GB. A flag for node after `--` still wins, since it comes later.
const HEAP_MB = 2048;
const requestedHeap = Number(process.env.TEST_HEAP_MB);
const HEAP_CAP = `--max-old-space-size=${Number.isInteger(requestedHeap) && requestedHeap > 0 ? requestedHeap : HEAP_MB}`;
// --times logs apart from a full run's, which `npm run test-times` reads.
const timesLog = (index) => tmpPath("logs", `${record ? "test" : "named"}-times-${index}.json`);
const timed = record || opts.times;
if (timed) {
  mkdirSync(tmpPath("logs"), { recursive: true });
  for (const stale of globSync(`${record ? "test" : "named"}-times-*.json`, { cwd: tmpPath("logs") })) rmSync(tmpPath("logs", stale), { force: true });
  if (record) for (const stale of globSync("test-processes-*.json{,l}", { cwd: tmpPath("logs") })) rmSync(tmpPath("logs", stale), { force: true });
}
const memoryLog = (index) => tmpPath("logs", `test-memory-${index}.json`);
const MEMORY_PRELOAD = `--import=${join(root, "scripts", "lib", "test-memory-preload.mjs")}`;
if (memory) {
  mkdirSync(tmpPath("logs"), { recursive: true });
  for (const stale of globSync("test-memory-*.json", { cwd: tmpPath("logs") })) rmSync(tmpPath("logs", stale), { force: true });
}
// A full run counts each test file's processes through a preload (scripts/lib/test-processes.ts): each shard's spawns
// are logged to a file of its own, summed per test file when the shard passes, for the test cost check.
const processLog = (index) => tmpPath("logs", `test-processes-${index}.jsonl`);
const processEnv = (index) =>
  record ? { NODE_OPTIONS: `${process.env.NODE_OPTIONS ?? ""} --require=${join(root, PRELOAD)}`.trim(), TEST_PROCESSES_LOG: processLog(index) } : {};

/** Sums a passing shard's process log per test file into `test-processes-<index>.json`; a failed shard's counts may be short, so it leaves none. */
function recordProcesses(index, passed) {
  const log = processLog(index);
  if (passed) {
    let text = "";
    try {
      text = readFileSync(log, "utf8");
    } catch (error) { // fallback: optional data: a shard whose tests started no process left no log
      if (error?.code !== "ENOENT") throw error;
    }
    writeFileSync(tmpPath("logs", `test-processes-${index}.json`), `${JSON.stringify(summarizeLog(text, root, plan[index - 1].files))}\n`);
  }
  rmSync(log, { force: true });
}
if (cache) {
  // Each file that runs, and why: a key that differs from its last pass, no pass, or no key at all.
  const why = (file) => {
    const key = cache.keys.get(file);
    if (key && "reason" in key) return key.reason;
    return cache.cache.files[file] ? "its inputs changed since it passed" : "no passing run";
  };
  mkdirSync(tmpPath("logs"), { recursive: true });
  writeFileSync(tmpPath("logs", "test-cache.txt"), runFiles.map((file) => `${file}\t${mode.use ? why(file) : mode.why}\n`).join(""));
  // A skipped file's times carry over into a log of their own, so test-times and the cost check see every file.
  if (skipped.length) writeFileSync(tmpPath("logs", "test-times-cached.json"), `${JSON.stringify(carriedTimes(cache.cache, skipped))}\n`);
  if (mode.use) {
    const keyless = files.filter((file) => "reason" in cache.keys.get(file)).length;
    cacheLine = `↷ result cache: ${skipped.length} of ${files.length} test files skipped, their inputs unchanged since they passed (check ${cache.seconds.toFixed(1)}s; ${keyless} have no key and always run; ${tmpRel("logs", "test-cache.txt")}; --no-cache runs every file)`;
  }
}
if (cacheLine) console.log(cacheLine);

/**
 * Adds the shard's wall seconds and load seconds (from its start to its first test, which with --test-isolation=none is
 * importing every file of the shard), whether its files own a process and whether any imports the sentence parser, to its
 * times log as `shard`, for `npm run test-times -- --shards`; returns the load.
 */
function recordShard(log, { start, wall, own, parser }) {
  let times;
  try {
    times = JSON.parse(readFileSync(log, "utf8"));
  } catch (error) {
    if (error?.code !== "ENOENT" && !(error instanceof SyntaxError)) throw error;
    return undefined; // fallback: optional data: a shard that crashed leaves no complete log, and its failure is reported
  }
  const load = typeof times.firstTestAt === "number" ? Math.max(0, (times.firstTestAt - start) / 1000) : undefined;
  const rssMb = typeof times.maxRssMb === "number" ? times.maxRssMb : null;
  times.shard = { wall: Math.round(wall * 10) / 10, load: load === undefined ? null : Math.round(load * 10) / 10, own, parser, rssMb };
  writeFileSync(log, `${JSON.stringify(times)}\n`);
  return load;
}

function runShard(index) {
  const start = Date.now();
  const reporters = timed
    ? ["--test-reporter=spec", "--test-reporter-destination=stdout", `--test-reporter=${TIMES_REPORTER}`, `--test-reporter-destination=${timesLog(index)}`]
    : [];
  // --test-force-exit: the shard ends when its tests do, even when a test left a child or a handle open, so a
  // leaked process never keeps a build (and its heavy slot) waiting.
  // A shard of files that own a process runs each in its own, two at a time; a --test-concurrency flag still wins.
  // Each file's process makes its stdout blocking: node's --test-force-exit exits it once its reporter has handed
  // the last event to stdout, and a pipe's writes are async, so events still queued for a parent slow to read
  // (one busy with two reporters) were lost, and the file passed with some of its tests never reported.
  const { files: shardFiles, own } = plan[index - 1];
  // --memory: each shared shard reads its heap as its files take turns. A file in a process of its own frees all it
  // held when it ends, so that shard is not read.
  const reading = memory && !own ? ["--expose-gc", MEMORY_PRELOAD] : [];
  const isolation = own ? ["--test-isolation=process", "--test-concurrency=2", BLOCKING_STDOUT] : ["--test-isolation=none", LOOKAHEAD_PRELOAD, HEAP_CAP, ...reading];
  const shardArgs = ["--test", ...isolation, "--test-force-exit", ...reporters, ...flags, ...defaultTimeout, ...shardFiles];
  return new Promise((resolve) => {
    const child = spawn(tsx, shardArgs, {
      cwd: root,
      stdio: ["ignore", "pipe", "pipe"],
      // TEST_SLOT_HELD: a test's own `npm test -- FILE` or scoped check runs under this run's slot, a test or a heavy one.
      env: { ...testEnv(), TEST_SLOT_HELD: "1", FORCE_COLOR: process.stdout.isTTY ? "1" : "0", ...processEnv(index), ...(reading.length ? { TEST_MEMORY_LOG: memoryLog(index) } : {}) },
    });
    let out = "";
    child.stdout.on("data", (d) => (out += d));
    child.stderr.on("data", (d) => (out += d));
    // A process a test left behind can still hold the shard's pipes after the shard exits: wait 5 s for them
    // to close, then stop reading, so the run ends with the shard.
    let finished = false;
    child.on("exit", () =>
      setTimeout(() => {
        child.stdout.destroy();
        child.stderr.destroy();
      }, 5000).unref(),
    );
    child.on("close", (code) => {
      if (finished) return;
      finished = true;
      const wall = (Date.now() - start) / 1000;
      const load = timed ? recordShard(timesLog(index), { start, wall, own, parser: plan[index - 1].parser }) : undefined;
      if (record) recordProcesses(index, code === 0);
      if (verbose || reporter || (raw && code !== 0)) process.stdout.write(out);
      const status = shardLine({ index, shards, code, out, wall, load, reporter });
      const crash = crashFilesLine(status, shardFiles);
      console.log(status);
      // The full output above holds them already.
      if (!(verbose || reporter)) for (const line of testWarnings(out)) console.log(line);
      // In the default report the footer prints it.
      if (crash && (verbose || raw)) console.log(crash);
      resolve({ code, out: `${out}${status}\n${crash ? `${crash}\n` : ""}` });
    });
  });
}

const results = await fewAtOnce(Array.from({ length: shards }, (_, i) => i + 1), runShard, SHARDS_AT_ONCE);
const failed = results.filter((r) => r.code !== 0);
if (cache) saveResults();

/**
 * Keeps each file that ran and passed, from the shards' times logs. A shard that failed with no failing test named (a
 * crash, an error outside a test) vouches for none of its files, so they run next time.
 */
function saveResults() {
  const outcome = { files: new Map(), tests: new Map(), failed: new Set() };
  const trusted = new Set();
  results.forEach((result, index) => {
    let log;
    try {
      log = JSON.parse(readFileSync(timesLog(index + 1), "utf8"));
    } catch (error) {
      if (error?.code !== "ENOENT" && !(error instanceof SyntaxError)) throw error;
      return; // fallback: optional data: a shard that crashed leaves no complete log, so none of its files is kept
    }
    for (const [file, seconds] of Object.entries(log.files)) outcome.files.set(file, seconds);
    for (const [key, seconds] of Object.entries(log.tests ?? {})) outcome.tests.set(key, seconds);
    for (const file of log.failed ?? []) outcome.failed.add(file);
    if (result.code === 0 || log.failed?.length) for (const file of plan[index].files) trusted.add(file);
  });
  writeResults(updateCache(cache.cache, files, cache.keys, runFiles, outcome, trusted));
}
mkdirSync(tmpPath("logs"), { recursive: true });
writeFileSync(tmpPath("logs", "test-last.log"), results.map((r) => r.out).join("\n"));
// Kept past the next run that passes, so a rerun never loses the only record of a failure.
if (failed.length) keepFailedLog(tmpPath("logs", "test-last.log"));
if (failed.length && !verbose && !raw && !reporter) {
  console.log(`\nFailing tests (full output: ${LOG}; BUILD_VERBOSE=1 prints it all):`);
  const out = failed.map((r) => r.out).join("\n");
  for (const line of testFailureLines(out, root)) console.log(line);
  // Last, so a `tail` that cuts the first failure blocks still shows how many there are.
  console.log(testFailureClose(out, failed.length, LOG, root, results.flatMap((r, i) => (r.code !== 0 ? plan[i].files : []))));
}
if (opts.times) for (const line of slowestTestLines(readRunTimes(tmpPath("logs"), "named-times-*.json").tests)) console.log(line);
// The test cost budget is a hygiene finding (npm run hygiene); with --budgets or TEST_BUDGETS=1, a passing full run
// prints its warnings too, never a failure. Without the flag, no list is left behind to be read as this run's.
const budgets = opts.budgets || process.env.TEST_BUDGETS === "1";
if (record && !budgets) rmSync(tmpPath("logs", "test-cost.txt"), { force: true });
if (record && !failed.length && budgets) {
  const list = tmpPath("logs", "test-cost.txt");
  // A likely new finding is timed again with its file run alone, one at a time, since a busy full run inflates times.
  const aloneSeconds = (file) => timeAlone(root, TIMES_REPORTER, tmpPath("logs", "test-cost-alone.json"), file);
  const cost = testCostReport(root, tmpPath("logs"), tmpRel("logs", "test-cost.txt"), aloneSeconds);
  for (const line of cost.shown) console.log(line);
  if (cost.all.length) writeFileSync(list, `${cost.all.join("\n")}\n`);
  else rmSync(list, { force: true });
  // Last, so a `tail` that keeps only the warnings still says the run passed.
  if (cost.shown.length) {
    const passed = results.reduce((n, r) => n + Number([...r.out.matchAll(/ℹ pass (\d+)/g)].at(-1)?.[1] ?? 0), 0);
    console.log(`✓ all ${passed.toLocaleString("en")} tests passed; ${cost.shown.length} test cost warning line(s) above (${tmpRel("logs", "test-cost.txt")})`);
  }
}
process.exit(failed.length ? 1 : 0);
