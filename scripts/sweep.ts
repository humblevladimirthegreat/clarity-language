/**
 * The translation accounting sweep: walks every grammar example through `translate()` (the walk
 * `src/interpret/accounting.test.ts` runs, from `src/interpret/accounting-walk.ts`) and prints the readings left out by
 * reason and frame key, the unused parts by part key, and the examples where `translate()` threw. It is not the reader
 * coverage sweep (`src/interpret/sweep.test.ts`).
 */
import { dirname } from "node:path";

import { defineCli } from "../src/define-cli.mjs";
import { readSnapshot, walkAccounting, writeSnapshot } from "../src/interpret/accounting-walk.js";
import { loadDefaultTables } from "../src/parse/default-tables.js";
import { TMP_ROOT, tmpPath, tmpRel } from "../src/tmp-paths.js";
import { holdHarnessLock, recordHarnessRun, waitHarnessRun } from "./lib/heavy-lock.mjs";
import { countWalk, diffCounts, formatCounts, formatDiff, formatTexts, textsFor, type SweepCounts } from "./lib/sweep.ts";

const SAVE = "sweep-accounting.json";
const ROOT = dirname(TMP_ROOT);
/** The last `--diff`: its args and start, and once it ends its exit code and last printed line. */
const RUN_FILE = process.env["SWEEP_RUN_PATH"] || tmpPath("state", "sweep-run.json");

const cli = defineCli({
  summary:
    "The translation accounting sweep: walks every grammar example through `translate()` and prints the readings left\n" +
    "out by reason and frame key, the unused parts by part key, and the examples where `translate()` threw. It is not\n" +
    "the reader coverage sweep (`src/interpret/sweep.test.ts`). With no flag it prints the counts.",
  flags: {
    save: { type: "boolean", help: "write the counts to tmp/state/sweep-accounting.json" },
    diff: {
      type: "boolean",
      help:
        "print only the keys whose count changed since the save (with --save, then save the new counts). A diff holds this\n" +
        "checkout's harness lock `sweep` (scripts/lib/heavy-lock.mjs), which --wait waits on, and records itself in\n" +
        "tmp/state/sweep-run.json (SWEEP_RUN_PATH overrides it): its args and start, and on exit its code and the last line\n" +
        "it printed",
    },
    texts: {
      type: "string",
      value: "KEY",
      more: (word: string) => !word.startsWith("-"),
      help:
        "instead of counts, the example texts behind each key (one or more, and no other flag): a left reason\n" +
        "(`fragment`), a frame or part key (`lexReading:standIn`), or a type that heads keys (`edge`); each text with its\n" +
        "count and file",
    },
    wait: {
      type: "boolean",
      help:
        "block until a --diff under way ends (at once when none is), print `sweep exit <code> (<args>, ended <time>): <last\n" +
        "line>` from its run file, and exit 0; takes no other flag",
    },
  },
  exits: { 0: "the counts, the diff or the texts printed, or --wait ended", 1: "--diff with no saved counts" },
});

const { flags, given } = cli.parse(process.argv.slice(2));
if (flags.wait) {
  if (given.length > 1) cli.refuse("--wait takes no other flag");
  await waitHarnessRun(ROOT, "sweep", RUN_FILE);
  process.exit(0);
}
if (flags.texts) {
  if (given.length > 1) cli.refuse("--texts takes one or more keys and no other flag");
  const textKeys = flags.texts;
  console.log(formatTexts(textsFor(walkAccounting(loadDefaultTables()).left, textKeys), textKeys).join("\n"));
  process.exit(0);
}
const { save, diff } = flags;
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
