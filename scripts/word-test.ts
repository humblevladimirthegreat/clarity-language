/**
 * The word test (src/interpret/word-test.ts, docs/meta/solver.md#word-test) over every example sentence of the grammar
 * pages and the statements of the known wrong answers, which no page may hold. It reads each page through
 * scripts/lib/example-view.ts, so the build job cache skips it after an edit to prose.
 */
import { pathToFileURL } from "node:url";

import { defineCli } from "../src/define-cli.mjs";
import { walkAccounting } from "../src/interpret/accounting-walk.js";
import { runWordTest, wordTestProblems } from "../src/interpret/word-test.js";
import { HARMLESS_WORDS, KNOWN_WORDS } from "../src/interpret/word-test-lists.js";
import { classifyAgebenSpan } from "../src/lint/ageben-docs.js";
import { loadDefaultTables } from "../src/parse/default-tables.js";
import { exampleView } from "./lib/example-view.ts";
import { wordTestInShares } from "./lib/word-test-shard.ts";

/** The file a known statement's failure line names. */
const LISTS = "src/interpret/word-test-lists.ts";

const cli = defineCli({
  summary:
    "The word test: takes each word away from each example sentence the solver's translator takes whole, and swaps each\n" +
    "closed word for every other member of its set. Prints each word whose loss or swap gives the same program, unless the\n" +
    "translation reports a part left out or src/interpret/word-test-lists.ts covers the word (docs/meta/solver.md#word-test).",
  flags: {
    limit: { type: "string", value: "N", default: "40", check: (value) => /^\d+$/.test(value) || "a whole number", help: "print at most N failures; 0 prints them all" },
    jobs: { type: "string", value: "N", default: "1", check: (value) => /^[1-9]\d*$/.test(value) || "a positive whole number", help: "how many processes try the changed sentences; the output is the same" },
  },
  exits: { 0: "every unnoticed word is covered, and every entry covers one", 1: "a word nothing covers, or an entry that covers nothing" },
});

async function main(): Promise<void> {
  const { flags } = cli.parse(process.argv.slice(2));
  const tables = loadDefaultTables();
  const examples = walkAccounting(tables, exampleView).whole.filter(({ text }) => classifyAgebenSpan(text) === "sentence");
  const known = [...new Set(KNOWN_WORDS.map(({ statement }) => statement))].map((text) => ({ file: LISTS, text }));
  const jobs = Number(flags.jobs);
  const all = [...examples, ...known];
  const { sentences, tried, unnoticed } = jobs > 1 ? await wordTestInShares(all, jobs) : runWordTest(all, tables);
  const problems = wordTestProblems(unnoticed, HARMLESS_WORDS, KNOWN_WORDS, tables);
  const shown = Number(flags.limit) || problems.length;
  for (const line of problems.slice(0, shown)) console.log(line);
  if (problems.length > shown) console.log(`… and ${problems.length - shown} more: npm run word-test -- --limit 0`);
  console.log(`word test: ${sentences} sentences, ${tried} changes tried, ${unnoticed.length} unnoticed, ${problems.length} failures`);
  if (problems.length) process.exitCode = 1;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) await main();
