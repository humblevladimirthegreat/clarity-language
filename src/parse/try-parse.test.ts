import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { ClassifyTables } from "./classify.js";
import { tryParse } from "./index.js";
import { UnknownWordError } from "./morph-gloss-tables.js";
import { tryParseWord, unlessRejected } from "./try-parse.js";

describe("tryParseWord", () => {
  it("returns the word when it parses", () => {
    assert.equal(tryParseWord("zazozon")?.raw, "zazozon");
  });

  it("returns undefined when the word grammar rejects it", () => {
    assert.equal(tryParseWord("d^<iPhone>"), undefined);
  });

  it("rethrows anything that is not a rejection", () => {
    assert.throws(() => tryParseWord(undefined as unknown as string), TypeError);
  });
});

describe("tryParse", () => {
  it("a bl- word that opens a sentence after another is a rejection, not a crash", () => {
    for (const before of ["yagayun.", "zahelan vowurol."]) assert.equal(tryParse(`${before} blarl zodozel vowurol.`), undefined, before);
  });

  it("returns the parse when the sentence parses", () => {
    assert.ok(tryParse("zazozon vuwalal."));
  });

  it("returns undefined on a sentence or construction rejection", () => {
    assert.equal(tryParse("thahum blarl zazozon vehohel."), undefined);
  });

  it("rethrows a crash inside the parse", () => {
    assert.throws(() => tryParse("zazozon vuwalal.", {} as ClassifyTables), TypeError);
  });
});

describe("unlessRejected", () => {
  it("counts an unknown word as a rejection", () => {
    assert.equal(unlessRejected(() => { throw new UnknownWordError("blarl"); }), undefined);
  });

  it("rethrows a plain Error", () => {
    assert.throws(() => unlessRejected(() => { throw new Error("bug"); }), /^Error: bug$/);
  });
});
