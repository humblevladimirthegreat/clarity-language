/**
 * The translation accounting sweep: walks every grammar example through `translate()` (the walk
 * `src/interpret/accounting.test.ts` runs, from `src/interpret/accounting-walk.ts`) and prints the readings left out by
 * reason and frame key, the unused parts by part key, the examples where `translate()` threw, and the self-answer
 * misses (`src/interpret/self-answer.ts`). It is not the reader coverage sweep (`src/interpret/sweep.test.ts`).
 */
import { dirname } from "node:path";

import { defineCli } from "../src/define-cli.mjs";
import { TMP_ROOT, tmpPath } from "../src/tmp-paths.js";
import { holdHarnessLock, recordHarnessRun, waitHarnessRun } from "../.runner/node_modules/story-runner/src/exports/locks.ts";
import { countWalk, diffCounts, formatCounts, formatDiff, formatTexts, selfKeyNamed, selfTexts, textsFor } from "./lib/sweep.ts";
import { diffBase } from "./lib/sweep-base.ts";

const SAVE = "sweep-accounting.json";
const ROOT = dirname(TMP_ROOT);
/** The last `--diff`: its args and start, and once it ends its exit code and last printed line. */
const RUN_FILE = process.env["SWEEP_RUN_PATH"] || tmpPath("state", "sweep-run.json");

const cli = defineCli({
  summary:
    "The translation accounting sweep: walks every grammar example through `translate()` and prints the readings left\n" +
    "out by reason and frame key, the unused parts by part key, and the examples where `translate()` threw. Then the\n" +
    "self-answer counts: of the examples taken whole, each statement followed by its own yes/no question should answer\n" +
    "yes, and its denial (`vul` after the verb) followed by the question no; it prints how many each check tried and\n" +
    "each miss by `<check>:<verdict>` and the reading's first frame key (src/interpret/self-answer.ts). It is not the\n" +
    "reader coverage sweep (`src/interpret/sweep.test.ts`). With no flag it prints the counts.",
  flags: {
    save: { type: "boolean", help: "write the counts to tmp/state/sweep-accounting.json" },
    diff: {
      type: "boolean",
      help:
        "print only the keys whose count changed against the counts of a base commit: the fork of HEAD from main, or\n" +
        "--base. It needs no save first: the base's counts come from the clone's shared store, by the commit's engine-inputs\n" +
        "key, and on a miss are computed once in a snapshot of the commit with its own code (about 2 min, no heavy slot)\n" +
        "and filed there (scripts/lib/sweep-base.ts). A diff holds this checkout's harness lock `sweep`\n" +
        "(.runner/node_modules/story-runner/src/lib/heavy-lock.mjs), which --wait waits on, and records itself in tmp/state/sweep-run.json\n" +
        "(SWEEP_RUN_PATH overrides it): its args and start, and on exit its code and the last line it printed",
    },
    base: {
      type: "string",
      value: "REF",
      help: "with --diff: the commit to compare against, in place of the fork from main (HEAD: only the uncommitted edits)",
    },
    texts: {
      type: "string",
      value: "KEY",
      more: (word: string) => !word.startsWith("-"),
      help:
        "instead of counts, the example texts behind each key (one or more, and no other flag): a left reason\n" +
        "(`fragment`), a frame or part key (`lexReading:standIn`), or a type that heads keys (`edge`); each text with its\n" +
        "count and file. A key also lists the self-answer misses under it, and a check (`asserted`, `denied`) or a check\n" +
        "and verdict (`asserted:unknown`) lists those misses",
    },
    wait: {
      type: "boolean",
      help:
        "block until a --diff under way ends (at once when none is), print `sweep exit <code> (<args>, ended <time>): <last\n" +
        "line>` from its run file, and exit 0; takes no other flag",
    },
  },
  exits: { 0: "the counts, the diff or the texts printed, or --wait ended", 1: "--diff could not get the base's counts" },
});

const { flags, given } = cli.parse(process.argv.slice(2));
if (flags.wait) {
  if (given.length > 1) cli.refuse("--wait takes no other flag");
  await waitHarnessRun(ROOT, "sweep", RUN_FILE);
  process.exit(0);
}
if (flags.texts && given.length > 1) cli.refuse("--texts takes one or more keys and no other flag");
const { save, diff } = flags;
if (flags.base !== undefined && !diff) cli.refuse("--base needs --diff: it names the commit the diff compares against");
let base: Awaited<ReturnType<typeof diffBase>> | undefined;
if (diff) {
  // A diff holds the harness lock a `--wait` waits on: it re-runs this script under the lock, and records itself in the
  // run file. The base comes before the interpreter loads, so a compute's child does not run beside it.
  await holdHarnessLock(ROOT, "sweep");
  recordHarnessRun(RUN_FILE);
  try {
    base = await diffBase(ROOT, flags.base);
  } catch (error) {
    console.error(error instanceof Error ? error.message : error);
    process.exit(1);
  }
  console.log(base.line);
}
// Loaded after --wait and a diff's base, which need neither: the interpreter and the parser take seconds to load.
const { walkAccounting, writeSnapshot } = await import("../src/interpret/accounting-walk.js");
const { checkSelfAnswer, selfAnswerKey } = await import("../src/interpret/self-answer.js");
const { loadDefaultTables } = await import("../src/parse/default-tables.js");
const tables = loadDefaultTables();
if (flags.texts) {
  const textKeys = flags.texts;
  const walk = walkAccounting(tables);
  // Only the examples a key could name go through the solver, so a left key's texts come at the walk's cost.
  const self = selfTexts((await checkSelfAnswer(walk.whole.filter((w) => selfKeyNamed(textKeys, selfAnswerKey(w.reading))), tables)).misses, textKeys);
  const left = textsFor(walk.left, textKeys);
  const lines = left.length || !self.length ? formatTexts(left, textKeys, { counted: "left", none: "left reading or self-answer miss" }) : [];
  if (self.length) lines.push(...formatTexts(self, textKeys, { counted: "missed", none: "self-answer miss" }));
  console.log(lines.join("\n"));
  process.exit(0);
}
const walk = walkAccounting(tables);
const counts = countWalk(walk, await checkSelfAnswer(walk.whole, tables));
if (base) {
  console.log(formatDiff(diffCounts(base.counts, counts)).join("\n"));
} else {
  console.log(formatCounts(counts).join("\n"));
}
if (save) {
  console.log(`\nSaved to ${writeSnapshot(SAVE, counts)}`);
}
