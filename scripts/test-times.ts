/**
 * Refreshes the recorded test-file times that `npm test` packs its shards by (scripts/lib/test-shards.ts), the suite
 * record the test cost check holds a full run to (scripts/lib/test-cost.ts) and the process rows it holds each test
 * file to (scripts/lib/test-processes.ts), lists the slowest single tests of the
 * last full run, prints each area's tests (`--areas`), prints each shard's load and wall seconds (`--shards`), or lists the
 * test files whose imports reach the sentence parser (`--parser`).
 *
 * `--compare FILE` times FILE at a revision against the working copy instead, back to back; with `--git` it also counts
 * each side's git starts through a logging `git` first on PATH. `--alone FILE` times FILE once by itself and says
 * whether it is within the file budget there.
 *
 * Reads the per-file seconds the last full `npm test` (or full build) left in tmp/logs/test-times-*.json.
 * A row changes only when its file's time moved by more than about a third, so a run on a busy
 * machine rewrites little. Nothing needs this run for tests to pass: a stale file costs only balance.
 */
import { spawnSync } from "node:child_process";
import { existsSync, globSync, mkdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { join, relative, resolve } from "node:path";

import { defineCli } from "../src/define-cli.mjs";
import { REPO_ROOT } from "../src/repo-paths.js";
import { tmpPath, tmpRel } from "../src/tmp-paths.js";
import { gitRaw, type GitRun } from "./lib/git-run.ts";
import { mainCheckoutRoot } from "../.runner/node_modules/story-runner/src/exports/locks.ts";
import { AREAS, areaOf, isArea } from "../.runner/node_modules/story-runner/src/exports/project.ts";
import { aloneVerdict, areaLines, areaTimes, suiteSeconds, timeAlone } from "./lib/test-cost.ts";
import { TEST_PATTERNS } from "./lib/test-files.ts";
import { PROCESS_FILE, countAlone, formatProcessRecord, parseProcessRecord, readRunProcesses, updateProcessRecord } from "./lib/test-processes.ts";
import { PARSER_MODULE, importChain, readImportGraph, reaching } from "./lib/test-imports.ts";
import {
  addCompareRun,
  compareLines,
  formatTimes,
  measuredLoads,
  parseLoads,
  parseSuiteRecord,
  parseTimes,
  packsWorse,
  planShards,
  memoryLines,
  readOwnProcessFiles,
  readRunMemory,
  readRunTimes,
  readShardGroups,
  shardLines,
  updateLoads,
  updateTimes,
  type CompareSide,
} from "./lib/test-shards.ts";

const TIMES_FILE = join(REPO_ROOT, "scripts", "lib", "test-times.tsv");
const SHARDS = 4;

const isCount = (value: string) => /^[1-9]\d*$/.test(value) || "a positive whole number";

const cli = defineCli({
  summary:
    "Refresh the recorded test-file times (scripts/lib/test-times.tsv) that `npm test` packs its shards by, and the\n" +
    "suite record (its @suite row, a full run's total test-seconds), from the seconds the last full `npm test` left in\n" +
    "tmp/logs/test-times-*.json. Alone it prints what would change and how the shards would pack.",
  flags: {
    write: {
      type: "boolean",
      help:
        "write the changed rows to scripts/lib/test-times.tsv; the suite record only falls (or is set, when there is none).\n" +
        `Also lowers a process row of ${PROCESS_FILE} whose file started fewer in the run to its count alone, counted again,\n` +
        "never raising one (with no record, counts alone each file that started a process).\n" +
        "Refuses, writing nothing, when the new rows' slowest predicted shard on the measured run is slower than the old rows'",
    },
    "raise-record": { type: "boolean", help: "as --write, but set the suite record to the run's total even when that raises it" },
    areas: {
      type: "boolean",
      help: "instead print each area's test files, tests and seconds in the last full run, and the seconds of its tests over the\nhalf-second budget, allowed files included (areas from .runner/project.json)",
    },
    shards: {
      type: "boolean",
      help: "instead print each shard of the last full run: its files, whether any imports the sentence parser, its test-seconds,\nits load seconds (from its start to its first test: importing its files) and its wall seconds",
    },
    parser: {
      type: "string",
      value: "AREA",
      bare: "all",
      check: (value) => value === "all" || isArea(value) || `all or an area: ${AREAS.join(", ")}`,
      help: "instead list each test file (of AREA, default all) whose imports reach the sentence parser, which npm test packs\napart from the rest, with the shortest chain of imports to it (scripts/lib/test-imports.ts)",
    },
    memory: {
      type: "string",
      value: "N",
      bare: "30",
      check: isCount,
      help: "instead print each shared shard's heap of the last `npm test -- --memory` run (test-memory-*.json): with its files\nimported, after its last file, and its peak; then the N files that kept the most heap past their tests (default 30)",
    },
    tests: {
      type: "string",
      value: "N",
      bare: "30",
      check: isCount,
      help: "instead list the N slowest single tests of the last full run (default 30); N may also follow as <count>",
    },
    alone: {
      type: "string",
      value: "FILE",
      help: "instead time test FILE once, by itself, and say whether it is within the file budget there: a new file over the budget\nonly in a full run is no finding, and needs no tuning and no row",
    },
    compare: {
      type: "string",
      value: "FILE",
      help:
        "instead time test FILE at --rev against the working copy, alone, --runs times each in alternation: each test's median old\n" +
        "and new ms, and the file's seconds in the last full run, so a target is set from that. The old copy sits beside FILE\n" +
        "(FILE.compare-old.ts) so its relative imports resolve, and is deleted after; a test that reads its own path sees that name",
    },
    rev: { type: "string", value: "REV", help: "with --compare: the revision of the old copy (default HEAD)" },
    git: {
      type: "boolean",
      help: "with --compare: also count each side's git starts, through a logging `git` first on PATH (its log path in\nTEST_TIMES_GIT_LOG, outside GIT_*, so a test that clears GIT_* keeps it)",
    },
    runs: { type: "string", value: "N", check: isCount, help: "with --compare: the runs of each side (default 3)" },
    dir: {
      type: "string",
      value: "PATH",
      help: "read the test-times-*.json from PATH instead of tmp/logs: the main checkout's tmp/logs when a reused baseline\n(verify --baseline --reuse) left none here",
    },
  },
  args: [{ name: "count", optional: true, check: isCount, help: "with --tests: how many tests to list" }],
  exits: {
    0: "the changes printed (or written), or the slowest tests listed",
    1: ["no times in tmp/logs (or --dir): no full `npm test` has run; in a worktree it names the main checkout's times", "a --compare or --alone run whose test file left no times"],
  },
});

/** A directory holding a `git` that logs each start to $TEST_TIMES_GIT_LOG and runs the real one, for `--compare --git`. */
function gitLogBin(): string {
  const real = spawnSync("sh", ["-c", "command -v git"], { encoding: "utf8" }).stdout.trim();
  if (!real) cli.refuse("--git: no git on PATH");
  const bin = tmpPath("state", "compare-git", "bin");
  mkdirSync(bin, { recursive: true });
  const quoted = `'${real.replaceAll("'", `'\\''`)}'`;
  writeFileSync(join(bin, "git"), `#!/bin/sh\n[ -n "$TEST_TIMES_GIT_LOG" ] && echo "$*" >> "$TEST_TIMES_GIT_LOG"\nexec ${quoted} "$@"\n`, { mode: 0o755 });
  return bin;
}

function compare(file: string, rev: string, runs: number, countGit = false, run: GitRun = gitRaw): void {
  const shown = run(REPO_ROOT, "show", `${rev}:${file}`);
  if (!shown.ok) cli.refuse(`git show ${rev}:${file}: ${shown.out}`);
  // A name no test pattern matches, so a full run never picks the copy up.
  const copy = file.replace(/(\.[cm]?[jt]s)$/, ".compare-old$1");
  const out = tmpPath("logs", "compare-times.json");
  const remove = () => rmSync(join(REPO_ROOT, copy), { force: true });
  process.on("SIGINT", () => {
    remove();
    process.exit(130);
  });
  mkdirSync(tmpPath("logs"), { recursive: true });
  writeFileSync(join(REPO_ROOT, copy), shown.out);
  const sides: Record<"old" | "new", CompareSide> = { old: { file: [], tests: new Map() }, new: { file: [], tests: new Map() } };
  const gitLog = tmpPath("logs", "compare-git.log");
  const gitEnv = countGit ? { PATH: `${gitLogBin()}:${process.env["PATH"] ?? ""}`, TEST_TIMES_GIT_LOG: gitLog } : {};
  try {
    for (let run = 0; run < runs; run++) {
      for (const side of run % 2 ? (["new", "old"] as const) : (["old", "new"] as const)) {
        const path = side === "old" ? copy : file;
        rmSync(out, { force: true });
        if (countGit) writeFileSync(gitLog, "");
        const reporter = join(REPO_ROOT, "scripts", "lib", "test-times-reporter.mjs");
        spawnSync(join(REPO_ROOT, "node_modules", ".bin", "tsx"), ["--test", `--test-reporter=${reporter}`, `--test-reporter-destination=${out}`, path], { cwd: REPO_ROOT, stdio: "ignore", env: { ...process.env, CLAUDE_CODE_REMOTE: undefined, ...gitEnv } });
        if (!existsSync(out)) {
          remove();
          console.error(`${path} left no times: run it with npm test -- ${path}`);
          process.exit(1);
        }
        addCompareRun(sides[side], path, JSON.parse(readFileSync(out, "utf8")));
        if (countGit) (sides[side].git ??= []).push(readFileSync(gitLog, "utf8").split("\n").filter(Boolean).length);
      }
    }
  } finally {
    remove();
  }
  for (const line of compareLines(sides.old, sides.new, readRunTimes(tmpPath("logs")).files.get(file))) console.log(line);
}

/** Prints `--alone`'s line for test file `file`; exits 1 when its run left no times. */
function alone(file: string): void {
  if (!existsSync(join(REPO_ROOT, file))) cli.refuse(`--alone: no file ${file}`);
  mkdirSync(tmpPath("logs"), { recursive: true });
  const reporter = join(REPO_ROOT, "scripts", "lib", "test-times-reporter.mjs");
  const seconds = timeAlone(REPO_ROOT, reporter, tmpPath("logs", "test-cost-alone.json"), file);
  if (seconds === undefined) {
    console.error(`${file} left no times: run it with npm test -- ${file}`);
    process.exit(1);
  }
  console.log(aloneVerdict(file, seconds));
}

/** The lines of `--parser`: each test file of `area` (or all) whose imports reach the sentence parser, with its chain, then a count. */
function parserLines(area: string): string[] {
  const files = globSync(TEST_PATTERNS, { cwd: REPO_ROOT }).sort();
  const graph = readImportGraph(files, REPO_ROOT);
  const reach = reaching(graph, PARSER_MODULE);
  const listed = files.filter((file) => reach.has(file) && (area === "all" || areaOf(file) === area));
  const lines = listed.map((file) => `${areaOf(file) ?? "none"}  ${importChain(graph, file, PARSER_MODULE)!.join(" > ")}`);
  const all = files.filter((file) => reach.has(file)).length;
  return [...lines, `${listed.length} test file(s)${area === "all" ? "" : ` of ${area}`} reach ${PARSER_MODULE}; ${all} of ${files.length} in all`];
}

/** When this is a worktree, the lines naming the main checkout's newest times, which a reused baseline's full run left there. */
function mainCheckoutTimes(): string[] {
  const root = mainCheckoutRoot(REPO_ROOT);
  if (!root || resolve(root) === resolve(REPO_ROOT)) return [];
  const dir = join(root, "tmp", "logs");
  // fallback: optional data: the main checkout may have no logs folder yet.
  if (!existsSync(dir)) return [];
  const logs = globSync("test-times-*.json", { cwd: dir })
    .map((log) => ({ log, mtime: statSync(join(dir, log)).mtimeMs }))
    .sort((a, b) => b.mtime - a.mtime);
  const newest = logs[0];
  if (newest === undefined) return [];
  const when = new Date(newest.mtime).toISOString().slice(0, 16).replace("T", " ");
  return [
    `the main checkout has ${logs.length} (newest ${when} UTC): ${logs.map(({ log }) => log).sort().join(", ")} in ${dir}`,
    `read them with: npm run test-times -- --dir ${dir}${process.argv.slice(2).length ? " " + process.argv.slice(2).join(" ") : ""}`,
  ];
}

/**
 * Prints how the last full run moves the process rows and writes them with `write`: a row whose file started fewer
 * falls to the file's count alone, counted again; with no record yet, each file that started a process is counted
 * alone. Names the files over their rows, which only `npm run test-processes -- --write FILE` raises. Returns whether
 * a row moves.
 */
function processRows(logsDir: string, exists: (path: string) => boolean, write: boolean): boolean {
  const counts = readRunProcesses(logsDir).files;
  if (!Object.keys(counts).length) return false;
  const path = join(REPO_ROOT, PROCESS_FILE);
  const seed = !existsSync(path);
  const recorded = parseProcessRecord(seed ? "" : readFileSync(path, "utf8"));
  const log = tmpPath("logs", "test-processes-alone.jsonl");
  const alone = (file: string) => {
    const run = countAlone(REPO_ROOT, file, log);
    // A count cut short by a failing test is no count to lower a row to.
    if (run.status !== 0) throw new Error(`${file}: its tests failed when run alone, so its process count may be short: run npm test -- ${file}`);
    return run.counts.files[file] ?? 0;
  };
  const next = updateProcessRecord(recorded, counts, exists, { seed, alone });
  const moved = [...new Set([...recorded.keys(), ...next.keys()])].sort().filter((file) => recorded.get(file) !== next.get(file));
  for (const file of moved) console.log(`${file}: ${recorded.get(file) ?? "-"} → ${next.get(file) ?? "-"} process(es)`);
  const over = Object.entries(counts).filter(([file, n]) => n > (next.get(file) ?? 0)).length;
  if (over) console.log(`${over} test file(s) started more processes than their rows, not raised: a rise you mean takes npm run test-processes -- --write FILE`);
  if (moved.length) console.log(`${moved.length} process row(s) ${write ? "written" : "would change"} in ${PROCESS_FILE}`);
  if (write && moved.length) writeFileSync(path, formatProcessRecord(next));
  return moved.length > 0;
}

function main(): void {
  const { flags, args } = cli.parse(process.argv.slice(2));
  if (args.count !== undefined && flags.tests === undefined) cli.refuse(`<count> goes with --tests`);
  if (((flags.rev ?? flags.runs) !== undefined || flags.git) && flags.compare === undefined) cli.refuse(`--rev, --runs and --git go with --compare`);
  const modes = [
    flags.alone !== undefined && "--alone",
    flags.compare !== undefined && "--compare",
    flags.tests !== undefined && "--tests",
    flags.memory !== undefined && "--memory",
    flags.areas && "--areas",
    flags.shards && "--shards",
    flags.parser !== undefined && "--parser",
    (flags.write || flags["raise-record"]) && "--write",
  ].filter(Boolean);
  if (modes.length > 1) cli.refuse(`${modes.join(" and ")} do not go together`);
  if (flags.dir !== undefined && (flags.alone ?? flags.compare ?? flags.parser) !== undefined) cli.refuse(`--dir does not go with ${modes[0]}`);
  if (flags.parser !== undefined) {
    for (const line of parserLines(flags.parser)) console.log(line);
    return;
  }
  if (flags.alone !== undefined) return alone(relative(REPO_ROOT, resolve(flags.alone)));
  if (flags.compare !== undefined) return compare(relative(REPO_ROOT, resolve(flags.compare)), flags.rev ?? "HEAD", Number(flags.runs ?? 3), flags.git);
  const raise = flags["raise-record"];
  const write = flags.write || raise;
  const logsDir = flags.dir === undefined ? tmpPath("logs") : resolve(flags.dir);
  const shownDir = flags.dir ?? tmpRel("logs");
  if (flags.memory !== undefined) {
    const shards = readRunMemory(logsDir);
    if (!shards.length) cli.refuse(`no heap readings in ${shownDir}: run npm test -- --memory first`);
    for (const line of memoryLines(shards, Number(flags.memory))) console.log(line);
    return;
  }
  const run = readRunTimes(logsDir);
  if (run.logs === 0) {
    console.error(`no times in ${shownDir}: run a full npm test first`);
    if (flags.dir === undefined) for (const line of mainCheckoutTimes()) console.error(line);
    process.exit(1);
  }
  for (const log of run.skipped) {
    const why = run.skippedEmpty.includes(log) ? "empty, its shard did not finish (the run was stopped before it ended)" : "not JSON (a second writer cut it)";
    console.error(`skipped ${join(shownDir, log)}: ${why}; its shard's files keep their rows`);
  }
  const { files: measured, tests } = run;
  if (flags.tests !== undefined) {
    const count = Number(args.count ?? flags.tests);
    const slowest = [...tests].sort((a, b) => b[1] - a[1]).slice(0, count);
    for (const [key, seconds] of slowest) console.log(`${seconds.toFixed(1).padStart(6)} s  ${key}`);
    console.log(`${slowest.length} of ${tests.size} tests, slowest first (seconds on the last full run, so contended)`);
    return;
  }
  if (flags.areas) {
    for (const line of areaLines(areaTimes(measured, tests))) console.log(line);
    return;
  }
  if (flags.shards) {
    if (!run.shards.length) cli.refuse(`the logs in ${shownDir} hold no shard times: they are from before npm test recorded them`);
    for (const line of shardLines(run.shards)) console.log(line);
    return;
  }
  const files = globSync(TEST_PATTERNS, { cwd: REPO_ROOT }).sort();
  const known = new Set(files);
  const groups = readShardGroups(files, REPO_ROOT);
  const own = readOwnProcessFiles(files, REPO_ROOT);
  const graph = readImportGraph(files, REPO_ROOT);
  const reach = reaching(graph, PARSER_MODULE);
  const parser = new Set(files.filter((file) => reach.has(file)));
  // fallback: optional data: with no times file every row is new.
  const text = existsSync(TIMES_FILE) ? readFileSync(TIMES_FILE, "utf8") : "";
  const recorded = parseTimes(text);
  const next = updateTimes(recorded, measured, (path) => known.has(path));
  const record = parseSuiteRecord(text);
  const recordedLoads = parseLoads(text);
  const nextLoads = updateLoads(recordedLoads, measuredLoads(run.shards));
  const loadsMove = nextLoads.parser !== recordedLoads.parser || nextLoads.other !== recordedLoads.other;
  const total = Math.round(suiteSeconds(measured));
  const nextRecord = record === undefined || total < record || raise ? total : record;

  const changes = [...new Set([...recorded.keys(), ...next.keys()])].sort().filter((path) => recorded.get(path) !== next.get(path));
  for (const path of changes) console.log(`${path}: ${recorded.get(path) ?? "-"} → ${next.get(path) ?? "-"} s`);
  // How the shards would have balanced on the measured run, with the old rows and the new: test-seconds alone, or (`load`)
  // with each shared shard's files' load per kind added, the prediction to hold against the last full run's `--shards` wall seconds.
  const loads = (times: Map<string, number>, perFile: typeof recordedLoads, load = false) =>
    planShards(files, times, SHARDS, groups, own, parser, perFile)
      .map((shard) => {
        const seconds = shard.files.reduce((sum, file) => sum + (measured.get(file) ?? 0), 0);
        return Math.round(seconds + (load && !shard.own ? shard.files.length * (shard.parser ? perFile.parser : perFile.other) : 0));
      });
  const predictedOld = loads(recorded, recordedLoads, true);
  const predictedNew = loads(next, nextLoads, true);
  const pack = (seconds: number[]) => seconds.join(" / ");
  const worse = packsWorse(predictedOld, predictedNew);
  console.log(`${changes.length} row(s) ${write && !worse ? "changed" : "would change"}; ${next.size} listed of ${files.length} test files (${measured.size} measured)`);
  console.log(`measured seconds per shard: ${pack(loads(recorded, recordedLoads))} now, ${pack(loads(next, nextLoads))} with the new rows`);
  console.log(`predicted seconds per shard: ${pack(predictedOld)} now, ${pack(predictedNew)} with the new rows`);
  if (write && worse)
    cli.refuse(`the new rows pack the measured run worse (predicted seconds per shard: ${pack(predictedOld)} now, ${pack(predictedNew)} with the new rows): nothing written`);
  if (loadsMove) console.log(`load seconds per file: parser ${recordedLoads.parser} → ${nextLoads.parser}, other ${recordedLoads.other} → ${nextLoads.other} ${write ? "written" : "would be written"}`);
  const recordMoves = nextRecord !== record;
  if (recordMoves) console.log(`suite record: ${record ?? "-"} → ${nextRecord} s ${write ? "written" : "would be written"}`);
  else if (total > record!) console.log(`suite record: ${record} s kept, the run's ${total} s is higher: raise it with npm run test-times -- --raise-record`);
  else console.log(`suite record: ${record} s, the run's ${total} s`);
  const processesMove = processRows(logsDir, (path) => known.has(path), write);
  if (write && (changes.length || recordMoves || loadsMove)) writeFileSync(TIMES_FILE, formatTimes(next, nextRecord, nextLoads));
  else if (!write && (changes.length || recordMoves || loadsMove || processesMove)) console.log("write them with: npm run test-times -- --write");
}

main();
