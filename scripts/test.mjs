#!/usr/bin/env node
// Test runner: splits the test files across a few shards that run in parallel. Each
// shard runs its files in one process (--test-isolation=none), so the sentence parser,
// whose construction takes seconds, is built once per shard instead of once per file.
// The files are packed by their recorded times (scripts/lib/test-times.tsv), so the shards
// finish together; a full run leaves each file's seconds in tmp/logs/test-times-N.json for
// `npm run test-times` (scripts/lib/test-shards.ts).
// One process per shard also means a top-level beforeEach / afterEach in a test file runs
// around every test of every file in its shard: register hooks inside a describe.
// Each shard's output is buffered and saved to tmp/logs/test-last.log. stdout carries the shard lines
// and, on failure, each failing test's file:line, name, assertion, and the command to rerun it.
// BUILD_VERBOSE=1 prints every shard's full output instead; TEST_REPORT=raw (set by build.mjs)
// prints failing shards' full output, so the build log keeps it for `npm run verify`.
// TEST_SHARDS sets the shard count (a positive integer; otherwise 4).
// Arguments pass through to the test runner; file arguments replace the default set, and a
// directory argument stands for the test files under it (expandTestArgs, scripts/lib/test-files.ts).
// A full run (no file arguments) takes this checkout's heavy lock (scripts/lib/heavy-lock.mjs); `npm test -- FILE` never waits.
import { spawn, spawnSync } from "node:child_process";
import { globSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { testFailureClose, testFailureLines } from "./lib/build-output.ts";
import { holdHeavyLock } from "./lib/heavy-lock.mjs";
import { TEST_PATTERNS, expandTestArgs } from "./lib/test-files.ts";
import { packShards, parseTimes, readShardGroups } from "./lib/test-shards.ts";
import { testCostReport } from "./lib/test-cost.ts";
import { fullRunRefusal } from "./lib/wave-active.ts";
import { sweepScratch, tmpPath, tmpRel } from "../src/tmp-paths.ts";

const HELP = `Usage: npm test [-- [FLAG …] [FILE|DIR …]]
  npm test                      every test file, in shards run in parallel (TEST_SHARDS=N, default 4); takes this
                                checkout's heavy lock, and refuses in a unit worktree (FULL_RUN_IN_WORKTREE=1 overrides)
  npm test -- FILE …            only these files (a DIR stands for the test files under it); never waits for the lock
  --test-name-pattern=NAME      one test: add it to a file run; every other flag passes through to node's test runner,
                                and env vars (UPDATE_GOLDEN=1) pass through too
  -h, --help                    print this and exit
On failure, stdout ends with a footer: each failing test's file:line, name and assertion (the fix and the rule's
docs/meta/ anchor where the test states them), and the command that reruns its file. Read it instead of rerunning.
Full output: tmp/logs/test-last.log; BUILD_VERBOSE=1 prints every shard's full output.
A bare \`tsx --test\` or \`node --test\` is refused by a hook when its output reaches the transcript (a failed
assert.match prints its whole input): use npm test -- FILE. Vitest is not installed: never run \`npx vitest\`.
Every file of a shard runs in one process: register beforeEach / afterEach inside a describe, never at top level.`;
if (process.argv.slice(2).some((arg) => arg === "--help" || arg === "-h")) {
  console.log(HELP);
  process.exit(0);
}

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const tsx = join(root, "node_modules", ".bin", "tsx");
const LOG = tmpRel("logs", "test-last.log");
const verbose = Boolean(process.env.BUILD_VERBOSE);
const raw = process.env.TEST_REPORT === "raw";

const requested = Number(process.env.TEST_SHARDS);
const SHARDS = Number.isInteger(requested) && requested > 0 ? requested : 4;

const args = process.argv.slice(2);
const flags = args.filter((arg) => arg.startsWith("-"));
const named = args.filter((arg) => !arg.startsWith("-"));
// The build's own test job runs under the build's lock, in a checkout the build already accepted.
const refusal = named.length || process.env.HEAVY_LOCK_HELD ? null : fullRunRefusal(root, "A full test run");
if (refusal) {
  console.error(refusal);
  process.exit(1);
}
if (!named.length) await holdHeavyLock(root);

sweepScratch();

let files;
try {
  files = named.length ? expandTestArgs(root, named) : globSync(TEST_PATTERNS, { cwd: root }).sort();
} catch (error) {
  console.error(error.message);
  process.exit(2);
}
let times = new Map();
try {
  times = parseTimes(readFileSync(join(root, "scripts", "lib", "test-times.tsv"), "utf8"));
} catch {
  // No recorded times: every file weighs the same.
}
const packed = packShards(files, times, SHARDS, readShardGroups(files, root));
const shards = packed.length;
// A full run with the default reporter also records each file's seconds.
const record = !named.length && !flags.length;
const TIMES_REPORTER = join(root, "scripts", "lib", "test-times-reporter.mjs");
const timesLog = (index) => tmpPath("logs", `test-times-${index}.json`);
if (record) {
  mkdirSync(tmpPath("logs"), { recursive: true });
  for (const stale of globSync("test-times-*.json", { cwd: tmpPath("logs") })) rmSync(tmpPath("logs", stale), { force: true });
}

function runShard(index) {
  const start = Date.now();
  const reporters = record
    ? ["--test-reporter=spec", "--test-reporter-destination=stdout", `--test-reporter=${TIMES_REPORTER}`, `--test-reporter-destination=${timesLog(index)}`]
    : [];
  const shardArgs = ["--test", "--test-isolation=none", ...reporters, ...flags, ...packed[index - 1]];
  return new Promise((resolve) => {
    const child = spawn(tsx, shardArgs, {
      cwd: root,
      stdio: ["ignore", "pipe", "pipe"],
      // A cloud session's CLAUDE_CODE_REMOTE is dropped, so a test reads the same there as here; one that needs it sets it.
      env: { ...process.env, CLAUDE_CODE_REMOTE: undefined, FORCE_COLOR: process.stdout.isTTY ? "1" : "0" },
    });
    let out = "";
    child.stdout.on("data", (d) => (out += d));
    child.stderr.on("data", (d) => (out += d));
    child.on("close", (code) => {
      const secs = ((Date.now() - start) / 1000).toFixed(1);
      // The shard's own summary is the last one: a child a test runs may print its own summary first.
      const count = (label) => [...out.matchAll(new RegExp(`ℹ ${label} (\\d+)`, "g"))].at(-1)?.[1] ?? "?";
      if (verbose || (raw && code !== 0)) process.stdout.write(out);
      const status = `${code === 0 ? "✓" : "✗"} shard ${index}/${shards}: ${count("pass")}/${count("tests")} passed (${secs}s)`;
      console.log(status);
      resolve({ code, out: `${out}${status}\n` });
    });
  });
}

const results = await Promise.all(Array.from({ length: shards }, (_, i) => runShard(i + 1)));
const failed = results.filter((r) => r.code !== 0);
mkdirSync(tmpPath("logs"), { recursive: true });
writeFileSync(tmpPath("logs", "test-last.log"), results.map((r) => r.out).join("\n"));
if (failed.length && !verbose && !raw) {
  console.log(`\nFailing tests (full output: ${LOG}; BUILD_VERBOSE=1 prints it all):`);
  const out = failed.map((r) => r.out).join("\n");
  for (const line of testFailureLines(out, root)) console.log(line);
  // Last, so a `tail` that cuts the first failure blocks still shows how many there are.
  console.log(testFailureClose(out, failed.length, LOG, root));
}
// A passing full run checks each file's seconds against the test cost budget: warnings only, never a failure.
if (record && !failed.length) {
  const list = tmpPath("logs", "test-cost.txt");
  // A likely new finding is timed again with its file run alone, one at a time, since a busy full run inflates times.
  const alone = tmpPath("logs", "test-cost-alone.json");
  const aloneSeconds = (file) => {
    rmSync(alone, { force: true });
    spawnSync(tsx, ["--test", `--test-reporter=${TIMES_REPORTER}`, `--test-reporter-destination=${alone}`, file], { cwd: root, stdio: "ignore", timeout: 180_000, env: { ...process.env, CLAUDE_CODE_REMOTE: undefined } });
    try {
      return JSON.parse(readFileSync(alone, "utf8")).files[file];
    } catch {
      return undefined;
    }
  };
  const cost = testCostReport(root, tmpPath("logs"), tmpRel("logs", "test-cost.txt"), aloneSeconds);
  rmSync(alone, { force: true });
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
