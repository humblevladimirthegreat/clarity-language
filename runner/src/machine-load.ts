/**
 * Reports how the machine fared under heavy builds, from the runner's load samples and the heavy-run log, and
 * optionally the heavy builds past phases ran, read from their transcripts.
 *
 * Both logs are the clone's, whichever worktree it runs in: its samples in the machine's folder (`machineLoadLog`) and
 * the main checkout's heavy-run log. The summary goes to stdout; the full listings go to tmp/logs/machine-load.txt, named on
 * the last line.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { defineCli } from "./lib/define-cli.mjs";
import { tmpPath, tmpRel } from "./lib/tmp-paths.js";
import { clip } from "./lib/clip.js";
import { heavyRunLogPath, mainCheckoutRoot, memGuardLogPath } from "./lib/heavy-lock.mjs";
import { readGuardRecords } from "./lib/mem-guard-log.ts";
import { heavyHistory } from "./lib/machine-load-history.js";
import { machineLoadSummary } from "./lib/machine-load-report.js";
import { machineLoadLog, readHeavyRuns, readSamples } from "./lib/machine-load.js";

const cli = defineCli({
  summary:
    "Machine load under heavy builds: time share and overload at each number of stories under way, memory used\n" +
    "at each number of units running, and heavy runs by slots held, with their waits, OOM kills and the memory\n" +
    "guard's stops by reason with the jobs it logged at their end (tmp/state/mem-guard.jsonl). The full\n" +
    "listing goes to tmp/logs/machine-load.txt.",
  flags: {
    since: {
      type: "string",
      value: "DATE",
      help: "only samples and heavy runs from DATE on (any date Date.parse reads, such as 2026-12-01)",
      check: (value) => !Number.isNaN(Date.parse(value)),
    },
    history: {
      type: "boolean",
      help: "also each past phase's heavy builds and their share of its wall time\n(from the phases in tmp/state/full-runs.jsonl and their transcripts)",
    },
  },
  exits: { 0: "the summary printed", 1: "not inside a git checkout, so there is no main checkout to read the logs from" },
});

function main(): number {
  const { flags } = cli.parse(process.argv.slice(2));
  const since = flags.since === undefined ? undefined : new Date(flags.since).toISOString();
  const mainRoot = mainCheckoutRoot(process.cwd());
  if (mainRoot === null) {
    console.error("machine-load: not inside a git checkout, so there is no main checkout to read the logs from");
    return 1;
  }
  const samples = readSamples(machineLoadLog(mainRoot), since);
  const runs = readHeavyRuns(heavyRunLogPath(mainRoot));
  const summary = machineLoadSummary(samples, runs, { since, guard: readGuardRecords(memGuardLogPath(mainRoot)) });
  const out = [...summary.lines];
  const listing = ["# Heavy runs", ...summary.listing];
  if (flags.history) {
    const history = heavyHistory({ fullRunsFile: join(mainRoot, "tmp", "state", "full-runs.jsonl"), since });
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
