import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { WordShape } from "../grammar/types.js";
import { describeError, reportInput } from "./cli-report.js";
import { loadDefaultTables } from "./default-tables.js";
import { SentenceParseError } from "./sentence-shapes.js";
import { describeShape, type WordShapeRow, withWordShapeRows } from "../forms/word-shape-rows.js";
import { ab } from "../ageben-marks.js";

const plain = { checkAmbiguity: false, constructions: false, checkLexicon: false };
/** An error line up to its message, which the word grammar or the rejection's row words. */
const upToMessage = (line: string) => line.replace(/^( {2}ERROR [^:]*: ).*$/, "$1…");

describe("reportInput", () => {
  const tables = loadDefaultTables();

  it("prints the input, then its morph gloss", () => {
    const report = reportInput(ab("zahelan howar voguvol."), tables, plain);
    assert.deepEqual(report, { lines: [ab("zahelan howar voguvol."), ab("  z-Ahelan | h-ATTEMPT-trial | v-climb", "Ahelan")], failed: false });
  });

  it("names the word a word-level error comes from, on one line", () => {
    const report = reportInput(ab("zahelan howr voguvol.", "zahelan", "voguvol"), tables, plain);
    assert.deepEqual({ ...report, lines: report.lines.map(upToMessage) }, { lines: [ab("zahelan howr voguvol.", "zahelan", "voguvol"), '  ERROR word "howr": …'], failed: true });
  });

  it("prints a construction error's rejection id only with rejections", () => {
    const flagged = reportInput(ab("hanurul."), tables, { ...plain, rejections: true });
    const bare = reportInput(ab("hanurul."), tables, plain);
    assert.equal(bare.lines[1], flagged.lines[1]!.replace("[shortReplyNoSentence] ", ""));
    // A word error has no rejection id to print.
    const word = reportInput(ab("zahelan howr voguvol.", "zahelan", "voguvol"), tables, { ...plain, rejections: true });
    assert.deepEqual([flagged.lines[1]!, word.lines[1]!].map(upToMessage), [ab("  ERROR [shortReplyNoSentence] hanurul: …"), '  ERROR word "howr": …']);
  });

  it("lists an unlisted stem, and fails on it only with checkLexicon", () => {
    const loose = reportInput(ab("zahelan vayebel dugugul."), tables, plain);
    assert.deepEqual(loose, { lines: [ab("zahelan vayebel dugugul."), ab("  not in the lexicon: dugugul", "dugugul")], failed: false });
    assert.equal(reportInput(ab("zahelan vayebel dugugul."), tables, { ...plain, checkLexicon: true }).failed, true);
  });

  it("adds a constructions line when asked", () => {
    const report = reportInput(ab("zahelan howar voguvol."), tables, { ...plain, constructions: true });
    assert.match(report.lines.at(-1)!, /^ {2}constructions: .*overlay\.attemptTrial\.adverb/);
  });
});

/** Any word with PoS `letter` (fixture rows: no grammar row has a shape yet). */
function anyWord(letter: string): WordShape {
  return { parts: [{ name: "PoS", glyph: [letter] }, { name: "rest", rest: true }] };
}

const ROWS: WordShapeRow[] = [
  { id: "fixture.h", status: "open", note: "no reading yet", advice: "Write the hook in full.", wordShape: anyWord("h") },
  { id: "fixture.d", status: "closed", decision: "D-1", wordShape: anyWord("d") },
];

describe("a failed word's reservation row", () => {
  const tables = loadDefaultTables();

  it("gives the id and status, the note or the decision's anchor, and the advice", () => {
    assert.deepEqual([ROWS[0]!, ROWS[1]!, { id: "fixture.bare", note: "No reading yet.", advice: "Say it another way." }].map(describeShape), [
      "reserved shape fixture.h (open): no reading yet. Instead: Write the hook in full.",
      "reserved shape fixture.d (closed): design-decisions.md#D-1",
      "reserved shape fixture.bare: No reading yet. Instead: Say it another way.",
    ]);
  });

  it("follows a word error, a lexicon miss and a sentence error, and says nothing with no hit", () => {
    withWordShapeRows(ROWS, () => {
      const word = reportInput(ab("zahelan howr voguvol.", "zahelan", "voguvol"), tables, plain);
      assert.match(word.lines[1]!, /^ {2}ERROR word "howr": .* — reserved shape fixture\.h \(open\): no reading yet\. Instead: Write the hook in full\.$/);
      const unknown = reportInput(ab("zahelan vayebel dugugul."), tables, plain);
      assert.deepEqual(unknown.lines.slice(1), [ab("  not in the lexicon: dugugul — reserved shape fixture.d (closed): design-decisions.md#D-1", "dugugul")]);
      const sentence = new SentenceParseError(ab("found `wan` after `zazozon` in document; expected EOF"));
      sentence.shape = ROWS[1]!;
      assert.equal(describeError(sentence), ab("ERROR found `wan` after `zazozon` in document; expected EOF — reserved shape fixture.d (closed): design-decisions.md#D-1"));
    });
    withWordShapeRows([], () => {
      assert.doesNotMatch(reportInput(ab("zahelan howr voguvol.", "zahelan", "voguvol"), tables, plain).lines[1]!, /reserved shape/);
      assert.deepEqual(reportInput(ab("zahelan vayebel dugugul."), tables, plain).lines.slice(1), [ab("  not in the lexicon: dugugul", "dugugul")]);
    });
  });
});
