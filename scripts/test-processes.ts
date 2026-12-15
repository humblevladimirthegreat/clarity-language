/**
 * Counts the processes each named test file starts, run alone with the counting preload
 * (scripts/lib/test-processes-preload.cjs): each file's count, its row in scripts/lib/test-processes.tsv, and the file
 * and line of each spawn. `--write` sets the named files' rows to their counts.
 */
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join, relative, resolve } from "node:path";

import { defineCli } from "../src/define-cli.mjs";
import { REPO_ROOT } from "../src/repo-paths.js";
import { tmpPath } from "../src/tmp-paths.js";
import { PRELOAD, PROCESS_FILE, fileLines, formatProcessRecord, parseProcessRecord, summarizeLog, updateProcessRecord } from "./lib/test-processes.ts";

const cli = defineCli({
  summary:
    "Count the processes each test FILE starts, each run alone with the counting preload: the count, its row in\n" +
    `${PROCESS_FILE}, and the file and line of each spawn (child processes of a spawned script count too).`,
  flags: {
    write: { type: "boolean", help: `set each FILE's row in ${PROCESS_FILE} to its count, up or down: a rise you mean` },
  },
  args: [{ name: "FILE", variadic: true, help: "a test file" }],
  exits: { 0: "the counts printed (or written)", 1: "a FILE's tests failed, so its count may be short: nothing written" },
});

function main(): void {
  const { flags, args } = cli.parse(process.argv.slice(2));
  const files = (args.FILE as string[]).map((file) => relative(REPO_ROOT, resolve(file)));
  if (!files.length) cli.refuse("name at least one test FILE");
  for (const file of files) if (!existsSync(join(REPO_ROOT, file))) cli.refuse(`no file ${file}`);
  const recordPath = join(REPO_ROOT, PROCESS_FILE);
  // fallback: optional data: with no record every file has no row.
  const recorded = parseProcessRecord(existsSync(recordPath) ? readFileSync(recordPath, "utf8") : "");
  const counts: Record<string, number> = {};
  let failed = false;
  mkdirSync(tmpPath("logs"), { recursive: true });
  const log = tmpPath("logs", "test-processes-alone.jsonl");
  for (const file of files) {
    rmSync(log, { force: true });
    writeFileSync(log, "");
    const run = spawnSync(join(REPO_ROOT, "node_modules", ".bin", "tsx"), ["--test", "--test-isolation=none", file], {
      cwd: REPO_ROOT,
      stdio: "ignore",
      env: { ...process.env, CLAUDE_CODE_REMOTE: undefined, NODE_OPTIONS: `${process.env["NODE_OPTIONS"] ?? ""} --require=${join(REPO_ROOT, PRELOAD)}`.trim(), TEST_PROCESSES_LOG: log },
    });
    const summary = summarizeLog(readFileSync(log, "utf8"), REPO_ROOT, [file], file);
    counts[file] = summary.files[file] ?? 0;
    for (const line of fileLines(file, summary, recorded.get(file))) console.log(line);
    if (run.status !== 0) {
      failed = true;
      console.log(`  its tests failed (exit ${run.status ?? run.signal}): run npm test -- ${file}`);
    }
  }
  rmSync(log, { force: true });
  if (failed) process.exit(1);
  if (!flags.write) return;
  const next = updateProcessRecord(recorded, counts, (path) => existsSync(join(REPO_ROOT, path)), { raise: new Set(files) });
  writeFileSync(recordPath, formatProcessRecord(next));
  console.log(`${files.length} row(s) written to ${PROCESS_FILE}`);
}

main();
