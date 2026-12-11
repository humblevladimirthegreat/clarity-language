/**
 * The translation accounting sweep: walks every grammar example through `translate()` (the walk
 * `src/interpret/accounting.test.ts` runs, from `src/interpret/accounting-walk.ts`) and prints the readings left out by
 * reason and frame key, the unused parts by part key, and the examples where `translate()` threw. It is not the reader
 * coverage sweep (`src/interpret/sweep.test.ts`).
 *
 * With no option it prints the counts.
 *
 * Options: --save  write the counts to tmp/state/sweep-accounting.json
 *          --diff  print only the keys whose count changed since the save (with --save, then save the new counts)
 *          --texts KEY …  instead of counts, the example texts behind each key: a left reason (`fragment`), a frame or
 *                  part key (`lexReading:standIn`), or a type that heads keys (`edge`); each text with its count and file
 *          --wait  block until a `--diff` under way ends (at once when none is), print `sweep exit <code> (<args>, ended
 *                  <time>): <last line>` from its run file, and exit 0
 *          --help, -h  print this comment and exit 0
 *
 * A `--diff` holds this checkout's harness lock `sweep` (scripts/lib/heavy-lock.mjs), which `--wait` waits on, and
 * records itself in tmp/state/sweep-run.json (SWEEP_RUN_PATH overrides it): its args and start, and on exit its code
 * and the last line it printed.
 *
 * Run: npm run sweep
 *      npm run sweep -- --save
 *      npm run sweep -- --diff
 *      npm run sweep -- --texts edge:hook fragment
 *      npm run sweep -- --wait
 */
import { readFileSync } from "node:fs";
import { dirname } from "node:path";

import { readSnapshot, walkAccounting, writeSnapshot } from "../src/interpret/accounting-walk.js";
import { loadDefaultTables } from "../src/parse/index.js";
import { TMP_ROOT, tmpPath, tmpRel } from "../src/tmp-paths.js";
import { holdHarnessLock, recordHarnessRun, waitHarnessRun } from "./lib/heavy-lock.mjs";
import { countWalk, diffCounts, formatCounts, formatDiff, formatTexts, textsFor, type SweepCounts } from "./lib/sweep.ts";

const SAVE = "sweep-accounting.json";
const USAGE = "Usage: npm run sweep -- [--save] [--diff] | --texts KEY … | --wait";
const ROOT = dirname(TMP_ROOT);
/** The last `--diff`: its args and start, and once it ends its exit code and last printed line. */
const RUN_FILE = process.env["SWEEP_RUN_PATH"] || tmpPath("state", "sweep-run.json");

const argv = process.argv.slice(2);
if (argv.includes("--help") || argv.includes("-h")) {
  // The help is this file's header comment, without its comment marks.
  console.log(readFileSync(new URL(import.meta.url), "utf8").split("*/")[0]!.replace(/^\/\*\*\n?|^ \* ?/gm, "").trimEnd());
  process.exit(0);
}
if (argv.includes("--wait")) {
  if (argv.length > 1) {
    console.error(`--wait takes no other argument. ${USAGE}`);
    process.exit(1);
  }
  await waitHarnessRun(ROOT, "sweep", RUN_FILE);
  process.exit(0);
}
const at = argv.indexOf("--texts");
const textKeys = at >= 0 ? argv.slice(at + 1) : [];
const args = at >= 0 ? argv.slice(0, at) : argv;
const bad = args.filter((a) => a !== "--save" && a !== "--diff");
if (bad.length || (at >= 0 && (!textKeys.length || args.length))) {
  console.error(bad.length ? `Unknown argument ${bad[0]}. ${USAGE}` : `--texts takes one or more keys and no other flag. ${USAGE}`);
  process.exit(1);
}
if (textKeys.length) {
  console.log(formatTexts(textsFor(walkAccounting(loadDefaultTables()).left, textKeys), textKeys).join("\n"));
  process.exit(0);
}
const save = args.includes("--save");
const diff = args.includes("--diff");
const before = diff ? readSnapshot<SweepCounts>(SAVE) : undefined;
if (diff && !before) {
  console.error(`No saved counts at ${tmpRel("state", SAVE)}; run npm run sweep -- --save first.`);
  process.exit(1);
}

if (diff) {
  // A diff holds the harness lock a `--wait` waits on: it re-runs this script under the lock, and records itself in the run file.
  await holdHarnessLock(ROOT, "sweep");
  recordHarnessRun(RUN_FILE);
}
const counts = countWalk(walkAccounting(loadDefaultTables()));
if (before) {
  console.log(formatDiff(diffCounts(before, counts)).join("\n"));
} else {
  console.log(formatCounts(counts).join("\n"));
}
if (save) {
  console.log(`\nSaved to ${writeSnapshot(SAVE, counts)}`);
}
