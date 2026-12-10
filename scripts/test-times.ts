/**
 * Refreshes the recorded test-file times that `npm test` packs its shards by (scripts/lib/test-shards.ts).
 *
 * Run: npm run test-times              what the last full `npm test` would change, and how the shards would pack
 *      npm run test-times -- --write   write scripts/lib/test-times.tsv
 *      npm run test-times -- --tests [N]   the N slowest single tests of the last full run (default 30)
 *
 * Reads the per-file seconds the last full `npm test` (or full build) left in tmp/logs/test-times-*.json.
 * A row changes only when its file's time moved by more than about a third, so a run on a busy
 * machine rewrites little. Nothing needs this run for tests to pass: a stale file costs only balance.
 */
import { existsSync, globSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import { REPO_ROOT } from "../src/repo-paths.js";
import { tmpPath, tmpRel } from "../src/tmp-paths.js";
import { TEST_PATTERNS } from "./lib/test-files.ts";
import { formatTimes, packShards, parseTimes, readShardGroups, updateTimes } from "./lib/test-shards.ts";

const TIMES_FILE = join(REPO_ROOT, "scripts", "lib", "test-times.tsv");
const SHARDS = 4;

/** What scripts/lib/test-times-reporter.mjs writes: seconds per test file, and per test as `<file> :: <name>`. */
type RunTimes = { files: Record<string, number>; tests: Record<string, number> };

function main(): void {
  const write = process.argv.includes("--write");
  const logs = globSync("test-times-*.json", { cwd: tmpPath("logs") });
  if (logs.length === 0) {
    console.error(`no times in ${tmpRel("logs")}: run a full npm test first`);
    process.exit(1);
  }
  const measured = new Map<string, number>();
  const tests = new Map<string, number>();
  for (const log of logs) {
    let times: RunTimes | Record<string, number>;
    try {
      times = JSON.parse(readFileSync(tmpPath("logs", log), "utf8")) as RunTimes | Record<string, number>;
    } catch {
      console.error(`skipped ${tmpRel("logs", log)}: not JSON (a second writer cut it); its shard's files keep their rows`);
      continue;
    }
    // A log from before the reporter recorded single tests is the files object itself.
    const run: RunTimes = "files" in times && typeof times.files === "object" ? (times as RunTimes) : { files: times as Record<string, number>, tests: {} };
    for (const [path, seconds] of Object.entries(run.files)) measured.set(path, seconds);
    for (const [key, seconds] of Object.entries(run.tests)) tests.set(key, seconds);
  }
  const listAt = process.argv.indexOf("--tests");
  if (listAt !== -1) {
    const count = Number(process.argv[listAt + 1]) || 30;
    const slowest = [...tests].sort((a, b) => b[1] - a[1]).slice(0, count);
    for (const [key, seconds] of slowest) console.log(`${seconds.toFixed(1).padStart(6)} s  ${key}`);
    console.log(`${slowest.length} of ${tests.size} tests, slowest first (seconds on the last full run, so contended)`);
    return;
  }
  const files = globSync(TEST_PATTERNS, { cwd: REPO_ROOT }).sort();
  const known = new Set(files);
  const groups = readShardGroups(files, REPO_ROOT);
  const recorded = existsSync(TIMES_FILE) ? parseTimes(readFileSync(TIMES_FILE, "utf8")) : new Map<string, number>();
  const next = updateTimes(recorded, measured, (path) => known.has(path));

  const changes = [...new Set([...recorded.keys(), ...next.keys()])].sort().filter((path) => recorded.get(path) !== next.get(path));
  for (const path of changes) console.log(`${path}: ${recorded.get(path) ?? "-"} → ${next.get(path) ?? "-"} s`);
  // How the shards would have balanced on the measured run, with the old rows and the new.
  const loads = (times: Map<string, number>) =>
    packShards(files, times, SHARDS, groups)
      .map((shard) => Math.round(shard.reduce((sum, file) => sum + (measured.get(file) ?? 0), 0)))
      .join(" / ");
  console.log(`${changes.length} row(s) ${write ? "changed" : "would change"}; ${next.size} listed of ${files.length} test files (${measured.size} measured)`);
  console.log(`measured seconds per shard: ${loads(recorded)} now, ${loads(next)} with the new rows`);
  if (write && changes.length) writeFileSync(TIMES_FILE, formatTimes(next));
  else if (!write && changes.length) console.log("write them with: npm run test-times -- --write");
}

main();
