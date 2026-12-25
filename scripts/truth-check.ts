/**
 * Holds the solver's answers to the `truth` rules of the grammar rows (docs/meta/solver.md#truth-check): every statement and
 * question the rules give, over every small world. No build job runs it: a story that changes the solver or a `truth` does.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

import { defineCli } from "../src/define-cli.mjs";
import { GRAMMAR_FILES, GRAMMAR_SOURCES } from "../src/grammar/index.js";
import { parserOutcome } from "../src/grammar/claims.js";
import { loadDefaultTables } from "../src/parse/default-tables.js";
import { REPO_ROOT } from "../src/repo-paths.js";
import { tmpPath, tmpRel } from "../src/tmp-paths.js";
import { askSolver } from "../src/truth-check/ask.js";
import { foundText, type Ask, type Found } from "../src/truth-check/compare.js";
import { KNOWN, againstKnown } from "../src/truth-check/known.js";
import { pairText, type PairFound } from "../src/truth-check/pair-check.js";
import { pairsOf, rowsInTextOrder } from "../src/truth-check/pairs.js";
import { truthRules } from "../src/truth-check/rules.js";
import { readRequired } from "../src/fs-required.js";
import { readJson, writeJson } from "./lib/test-cache.ts";
import { addKept, pairsSaying, runPairs, runTruthCheck, solverKey, type Kept } from "./lib/truth-check-run.ts";
import { forkShare, inShares } from "./lib/truth-check-shard.ts";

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
    "Then does the same for every pair of rules, one inside the other or one sentence after the other; an answer that turns on a\n" +
    "reach rule no page settles is a question, listed in the log and never a failure.\n" +
    `${tmpRel("logs", ...LOG)} has the known differences and the gaps too. Asks the solver only what\n` +
    `${ANSWERS_FILE} does not hold. Exits 1 on a new difference or a mark to change.`,
  flags: {
    "no-cache": { type: "boolean", help: "ask every question again, whatever is kept (the answers are still saved)" },
    rows: { type: "string", value: "ID", gathers: true, help: "only the questions that say or ask a rule of these grammar rows, and no pairs; the marks of known.ts are not checked" },
    sentences: { type: "string", value: "FILE", path: true, help: "only the pairs whose sentence FILE lists, one a line, and no rule alone; the marks of known.ts are not checked" },
    jobs: { type: "string", value: "N", default: "1", check: (value) => /^[1-9]\d*$/.test(value) || "a positive whole number", help: "how many processes ask the solver; the log and the kept answers are the same" },
  },
});

async function main(): Promise<number> {
  const { flags } = cli.parse(process.argv.slice(2));
  const started = performance.now();
  const tables = loadDefaultTables();
  const rules = truthRules(GRAMMAR_SOURCES);
  const file = join(REPO_ROOT, ANSWERS_FILE);
  const before = flags["no-cache"] ? {} : readJson<Kept>(file, {}, (value) => typeof value === "object" && value !== null);
  const [ask, solver] = [askSolver(tables), solverKey(REPO_ROOT, GRAMMAR_FILES, tables)];
  const rows = flags.rows ?? [];
  const unknown = rows.filter((id) => !rules.some(({ row }) => row === id));
  if (unknown.length) return cli.refuse(`no truth rule is on ${unknown.join(", ")}`);
  if (rows.length && flags.sentences) return cli.refuse("--rows asks no pairs, so it does not go with --sentences");
  const allPairs = rows.length ? { tried: 0, sentences: [], regrouped: 0, noTruth: 0 } : pairsOf(rules, rowsInTextOrder(GRAMMAR_SOURCES));
  const listed = flags.sentences ? pairsSaying(allPairs, readRequired(flags.sentences)) : undefined;
  if (listed?.unknown.length) return cli.refuse(`no pair says ${listed.unknown.map((said) => `\`${said}\``).join(", ")}`);
  if (listed && !listed.pairs.sentences.length) return cli.refuse(`${flags.sentences} lists no sentence`);
  const pairs = listed?.pairs ?? allPairs;
  const some = rows.length > 0 || listed !== undefined;
  const outcome = parserOutcome(tables);
  // `inShares` goes through the pairs twice, so each text is parsed once and kept.
  const refusals = new Map<string, string | undefined>();
  const parse = (text: string) => {
    if (!refusals.has(text)) {
      const read = outcome(text);
      refusals.set(text, read.ok ? undefined : read.why);
    }
    return refusals.get(text);
  };
  const run = async (by: Ask) => ({ truth: await runTruthCheck(listed ? [] : rules, by, solver, before, rows), paired: await runPairs(pairs, parse, by, solver, before) });
  const jobs = Number(flags.jobs);
  const { truth, paired } = await (jobs > 1 ? inShares(run, jobs, forkShare) : run(ask));
  const { asked, kept, differences, gaps, answers } = truth;
  const all = { ...answers, ...paired.answers };
  // A run of a few rows or sentences adds to what is kept, a full one replaces it.
  writeJson(file, some ? addKept(before, all) : all);
  const { fresh, stale: marks } = againstKnown(differences, KNOWN);
  const stale = some ? [] : marks;
  const known = differences.filter((found) => !fresh.includes(found));
  const log = tmpPath("logs", ...LOG);
  mkdirSync(dirname(log), { recursive: true });
  const part = (title: string, found: readonly Found[]) => `== ${title}: ${found.length}\n${found.map(foundText).join("\n")}\n`;
  const pairPart = (title: string, found: readonly PairFound[]) => `== ${title}: ${found.length}\n${found.map(pairText).join("\n")}\n`;
  const pairParts = [pairPart("pairs: differences", paired.differences), pairPart("pairs: questions of reach", paired.questions), pairPart("pairs: gaps", paired.gaps)];
  writeFileSync(log, [part("new differences", fresh), part("known differences", known), part("gaps (no answer, a part reported left out)", gaps), ...pairParts].join("\n"));
  for (const found of fresh.slice(0, MAX_PRINTED)) console.error(foundText(found));
  if (fresh.length > MAX_PRINTED) console.error(`… and ${fresh.length - MAX_PRINTED} more`);
  for (const line of stale) console.error(line);
  console.log(
    `truth-check: ${rules.length} rule(s), ${asked + kept} question(s), ${asked} asked and ${kept} kept; ${fresh.length} new difference(s), ` +
      `${known.length} known under ${KNOWN.length} mark(s), ${stale.length} mark(s) to change, ${gaps.length} gap(s) (${((performance.now() - started) / 1000).toFixed(1)}s); all in ${tmpRel("logs", ...LOG)}`,
  );
  for (const found of paired.differences.slice(0, MAX_PRINTED)) console.error(pairText(found));
  if (paired.differences.length > MAX_PRINTED) console.error(`… and ${paired.differences.length - MAX_PRINTED} more`);
  const refused = [...paired.refused].sort((a, b) => b[1] - a[1]).map(([why, n]) => `${why} ${n}`).join(", ");
  const sentences = (found: readonly PairFound[]) => `${found.length} (${new Set(found.map(({ said }) => said)).size} sentences)`;
  console.log(
    `pairs: ${pairs.tried} tried, ${pairs.regrouped} whose words would not keep together and ${pairs.noTruth} with no truth left out; ${pairs.sentences.length} sentences, ` +
      `${paired.said} said, refused: ${refused || "none"}; ${paired.asked} asked and ${paired.kept} kept; ` +
      `${sentences(paired.differences)} differ, ${sentences(paired.gaps)} gaps, ${sentences(paired.questions)} questions of reach (${((performance.now() - started) / 1000).toFixed(1)}s in all)`,
  );
  return fresh.length || stale.length || paired.differences.length ? 1 : 0;
}

if (process.argv[1] === import.meta.filename) process.exitCode = await main();
