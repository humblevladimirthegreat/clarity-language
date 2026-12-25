import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, it } from "node:test";

import { defaultFormInventory, movedFormInventory } from "./inventory.js";
import { blockSpans, fillWordGrammar, WORD_BLOCKS } from "./word-blocks.js";
import { memberText } from "./set-jobs.js";
import { spellingMoves } from "./spelling.js";
import { inventoryTraded } from "./test-spelling.js";

const grammar = readFileSync(join(import.meta.dirname, "word.peggy"), "utf8");

/** The lines of one generated block of `text`, its markers left out. */
function blockOf(text: string, name: string): string[] {
  const span = blockSpans(text).find((s) => s.name === name)!;
  return text.split("\n").slice(span.open + 1, span.close);
}

// The letters of the alphabet are written out here: they spell the roots, so no trade of closed forms moves one.
describe("word grammar blocks", () => {
  it("writes the tree's grammar back unchanged from the default inventory", () => {
    assert.equal(fillWordGrammar(grammar, defaultFormInventory()), grammar);
    assert.equal(blockSpans(grammar).length, WORD_BLOCKS.length);
  });

  it("writes a rule's members longest first, each returning its job's code", () => {
    assert.deepEqual(blockOf(grammar, "Vowel"), ["Vowel", '  = "a" { return "a"; }', '  / "e" { return "e"; }', '  / "o" { return "o"; }', '  / "u" { return "u"; }']);
    // The onset `h` spelled `th`, a letter of two characters, comes first.
    const traded = movedFormInventory(defaultFormInventory(), "form.letter", spellingMoves([["h", "th"], ["th", "h"]]), "traded");
    assert.deepEqual(blockOf(fillWordGrammar(grammar, traded), "Onset").slice(0, 3), ["Onset", '  = "th" { return "h"; }', '  / "w" { return "w"; }']);
  });

  it("spells a rule in another inventory and still returns the default code", () => {
    const traded = movedFormInventory(defaultFormInventory(), "form.letter", spellingMoves([["b", "g"], ["g", "b"]]), "traded");
    const block = blockOf(fillWordGrammar(grammar, traded), "Onset");
    assert.ok(block.some((line) => line.endsWith('"b" { return "g"; }')), block.join("\n"));
    assert.ok(block.some((line) => line.endsWith('"g" { return "b"; }')), block.join("\n"));
  });

  it("writes a hooked join's hooks by their endings under a trade of the endings, the seam standing for the concrete one", () => {
    const traded = inventoryTraded(defaultFormInventory(), ["parser.WORD_ENDING_CONSTRUCTIONS", "concrete", "named"]);
    const [before, after] = [grammar, fillWordGrammar(grammar, traded)].map((text) => blockOf(text, "HookedJoinHook"));
    // `in` takes the spelling of `inNamed` and is written as its vowel, `in there` stays, and no join takes `inNamed`.
    assert.deepEqual(after, before);
    // With the concrete and the abstract endings traded, `amid` is spelled as `in` was, and `in` is again its vowel alone.
    const zones = blockOf(fillWordGrammar(grammar, inventoryTraded(defaultFormInventory(), ["parser.WORD_ENDING_CONSTRUCTIONS", "concrete", "abstract"])), "HookedJoinHook");
    const [inside, amid, open] = [memberText("parser.HOOK_EXTRA_NOUN", "in"), memberText("parser.HOOK_EXTRA_NOUN", "amid"), memberText("form.vowelSeries", "open")];
    for (const line of [`"${inside}" { return "${amid}"; }`, `"${open}" { return "${inside}"; }`]) assert.ok(zones.some((zone) => zone.endsWith(line)), `${line}\n${zones.join("\n")}`);
  });

  it("refuses a block with no markers, a close with no open, an unknown block, and one left open", () => {
    assert.throws(() => blockSpans(grammar.replace(/\/\/ generated: forms Onset\n((?:.*\n)*?)\/\/ \/generated\n/, "$1")), /block Onset has no markers/);
    assert.throws(() => blockSpans(grammar.replace("// generated: forms Onset\n", "")), /a block's close with no open/);
    assert.throws(() => blockSpans(`// generated: forms Nothing\n// /generated\n${grammar}`), /no generated block Nothing/);
    assert.throws(() => blockSpans(`${grammar}\n// generated: forms Onset\n`), /Onset/);
  });
});
