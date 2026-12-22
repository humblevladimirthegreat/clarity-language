/** Digit pegs both ways (src/digit-pegs.ts; docs/grammar/pegs.md): digits to roots, or words to digits. */
import { DEFAULT_WORD_PARSER } from "../parse/word.js";
import { defaultFormInventory } from "../forms/inventory.js";
import { readFileSync } from "node:fs";

import { emptyCells, isDigitInput, pegBank, suggestPegs, wordDigits } from "../digit-pegs.js";
import { parsePublishedCsv } from "../lexicon-search.js";
import { classifyAll, isParseRejection, parseWords } from "../parse/index.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { dataPath } from "../repo-paths.js";
import { cli } from "./cli-args.js";

const { flags, args } = cli.parse(process.argv.slice(2));
const { json, check } = flags;
const limit = Number(flags.limit);
const inputs = args.input;
if (!check && inputs.length === 0) cli.refuse("give a digit string or Ageben words");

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
    // default inventory: the words typed are the tree's
    return { input, words: classifyAll(parseWords(input, DEFAULT_WORD_PARSER, defaultFormInventory()), loadDefaultTables()).map(wordDigits) };
  } catch (error) {
    if (!isParseRejection(error)) throw error;
    return { input, error: error.message };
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
