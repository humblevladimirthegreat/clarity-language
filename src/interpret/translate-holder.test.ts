import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, it } from "node:test";

import { createClassifyTables } from "../parse/classify.js";
import { buildLog } from "./log.js";
import { readText } from "./read.js";
import { follows } from "./solve.js";
import { translate } from "./translate.js";

const rootDir = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const tables = createClassifyTables(
  readFileSync(join(rootDir, "data", "lexicon-published.csv"), "utf8"),
  readFileSync(join(rootDir, "data", "lexicon-overlays.csv"), "utf8"),
  readFileSync(join(rootDir, "data", "lexicon-compounds.csv"), "utf8"),
  readFileSync(join(rootDir, "data", "word-slots.csv"), "utf8"),
);
const logOf = (...texts: string[]) => buildLog(texts.map((text, at) => ({ speaker: "a", at, text })), tables);
const ask = async (texts: string[], question: string) => (await follows(logOf(...texts), readText(question, tables)[0]!, { lexicon: tables })).verdict;
const notes = (text: string) => translate(logOf(text), { lexicon: tables }).notes.map((n) => n.frame.key);

describe("translate: another channel inside a holder's view (row 53, holder.md#what-the-holder-covers)", () => {
  it("the view and the seam word's `via`, the other channel in the notes", async () => {
    const t = translate(logOf("zalazun theyomazozon thugem vudurul."), { lexicon: tables });
    assert.deepEqual(t.left, []);
    assert.match(t.program, /^holds\(view\(azozo,uduru\(z\(alazu\)\)\)\) :- on\("t:0\.0"\)\.$/m);
    assert.match(t.program, /^via\("t:0\.0",clues\) :- on\("t:0\.0"\)\.$/m);
    assert.doesNotMatch(t.program, /^holds\(uduru/m);
    assert.deepEqual(notes("zalazun theyomazozon thugem vudurul."), ["overlay:evidential:th"]);
    assert.equal(await ask(["zalazun theyomazozon thugem vudurul."], "zalazun theyomazozon vudurul."), "yes");
    assert.equal(await ask(["zalazun theyomazozon thugem vudurul."], "zalazun vudurul."), "unknown");
  });

  it("MAY as the seam word over another channel, or a stance number beside it, stays left", () => {
    assert.equal(translate(logOf("zalazun thomamazozon thugem vudurul."), { lexicon: tables }).left[0]?.key, "overlay:evidential:th");
    assert.equal(translate(logOf("zalazun theyomazozon thebam throgel vudurul."), { lexicon: tables }).left.length, 1);
  });
});

describe("translate: an attitude or speech manner (rows 54 and 55, feelings.md#speaker-attitude, speech-manner.md#speech-manner)", () => {
  it("on your claim: row 1, the attitude in the notes", async () => {
    for (const text of ["zazozon theguyom vowurol.", "thagebem zazozon vowurol."]) {
      const t = translate(logOf(text), { lexicon: tables });
      assert.deepEqual(t.left, []);
      assert.match(t.program, /^holds\(owuro\(z\(azozo\)\)\) :- on\("t:0\.0"\)\.$/m);
      assert.deepEqual(notes(text), ["slot:th"]);
      assert.equal(await ask([text], "zazozon vowurol."), "yes");
    }
  });

  it("over a holder, in either word order: the holder's view, your attitude in the notes", async () => {
    for (const text of ["zalazun theguyom theyomazozon vudurul.", "zalazun theyomazozon theguyom vudurul."]) {
      const t = translate(logOf(text), { lexicon: tables });
      assert.deepEqual(t.left, []);
      assert.match(t.program, /^holds\(view\(azozo,uduru\(z\(alazu\)\)\)\) :- on\("t:0\.0"\)\.$/m);
      assert.deepEqual(notes(text), ["slot:th"]);
      assert.equal(await ask([text], "zalazun theyomazozon vudurul."), "yes");
      assert.equal(await ask([text], "zalazun vudurul."), "unknown");
    }
  });

  it("beside another frame, or another channel under a holder, it stays left", () => {
    for (const text of ["zalazun theguyom thomam vudurul.", "zalazun theguyom theyomazozon thugem vudurul."]) {
      assert.equal(translate(logOf(text), { lexicon: tables }).left[0]?.key, "slot:th", text);
    }
  });
});
