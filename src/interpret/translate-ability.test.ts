import assert from "node:assert/strict";
import { before, describe, it } from "node:test";

import { buildLog } from "./log.js";
import { readText } from "./read.js";
import { clashes } from "./solve.js";
import { follows } from "./solve-questions.js";
import { translate } from "./translate.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { warmSolver } from "./solve-warm.js";

// The solver's start, once per shard: setup, not the first test's time (solve-warm.ts).
before(warmSolver);

const tables = loadDefaultTables();
const logOf = (...texts: string[]) => buildLog(texts.map((text, at) => ({ speaker: "a", at, text })), tables);
const tr = (...texts: string[]) => translate(logOf(...texts), { lexicon: tables });
const ask = async (texts: string[], question: string) => (await follows(logOf(...texts), readText(question, tables)[0]!, { lexicon: tables })).verdict;
const clashed = async (...texts: string[]) => (await clashes(logOf(...texts), { lexicon: tables })).clashes.map((c) => c.readings);

describe("translate: the ability row (row 61, can-and-cant.md#ability, #ability-fallback)", () => {
  it("a verbless `oda` on /h/ is about an activity it does not name", async () => {
    const t = tr("zazozon hodaxol.");
    assert.deepEqual(t.left, []);
    assert.match(t.program, /^holds\(able\(o,act\(unnamed\("t:0\.0"\),z\(azozo\)\)\)\) :- on\("t:0\.0"\)\.$/m);
    assert.equal(await ask(["zazozon hodaxol."], "zazozon vozuyexol."), "unknown");
    // It names no act, so no *can* clashes with it.
    assert.deepEqual(await clashed("zazozon hodaxul.", "zazozon vozuyexal."), []);
  });

  it("`oda` on /h/ with a verb is the same term as the vowel in the verb", async () => {
    const t = tr("zazozon hodaxol dodozel vowurol.");
    assert.deepEqual(t.left, []);
    assert.match(t.program, /^holds\(able\(o,owuro\(z\(azozo\),d\(odoze\)\)\)\) :- on\("t:0\.0"\)\.$/m);
    assert.equal(await ask(["zazozon hodaxol dodozel vowurol."], "zazozon dodozel vowuroxol."), "yes");
  });

  it("the vowel in the verb claims no act", async () => {
    const t = tr("zalazun vozuyexol.");
    assert.deepEqual(t.left, []);
    assert.match(t.program, /^holds\(able\(o,ozuye\(z\(alazu\)\)\)\) :- on\("t:0\.0"\)\.$/m);
    assert.doesNotMatch(t.program, /^holds\(ozuye/m);
    assert.equal(await ask(["zalazun vozuyexol."], "zalazun vozuyel."), "unknown");
    assert.equal(await ask(["zalazun vozuyexol."], "zalazun vozuyexal."), "unknown");
    // A resume keeps the vowel (`vowuroxar`).
    assert.equal(await ask(["zazozon vowuroxal. zalazun vowuroxar."], "zalazun vowuroxal."), "yes");
  });

  it("`oda` on /w/ grades the adjective's detail", async () => {
    const t = tr("zazozon dogozel wodaxam guzemel vayebel.");
    assert.deepEqual(t.left, []);
    assert.match(t.program, /^detail\(nm\("t:0\.0",d\),dt\("slot:adj",able\(a,"guzemel"\)\)\) :- on\("t:0\.0"\)\.$/m);
  });

  it("a stated act gives can", async () => {
    assert.equal(await ask(["zalazun vozuyel."], "zalazun vozuyexal."), "yes");
    assert.doesNotMatch(tr("zalazun vozuyel.").program, /abl\(/);
  });

  it("the clashes that hold at any time", async () => {
    for (const pair of [
      ["zalazun vozuyexal.", "zalazun vozuyexul."],
      ["zalazun vozuyexol.", "zalazun vozuyexul."],
      ["zalazun vozuyexel.", "zalazun vozuyexul."],
      ["zalazun vozuyexel.", "zalazun vozuyexal."],
      ["zalazun vozuyel.", "zalazun vozuyexul."],
    ]) {
      assert.deepEqual(await clashed(...pair), [["t:0.0", "t:0.1"]], pair.join(" "));
    }
  });

  it("no clash for can't-for-now against can, nor for-now or yet against a stated act", async () => {
    for (const pair of [
      ["zalazun vozuyexol.", "zalazun vozuyexal."],
      ["zalazun vozuyexol.", "zalazun vozuyel."],
      ["zalazun vozuyexel.", "zalazun vozuyel."],
    ]) {
      assert.deepEqual(await clashed(...pair), [], pair.join(" "));
    }
  });

  it("an ability beside another frame stays left", () => {
    assert.deepEqual(tr("zazozon thomam vozuyexal.").left.map((l) => l.key), ["xFamily:ability"]);
    assert.deepEqual(tr("zazozon thomam hodaxal dodozel vowurol.").left.map((l) => l.key), ["overlay:ability:h"]);
  });
});
