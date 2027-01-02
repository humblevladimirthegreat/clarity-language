/**
 * Holds the solver's answers to the `truth` rules of the grammar rows (docs/meta/truth-check.md#truth-check): the statements and
 * questions the rules give, over every small world. No build job runs it: a story that changes the solver or a `truth` does.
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
import { everydayCases, everydayPairs, everydayQuestions } from "../src/truth-check/everyday.js";
import { KNOWN, againstKnown } from "../src/truth-check/known.js";
import { pairQuestions, pairText, type PairFound } from "../src/truth-check/pair-check.js";
import { pairsOf, rowsInTextOrder, textsOf } from "../src/truth-check/pairs.js";
import { FIRST_SEATS, fillPattern, truthRules } from "../src/truth-check/rules.js";
import { readRequired } from "../src/fs-required.js";
import { readJson, writeJson } from "./lib/test-cache.ts";
import { addKept, caseThrowText, casesOfAll, drawOf, keptOf, ofRows, pairsOfRows, pairsSaying, pairThrowText, PAIRS_SAMPLED, runPairs, runTruthCheck, solverKey, tellingThrows, type Kept } from "./lib/truth-check-run.ts";
import { chooseInShares, forkChoose, forkRead, forkShare, inShares, readInShares } from "./lib/truth-check-shard.ts";

/** Where the solver's answers are kept. */
const ANSWERS_FILE = tmpRel("cache", "truth-check.json");
/** Every difference and gap of the last run. */
const LOG = ["truth-check.txt"] as const;
/** How many new differences are printed; the log has them all. */
const MAX_PRINTED = 20;

const cli = defineCli({
  summary:
    "Compares the solver's answers to the short questions the grammar rows' `truth` rules give with the right answers,\n" +
    "worked out by counting small worlds. Prints each difference that src/truth-check/known.ts does not mark (the statement,\n" +
    "the question, both answers, a world that shows it). Then does the same for pairs of rules, one inside the other or one\n" +
    "sentence after the other; an answer that turns on a reach rule no page settles is a question, listed in the log and never a\n" +
    "failure. It asks about 20,000 questions, those that showed most faults of older solvers. With --full it asks all 586,000,\n" +
    "and prints each mark that has come right or whose number of cases changed: never pass it in a story that is not about\n" +
    "running it.\n" +
    `${tmpRel("logs", ...LOG)} has the known differences and the gaps too. Asks the solver only what\n` +
    `${ANSWERS_FILE} does not hold. A question the solver throws on is listed with its error and the run\n` +
    "goes on; --full then checks no mark, since the numbers of cases are short. Exits 1 on a new difference, a mark to change\n" +
    "or a throw.",
  flags: {
    full: { type: "boolean", help: "every question and every pair, and the marks of known.ts: only for work whose job is to run it (docs/meta/truth-check.md#truth-run)" },
    "no-cache": { type: "boolean", help: "ask every question again, whatever is kept (the answers are still saved)" },
    rows: { type: "string", value: "ID", gathers: true, help: "only the questions that say or ask a rule of these grammar rows, and no pairs; the marks of known.ts are not checked" },
    "pairs-of": { type: "string", value: "ID", gathers: true, help: `only the pairs built with a rule of these grammar rows, an even sample of ${PAIRS_SAMPLED} when there are more, and no rule alone; the marks of known.ts are not checked` },
    sentences: { type: "string", value: "FILE", path: true, help: "only the pairs whose sentence FILE lists, one a line, and no rule alone; the marks of known.ts are not checked" },
    jobs: { type: "string", value: "N", default: "4", check: (value) => /^[1-9]\d*$/.test(value) || "a positive whole number", help: "how many processes ask the solver; the log and the kept answers are the same, and each holds about 0.7 GB" },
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
  const pairRows = flags["pairs-of"] ?? []; // fallback: an optional flag that was not passed
  const unknown = [...rows, ...pairRows].filter((id) => !rules.some(({ row }) => row === id));
  if (unknown.length) return cli.refuse(`no truth rule is on ${unknown.join(", ")}`);
  if (rows.length && flags.sentences) return cli.refuse("--rows asks no pairs, so it does not go with --sentences");
  if (pairRows.length && (rows.length || flags.sentences)) return cli.refuse("--pairs-of picks its own pairs, so it does not go with --rows or --sentences");
  if (flags.full && (rows.length || pairRows.length || flags.sentences)) return cli.refuse("--full asks everything, so it does not go with --rows, --pairs-of or --sentences");
  const allPairs = rows.length ? { tried: 0, sentences: [], regrouped: 0, noTruth: 0 } : pairsOf(rules, rowsInTextOrder(GRAMMAR_SOURCES));
  const named = flags.sentences ? pairsSaying(allPairs, readRequired(flags.sentences)) : undefined;
  if (named?.unknown.length) return cli.refuse(`no pair says ${named.unknown.map((said) => `\`${said}\``).join(", ")}`);
  if (named && !named.pairs.sentences.length) return cli.refuse(`${flags.sentences} lists no sentence`);
  const ofTheRows = pairRows.length ? pairsOfRows(allPairs, pairRows) : undefined;
  const listed = named ?? ofTheRows;
  const some = rows.length > 0 || listed !== undefined;
  const everyday = !some && !flags.full;
  const jobs = Number(flags.jobs);
  const draw = drawOf(solver);
  const everydaySentences = async () => (jobs > 1 ? await chooseInShares(allPairs.sentences, solver, jobs, forkChoose) : everydayPairs(allPairs, draw).sentences);
  // The forks choose the pairs while this process works out the rules' own cases.
  const choosing = everyday ? everydaySentences() : undefined;
  const everyCase = listed ? [] : casesOfAll(rules, rows.length ? ofRows(rows) : undefined);
  const cases = everyday ? everydayCases(everyCase, draw) : everyCase;
  const pairs = listed?.pairs ?? { ...allPairs, sentences: (await choosing) ?? allPairs.sentences };
  const outcome = parserOutcome(tables);
  const readHere = (text: string) => {
    const read = outcome(text);
    return read.ok ? undefined : read.why;
  };
  const reading = jobs > 1 ? readInShares(pairs.sentences.flatMap(textsOf), jobs, forkRead) : undefined;
  // The forks parse while this process works out the right answers, which it keeps for the run.
  if (reading) pairs.sentences.forEach(pairQuestions);
  const parse = (await reading) ?? readHere;
  const run = async (by: Ask) => ({ truth: await runTruthCheck(cases, by, solver, before), paired: await runPairs(pairs, parse, by, solver, before, everyday ? (pair) => everydayQuestions(pair, draw) : undefined) });
  const { truth, paired } = await (jobs > 1 ? inShares(run, jobs, forkShare) : run(tellingThrows(ask)));
  const { asked, kept, differences, gaps, answers } = truth;
  const throws = [...truth.throws.map(caseThrowText), ...paired.throws.map(pairThrowText)];
  const all = { ...answers, ...paired.answers };
  // A run of a few rows or sentences adds to what is kept, and a full one replaces it. The everyday run drops only what another solver answered.
  const everySaid = () => [...rules.map(({ rule }) => fillPattern(rule.says, FIRST_SEATS)), ...allPairs.sentences.map(({ said }) => said)];
  writeJson(file, some ? addKept(before, all) : everyday ? addKept(keptOf(before, solver, everySaid()), all) : all);
  const { fresh, stale: marks } = againstKnown(differences, KNOWN);
  // A case that throws is missing from its mark's number.
  const stale = flags.full && !truth.throws.length ? marks : [];
  const known = differences.filter((found) => !fresh.includes(found));
  const log = tmpPath("logs", ...LOG);
  mkdirSync(dirname(log), { recursive: true });
  const textPart = (title: string, texts: readonly string[]) => `== ${title}: ${texts.length}\n${texts.join("\n")}\n`;
  const part = (title: string, found: readonly Found[]) => textPart(title, found.map(foundText));
  const pairPart = (title: string, found: readonly PairFound[]) => textPart(title, found.map(pairText));
  const throwParts = [textPart("throws", truth.throws.map(caseThrowText)), textPart("pairs: throws", paired.throws.map(pairThrowText))];
  const pairParts = [pairPart("pairs: differences", paired.differences), pairPart("pairs: questions of reach", paired.questions), pairPart("pairs: gaps", paired.gaps)];
  writeFileSync(log, [part("new differences", fresh), part("known differences", known), part("gaps (no answer, a part reported left out)", gaps), ...pairParts, ...throwParts].join("\n"));
  for (const found of fresh.slice(0, MAX_PRINTED)) console.error(foundText(found));
  if (fresh.length > MAX_PRINTED) console.error(`… and ${fresh.length - MAX_PRINTED} more`);
  for (const line of stale) console.error(line);
  console.log(
    `truth-check: ${rules.length} rule(s), ${asked + kept} question(s), ${asked} asked and ${kept} kept; ${fresh.length} new difference(s), ` +
      `${known.length} known under ${KNOWN.length} mark(s), ${stale.length} mark(s) to change, ${gaps.length} gap(s) (${((performance.now() - started) / 1000).toFixed(1)}s); all in ${tmpRel("logs", ...LOG)}`,
  );
  for (const found of paired.differences.slice(0, MAX_PRINTED)) console.error(pairText(found));
  if (paired.differences.length > MAX_PRINTED) console.error(`… and ${paired.differences.length - MAX_PRINTED} more`);
  if (ofTheRows) console.log(`the pairs of ${pairRows.join(", ")}: ${pairs.sentences.length} asked about, ${ofTheRows.left} left out of the sample`);
  const refused = [...paired.refused].sort((a, b) => b[1] - a[1]).map(([why, n]) => `${why} ${n}`).join(", ");
  if (everyday) console.log(`the everyday run: ${asked + kept + paired.asked + paired.kept} question(s), after ${pairs.sentences.length} of ${allPairs.sentences.length} pairs (docs/meta/truth-check.md#truth-run)`);
  const sentences = (found: readonly PairFound[]) => `${found.length} (${new Set(found.map(({ said }) => said)).size} sentences)`;
  console.log(
    `pairs: ${pairs.tried} tried, ${pairs.regrouped} whose words would not keep together and ${pairs.noTruth} with no truth left out; ${pairs.sentences.length} sentences, ` +
      `${paired.said} said, refused: ${refused || "none"}; ${paired.asked} asked and ${paired.kept} kept; ` +
      `${sentences(paired.differences)} differ, ${sentences(paired.gaps)} gaps, ${sentences(paired.questions)} questions of reach (${((performance.now() - started) / 1000).toFixed(1)}s in all)`,
  );
  for (const text of throws.slice(0, MAX_PRINTED)) console.error(text);
  if (throws.length > MAX_PRINTED) console.error(`… and ${throws.length - MAX_PRINTED} more`);
  if (throws.length) console.error(`truth-check: the solver throws on ${truth.throws.length} question(s) after a rule and in ${paired.throws.length} pair(s)${flags.full && truth.throws.length ? ", so no mark was checked" : ""}; all in ${tmpRel("logs", ...LOG)}`);
  return fresh.length || stale.length || paired.differences.length || throws.length ? 1 : 0;
}

if (process.argv[1] === import.meta.filename) process.exitCode = await main();
