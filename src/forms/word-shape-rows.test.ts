// retie: skip
// The fixture rows test word shapes, not roots: no grammar row has a shape yet, so the rows are given whole.

import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { GRAMMAR_FILES } from "../grammar/index.js";
import type { GrammarFile, WordShape } from "../grammar/types.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { parseWithTables, shapeSentenceFailure } from "../parse/parse-core.js";
import { SentenceParseError } from "../parse/sentence-shapes.js";
import { unknownWordsWith } from "../parse/unknown-words.js";
import { ENDING, ROLE } from "../grammar/jobs.generated.js";
import { memberText } from "./set-jobs.js";
import { written } from "./test-spelling.js";
import { WordParseError } from "./word.js";
import { onEnding } from "./word-endings.js";
import { type WordShapeRow, wordShapeHit, wordShapeRowsOf, withWordShapeRows, withWordShapeRowsAsync } from "./word-shape-rows.js";

const tables = loadDefaultTables();

// The words with no reading, by the jobs of their letters: `written` respells only a word that parses, and by its roots.
const [g, v] = [memberText("form.roleLetter", ROLE.adjective), memberText("form.roleLetter", ROLE.verb)];
const [l, m] = [onEnding("", ENDING.concrete), onEnding("", ENDING.abstract)];
/** `geaxavuvul`: a hook prefix of two hook vowels. */
const TWO_VOWELS = `${g}eaxavuvu${l}`;
/** `analul`: a hook compound over the three-letter root `ana`; and `vanalul`, the same with a PoS letter. */
const SHORT_ROOT_CITED = `ana${l}u${l}`;
const SHORT_ROOT = `${v}${SHORT_ROOT_CITED}`;

/** A hook prefix with two hook vowels (`geaxavuvul`). */
const TWO_HOOK_VOWELS: WordShape = {
  parts: [
    { name: "PoS", set: "form.roleLetter", jobs: ["adjective", "subject", "object", "extraNoun", "adverb"] },
    { repeat: { name: "HOOK", set: "form.vowelSeries", jobs: ["open", "front", "back", "close"] }, min: 2, max: 2 },
    { name: "seam", set: "form.wordMark", jobs: ["compoundSeam", "approximateSeam"] },
    { name: "ROOT", root: true },
    { name: "ending", set: "parser.WORD_ENDING_CONSTRUCTIONS", jobs: ["concrete", "abstract", "named", "resume"] },
  ],
};

/** A hook compound over a three-letter root (`vanalul`). */
const THREE_LETTER_ROOT: WordShape = {
  parts: [{ name: "PoS", set: "form.roleLetter", jobs: ["verb"] }, { name: "ROOT", glyph: ["ana"] }, { name: "rest", rest: true }],
};

/** `w` + vowel + `n` (`wan`), by glyph: a made-up shape, which no trade moves. */
const W_JOIN: WordShape = {
  parts: [{ name: "w", glyph: ["w"] }, { name: "vowel", letters: "form.vowelSeries" }, { name: "n", glyph: ["n"] }],
};

const ROWS: WordShapeRow[] = [
  { id: "fixture.twoHookVowels", status: "open", note: "No reading yet.", wordShape: TWO_HOOK_VOWELS },
  { id: "fixture.threeLetterRoot", status: "closed", decision: "D-1", advice: "Write a longer root.", wordShape: THREE_LETTER_ROOT },
  { id: "fixture.wJoin", status: "closed", decision: "D-2", wordShape: W_JOIN },
];

/** The error `run` throws. */
function thrown(run: () => unknown): unknown {
  try {
    run();
  } catch (error) {
    return error;
  }
  assert.fail("expected a throw");
}

describe("wordShapeRowsOf", () => {
  it("takes the rows with a shape, in file order, with their hit fields", () => {
    const file = {
      wordRules: [{ id: "w.one", feature: "f", accept: [], reject: [], status: "open", note: "n", wordShape: W_JOIN }],
      constructions: [
        { id: "c.none", status: "closed", decision: "D-3" },
        { id: "c.two", status: "closed", decision: "D-4", advice: "a", wordShape: TWO_HOOK_VOWELS },
      ],
    } as unknown as GrammarFile;
    assert.deepEqual(
      wordShapeRowsOf([file]).map(({ wordShape: _, ...hit }) => hit),
      [
        { id: "w.one", status: "open", note: "n" },
        { id: "c.two", status: "closed", decision: "D-4", advice: "a" },
      ],
    );
  });
});

describe("wordShapeHit", () => {
  it("reports the first matching row, without its shape", () => {
    withWordShapeRows(ROWS, () => {
      assert.deepEqual(wordShapeHit(TWO_VOWELS), { id: "fixture.twoHookVowels", status: "open", note: "No reading yet." });
      assert.deepEqual(wordShapeHit(SHORT_ROOT), { id: "fixture.threeLetterRoot", status: "closed", decision: "D-1", advice: "Write a longer root." });
      assert.deepEqual(wordShapeHit("wan"), { id: "fixture.wJoin", status: "closed", decision: "D-2" });
      assert.equal(wordShapeHit(written("zazozon")), undefined);
    });
    const both: WordShapeRow[] = [{ id: "fixture.any", wordShape: { parts: [{ name: "all", rest: true }] } }, ...ROWS];
    withWordShapeRows(both, () => assert.equal(wordShapeHit("wan")?.id, "fixture.any"));
  });
  it("names the three-letter-root row for its cite form, which has no PoS letter", () => {
    assert.equal(wordShapeHit(SHORT_ROOT_CITED, { miss: true })?.id, "reserved.hookCompound.threeLetterRoot");
  });
  it("names the stacked-hook row for a three-letter root on a stacked hook, which is no word", () => {
    assert.deepEqual([`${v}aba${m}ue${l}`, `${v}aba${l}ue${l}`, `${v}aba${m}ao${l}`].map((text) => wordShapeHit(text)?.id), Array(3).fill("reserved.hookCompound.threeLetterRootStackedHook"));
    assert.equal(wordShapeHit(written("vowuroluel")), undefined);
  });
  it("answers a swap's rows inside it and the grammar's after it, never from the other's memo", () => {
    const grammarHit = (text: string) => withWordShapeRows(wordShapeRowsOf(GRAMMAR_FILES), () => wordShapeHit(text))?.id;
    withWordShapeRows(ROWS, () => assert.equal(wordShapeHit(TWO_VOWELS)?.id, "fixture.twoHookVowels"));
    const after = wordShapeHit(TWO_VOWELS)?.id;
    assert.notEqual(after, "fixture.twoHookVowels");
    assert.equal(after, grammarHit(TWO_VOWELS));
    const before = wordShapeHit(SHORT_ROOT)?.id;
    assert.notEqual(before, "fixture.threeLetterRoot");
    withWordShapeRows(ROWS, () => assert.equal(wordShapeHit(SHORT_ROOT)?.id, "fixture.threeLetterRoot"));
    assert.equal(wordShapeHit(SHORT_ROOT)?.id, before);
  });
  it("keeps an async run's rows swapped across an await, and restores the grammar's once it settles", async () => {
    const grammar = wordShapeHit(TWO_VOWELS)?.id;
    assert.notEqual(grammar, "fixture.twoHookVowels");
    const inside = withWordShapeRowsAsync(ROWS, async () => {
      await new Promise((resolve) => setTimeout(resolve, 0));
      return wordShapeHit(TWO_VOWELS)?.id;
    });
    assert.equal(await inside, "fixture.twoHookVowels");
    assert.equal(wordShapeHit(TWO_VOWELS)?.id, grammar);
  });
});

describe("attaching the hit where a word fails", () => {
  it("a WordParseError keeps its message and gains the row", () => {
    const bare = thrown(() => withWordShapeRows([], () => parseWithTables(`${TWO_VOWELS}.`, tables)));
    assert.ok(bare instanceof WordParseError);
    assert.equal(bare.shape, undefined);
    const error = thrown(() => withWordShapeRows(ROWS, () => parseWithTables(`${TWO_VOWELS}.`, tables)));
    assert.ok(error instanceof WordParseError);
    assert.equal(error.message, bare.message);
    assert.equal(error.shape?.id, "fixture.twoHookVowels");
  });
  it("an UnknownWord gains the row on a lexicon miss", () => {
    const result = parseWithTables(`${SHORT_ROOT}.`, tables);
    const plain = withWordShapeRows([], () => unknownWordsWith(result, tables));
    assert.deepEqual(plain.map((word) => word.raw), [SHORT_ROOT]);
    assert.equal("shape" in plain[0]!, false);
    const found = withWordShapeRows(ROWS, () => unknownWordsWith(result, tables));
    assert.deepEqual(found[0]?.shape, { id: "fixture.threeLetterRoot", status: "closed", decision: "D-1", advice: "Write a longer root." });
  });
  it("a wordShapeMiss row is laid over a lexicon miss only", () => {
    const flagged: WordShapeRow[] = [{ id: "fixture.missOnly", status: "closed", decision: "D-1", wordShape: THREE_LETTER_ROOT, wordShapeMiss: true }];
    const result = parseWithTables(`${SHORT_ROOT}.`, tables);
    const found = withWordShapeRows(flagged, () => unknownWordsWith(result, tables));
    assert.deepEqual(found[0]?.shape, { id: "fixture.missOnly", status: "closed", decision: "D-1" });
    withWordShapeRows(flagged, () => {
      assert.equal(wordShapeHit(SHORT_ROOT, { miss: true })?.id, "fixture.missOnly");
      assert.equal(wordShapeHit(SHORT_ROOT), undefined);
    });
    const error = thrown(() => withWordShapeRows(flagged, () => parseWithTables(`${v}anaaa${l}.`, tables)));
    assert.ok(error instanceof WordParseError);
    assert.equal(error.shape, undefined);
  });
  it("an -m word on a listed root with no abstract takes that rule's row alone, and a root no lexicon lists never does", () => {
    const shapes = (text: string) => unknownWordsWith(parseWithTables(text, tables), tables).map((word) => word.shape?.id);
    assert.deepEqual(shapes(written("ovemem.")), ["noAbstractSense"]);
    assert.deepEqual(shapes(written("zovemem vowurol.")), ["noAbstractSense"]);
    assert.deepEqual(shapes(written("zababaham vowurol.")), ["noAbstractSense"]);
    assert.deepEqual(shapes(written("zorubem vowurol.")), [undefined]);
    assert.deepEqual(shapes(`${SHORT_ROOT_CITED}.`), ["reserved.hookCompound.threeLetterRoot"]);
  });
  // No form built from slot values fails the sentence grammar with no id (slot-forms.test.ts), so the failure is built here.
  it("a SentenceParseError with no rejection id gains the row of its first shaped word", () => {
    const words = [written("zazozon"), "wan", written("vowurol")];
    const bare = new SentenceParseError("no parse");
    withWordShapeRows([], () => shapeSentenceFailure(bare, words));
    assert.equal(bare.shape, undefined);
    const error = new SentenceParseError("no parse");
    withWordShapeRows(ROWS, () => shapeSentenceFailure(error, words));
    assert.equal(error.shape?.id, "fixture.wJoin");
    const diagnosed = new SentenceParseError("no parse");
    diagnosed.shape = { id: "fixture.twoHookVowels", status: "open", note: "No reading yet." };
    withWordShapeRows(ROWS, () => shapeSentenceFailure(diagnosed, words));
    assert.equal(diagnosed.shape?.id, "fixture.twoHookVowels");
  });
});
