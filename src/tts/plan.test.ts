// retie: skip
// IPA fixtures: each spelling is arbitrary, and its IPA is derived from it, so a retie must not move one without the other.

import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { onEnding } from "../forms/word-endings.js";
import { ENDING } from "../grammar/jobs.generated.js";
import { previewPhonemes, previewSpeech, toSpeech } from "./plan.js";

/** The plan's tokens: a word's text, a boundary's `<tag>`, a skip's `skip:raw:reason`. */
function tokens(text: string): string[] {
  return previewSpeech(text).tokens.map((t) => (t.kind === "word" ? t.raw : t.kind === "boundary" ? `<${t.tag}>` : `skip:${t.raw}:${t.reason}`));
}

describe("previewSpeech", () => {
  it("passes through already speech-shaped words", () => {
    assert.deepEqual(tokens("zazozon vuwalal."), ["zazozon", "vuwalal", "<period>"]);
  });

  it("expands writing number shorthand to speech CV", () => {
    assert.deepEqual(previewSpeech("g+3").spoken, [onEnding("grage", ENDING.concrete)]);
  });

  it("expands a writing span through expandWritingSpan", () => {
    assert.deepEqual(previewSpeech("d[zudaval zogozel]").spoken, ["zudaval", "zogozel"]);
  });

  it("tags island edges without skipping them", () => {
    assert.deepEqual(tokens("{ zazozon vuwalal }"), ["<islandEnter>", "zazozon", "vuwalal", "<islandExit>"]);
  });

  it("adds question boundary", () => {
    assert.deepEqual(tokens("yol zazozon vuwalal?"), ["yol", "zazozon", "vuwalal", "<qmark>"]);
  });

  it("adds xContinue before discourse linker after period", () => {
    assert.deepEqual(tokens("zazozon vuwalal. xamalal zululon varunul."), ["zazozon", "vuwalal", "<period>", "<xContinue>", "xamalal", "zululon", "varunul", "<period>"]);
  });

  it("adds xContinue before clause join", () => {
    assert.deepEqual(tokens("zazozon vuwalal zululon varunul xan."), ["zazozon", "vuwalal", "zululon", "varunul", "<xContinue>", "xan", "<period>"]);
  });

  it("adds yTurn before polar second turn", () => {
    assert.deepEqual(tokens("zazozon vuwalal. yaol."), ["zazozon", "vuwalal", "<period>", "<yTurn>", "yaol", "<period>"]);
  });

  it("uses softM for soft force statement", () => {
    assert.deepEqual(tokens("yam zazozon vuwalal."), ["yam", "zazozon", "vuwalal", "<softM>"]);
  });

  it("keeps period for firm polar turn", () => {
    assert.deepEqual(tokens("yaol."), ["yaol", "<period>"]);
  });

  it("does not add yTurn after period before reviser", () => {
    assert.deepEqual(tokens("zazozon vuwalal. al zululon vuwalal."), ["zazozon", "vuwalal", "<period>", "al", "zululon", "vuwalal", "<period>"]);
  });

  it("skips unparsed tokens instead of throwing", () => {
    const plan = previewSpeech("zazozon zl.");
    assert.deepEqual([plan.spoken, plan.skipped], [["zazozon"], [{ kind: "skip", raw: "zl", reason: "error" }]]);
    assert.doesNotThrow(() => previewPhonemes("zl"));
  });
});

describe("previewPhonemes", () => {
  it("builds IPA for a plain clause", () => {
    const plan = previewPhonemes("zazozon gozulamum.");
    assert.deepEqual(
      [plan.words.map((w) => w.ipa), plan.ipaPhonemes],
      [["zä.zo̞.zo̞n", "ɡo̞.zʉ.lä.mʉm"], "zäzo̞zo̞n ɡo̞zʉlämʉm."],
    );
  });

  it("ends the phoneme stream with the question cue", () => {
    assert.equal(previewPhonemes("zazozon vuwalal?").ipaPhonemes, "zäzo̞zo̞n vʉwäläl?");
  });

  it("uses comma dip before discourse linker", () => {
    assert.equal(previewPhonemes("zazozon vuwalal. xamalal zululon varunul.").ipaPhonemes, "zäzo̞zo̞n vʉwäläl.,ʒämäläl zʉlʉlo̞n väɹʉnʉl.");
  });

  it("keeps word spaces inside islands without comma between words", () => {
    assert.equal(previewPhonemes("{ zazozon vuwalal }").ipaPhonemes, ",zäzo̞zo̞n vʉwäläl,");
  });
});

describe("toSpeech parse failures", () => {
  it("skips a word the word grammar rejects as an error", () => {
    const tokens = toSpeech([{ kind: "word", text: "zzzz", start: 0 }]);
    assert.deepEqual(tokens, [{ kind: "skip", raw: "zzzz", reason: "error" }]);
  });

  it("lets a parse error that is not a rejection propagate", () => {
    // A non-string word makes parseWord throw a TypeError, which is a bug, not a rejected word.
    assert.throws(() => toSpeech([{ kind: "word", text: 42 as unknown as string, start: 0 }]), TypeError);
  });
});
