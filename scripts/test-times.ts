/**
 * Refreshes the recorded test-file times that `npm test` packs its shards by (scripts/lib/test-shards.ts).
 *
 * Run: npm run test-times              what the last full `npm test` would change, and how the shards would pack
 *      npm run test-times -- --write   write scripts/lib/test-times.tsv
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
import { formatTimes, packShards, parseTimes, updateTimes } from "./lib/test-shards.ts";

const TIMES_FILE = join(REPO_ROOT, "scripts", "lib", "test-times.tsv");
const SHARDS = 4;

function main(): void {
  const write = process.argv.includes("--write");
  const logs = globSync("test-times-*.json", { cwd: tmpPath("logs") });
  if (logs.length === 0) {
    console.error(`no times in ${tmpRel("logs")}: run a full npm test first`);
    process.exit(1);
  }
  const measured = new Map<string, number>();
  for (const log of logs) {
    for (const [path, seconds] of Object.entries(JSON.parse(readFileSync(tmpPath("logs", log), "utf8")) as Record<string, number>)) measured.set(path, seconds);
  }
  const files = globSync(TEST_PATTERNS, { cwd: REPO_ROOT }).sort();
  const known = new Set(files);
  const recorded = existsSync(TIMES_FILE) ? parseTimes(readFileSync(TIMES_FILE, "utf8")) : new Map<string, number>();
  const next = updateTimes(recorded, measured, (path) => known.has(path));

  const changes = [...new Set([...recorded.keys(), ...next.keys()])].sort().filter((path) => recorded.get(path) !== next.get(path));
  for (const path of changes) console.log(`${path}: ${recorded.get(path) ?? "-"} → ${next.get(path) ?? "-"} s`);
  // How the shards would have balanced on the measured run, with the old rows and the new.
  const loads = (times: Map<string, number>) =>
    packShards(files, times, SHARDS)
      .map((shard) => Math.round(shard.reduce((sum, file) => sum + (measured.get(file) ?? 0), 0)))
      .join(" / ");
  console.log(`${changes.length} row(s) ${write ? "changed" : "would change"}; ${next.size} listed of ${files.length} test files (${measured.size} measured)`);
  console.log(`measured seconds per shard: ${loads(recorded)} now, ${loads(next)} with the new rows`);
  if (write && changes.length) writeFileSync(TIMES_FILE, formatTimes(next));
  else if (!write && changes.length) console.log("write them with: npm run test-times -- --write");
}

main();
