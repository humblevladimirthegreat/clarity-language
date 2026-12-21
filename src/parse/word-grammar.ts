/**
 * The word grammar of another inventory, generated in the process (docs/meta/grammar-tables.md#word-grammar): the
 * template `src/parse/word.peggy` with its generated blocks written from the inventory, compiled by `peggy` in memory,
 * with no file written. `peggy` is a development dependency, so only tools and tests reach this module, never a browser
 * entry (`src/browser-entries.test.ts`); the site keeps the generated default parser.
 */
import { join } from "node:path";

import peggy from "peggy";

import type { FormInventory } from "../forms/inventory.js";
import { readRequired } from "../fs-required.js";
import { REPO_ROOT } from "../repo-paths.js";
import { fillWordGrammar, spellsWordsAsDefault, wordBlocksText } from "./word-blocks.js";
import { DEFAULT_WORD_PARSER, type WordParser, wordParserOf } from "./word.js";

/** The start rules `npm run generate:word` allows, read from its `--allowed-start-rules` in `package.json`. */
function startRules(): string[] {
  const scripts = (JSON.parse(readRequired(join(REPO_ROOT, "package.json"))) as { scripts: Record<string, string> }).scripts;
  const command = scripts["generate:word"];
  const rules = command?.match(/--allowed-start-rules (\S+)/)?.[1];
  if (!rules) throw new Error("package.json: generate:word names no --allowed-start-rules");
  return rules.split(",");
}

/** The word grammar's text with its generated blocks written from `inventory`. */
export function wordGrammarFor(inventory: FormInventory): string {
  return fillWordGrammar(readRequired(join(REPO_ROOT, "src/parse/word.peggy")), inventory);
}

// The parsers generated in this process, by the blocks their inventory writes: two inventories that spell words alike
// share one, and a parser's memos never serve an inventory that spells words otherwise.
const generated = new Map<string, WordParser>();

/**
 * The word parser that spells words as `inventory` does: the generated default when its blocks are the default's, else
 * one `peggy` builds in memory from the template, kept for the process.
 */
export function wordParserFor(inventory: FormInventory): WordParser {
  if (spellsWordsAsDefault(inventory)) return DEFAULT_WORD_PARSER;
  return builtWordParser(inventory);
}

/**
 * The word parser `peggy` builds in memory from the template for `inventory`, never the generated default: what
 * `npm run generate:word` would write once a trade is committed to the tree, for a test that commits one in memory
 * (`src/forms/ending-trade.test.ts`), where the default inventory is the traded one and the generated parser is not.
 */
export function builtWordParser(inventory: FormInventory): WordParser {
  const key = wordBlocksText(inventory);
  let parser = generated.get(key);
  if (!parser) {
    const grammar = peggy.generate(wordGrammarFor(inventory), { output: "parser", allowedStartRules: startRules() });
    parser = wordParserOf(grammar);
    generated.set(key, parser);
  }
  return parser;
}
