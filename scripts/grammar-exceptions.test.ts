// The generated exceptions list (grammar-exceptions.ts): which way round a scope case is worded.
import assert from "node:assert/strict";
import { it } from "node:test";

import { GRAMMAR_FILES } from "../src/grammar/index.js";
import type { ConstructionRow, GrammarFile } from "../src/grammar/types.js";
import { exceptionLines, grammarExceptions } from "./grammar-exceptions.js";

it("lists a cite's exceptionTo with the rule it departs from and the page's sentence", () => {
  const cite = (exceptionTo: string) => ({ anchor: "joins.md#right-close", quote: "Whole *clauses* are the\none exception ([joins](joins.md#x)).", exceptionTo });
  const row = (id: string, rule: string): ConstructionRow => ({ id, shape: "word", status: "allowed", accept: [], reject: [], cite: cite(rule) });
  const file: GrammarFile = { file: "src/grammar/fixture.ts", constructions: [row("a", "polarOrder"), row("b", "joins.md#join-endings")] };
  const lines = exceptionLines(grammarExceptions([file]).filter((e) => e.file === file.file));
  const where = "[joins.md#right-close](../grammar/beginner/joins.md#right-close)";
  assert.ok(lines.includes(`| ${where} | \`a\` | to \`polarOrder\`: Whole *clauses* are the one exception ([joins]). |`));
  assert.ok(lines.includes(`| ${where} | \`b\` | to [joins.md#join-endings](../grammar/beginner/joins.md#join-endings): Whole *clauses* are the one exception ([joins]). |`));
});

it("links each fixed phrase of the join grid to its section", () => {
  for (const e of grammarExceptions(GRAMMAR_FILES)) if (e.kind === "idiom") assert.ok(e.site, e.what);
});

it("words a case where a member is over a family as the member covering it", () => {
  const lines = grammarExceptions(GRAMMAR_FILES).map((e) => `${e.row}: ${e.what}`);
  assert.ok(lines.includes("residue.former: covers occasion, wherever each sits"), "residue-and-former.md#former-climate");
  assert.ok(lines.includes("stance.channel: covers hinge, wherever each sits"), "evidentiality.md#evidence-clause");
});
