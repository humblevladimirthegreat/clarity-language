/**
 * The word grammar of another inventory, generated in the process (docs/meta/grammar-tables.md#word-grammar): the
 * template `src/forms/word.peggy` with its generated blocks written from the inventory, compiled by `peggy` in memory,
 * with no file written. `peggy` is a development dependency, so only tools and tests reach this module, never a browser
 * entry (`src/browser-entries.test.ts`); the site keeps the generated default parser.
 */
import { join } from "node:path";

import peggy from "peggy";

import type { FormInventory } from "./inventory.js";
import { readRequired } from "../fs-required.js";
import { REPO_ROOT } from "../repo-paths.js";
import { fillWordGrammar, spellsWordsAsDefault, wordBlocksText } from "./word-blocks.js";
import { DEFAULT_WORD_GRAMMAR, type WordGrammar, type WordParser, wordParserOf } from "./word.js";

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
  return fillWordGrammar(readRequired(join(REPO_ROOT, "src/forms/word.peggy")), inventory);
}

/**
 * Drops where each action of the grammar stands in its text, before `peggy` writes the parser. It looks every action up
 * among the ones before it by its code and that place, most of a build's time, and only a source map reads the place,
 * which a parser built in memory has none of; without it, actions of the same code and labels are one function.
 */
export const DROP_ACTION_PLACES: peggy.Plugin = {
  use(config) {
    const drop = (node: { codeLocation?: unknown }) => {
      node.codeLocation = undefined;
    };
    const visit = peggy.compiler.visitor.build({
      action(node: peggy.ast.Action) {
        drop(node);
        visit(node.expression);
      },
      semantic_and: drop,
      semantic_not: drop,
    });
    config.passes.transform.push((ast) => visit(ast));
  },
};

// The grammars generated in this process, by the blocks their inventory writes: two inventories with the same blocks share
// one, and `wordParserOf` keeps a parser, with its memos, for each way they spell the hook sets.
const generated = new Map<string, WordGrammar>();

/**
 * The word parser that spells words as `inventory` does: over the generated default grammar when its blocks are the
 * default's, else over one `peggy` builds in memory from the template, kept for the process.
 */
export function wordParserFor(inventory: FormInventory): WordParser {
  if (spellsWordsAsDefault(inventory)) return wordParserOf(DEFAULT_WORD_GRAMMAR, inventory);
  return builtWordParser(inventory);
}

/**
 * The word parser `peggy` builds in memory from the template for `inventory`, never the generated default: what
 * `npm run generate:word` would write once a trade is committed to the tree, for a test that commits one in memory
 * (`src/forms/ending-trade.test.ts`), where the default inventory is the traded one and the generated parser is not.
 */
export function builtWordParser(inventory: FormInventory): WordParser {
  const key = wordBlocksText(inventory);
  let grammar = generated.get(key);
  if (!grammar) generated.set(key, (grammar = peggy.generate(wordGrammarFor(inventory), { output: "parser", allowedStartRules: startRules(), plugins: [DROP_ACTION_PLACES] })));
  return wordParserOf(grammar, inventory);
}
