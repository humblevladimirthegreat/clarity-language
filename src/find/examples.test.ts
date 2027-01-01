import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { loadDefaultTables } from "../parse/default-tables.js";
import { SentenceParseError } from "../parse/sentence-shapes.js";
import { CURRENT_PARSER, isFindRejection, parseExample, type FindParser } from "./examples.js";
import { ab } from "../ageben-marks.js";

const tables = loadDefaultTables();
const SENTENCE = ab("zazozon vowurol bezahol.");

describe("parseExample", () => {
  it("reads a sentence the parser accepts", () => {
    const parsed = parseExample(SENTENCE, "sentence", tables);
    assert.ok(parsed!.words.length > 0);
  });

  it("gives null for a sentence the parser rejects", () => {
    const rejecting: FindParser = { ...CURRENT_PARSER, parse: () => { throw new SentenceParseError("no parse"); } };
    assert.equal(parseExample(SENTENCE, "sentence", tables, rejecting), null);
  });

  it("gives null for a rejection from an older parser bundle, known by its class name", () => {
    const old = new Error("no parse");
    old.name = "ConstructionError";
    const rejecting: FindParser = { ...CURRENT_PARSER, parse: () => { throw old; } };
    assert.equal(parseExample(SENTENCE, "sentence", tables, rejecting), null);
  });

  it("throws when the parse crashes instead of reading it as a span that does not parse", () => {
    const crashing: FindParser = { ...CURRENT_PARSER, parse: () => { throw new TypeError("parser bug"); } };
    assert.throws(() => parseExample(SENTENCE, "sentence", tables, crashing), /parser bug/);
  });

  it("throws when the reader crashes on a sentence that parsed", () => {
    const crashing: FindParser = { ...CURRENT_PARSER, read: () => { throw new TypeError("reader bug"); } };
    assert.throws(() => parseExample(SENTENCE, "sentence", tables, crashing), /reader bug/);
  });

  it("throws when the work after the parse crashes", () => {
    const crashing: FindParser = { ...CURRENT_PARSER, all: () => { throw new TypeError("allReadings bug"); } };
    assert.throws(() => parseExample(SENTENCE, "sentence", tables, crashing), /allReadings bug/);
  });

  it("gives null for a word the word grammar rejects", () => {
    assert.equal(parseExample("zzzq", "word", tables), null);
  });
});

describe("isFindRejection", () => {
  it("tells a parse rejection from a bug", () => {
    assert.equal(isFindRejection(new SentenceParseError("x")), true);
    assert.equal(isFindRejection(new TypeError("x")), false);
  });
});
