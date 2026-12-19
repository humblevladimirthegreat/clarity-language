import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, it } from "node:test";

import { defaultFormInventory, movedFormInventory } from "../forms/inventory.js";
import { blockSpans, fillWordGrammar, WORD_BLOCKS } from "./word-blocks.js";

const grammar = readFileSync(join(import.meta.dirname, "word.peggy"), "utf8");

/** The lines of one generated block of `text`, its markers left out. */
function blockOf(text: string, name: string): string[] {
  const span = blockSpans(text).find((s) => s.name === name)!;
  return text.split("\n").slice(span.open + 1, span.close);
}

describe("word grammar blocks", () => {
  it("writes the tree's grammar back unchanged from the default inventory", () => {
    assert.equal(fillWordGrammar(grammar, defaultFormInventory()), grammar);
    assert.equal(blockSpans(grammar).length, WORD_BLOCKS.length);
  });

  it("writes a rule's members longest first, each returning its job's code", () => {
    assert.deepEqual(blockOf(grammar, "Ending"), [
      "Ending",
      '  = "rl" { return "rl"; }',
      '  / "rm" { return "rm"; }',
      '  / "rn" { return "rn"; }',
      '  / "l" { return "l"; }',
      '  / "m" { return "m"; }',
      '  / "n" { return "n"; }',
      '  / "r" { return "r"; }',
    ]);
  });

  it("spells a rule in another inventory and still returns the default code", () => {
    const traded = movedFormInventory(defaultFormInventory(), "form.letter", new Map([["a", "e"], ["e", "a"]]), "traded");
    const block = blockOf(fillWordGrammar(grammar, traded), "Vowel");
    assert.ok(block.includes('  = "e" { return "a"; }') || block.includes('  / "e" { return "a"; }'), block.join("\n"));
    assert.ok(block.some((line) => line.endsWith('"a" { return "e"; }')), block.join("\n"));
  });

  it("refuses a block with no markers, a close with no open, an unknown block, and one left open", () => {
    assert.throws(() => blockSpans(grammar.replace(/\/\/ generated: forms Ending\n((?:.*\n)*?)\/\/ \/generated\n/, "$1")), /block Ending has no markers/);
    assert.throws(() => blockSpans(grammar.replace("// generated: forms Ending\n", "")), /a block's close with no open/);
    assert.throws(() => blockSpans(`// generated: forms Nothing\n// /generated\n${grammar}`), /no generated block Nothing/);
    assert.throws(() => blockSpans(`${grammar}\n// generated: forms Ending\n`), /Ending/);
  });
});
