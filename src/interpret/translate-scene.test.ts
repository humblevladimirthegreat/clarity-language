import assert from "node:assert/strict";
import { before, describe, it } from "node:test";

import { buildLog, readQuestion } from "./log.js";
import { readText } from "./read.js";
import { follows } from "./solve-questions.js";
import { translate } from "./translate.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { warmSolver } from "./solve-warm.js";
import { ab } from "../ageben-marks.js";

// The solver's start, once per shard: setup, not the first test's time (solve-warm.ts).
before(warmSolver);

const tables = loadDefaultTables();
const logOf = (...texts: string[]) => buildLog(texts.map((text, at) => ({ speaker: "a", at, text })), tables);
const tr = (...texts: string[]) => translate(logOf(...texts), { lexicon: tables });
const ask = async (texts: string[], question: string) => (await follows(logOf(...texts), readText(question, tables)[0]!, { lexicon: tables })).verdict;

describe("translate: a holder's view of an imagined scene (row 70, notional.md#follow-up-endings-notional)", () => {
  it("the holder's view covers the scene, in either text order", async () => {
    for (const text of [ab("zalazun theyomazozon theyum vudurul."), ab("zalazun theyum theyomazozon vudurul.")]) {
      const t = tr(text);
      assert.deepEqual(t.left, [], text);
      assert.match(t.program, /^holds\(view\(azozo,view\(notional\("t:0\.0"\),uduru\(z\(alazu\)\)\)\)\) :- on\("t:0\.0"\)\.$/m, text);
      assert.match(t.program, /^via\("t:0\.0",clues\) :- on\("t:0\.0"\)\.$/m, text);
      // Neither your claim, nor what Azozon thinks happened, nor a scene of your own.
      assert.equal(await ask([text], ab("yel zalazun vudurul.")), "unknown", text);
      assert.equal(await ask([text], ab("yel zalazun theyomazozon vudurul.")), "unknown", text);
      assert.equal(await ask([text], ab("yel zalazun theyum vudurul.")), "unknown", text);
    }
  });

  it("a later bare sentence carries the holder and the scene together", async () => {
    const t = tr(ab("zalazun theyomazozon theyum vudurul. zahelan vowurol."));
    assert.deepEqual(t.left, []);
    assert.match(t.program, /^holds\(view\(azozo,view\(notional\("t:0\.0"\),owuro\(z\(ahela\)\)\)\)\) :- on\("t:0\.1"\)\.$/m);
    assert.equal(await ask([ab("zalazun theyomazozon theyum vudurul. zahelan vowurol.")], ab("yel zahelan vowurol.")), "unknown");
  });

  it("another holder's scene, and a scene with no holder, never meet it", async () => {
    assert.equal(await ask([ab("zalazun theyomazozon theyum vudurul.")], ab("yel zalazun theyomalazun theyum vudurul.")), "unknown");
    assert.equal(await ask([ab("zalazun theyum vudurul.")], ab("yel zalazun theyomazozon theyum vudurul.")), "unknown");
  });

  it(ab("a question with no question word enters the scene as one with `yel` does"), async () => {
    const asked = async (text: string, question: string) => {
      const log = logOf(text);
      return (await follows(log, readQuestion(log, question, tables)[0]!, { lexicon: tables })).verdict;
    };
    for (const yel of ["", ab("yel ")]) {
      assert.equal(await asked(ab("zalazun theyum vudurul."), ab(`${yel}zalazun theyum vudurul.`)), "yes");
      assert.equal(await asked(ab("zalazun theyum vudurul."), ab(`${yel}zahelan theyum vudurul.`)), "unknown");
      assert.equal(await asked(ab("zalazun vudurul."), ab(`${yel}zalazun theyum vudurul.`)), "unknown");
      assert.equal(await asked(ab("zalazun theyomazozon theyum vudurul."), ab(`${yel}zalazun theyomazozon theyum vudurul.`)), "yes");
      assert.equal(await asked(ab("zalazun theyomazozon theyum vudurul."), ab(`${yel}zalazun theyum vudurul.`)), "unknown");
    }
  });

  it("MAY as the seam word, or another frame beside the two, stays left", () => {
    const left = (text: string) => tr(text).left.map((l) => l.reason);
    assert.deepEqual(left(ab("zalazun thomamazozon theyum vudurul.")), ["noRow"]);
    assert.deepEqual(left(ab("zalazun theyomazozon theyum hual vudurul.")), ["noRow"]);
    assert.deepEqual(left(ab("zalazun theyomazozon theyum thomam vudurul.")), ["noRow"]);
  });
});
