/**
 * Reports how the machine fared under heavy builds: the load samples and the heavy-run log, and with
 * `--history` the heavy builds past phases ran, read from their transcripts.
 *
 *   npm run machine-load                        time share and overload at each number of stories
 *                                               under way; memory used at each number of units
 *                                               running; heavy runs by slots held, waits, OOM kills
 *   npm run machine-load -- --since 2026-12-01  only samples and runs from that time on
 *   npm run machine-load -- --history           also each past phase's heavy builds and their share
 *                                               of its wall time (from tmp/state/full-runs.jsonl)
 *
 * Both logs are read from the main checkout (tmp/state/machine-load.jsonl and the heavy-run log),
 * whichever worktree it runs in. The summary goes to stdout; the full listings go to
 * tmp/logs/machine-load.txt, named on the last line. Exits 2 on an unknown argument or a bad date.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { tmpPath, tmpRel } from "../src/tmp-paths.js";
import { clip } from "./lib/build-output.js";
import { heavyRunLogPath, mainCheckoutRoot } from "./lib/heavy-lock.mjs";
import { heavyHistory } from "./lib/machine-load-history.js";
import { machineLoadSummary, type HeavyRunRecord } from "./lib/machine-load-report.js";
import { machineLoadLog, readSamples } from "./lib/machine-load.js";

const USAGE = "usage: npm run machine-load -- [--since DATE] [--history]";

/** The parsed command line, or a refusal message. */
function parseArgs(argv: readonly string[]): { since?: string | undefined; history: boolean } | string {
  let since: string | undefined;
  let history = false;
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i] ?? "";
    if (arg === "--history") history = true;
    else if (arg === "--since" || arg.startsWith("--since=")) {
      const value = arg === "--since" ? argv[++i] : arg.slice("--since=".length);
      if (value === undefined || value === "") return `--since needs a date\n${USAGE}`;
      if (Number.isNaN(Date.parse(value))) return `--since: not a date: ${value}\n${USAGE}`;
      since = new Date(value).toISOString();
    } else return `unknown argument: ${arg}\n${USAGE}`;
  }
  return { since, history };
}

/** The heavy-run log's records, skipping blank and unparsable lines; a missing file gives none. */
function readHeavyRuns(file: string | null): HeavyRunRecord[] {
  if (file === null || !existsSync(file)) return [];
  const runs: HeavyRunRecord[] = [];
  for (const line of readFileSync(file, "utf8").split("\n")) {
    if (!line.trim()) continue;
    try {
      const value = JSON.parse(line) as HeavyRunRecord;
      if (value && typeof value.asked === "string" && typeof value.command === "string") runs.push(value);
    } catch {
      // a torn or foreign line: skip it
    }
  }
  return runs;
}

function main(): number {
  const args = parseArgs(process.argv.slice(2));
  if (typeof args === "string") {
    console.error(args);
    return 2;
  }
  const mainRoot = mainCheckoutRoot(process.cwd());
  if (mainRoot === null) {
    console.error("machine-load: not inside a git checkout, so there is no main checkout to read the logs from");
    return 1;
  }
  const samples = readSamples(machineLoadLog(mainRoot), args.since);
  const runs = readHeavyRuns(heavyRunLogPath(mainRoot));
  const summary = machineLoadSummary(samples, runs, { since: args.since });
  const out = [...summary.lines];
  const listing = ["# Heavy runs", ...summary.listing];
  if (args.history) {
    const history = heavyHistory({ fullRunsFile: join(mainRoot, "tmp", "state", "full-runs.jsonl"), since: args.since });
    out.push("", ...history.lines);
    listing.push("", "# Heavy-build history", ...history.listing);
  }
  const file = tmpPath("logs", "machine-load.txt");
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, listing.join("\n") + "\n");
  for (const line of out) console.log(clip(line));
  console.log(`full listing: ${tmpRel("logs", "machine-load.txt")}`);
  return 0;
}

process.exitCode = main();
