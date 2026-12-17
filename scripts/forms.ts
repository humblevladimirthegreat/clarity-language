/**
 * `npm run forms`: the forms drill (docs/meta/grammar-tables.md#forms-drill), which trades the members of a set among
 * themselves, respells the doc examples and row witnesses that use the set, and reports per set whether the engines
 * give the same values up to the respelling.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

import { defineCli } from "../src/define-cli.mjs";
import { formsCorpus } from "../src/forms/corpus.js";
import { compareLines, drillContext, drillSet, resultLine, resultLines, savedSet, verdictOf, type SavedSet } from "../src/forms/drill.js";
import { GRAMMAR_SETS } from "../src/grammar/sets.generated.js";
import { REPO_ROOT } from "../src/repo-paths.js";
import { tmpPath, tmpRel } from "../src/tmp-paths.js";
import { clip } from "./lib/build-output.js";

/** The saved per-set result of the last full drill, which `--compare` reads and `--save` writes. */
const BASELINE = join(REPO_ROOT, "src/forms/drill-baseline.json");
const LOG = ["forms-drill.log"] as const;

const cli = defineCli({
  summary:
    "The forms drill: for each set, every member takes the next member's spelling; the doc examples and row\n" +
    "witnesses that use the set are respelled, and the parser, reader, realizer and solver run on them, under the\n" +
    "traded inventory (an overlay set's traded rows; every other set has no engine input yet that takes one) and on\n" +
    "the originals under the default. Modes:\n" +
    "  --drill [SET…]   one line per set (all sets when none is named): row-driven, or how many texts differ with the\n" +
    "                   first three; the members held back and the row that says why; what the members are made of.\n" +
    "                   The full report, with each first difference's texts, goes to tmp/logs/forms-drill.log.\n" +
    "  --drill --save   also writes every set's result to src/forms/drill-baseline.json (a full drill only).\n" +
    "  --drill --compare  also prints each set whose result differs from src/forms/drill-baseline.json.",
  flags: {
    drill: { type: "string", gathers: true, value: "SET", help: "run the drill on the named sets, or on every set when none is named" },
    save: { type: "boolean", help: "write the results to src/forms/drill-baseline.json (with a full --drill)" },
    compare: { type: "boolean", help: "compare the results with src/forms/drill-baseline.json; exit 1 when one differs" },
  },
  exits: { 0: "the drill ran (and, with --compare, every set's result matches the baseline)", 1: "with --compare, a set's result differs from the baseline" },
});

async function main(): Promise<void> {
  const { flags } = cli.parse(process.argv.slice(2));
  const drill = flags.drill;
  if (drill === undefined) return cli.refuse("name a mode: --drill [SET…] (see --help)");
  const sets = drill.length ? drill : Object.keys(GRAMMAR_SETS);
  const unknown = sets.filter((set) => !Object.hasOwn(GRAMMAR_SETS, set));
  if (unknown.length) cli.refuse(`no grammar set ${unknown.join(", ")}`);
  if (flags.save && drill.length) cli.refuse("--save writes a full drill's results: name no set");
  const ctx = drillContext(formsCorpus());
  const saved: Record<string, SavedSet> = {};
  const log: string[] = [];
  const counts = new Map<string, number>();
  for (const set of sets) {
    const result = await drillSet(set, ctx);
    console.log(clip(resultLine(result)));
    log.push(...resultLines(result));
    saved[set] = savedSet(result);
    counts.set(verdictOf(result), (counts.get(verdictOf(result)) ?? 0) + 1);
  }
  const traded = (counts.get("row-driven") ?? 0) + (counts.get("differs") ?? 0);
  const summary = `${counts.get("row-driven") ?? 0} of ${traded} traded sets row-driven; ${counts.get("differs") ?? 0} differ, ${counts.get("unused") ?? 0} unused, ${counts.get("no-trade") ?? 0} with no trade (under two members a word spells)`;
  const path = tmpPath("logs", ...LOG);
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, [...log, summary, ""].join("\n"));
  console.log(`${summary}. Full report: ${tmpRel("logs", ...LOG)}`);
  if (flags.save) {
    writeFileSync(BASELINE, `${JSON.stringify({ sets: saved }, null, 2)}\n`);
    console.log("saved src/forms/drill-baseline.json");
  }
  if (flags.compare) {
    if (!existsSync(BASELINE)) throw new Error("forms drill: no src/forms/drill-baseline.json to compare with; run --drill --save");
    const was = (JSON.parse(readFileSync(BASELINE, "utf8")) as { sets: Record<string, SavedSet> }).sets;
    const named = Object.fromEntries(Object.entries(was).filter(([set]) => sets.includes(set)));
    const moved = compareLines(named, saved);
    console.log(moved.length ? `against the baseline:\n${moved.map((line) => `  ${line}`).join("\n")}` : "every set matches the baseline");
    if (moved.length) process.exitCode = 1;
  }
}

await main();
