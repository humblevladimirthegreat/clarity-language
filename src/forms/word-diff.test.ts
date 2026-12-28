// The differential test of two word grammars (word-diff.ts): what it reports on small grammars, nothing on the word
// grammar against itself, and a difference in acceptance or analysis for each order-dependent choice of the word grammar
// reordered, with the default strings. Every choice whose order could matter is listed by whether it does, so a new one
// fails until it is sorted. `npm test` reorders three choices, and `npm run full-check` each listed one (its `word-diff`).
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import peggy from "peggy";

import { casesToRun } from "../../scripts/lib/every-case.js";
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

  type Located = GrammarNode & { location: { start: { offset: number }; end: { offset: number } } };

  /** The letters or marks that an alternative spells when it is nothing else, whatever its action. */
  const spellingOf = (node: GrammarNode): string | undefined =>
    node.type === "literal" ? node.value : ["action", "group", "labeled"].includes(node.type) ? spellingOf(node.expression!) : undefined;

  /** A part of a rule by what it is made of: the rules and marks it names, and only how many spellings a list has, so that a respelling renames nothing. */
  function textOf(node: GrammarNode): string {
    if (node.type === "choice") {
      const alternatives = node.alternatives!;
      return alternatives.every((alt) => spellingOf(alt) !== undefined) ? `${alternatives.length} spellings` : alternatives.map(textOf).join(" / ");
    }
    if (node.type === "rule_ref") return node.name!;
    if (node.type === "literal") return /\p{L}/u.test(node.value!) ? "letters" : `"${node.value}"`;
    if (node.type === "any") return ".";
    if (node.type === "class") return "class";
    const parts = [node.expression, ...(node.elements ?? []), node.delimiter].filter((part) => part !== undefined && part !== null);
    const text = parts.map((part) => (part.type === "choice" && !/^\d+ spellings$/.test(textOf(part)) ? `(${textOf(part)})` : textOf(part))).filter(Boolean).join(" ");
    return node.type === "simple_not" ? `!${text}` : node.type === "simple_and" ? `&${text}` : text;
  }

  /** Whether no two alternatives can both match at a place, since each is a spelling that starts no other: their order can't matter. */
  function neverBoth(choice: GrammarNode): boolean {
    const spellings = choice.alternatives!.map(spellingOf);
    return spellings.every((one, i) => one !== undefined && spellings.every((other, j) => i === j || !other?.startsWith(one)));
  }

  /** The choices whose order could matter, by a name that moves with them: the rule, the choice's own text, and which copy it is where a rule repeats one. */
  const choices = new Map<string, Located>();
  for (const rule of rules) {
    for (const choice of drawnChoices(rule.expression as unknown as GrammarNode)) {
      if (neverBoth(choice)) continue;
      const text = `${rule.name}: ${textOf(choice)}`;
      let copy = 1;
      while (choices.has(copy === 1 ? text : `${text} (copy ${copy})`)) copy++;
      choices.set(copy === 1 ? text : `${text} (copy ${copy})`, choice as Located);
    }
  }

  // Each of those choices, sorted by reversing it: whether a string of the comparison is then read otherwise.
  const ORDER_MATTERS = [
    `BracketedPayload: "[" SquareInner "]" / "(" RoundInner ")" / "<" !">" . ">" / "[" (OpaqueIsland / !"|]" .) "|" "]" / "(" (OpaqueIsland / !"|)" .) "|" ")" / "[" (OpaqueIsland / !"|)" .) "|" ")" / "(" (OpaqueIsland / !"|]" .) "|" "]"`,
    `SquareChar: OpaqueIsland / "[" SquareInner "]" / !"]" .`,
    `RoundChar: OpaqueIsland / "(" RoundInner ")" / !")" .`,
    "freeNumber: 7 spellings",
    "freeNumber: 7 spellings (copy 2)",
    "HookForm: 10 spellings",
    "PrefixedBody: tagWord / xWord / plainContent / hookCompound / hookedJoin / joinMarker",
    "tagWord: 10 spellings",
    "tagWord: 7 spellings",
    "xWord: RolePointer / RoleCompound / HookPrefix / ValueCompound / LateralCompound / AbilityCompound / NumericPrefix / OrdinaryCompound",
    "RoleCompound: 7 spellings",
    "HookPrefix: 7 spellings",
    "HookPrefixVowels: 10 spellings",
    "SeamVowel: 10 spellings",
    "ValueCompound: 10 spellings",
    "ValueCompound: 7 spellings",
    "LateralCompound: 7 spellings",
    "AbilityCompound: 7 spellings",
    "hookedJoin: 10 spellings",
    "joinMarker: 10 spellings",
    "joinMarker: 7 spellings",
    "joinMarker: 10 spellings (copy 2)",
    "joinMarker: 10 spellings (copy 3)",
    "plainContent: 7 spellings",
    "PlainRoot: ClusterRoot / ContentRoot",
    `citation: CitedCompound / numberCitation / WritingMarks "<" ForeignPayload ">" WordEnd / PlainRoot NounEnding PluralSuffix / hookCompound`,
    "CitedCompound: HookPrefix / ValueCompound / LateralCompound / AbilityCompound / NumericPrefix / OrdinaryCompound",
    "numberCitation: 7 spellings",
    "numberCitation: 7 spellings (copy 2)",
    `WritingNumberStem: WritingMarker WritingNumberBody / "_" "#" WritingNumberBody / "_" WritingCodeBody`,
    "WritingMarker: 6 spellings",
    `WritingCodeField: WritingMantissa !17 spellings / Digit "." (17 spellings / Digit) / (17 spellings / Digit)`,
    `WritingNumberBody: WritingDigitlessExp NumberBodyEnd / WritingDigitGroup "," WritingDigitlessExp NumberBodyEnd`,
    `WritingMantissa: Digit "." Digit / Digit "." / "." Digit / Digit`,
    "WritingPercent: 2 spellings",
    "WritingDigitlessExp: 4 spellings / letters Digit / letters / letters Digit / letters",
    "WritingDigitlessExp: 4 spellings",
    "SpeechNumberStem: !8 spellings letters !letters SpeechCodeBody / 8 spellings SpeechDigitGroups SpeechDigitlessTail",
    "SpeechNumberStem: 8 spellings",
    "SpeechCodeField: SpeechMantissa !SpeechCodeLetter / SpeechDigitSeq letters (SpeechCodeLetter / SpeechDigitSyllable) / (SpeechCodeLetter / SpeechDigitSyllable)",
    "SpeechDigitGroup: 2 spellings SpeechDigitSeq letters SpeechMantissa 2 spellings / 2 spellings SpeechDigitSeq 2 spellings / SpeechMantissa 2 spellings",
    "SpeechMantissa: SpeechDigitSeq letters SpeechDigitSeq / letters SpeechDigitSeq / SpeechDigitSeq",
    "PoslessNumberStem: !8 spellings letters !letters SpeechCodeBody / 8 spellings SpeechDigitGroups SpeechDigitlessTail",
    "PoslessNumberStem: 8 spellings",
    "RolePrefix: letters letters / 10 spellings",
    "NounEnding: letters / 7 spellings",
    "NounEnding: 7 spellings",
  ];
  const ORDER_FREE = [
    `BracketedPayload: OpaqueIsland / !"|]" .`,
    `BracketedPayload: OpaqueIsland / !"|)" .`,
    `BracketedPayload: OpaqueIsland / !"|)" . (copy 2)`,
    `BracketedPayload: OpaqueIsland / !"|]" . (copy 2)`,
    "Word: writingSpan / freeNumber / hook / prefixedWord / citation",
    "writingSpan: letters letters WritingMarks BracketedPayload WordEnd / RolePrefix WritingMarks BracketedPayload WordEnd",
    "freeNumber: RolePrefix 3 spellings WritingNumberStem 7 spellings PluralSuffix / RolePrefix 3 spellings SpeechNumberStem 7 spellings PluralSuffix WordEnd",
    "prefixedWord: letters letters PrefixedBody / letters letters PrefixedBody / letters sayWord / 10 spellings PrefixedBody",
    "HookedJoinHook: GeneratedHookedJoinHook &letters / HookPrefixVowels 2 spellings",
    "joinMarker: 4 spellings 4 spellings WordEnd / 10 spellings 7 spellings PluralSuffix WordEnd / 10 spellings letters WordEnd / 10 spellings letters WordEnd",
    `plainContent: "<" ForeignPayload ">" 7 spellings / PlainRoot NounEnding PluralSuffix`,
    "numberCitation: 3 spellings WritingNumberStem 7 spellings PluralSuffix WordEnd / SpeechNumberStem 7 spellings PluralSuffix WordEnd",
    "WritingCodeField: 17 spellings / Digit",
    "WritingCodeField: 17 spellings / Digit (copy 2)",
    "WritingDigitGroup: WritingMantissa WritingExponent WritingPercent / WritingExponent WritingPercent / WritingPercent",
    "WritingExponent: letters Digit / letters Digit",
    "SpeechCodeField: SpeechCodeLetter / SpeechDigitSyllable",
    "SpeechCodeField: SpeechCodeLetter / SpeechDigitSyllable (copy 2)",
    `SpeechCodeLetter: 13 spellings / "'" 4 spellings`,
    "probe_prefixedX: letters letters xWord EOF / letters letters xWord EOF / 10 spellings xWord EOF",
    "probe_prefixedPlain: letters letters plainContent EOF / letters letters plainContent EOF / 10 spellings plainContent EOF",
    "probe_prefixedJoin: letters letters joinMarker EOF / 10 spellings joinMarker EOF",
    "HookCompoundCite: Vowel / Onset",
    "GeneratedHookedJoinHook: 30 spellings",
  ];

  it("has each choice whose order could matter sorted, by whether it does", () => {
    const sorted = [...ORDER_MATTERS, ...ORDER_FREE];
    const how = "put it in ORDER_MATTERS, run `TEST_EVERY_CASE=1 npm test -- src/forms/word-diff.test.ts`, and move it to ORDER_FREE if its case fails";
    assert.deepEqual([...choices.keys()].filter((name) => !sorted.includes(name)), [], `a new or changed choice: ${how}`);
    assert.deepEqual(sorted.filter((name, i) => !choices.has(name) || sorted.indexOf(name) !== i), [], "a choice the grammar no longer has, or one listed twice");
  });

  /** `source` with a choice in reverse. */
  function reversed(choice: Located): string {
    const spans = (choice.alternatives as Located[]).map((alt) => source.slice(alt.location.start.offset, alt.location.end.offset));
    return `${source.slice(0, choice.location.start.offset)}${spans.reverse().join("\n  / ")}${source.slice(choice.location.end.offset)}`;
  }

  // The choices `npm test` reverses; the full check reverses every one of the two lists.
  const KEPT = {
    "NounEnding: letters / 7 spellings": "a choice in the spoken letters",
    [`WritingNumberStem: WritingMarker WritingNumberBody / "_" "#" WritingNumberBody / "_" WritingCodeBody`]: "a choice in the written numbers",
    "PlainRoot: ClusterRoot / ContentRoot": "the order of the two kinds of root, which only long words tell apart",
  };
  for (const name of casesToRun([...ORDER_MATTERS, ...ORDER_FREE], (one) => one, KEPT)) {
    const matters = ORDER_MATTERS.includes(name);
    it(`reads ${matters ? "a string otherwise" : "every string the same"} with the choice reversed in ${name}`, () => {
      const choice = choices.get(name);
      assert.ok(choice, `the word grammar has no choice ${name}`);
      assert.equal(diffWordGrammars(source, reversed(choice), { rejections: false, limit: 1 }).differences.length, matters ? 1 : 0);
    });
  }
});
