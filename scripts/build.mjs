#!/usr/bin/env node
// Full build: generate the word parser (only when word.peggy changed), typecheck,
// pad exercise spoilers (rewrites docs, so it runs before anything reads them),
// then run tests, doc lints, eslint and the VitePress build in parallel: the jobs of scripts/lib/build-jobs.ts.
// Every job's output is buffered and saved to tmp/logs/build-last.log, in the order jobs finish,
// each followed by its `✓` / `✗ label (12.3s)` line (`npm run verify` reads that log).
// The build job cache (scripts/lib/build-job-cache.ts, docs/meta/test-caches.md#build-job-cache) skips a job whose inputs
// are unchanged since it last passed. Each job that runs is recorded as it runs (scripts/lib/doc-reads-preload.cjs), and
// its key hashes the files that run read, the import closure of its entry, and what every job shares.
// A skipped job prints `↷ label (cached)` where its `✓` line would be, in stdout and the log. A job with no key runs:
// no passing run, a blind import scan, a missing output, or a last run that read git, tmp/ or the network, started a
// process the record cannot follow, or read a file that changed meanwhile; the `build cache:` lines say why. The jobs
// that always run, and why, are in the job table. BUILD_NO_CACHE=1 runs every job and still saves the passes.
// A job that reports several checks (`parts` in the table) is split into one status line per check.
// stdout carries only the status lines, warnings, `build ok` / `build FAILED`, and on failure
// a Failures footer: each failing job's issue lines with file:line, last. BUILD_VERBOSE=1 also
// prints every job's full output. BUILD_OFFLINE=1 (set by .claude/cloud-setup-script.sh) builds the
// site without downloading the CMU dictionary when it isn't cached (docs/grammar/.vitepress/config.ts).
// One build at a time per orchestrator checkout and its unit worktrees: it runs under that checkout's
// heavy lock (.runner/node_modules/story-runner/src/lib/heavy-lock.mjs), and SIGINT / SIGTERM stop its jobs too.
import { spawn } from "node:child_process";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { totalmem } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { defineCli } from "../src/define-cli.mjs";
import { buildFooter, exitNote } from "./lib/build-output.ts";
import { BUILD_JOBS, guardLimitMb, jobsAtOnce, runBuildJobs, splitParts, testJobEnv } from "./lib/build-jobs.ts";
import { lastRecords, openRecording, planJobs, saveResults } from "./lib/build-job-cache.ts";
import { fullRunRefusal } from "../.runner/node_modules/story-runner/src/exports/plain.mjs";
import { guardJob, holdHeavyLock } from "../.runner/node_modules/story-runner/src/exports/plain-locks.mjs";
import { mtime } from "./lib/run-bundled.mjs";
import { holdRunTmp } from "./lib/test-tmpdir.ts";
import { strayTmpEntries, sweepScratch, tmpPath, tmpRel } from "../src/tmp-paths.ts";

const cli = defineCli({
  summary:
    "Generate the word parser when word.peggy changed, typecheck, pad exercise spoilers, then run the tests, doc lints,\n" +
    "eslint and the site build in parallel. Runs under this checkout's heavy lock, one build at a time, and refuses in\n" +
    "a unit worktree (FULL_RUN_IN_WORKTREE=1 overrides): check a unit with npm run verify -- --changed.\n\n" +
    "Env vars:\n" +
    "  BUILD_VERBOSE=1     also print every job's full output\n" +
    "  BUILD_SKIP_TEST=1   drop the test job (npm run verify -- --fast sets it)\n" +
    "  BUILD_OFFLINE=1     build the site without downloading the CMU dictionary when it is not cached\n" +
    "  BUILD_NO_CACHE=1    run every job, skipping none whose inputs are unchanged since it last passed, and still save\n" +
    "                      the passes (npm run verify -- --baseline sets it)\n" +
    "  TEST_SHARDS=N       test shard count (default 4)\n" +
    "  TEST_SHARDS_AT_ONCE=N\n" +
    "                      run at most N test shards side by side (default: all, or 3 where the memory guard's limit is under\n" +
    "                      what every job holds, as below)\n" +
    "  BUILD_JOBS_AT_ONCE=N\n" +
    "                      run at most N jobs side by side; the test job always runs alone, last (default: all, or 1 where the\n" +
    "                      memory guard's limit, 60% of the machine's memory or MEM_GUARD_MAX_MB, is under what all hold)\n\n" +
    "stdout carries the status lines, warnings, build ok / build FAILED, and on failure a Failures footer, last: each\n" +
    "failing job's issue lines with file:line (the fix and the rule's docs/meta/ anchor where the check states them).\n" +
    "Read it instead of rerunning. Full output: tmp/logs/build-last.log (npm run verify reads it).\n\n" +
    "Build job cache: a job whose inputs are unchanged since it last passed is skipped, and prints `↷ <label> (cached)`.\n" +
    "Its key hashes the files its last passing run read, which every run records, the import closure of the job's entry,\n" +
    "and what every job shares (package-lock.json, package.json, tsconfig.json, this script, the cache module, Node's\n" +
    "version). The jobs that always run, and why, are in the table in scripts/lib/build-jobs.ts. The log's `build cache:`\n" +
    "lines name each job that ran with no key, and why; a `warning: build cache:` line names one that passed with none to save.\n" +
    " docs/meta/test-caches.md#build-job-cache has the rules.",
  exits: {
    0: "build ok: every job passed",
    1: ["a job failed", "asked for in a unit worktree"],
    130: "stopped by SIGINT, its jobs stopped too",
    143: "stopped by SIGTERM, its jobs stopped too",
  },
});
cli.parse(process.argv.slice(2));
const limitMb = guardLimitMb(process.env, totalmem() / 1024 / 1024);
const atOnce = jobsAtOnce(process.env.BUILD_JOBS_AT_ONCE, limitMb);

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const bin = (name) => join(root, "node_modules", ".bin", name);

const WARNING_LIMIT = 20;
const LOG = tmpRel("logs", "build-last.log");
const verbose = Boolean(process.env.BUILD_VERBOSE);
const log = [];
const children = new Set();

// A stopped build stops its jobs, so none runs on as an orphan.
for (const [signal, number] of [["SIGINT", 2], ["SIGTERM", 15]]) {
  process.on(signal, () => {
    for (const child of children) child.kill(signal);
    process.exit(128 + number);
  });
}

/** A passing job's `warning:` lines: the first few, then how many more and where to see them all. */
function printWarnings(label, out) {
  const warnings = out.split("\n").filter((line) => line.startsWith("warning: "));
  for (const line of warnings.slice(0, WARNING_LIMIT)) console.log(line);
  if (warnings.length > WARNING_LIMIT) {
    console.log(`warning: … ${warnings.length - WARNING_LIMIT} more from ${label}; set BUILD_VERBOSE=1 or run that step alone to list them all`);
  }
}

/** Prints and logs one job's result: its warnings (or, verbose, its output), then its status line. */
function report(label, code, out, secs) {
  const status = `${code === 0 ? "✓" : "✗"} ${label} (${secs}s)`;
  if (verbose) process.stdout.write(out);
  else printWarnings(label, out);
  console.log(status);
  log.push(out, status);
}

/** Runs a command; with `parts`, reports each part of its output under its own label (scripts/lib/build-jobs.ts). */
function run(label, cmd, args, env = {}, parts = undefined) {
  const start = performance.now();
  return new Promise((resolve) => {
    const child = spawn(cmd, args, {
      cwd: root,
      stdio: ["ignore", "pipe", "pipe"],
      env: { ...process.env, FORCE_COLOR: "0", ...env },
    });
    children.add(child);
    let out = "";
    child.stdout.on("data", (d) => (out += d));
    child.stderr.on("data", (d) => (out += d));
    child.on("close", (code, signal) => {
      children.delete(child);
      const note = exitNote(code, signal);
      if (note) out += `${out && !out.endsWith("\n") ? "\n" : ""}${note}\n`;
      const secs = ((performance.now() - start) / 1000).toFixed(1);
      const results = parts ? splitParts(out, parts, code) : [{ label, code, out }];
      for (const result of results) report(result.label, result.code, result.out, secs);
      resolve(results);
    });
  });
}

/** Write the full log, then end stdout with the footer for every failed job. */
function finish(failed) {
  const summary = `build ${failed.length ? "FAILED" : "ok"} in ${((performance.now() - t0) / 1000).toFixed(1)}s`;
  log.push(`\n${summary}`);
  if (failed.length) log.push(`failed: ${failed.map((r) => r.label).join(", ")}`);
  mkdirSync(tmpPath("logs"), { recursive: true });
  writeFileSync(tmpPath("logs", "build-last.log"), `${log.join("\n")}\n`);
  console.log(`\n${summary}`);
  if (failed.length) {
    console.log("");
    for (const line of buildFooter(failed, LOG)) console.log(line);
  }
  process.exit(failed.length ? 1 : 0);
}

async function step(label, cmd, args) {
  const [result] = await run(label, cmd, args);
  if (result.code !== 0) finish([result]);
}

const refusal = fullRunRefusal(root, "A full build");
if (refusal) {
  console.error(refusal);
  process.exit(1);
}
// The guard stops the build, and everything it started, if it runs away (.runner/node_modules/story-runner/src/lib/mem-guard.mjs).
guardJob("npm run build", { peaks: true });
await holdHeavyLock(root);

const t0 = performance.now();

if (atOnce !== Infinity) {
  const line = `jobs side by side: ${atOnce} (${process.env.BUILD_JOBS_AT_ONCE ? "BUILD_JOBS_AT_ONCE" : `the memory guard stops a build at ${limitMb} MB`})`;
  log.push(line);
  console.log(line);
}
sweepScratch();
// Under the lock: a build that waits holds no folder. Before any job: each inherits TMPDIR (scripts/lib/test-tmpdir.ts).
holdRunTmp(root);
const stray = strayTmpEntries();
if (stray.length) {
  const line = `warning: tmp/ holds ${stray.join(", ")} outside its tier folders; move each into one (src/tmp-paths.ts)`;
  log.push(line);
  console.log(line);
}

const grammar = join(root, "src", "forms", "word.peggy");
const generated = join(root, "src", "generated", "word-parser.js");
if (mtime(generated) < mtime(grammar)) {
  await step("generate:word", "npm", ["run", "-s", "generate:word"]);
}

await step("tsc", bin("tsc"), []);

await step("pad spoiler blanks", bin("tsx"), ["scripts/pad-exercise-spoiler-blanks.ts"]);

mkdirSync(tmpPath("cache"), { recursive: true });

// The job cache: a job whose key matches its last passing key is skipped. A plan that cannot be made (git failed) runs every job.
const useCache = !process.env.BUILD_NO_CACHE;
const plan = planJobs(root, useCache);
if ("error" in plan) {
  const line = `warning: build cache: off for this build, every job runs: ${plan.error}`;
  log.push(line);
  console.log(line);
} else {
  for (const [label, key] of plan.keys) if ("reason" in key) log.push(`build cache: ${label} runs: ${key.reason}`);
}
const skip = "error" in plan ? new Set() : plan.skip;
const commandOf = (command) => (existsSync(bin(command)) ? bin(command) : command);
// Each job the cache may skip logs what it reads as it runs, and a pass is saved with that record.
const recording = "error" in plan ? null : openRecording(root);
const runs = new Map();

/** Runs one job of the table, or reports it cached; keeps how each ended, and what it read, for the cache. */
async function job(entry) {
  const labels = entry.parts ?? [entry.label];
  if (skip.has(entry.label)) {
    for (const label of labels) {
      const line = `↷ ${label} (cached)`;
      console.log(line);
      log.push(line);
    }
    return labels.map((label) => ({ label, code: 0, out: "" }));
  }
  const records = recording && plan.keys.has(entry.label);
  const env = entry.label === "test" ? { ...entry.env, ...testJobEnv(process.env, limitMb) } : { ...entry.env, ...(records ? recording.env(entry) : {}) };
  const results = await run(entry.label, commandOf(entry.command), [...entry.args], env, entry.parts);
  if (records) runs.set(entry.label, { passed: results.every((r) => r.code === 0), record: recording.record(entry) });
  return results;
}

// BUILD_SKIP_TEST=1 drops the test job (npm run verify -- --fast). The test job runs alone, after the others (runBuildJobs).
const results = await runBuildJobs(BUILD_JOBS.filter((entry) => !(entry.label === "test" && process.env.BUILD_SKIP_TEST)), job, atOnce);
if (recording) {
  for (const [label, why] of saveResults(root, plan, runs)) {
    const line = `warning: build cache: ${label} runs on the next build too: ${why}`;
    log.push(line);
    console.log(line);
  }
  recording.close();
  // A job that starts to read the backlog or plan folders is listed as one that does, or a change there alone would leave it out.
  // Loaded here, once the runner's plain exports above let Node strip the types of its files, which verify-reuse.ts imports.
  const { unlistedReaders } = await import("./lib/verify-reuse.ts");
  const unlisted = unlistedReaders(lastRecords(root, plan, runs));
  if (unlisted.length) {
    const out = `${unlisted.join("\n")}\n`;
    report("reader jobs", 1, out, "0.0");
    results.push({ label: "reader jobs", code: 1, out });
  }
}
finish(results.filter((r) => r.code !== 0));
