/**
 * Digit pegs both ways (src/digit-pegs.ts; docs/grammar/pegs.md). Flags: USAGE below (`node scripts/pegs.mjs --help`).
 */
import { readFileSync } from "node:fs";

import { emptyCells, isDigitInput, pegBank, suggestPegs, wordDigits } from "../digit-pegs.js";
import { parsePublishedCsv } from "../lexicon-search.js";
import { classifyAll, loadDefaultTables, parseWords } from "../parse/index.js";
import { dataPath } from "../repo-paths.js";

const USAGE_LINE = "usage: pegs.mjs <digits|words> [<digits|words>…] [--json] [--limit N] | --check";

const USAGE = `Digit pegs: digits to roots, or words to digits.
${USAGE_LINE}

  <digits>    e.g. 2381 or '555,1234': each chunk and the roots whose consonants spell it, ranked
  <words>     Ageben words, e.g. 'zudozol dabedol varuvel': the digits each word spells
  --limit N   pegs shown per chunk (default 5)
  --json      print the results as JSON
  --check     list the empty 0–9 and 00–99 cells; exits 1 when any cell is empty
  --help, -h  print this text`;

function usage(message: string): never {
  console.error(`${message}\n${USAGE_LINE}`);
  process.exit(2);
}

if (process.argv.includes("--help") || process.argv.includes("-h")) {
  console.log(USAGE);
  process.exit(0);
}

const inputs: string[] = [];
let json = false;
let check = false;
let limit = 5;
const args = process.argv.slice(2);
for (let i = 0; i < args.length; i++) {
  const arg = args[i]!;
  if (arg === "--json") json = true;
  else if (arg === "--check") check = true;
  else if (arg === "--limit") {
    limit = Number(args[++i]);
    if (!Number.isInteger(limit) || limit < 1) usage("--limit needs a positive integer");
  } else if (arg.startsWith("--")) usage(`unknown flag ${arg}`);
  else inputs.push(arg);
}
if (!check && inputs.length === 0) usage("give a digit string or Ageben words");

const bank = pegBank(parsePublishedCsv(readFileSync(dataPath("lexicon-published.csv"), "utf8")));

if (check) {
  const empty = emptyCells(bank);
  if (json) console.log(JSON.stringify(empty));
  else console.log(empty.length ? `empty cells: ${empty.join(" ")}` : "every 0–9 and 00–99 cell has a root");
  process.exit(empty.length ? 1 : 0);
}

const results = inputs.map((input) => {
  if (isDigitInput(input)) return { input, chunks: suggestPegs(input, bank).map(({ chunk, pegs }) => ({ chunk, pegs: pegs.slice(0, limit), more: Math.max(0, pegs.length - limit) })) };
  try {
    return { input, words: classifyAll(parseWords(input), loadDefaultTables()).map(wordDigits) };
  } catch (error) {
    return { input, error: (error as Error).message };
  }
});

if (json) {
  console.log(JSON.stringify(results, null, 2));
} else {
  for (const result of results) {
    console.log(result.input);
    if ("error" in result) console.log(`  error: ${result.error}`);
    for (const { chunk, pegs, more } of "chunks" in result ? result.chunks ?? [] : []) {
      const list = pegs.map((peg) => `${peg.emoji} \`${peg.root}\` ${peg.concrete}${peg.core ? " (core)" : ""}`).join(", ");
      console.log(`  ${chunk.padEnd(2)}  ${list || "(no root)"}${more ? `, +${more} more` : ""}`);
    }
    const words = "words" in result ? result.words ?? [] : [];
    for (const word of words) console.log(`  ${word.raw}  ${"digits" in word ? `${word.digits}  (${word.roots.join(" + ")})` : `not a peg: ${word.notPeg}`}`);
    if (words.length > 1) console.log(`  = ${words.map((word) => ("digits" in word ? word.digits : "·")).join(" ")}`);
  }
}
