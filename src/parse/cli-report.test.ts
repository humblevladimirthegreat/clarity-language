import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { Letter, SlotTemplate } from "../grammar/types.js";
import { describeError, reportInput } from "./cli-report.js";
import { ConstructionError } from "./enforce.js";
import { loadDefaultTables } from "./default-tables.js";
import { SentenceParseError } from "./sentence-shapes.js";
import { describeShape, type WordShapeRow, withWordShapeRows } from "./word-shape-rows.js";

const plain = { checkAmbiguity: false, constructions: false, checkLexicon: false };

describe("reportInput", () => {
  const tables = loadDefaultTables();

  it("prints the input, then its morph gloss", () => {
    const report = reportInput("zahelan howar voguvol.", tables, plain);
    assert.deepEqual(report.lines, ["zahelan howar voguvol.", "  z-Ahelan | h-ATTEMPT-trial | v-climb"]);
    assert.equal(report.failed, false);
  });

  it("names the word a word-level error comes from, on one line", () => {
    const report = reportInput("zahelan howr voguvol.", tables, plain);
    assert.equal(report.lines.length, 2);
    assert.match(report.lines[1]!, /^ {2}ERROR word "howr": /);
    assert.equal(report.failed, true);
  });

  it("prints a construction error's rejection id only with rejections", () => {
    const flagged = reportInput("hanurul.", tables, { ...plain, rejections: true });
    assert.match(flagged.lines[1]!, /^ {2}ERROR \[shortReplyNoSentence\] hanurul: /);
    const bare = reportInput("hanurul.", tables, plain);
    assert.equal(bare.lines[1], flagged.lines[1]!.replace("[shortReplyNoSentence] ", ""));
    const word = reportInput("zahelan howr voguvol.", tables, { ...plain, rejections: true });
    assert.match(word.lines[1]!, /^ {2}ERROR word "howr": /);
    assert.ok(describeError(new ConstructionError("shortReplyNoSentence", "x"), { rejections: true }).startsWith("ERROR [shortReplyNoSentence] x: "));
  });

  it("lists an unlisted stem, and fails on it only with checkLexicon", () => {
    const loose = reportInput("zahelan vayebel dugugul.", tables, plain);
    assert.deepEqual(loose.lines.slice(1), ["  not in the lexicon: dugugul"]);
    assert.equal(loose.failed, false);
    assert.equal(reportInput("zahelan vayebel dugugul.", tables, { ...plain, checkLexicon: true }).failed, true);
  });

  it("adds a constructions line when asked", () => {
    const report = reportInput("zahelan howar voguvol.", tables, { ...plain, constructions: true });
    assert.match(report.lines.at(-1)!, /^ {2}constructions: .*overlay\.owar\.h/);
  });
});

/** Any word with PoS `letter` (fixture rows: no grammar row has a shape yet). */
function anyWord(letter: Letter): SlotTemplate {
  return {
    scope: "word",
    positions: [
      { name: "PoS", slot: { letters: [letter] }, min: 1, max: 1 },
      { name: "rest", rest: true, min: 1, max: 1 },
    ],
  };
}

const ROWS: WordShapeRow[] = [
  { id: "fixture.h", status: "open", note: "no reading yet", advice: "Write the hook in full.", wordShape: anyWord("h") },
  { id: "fixture.d", status: "closed", decision: "D-1", wordShape: anyWord("d") },
];

describe("a failed word's reservation row", () => {
  const tables = loadDefaultTables();

  it("gives the id and status, the note or the decision's anchor, and the advice", () => {
    assert.equal(describeShape(ROWS[0]!), "reserved shape fixture.h (open): no reading yet. Instead: Write the hook in full.");
    assert.equal(describeShape(ROWS[1]!), "reserved shape fixture.d (closed): design-decisions.md#D-1");
    assert.equal(describeShape({ id: "fixture.bare", note: "No reading yet.", advice: "Say it another way." }), "reserved shape fixture.bare: No reading yet. Instead: Say it another way.");
  });

  it("follows a word error, a lexicon miss and a sentence error, and says nothing with no hit", () => {
    withWordShapeRows(ROWS, () => {
      const word = reportInput("zahelan howr voguvol.", tables, plain);
      assert.match(word.lines[1]!, /^ {2}ERROR word "howr": .* — reserved shape fixture\.h \(open\): no reading yet\. Instead: Write the hook in full\.$/);
      const unknown = reportInput("zahelan vayebel dugugul.", tables, plain);
      assert.deepEqual(unknown.lines.slice(1), ["  not in the lexicon: dugugul — reserved shape fixture.d (closed): design-decisions.md#D-1"]);
      const sentence = new SentenceParseError("found `wan` after `zazozon` in document; expected EOF");
      sentence.shape = ROWS[1]!;
      assert.equal(describeError(sentence), "ERROR found `wan` after `zazozon` in document; expected EOF — reserved shape fixture.d (closed): design-decisions.md#D-1");
    });
    withWordShapeRows([], () => {
      assert.doesNotMatch(reportInput("zahelan howr voguvol.", tables, plain).lines[1]!, /reserved shape/);
      assert.deepEqual(reportInput("zahelan vayebel dugugul.", tables, plain).lines.slice(1), ["  not in the lexicon: dugugul"]);
    });
  });
});
