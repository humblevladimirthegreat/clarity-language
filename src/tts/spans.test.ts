// retie: skip
// Span expansion reads no lexicon: these words are arbitrary spellings, not roots.

import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { parseWord } from "../parse/word.js";
import { expandWritingSpan } from "./spans.js";
import { expandWordToTokens } from "./plan.js";

const tokens = (text: string) => expandWritingSpan(parseWord(text), expandWordToTokens);

describe("expandWritingSpan", () => {
  it("speaks a cite's words and nothing for the brackets or marks", () => {
    const words = [{ kind: "word", raw: "zudaval" }, { kind: "word", raw: "zogozel" }];
    assert.deepEqual([tokens("d[zudaval zogozel]"), tokens("d@[zudaval zogozel]"), tokens("d~[zudaval]")], [words, words, [words[0]]]);
  });

  it("skips a foreign interior and an opaque <…> interior as foreign", () => {
    assert.deepEqual([tokens("d[hi]"), tokens("d<sushi>")], [[{ kind: "skip", raw: "hi", reason: "foreign" }], [{ kind: "skip", raw: "sushi", reason: "foreign" }]]);
  });
});
