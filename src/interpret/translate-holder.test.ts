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

describe("translate: an intention, yours or a holder's (rows 56 and 57, intention.md#plan, holder.md#holder-plans-and-motives)", () => {
  it("yours: `W(T)`, no act claimed", async () => {
    for (const [text, w] of [["zazozon thagom vowurol.", "plan"], ["zazozon thalom vowurol.", "want"], ["zazozon thogel vowurol.", "decision"]] as const) {
      const t = translate(logOf(text), { lexicon: tables });
      assert.deepEqual(t.left, [], text);
      assert.match(t.program, new RegExp(`^holds\\(${w}\\(owuro\\(z\\(azozo\\)\\)\\)\\) :- on\\("t:0\\.0"\\)\\.$`, "m"), text);
      assert.doesNotMatch(t.program, /^holds\(owuro/m);
      assert.equal(await ask([text], "zazozon vowurol."), "unknown", text);
      assert.equal(await ask([text], text), "yes", text);
    }
    assert.equal(await ask(["zazozon thagom vowurol."], "zazozon theyomazozon thagom vowurol."), "unknown");
  });

  it("a holder's: `W(H, T)` with the seam word's `via`, neither the act nor your intention", async () => {
    for (const [text, w, h] of [["zazozon thebamazozon thagom vowurol.", "plan", "azozo"], ["zazozon theyomalazun thagom vowurol.", "plan", "alazu"], ["zazozon theyomalazun thalom vowurol.", "want", "alazu"], ["zazozon theyomazozon thogel vowurol.", "decision", "azozo"]] as const) {
      const t = translate(logOf(text), { lexicon: tables });
      assert.deepEqual(t.left, [], text);
      assert.match(t.program, new RegExp(`^holds\\(${w}\\(${h},owuro\\(z\\(azozo\\)\\)\\)\\) :- on\\("t:0\\.0"\\)\\.$`, "m"), text);
      assert.match(t.program, /^via\("t:0\.0",[a-z]+\) :- on\("t:0\.0"\)\.$/m);
      assert.doesNotMatch(t.program, new RegExp(`^holds\\(${w}\\(owuro`, "m"));
      assert.equal(await ask([text], "zazozon vowurol."), "unknown", text);
      assert.equal(await ask([text], text), "yes", text);
    }
  });

  it("stacked, under MAY as the seam word, or on a list claim, it stays left", () => {
    for (const text of ["zuwen thalol thagom vowurol.", "zazozon thomamazozon thagom vowurol.", "zazozon zalazun zal thagom vowurol."]) {
      assert.equal(translate(logOf(text), { lexicon: tables }).left.length, 1, text);
    }
  });
});
