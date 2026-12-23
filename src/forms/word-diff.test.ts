// The differential test of two word grammars (word-diff.ts): what it reports on small grammars, nothing on the word
// grammar against itself, and a difference in acceptance or analysis for each order-dependent choice of the word grammar
// reordered, with the default strings.
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import peggy from "peggy";

import { defaultFormInventory } from "./inventory.js";
import { drawnChoices, type GrammarNode } from "../parse/grammar-walk.js";
import { diffWordGrammars, formatWordDifference } from "./word-diff.js";
import { wordGrammarFor } from "./word-grammar.js";

const differences = (a: string, b: string, options?: Parameters<typeof diffWordGrammars>[2]) => diffWordGrammars(a, b, options).differences.map(formatWordDifference);

describe("diffWordGrammars", () => {
  const grammar = (action: string, alternatives = `"a" / "b"`) => `start = x:(${alternatives}) EOF { ${action} }\nEOF = !.`;

  it("reports a string two grammars read with different analyses", () => {
    assert.deepEqual(differences(grammar("return x;"), grammar(`return x === "b" ? "B" : x;`)), ['`b` from start: a accepts "b"; b accepts "B"']);
  });

  it("reports a rejection whose expected list is shown in another order, and stops at the limit", () => {
    // Two literals of one letter each would be merged into one class, whatever their order.
    const shown = (list: string) => `rejects at 0: Expected "ab" or "ba" but "a" found. (shown: ${list})`;
    assert.deepEqual(differences(grammar("return x;", `"ab" / "ba"`), grammar("return x;", `"ba" / "ab"`), { limit: 1 }), [`\`a\` from start: a ${shown(`"ab", "ba"`)}; b ${shown(`"ba", "ab"`)}`]);
  });
});

describe("the word grammar", () => {
  const source = wordGrammarFor(defaultFormInventory());
  const rules = peggy.parser.parse(source, { reservedWords: [] }).rules;

  it("reads every string as itself", () => {
    assert.deepEqual(differences(source, source, { letterLength: 2, walks: 1 }), []);
  });

  /** `source` with the `k`th choice of `rule` (drawnChoices' order) in reverse. */
  function reversed(rule: string, k: number): string {
    const found = rules.find((r) => r.name === rule);
    assert.ok(found, `the word grammar has no rule ${rule}`);
    type Located = GrammarNode & { location: { start: { offset: number }; end: { offset: number } } };
    const choice = drawnChoices(found.expression as unknown as GrammarNode)[k] as Located | undefined;
    assert.ok(choice, `${rule} has no choice ${k}`);
    const spans = (choice.alternatives as Located[]).map((alt) => source.slice(alt.location.start.offset, alt.location.end.offset));
    return `${source.slice(0, choice.location.start.offset)}${spans.reverse().join("\n  / ")}${source.slice(choice.location.end.offset)}`;
  }

  // The choices whose order changes how a string is read (an order probe, 2026-12-19): the first choice of each rule,
  // and `(ClusterRoot / ContentRoot)` in plainContent, which only long words tell apart. A rule of one row with a set
  // part (`WritingMarker`, `WritingPercent`) has its first choice in the part, its members longest first; the spoken
  // groups and code body are one row each, an optional with no choice.
  const ORDERED = ["WritingNumberStem", "WritingMarker", "WritingCodeField", "WritingNumberBody", "WritingMantissa", "WritingPercent", "WritingDigitlessExp", "SpeechNumberStem", "SpeechCodeField", "SpeechDigitGroup", "SpeechMantissa", "PoslessNumberStem", "PrefixedBody", "xWord", "citation", "RolePrefix", "NounEnding"].map((rule) => [rule, 0] as const);
  for (const [rule, k] of [...ORDERED, ["plainContent", 1] as const]) {
    it(`reads a string otherwise with choice ${k} of ${rule} reversed`, () => {
      assert.equal(diffWordGrammars(source, reversed(rule, k), { rejections: false, limit: 1 }).differences.length, 1);
    });
  }
});
