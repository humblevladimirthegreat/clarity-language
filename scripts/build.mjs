#!/usr/bin/env node
// Full build: generate the word parser (only when word.peggy changed), typecheck,
// pad exercise spoilers (rewrites docs, so it runs before anything reads them),
// then run tests, doc lints, eslint and the VitePress build in parallel.
// Every job's output is buffered and saved to tmp/logs/build-last.log, in the order jobs finish,
// each followed by its `✓` / `✗ label (12.3s)` line (`npm run verify` reads that log).
// stdout carries only the status lines, warnings, `build ok` / `build FAILED`, and on failure
// a Failures footer: each failing job's issue lines with file:line, last. BUILD_VERBOSE=1 also
// prints every job's full output. BUILD_OFFLINE=1 (set by .claude/cloud-setup-script.sh) builds the
// site without downloading the CMU dictionary when it isn't cached (docs/grammar/.vitepress/config.ts).
// One build at a time per orchestrator checkout and its unit worktrees: it runs under that checkout's
// heavy lock (scripts/lib/heavy-lock.mjs), and SIGINT / SIGTERM stop its jobs too.
import { spawn } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { defineCli } from "../src/define-cli.mjs";
import { buildFooter } from "./lib/build-output.ts";
import { holdHeavyLock } from "./lib/heavy-lock.mjs";
import { guardJob } from "./lib/mem-guard.mjs";
import { fullRunRefusal } from "./lib/wave-active.ts";
import { mtime } from "./lib/run-bundled.mjs";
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
    "  TEST_SHARDS=N       test shard count (default 4)\n\n" +
    "stdout carries the status lines, warnings, build ok / build FAILED, and on failure a Failures footer, last: each\n" +
    "failing job's issue lines with file:line (the fix and the rule's docs/meta/ anchor where the check states them).\n" +
    "Read it instead of rerunning. Full output: tmp/logs/build-last.log (npm run verify reads it).",
  exits: {
    0: "build ok: every job passed",
    1: ["a job failed", "asked for in a unit worktree"],
    130: "stopped by SIGINT, its jobs stopped too",
    143: "stopped by SIGTERM, its jobs stopped too",
  },
});
cli.parse(process.argv.slice(2));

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

function run(label, cmd, args, env = {}) {
  const start = Date.now();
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
    child.on("close", (code) => {
      children.delete(child);
      const secs = ((Date.now() - start) / 1000).toFixed(1);
      const status = `${code === 0 ? "✓" : "✗"} ${label} (${secs}s)`;
      if (verbose) process.stdout.write(out);
      else printWarnings(label, out);
      console.log(status);
      log.push(out, status);
      resolve({ label, code, out });
    });
  });
}

/** Write the full log, then end stdout with the footer for every failed job. */
function finish(failed) {
  const summary = `build ${failed.length ? "FAILED" : "ok"} in ${((Date.now() - t0) / 1000).toFixed(1)}s`;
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
  const result = await run(label, cmd, args);
  if (result.code !== 0) finish([result]);
}

const refusal = fullRunRefusal(root, "A full build");
if (refusal) {
  console.error(refusal);
  process.exit(1);
}
// The guard stops the build, and everything it started, if it runs away (scripts/lib/mem-guard.mjs).
guardJob("npm run build", tmpPath("logs", "mem-guard.log"));
await holdHeavyLock(root);

const t0 = Date.now();

sweepScratch();
const stray = strayTmpEntries();
if (stray.length) {
  const line = `warning: tmp/ holds ${stray.join(", ")} outside its tier folders; move each into one (src/tmp-paths.ts)`;
  log.push(line);
  console.log(line);
}

const grammar = join(root, "src", "parse", "word.peggy");
const generated = join(root, "src", "generated", "word-parser.js");
if (mtime(generated) < mtime(grammar)) {
  await step("generate:word", "npm", ["run", "-s", "generate:word"]);
}

await step("tsc", bin("tsc"), []);

await step("pad spoiler blanks", bin("tsx"), ["scripts/pad-exercise-spoiler-blanks.ts"]);

mkdirSync(tmpPath("cache"), { recursive: true });

const jobs = [
  // Four test shards, packed by recorded file times (7.4-7.9 GB; about 80 s, the whole build about 100, where three shards or six
  // are no faster): the heavy lock keeps scoped checks out while the build runs.
  // BUILD_SKIP_TEST=1 drops the test job (npm run verify -- --fast).
  ...(process.env.BUILD_SKIP_TEST ? [] : [run("test", "npm", ["test", "--silent"], { TEST_REPORT: "raw", TEST_SHARDS: process.env.TEST_SHARDS ?? "4" })]),
  run("tsc vitepress", bin("vue-tsc"),["-p", "docs/grammar/.vitepress"]),
  run("tsc runner-ui", bin("tsc"), ["-p", "scripts/runner-ui"]),
  run("lint md balance", "node", ["scripts/lint-md-balance.mjs"]),
  run("lint sidebar", bin("tsx"), ["scripts/lint-sidebar-pages.ts"]),
  run("lint forward links", bin("tsx"), ["scripts/lint-forward-links.ts"]),
  run("lint anchors", bin("tsx"), ["scripts/lint-anchors.ts"]),
  run("lint meta docs", bin("tsx"), ["scripts/lint-meta-docs.ts"]),
  run("lint source size", bin("tsx"), ["scripts/lint-source-size.ts"]),
  run("lint unused results", bin("tsx"), ["scripts/lint-unused-results.ts"]),
  run("lint fallbacks", bin("tsx"), ["scripts/lint-fallbacks.ts"]),
  run("lint test hooks", bin("tsx"), ["scripts/lint-test-hooks.ts"]),
  run("lint test children", bin("tsx"), ["scripts/lint-test-children.ts"]),
  run("lint test git", bin("tsx"), ["scripts/lint-test-git.ts"]),
  run("lint cli entries", bin("tsx"), ["scripts/lint-cli-entries.ts"]),
  run("lint prose style", bin("tsx"), ["scripts/lint-prose-style.ts"]),
  run("lint agent summaries", bin("tsx"), ["scripts/lint-agent-summaries.ts"]),
  run("lint cheat sheets", bin("tsx"), ["scripts/lint-cheat-sheets.ts"]),
  run("lint claritish editor", bin("tsx"), ["scripts/lint-claritish-editor.ts"]),
  run("lint claritish keywords", bin("tsx"), ["scripts/lint-claritish-keywords.ts"]),
  run("lint json format", bin("tsx"), ["scripts/format-json.ts", "--check"]),
  run("realizer tables", bin("tsx"), ["scripts/realizer-tables.ts", "--check"]),
  run("lint game", bin("tsx"), ["scripts/lint-game.ts"]),
  run("cheat sheet blocks", bin("tsx"), ["scripts/cheat-sheet-blocks.ts"]),
  run("page readers", bin("tsx"), ["scripts/page-readers.ts"]),
  run("agent rules", bin("tsx"), ["scripts/agent-rules.ts"]),
  // The grammar rows' witnesses and cites, their generated blocks on the pages (check mode: fails when stale), and the
  // judged pages' absolutes (fails on a sentence with no verdict); first, the agent rulings ledger (fails on a
  // malformed line or an unknown target).
  run("grammar rows", bin("tsx"), ["scripts/grammar-rows.ts", "--rulings", "--check", "--render", "--prose"]),
  // The generated blocks of unassigned-reserved.md from the reservation rows (check mode: fails when stale).
  run("unassigned rows", bin("tsx"), ["scripts/unassigned-rows.ts", "--check"]),
  run("lint ageben", bin("tsx"), ["scripts/lint-ageben-docs.ts"]),
  run("eslint", bin("eslint"), ["--cache", "--cache-location", tmpRel("cache", "eslint"), "docs/grammar/.vitepress/components"]),
  run("docs:publish", "npm", ["run", "-s", "docs:publish"]),
  run("flashcards", "npm", ["run", "-s", "flashcards"]),
];
finish((await Promise.all(jobs)).filter((r) => r.code !== 0));
