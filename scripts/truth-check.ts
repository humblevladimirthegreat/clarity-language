/**
 * Holds the solver's answers to the `truth` rules of the grammar rows (docs/meta/solver.md#truth-check): every statement and
 * question the rules give, over every small world. No build job runs it: a story that changes the solver or a `truth` does.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

import { defineCli } from "../src/define-cli.mjs";
import { GRAMMAR_FILES, GRAMMAR_SOURCES } from "../src/grammar/index.js";
import { loadDefaultTables } from "../src/parse/default-tables.js";
import { REPO_ROOT } from "../src/repo-paths.js";
import { tmpPath, tmpRel } from "../src/tmp-paths.js";
import { askSolver } from "../src/truth-check/ask.js";
import { foundText, type Found } from "../src/truth-check/compare.js";
import { KNOWN, againstKnown } from "../src/truth-check/known.js";
import { truthRules } from "../src/truth-check/rules.js";
import { readJson, writeJson } from "./lib/test-cache.ts";
import { runTruthCheck, solverKey, type Kept } from "./lib/truth-check-run.ts";

/** Where the solver's answers are kept. */
const ANSWERS_FILE = tmpRel("cache", "truth-check.json");
/** Every difference and gap of the last run. */
const LOG = ["truth-check.txt"] as const;
/** How many new differences are printed; the log has them all. */
const MAX_PRINTED = 20;

const cli = defineCli({
  summary:
    "Compares the solver's answer to every short question the grammar rows' `truth` rules give with the right answer,\n" +
    "worked out by counting small worlds. Prints each difference that src/truth-check/known.ts does not mark (the statement,\n" +
    "the question, both answers, a world that shows it), and each mark that has come right or whose number of cases changed.\n" +
    `${tmpRel("logs", ...LOG)} has the known differences and the gaps too. Asks the solver only what\n` +
    `${ANSWERS_FILE} does not hold. Exits 1 on a new difference or a mark to change.`,
  flags: { "no-cache": { type: "boolean", help: "ask every question again, whatever is kept (the answers are still saved)" } },
});

async function main(): Promise<number> {
  const { flags } = cli.parse(process.argv.slice(2));
  const started = performance.now();
  const tables = loadDefaultTables();
  const rules = truthRules(GRAMMAR_SOURCES);
  const file = join(REPO_ROOT, ANSWERS_FILE);
  const before = flags["no-cache"] ? {} : readJson<Kept>(file, {}, (value) => typeof value === "object" && value !== null);
  const { asked, kept, differences, gaps, answers } = await runTruthCheck(rules, askSolver(tables), solverKey(REPO_ROOT, GRAMMAR_FILES, tables), before);
  writeJson(file, answers);
  const { fresh, stale } = againstKnown(differences, KNOWN);
  const known = differences.filter((found) => !fresh.includes(found));
  const log = tmpPath("logs", ...LOG);
  mkdirSync(dirname(log), { recursive: true });
  const part = (title: string, found: readonly Found[]) => `== ${title}: ${found.length}\n${found.map(foundText).join("\n")}\n`;
  writeFileSync(log, [part("new differences", fresh), part("known differences", known), part("gaps (no answer, a part reported left out)", gaps)].join("\n"));
  for (const found of fresh.slice(0, MAX_PRINTED)) console.error(foundText(found));
  if (fresh.length > MAX_PRINTED) console.error(`… and ${fresh.length - MAX_PRINTED} more`);
  for (const line of stale) console.error(line);
  console.log(
    `truth-check: ${rules.length} rule(s), ${asked + kept} question(s), ${asked} asked and ${kept} kept; ${fresh.length} new difference(s), ` +
      `${known.length} known under ${KNOWN.length} mark(s), ${stale.length} mark(s) to change, ${gaps.length} gap(s) (${((performance.now() - started) / 1000).toFixed(1)}s); all in ${tmpRel("logs", ...LOG)}`,
  );
  return fresh.length || stale.length ? 1 : 0;
}

if (process.argv[1] === import.meta.filename) process.exitCode = await main();
