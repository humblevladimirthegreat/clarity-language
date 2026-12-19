/**
 * `npm run forms`: the forms drill (docs/meta/grammar-tables.md#forms-drill), which trades the members of a set among
 * themselves, respells the doc examples and row witnesses that use the set, and reports per set whether the engines
 * give the same values up to the respelling; and the forms map (`--map REV`), which `retie-docs --forms` applies.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";

import { defineCli } from "../src/define-cli.mjs";
import { formsCorpus } from "../src/forms/corpus.js";
import { compareLines, drillContext, drillSet, resultLine, resultLines, savedSet, verdictOf, type SavedSet } from "../src/forms/drill.js";
import { partIndex } from "../src/forms/drill-sets.js";
import { changeLine, commitOf, formsMap, readSpellingInventory, serializeFormsMap } from "../src/forms/map.js";
import { GRAMMAR_SETS } from "../src/grammar/sets.generated.js";
import { REPO_ROOT } from "../src/repo-paths.js";
import { tmpPath, tmpRel } from "../src/tmp-paths.js";
import { clip } from "./lib/build-output.js";

/** The saved per-set result of the last full drill, which `--compare` reads and `--save` writes. */
const BASELINE = join(REPO_ROOT, "src/forms/drill-baseline.json");
const LOG = ["forms-drill.log"] as const;
/** The map `--map` writes when no `--out` is given. */
const MAP = ["forms-map.json"] as const;

const cli = defineCli({
  summary:
    "The forms drill: for each set, every member takes the next member's spelling; the doc examples and row\n" +
    "witnesses that use the set are respelled, and the parser, reader, realizer and solver run on them, under the\n" +
    "traded inventory, which every engine reads through its tables, and on the originals under the default. A word of\n" +
    "a set of the code table (src/parse/code-table.ts) is read as its job's code, parser.* sets included, so those\n" +
    "sets are row-driven; the realizer writes role letters by job, but the parser still reads some by letter. Modes:\n" +
    "  --drill [SET…]   one line per set (all sets when none is named): row-driven, or how many texts differ with the\n" +
    "                   first three; the members held back and the row that says why; what the members are made of.\n" +
    "                   The full report, with each first difference's texts, goes to tmp/logs/forms-drill.log.\n" +
    "  --drill SET… --all  writes every differing text of the named sets to the log, not only the first three.\n" +
    "  --drill --save   also writes every set's result to src/forms/drill-baseline.json (a full drill only).\n" +
    "  --drill --compare  also prints each set whose result differs from src/forms/drill-baseline.json.\n" +
    "  --map REV        writes the map between the inventories of git revision REV and of the working tree (every\n" +
    "                   form table, closed-word kind and overlay kind, by job): per changed set, each member moved\n" +
    "                   (job, old and new spelling), the jobs added or removed, and what the members are made of. One\n" +
    "                   line per changed set; the map goes to tmp/state/forms-map.json, or --out PATH.",
  flags: {
    drill: { type: "string", gathers: true, value: "SET", help: "run the drill on the named sets, or on every set when none is named" },
    all: { type: "boolean", help: "with --drill, write every differing text to the log, not only the first three" },
    save: { type: "boolean", help: "write the results to src/forms/drill-baseline.json (with a full --drill)" },
    compare: { type: "boolean", help: "compare the results with src/forms/drill-baseline.json; exit 1 when one differs" },
    map: { type: "string", value: "REV", help: "write the map between the inventories of git revision REV and of the working tree" },
    out: { type: "string", value: "PATH", path: true, help: "where --map writes the map (default tmp/state/forms-map.json)" },
  },
  exits: { 0: "the drill ran (and, with --compare, every set's result matches the baseline), or the map was written", 1: "with --compare, a set's result differs from the baseline" },
});

/** `--map REV`: writes the map between REV's inventory and the tree's, and prints one line per changed set. */
function writeMap(rev: string, out: string | undefined): void {
  const commit = commitOf(rev);
  if (commit === undefined) return cli.refuse(`--map: ${rev} names no commit`);
  const map = formsMap(rev, commit, readSpellingInventory(rev), readSpellingInventory(), () => partIndex(formsCorpus().map((item) => item.text)));
  const path = out ?? tmpPath("state", ...MAP);
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, serializeFormsMap(map));
  for (const change of map.sets) console.log(clip(changeLine(change)));
  const moved = map.sets.reduce((sum, change) => sum + change.moved.length, 0);
  const summary = map.sets.length ? `${map.sets.length} sets changed, ${moved} members moved` : "no spelling differs";
  console.log(`${summary} between ${rev} (${commit.slice(0, 9)}) and the tree. Map: ${relative(REPO_ROOT, path)}`);
}

async function main(): Promise<void> {
  const { flags } = cli.parse(process.argv.slice(2));
  const drill = flags.drill;
  if (flags.map !== undefined && drill !== undefined) return cli.refuse("--map and --drill are two modes: name one");
  if (flags.all && drill === undefined) return cli.refuse("--all goes with --drill: give --drill SET…");
  if (flags.out !== undefined && flags.map === undefined) return cli.refuse("--out names where --map writes: give --map REV");
  if (flags.map !== undefined) {
    if (flags.save || flags.compare) return cli.refuse("--save and --compare go with --drill, not --map");
    return writeMap(flags.map, flags.out);
  }
  if (drill === undefined) return cli.refuse("name a mode: --drill [SET…] or --map REV (see --help)");
  const sets = drill.length ? drill : Object.keys(GRAMMAR_SETS);
  const unknown = sets.filter((set) => !Object.hasOwn(GRAMMAR_SETS, set));
  if (unknown.length) cli.refuse(`no grammar set ${unknown.join(", ")}`);
  if (flags.save && drill.length) cli.refuse("--save writes a full drill's results: name no set");
  const ctx = drillContext(formsCorpus());
  const saved: Record<string, SavedSet> = {};
  const log: string[] = [];
  const counts = new Map<string, number>();
  for (const set of sets) {
    const result = await drillSet(set, ctx, flags.all);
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
