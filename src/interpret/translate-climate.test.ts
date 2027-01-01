import assert from "node:assert/strict";
import { before, describe, it } from "node:test";

import { buildLog } from "./log.js";
import { readText } from "./read.js";
import { clashes } from "./solve.js";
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
const clashed = async (...texts: string[]) => (await clashes(logOf(...texts), { lexicon: tables })).clashes.map((c) => c.readings);

describe("translate: the climate rows (rows 67 to 69, residue-and-former.md#residue, #former-climate)", () => {
  it("RESIDUE claims the event, and its outcome still in effect beside it", async () => {
    const t = tr(ab("zalazun haram vudurul."));
    assert.deepEqual(t.left, []);
    assert.match(t.program, /^holds\(uduru\(z\(alazu\)\)\) :- on\("t:0\.0"\)\.$/m);
    assert.match(t.program, /^holds\(residue\(uduru\(z\(alazu\)\)\)\) :- on\("t:0\.0"\)\.$/m);
    assert.equal(await ask([ab("zalazun haram vudurul.")], ab("yel zalazun vudurul.")), "yes");
    assert.equal(await ask([ab("zalazun haram vudurul.")], ab("yel zalazun haram vudurul.")), "yes");
    // Without the word, the sentence claims nothing left over; and RESIDUE is no FORMER.
    assert.equal(await ask([ab("zalazun vudurul.")], ab("yel zalazun haram vudurul.")), "unknown");
    assert.equal(await ask([ab("zalazun haram vudurul.")], ab("yel zalazun vudurul helam.")), "unknown");
  });

  it("a channel of your own over RESIDUE goes to the notes", async () => {
    const t = tr(ab("zalazun thevum haram vudurul."));
    assert.deepEqual(t.left, []);
    assert.deepEqual(t.notes.map((n) => n.frame.key), ["overlay:evidential:stance"]);
    assert.equal(await ask([ab("zalazun thevum haram vudurul.")], ab("yel zalazun vudurul.")), "yes");
    assert.equal(await ask([ab("zalazun thevum haram vudurul.")], ab("yel zalazun haram vudurul.")), "yes");
  });

  it("FORMER claims nothing for now", async () => {
    const t = tr(ab("zazozon vozuyel helam."));
    assert.deepEqual(t.left, []);
    assert.match(t.program, /^holds\(former\(ozuye\(z\(azozo\)\)\)\) :- on\("t:0\.0"\)\.$/m);
    assert.doesNotMatch(t.program, /^holds\(ozuye/m);
    assert.equal(await ask([ab("zazozon vozuyel helam.")], ab("yel zazozon vozuyel.")), "unknown");
    assert.equal(await ask([ab("zazozon vozuyel helam.")], ab("yel zazozon vozuyel helam.")), "yes");
  });

  it(ab("FORMER covers bare `hual` in either text order"), async () => {
    for (const text of [ab("zazozon hual vozuyel helam."), ab("zazozon helam hual vozuyel.")]) {
      const t = tr(text);
      assert.deepEqual(t.left, [], text);
      assert.match(t.program, /^holds\(former\(ozuye\(z\(azozo\)\)\)\) :- on\("t:0\.0"\)\.$/m, text);
      assert.match(t.program, /^always\(former\(ozuye\(z\(azozo\)\)\)\) :- on\("t:0\.0"\)\.$/m, text);
      assert.equal(await ask([text], ab("yel zazozon vozuyel.")), "unknown", text);
      assert.equal(await ask([text], ab("yel zazozon vozuyel helam.")), "yes", text);
    }
    // A pattern that used to hold does not clash with what is so now, but *never* is "no time, before or after".
    assert.deepEqual(await clashed(ab("zazozon hual vozuyel helam."), ab("zazozon vozuyel vul.")), []);
    assert.deepEqual(await clashed(ab("zazozon hual vozuyel helam."), ab("zazozon hal vozuyel.")), [["t:0.0", "t:0.1"]]);
    assert.equal(await ask([ab("zazozon hal vozuyel.")], ab("yel zazozon hual vozuyel helam.")), "no");
    assert.equal(await ask([ab("zazozon hual vozuyel helam.")], ab("yel zazozon hal vozuyel.")), "no");
    assert.equal(await ask([ab("zazozon vozuyel vul.")], ab("yel zazozon hual vozuyel helam.")), "unknown");
  });

  it(ab("a carried channel covers FORMER beside bare `hual` as it covers a plain claim (R4c-8)"), async () => {
    const texts = [ab("zalazun thevum vudurul."), ab("zazozon hual vozuyel helam.")];
    const t = tr(...texts);
    assert.deepEqual(t.left, []);
    assert.match(t.program, /^always\(former\(ozuye\(z\(azozo\)\)\)\) :- on\("t:0\.1"\)\.$/m);
    assert.equal(await ask(texts, ab("yel zazozon hual vozuyel helam.")), "yes");
    assert.equal(await ask(texts, ab("yel zazozon vozuyel.")), "unknown");
  });

  it("FORMER as a bar ranks the name against how it used to be", async () => {
    const t = tr(ab("zazozon helam zol guzemel."));
    assert.deepEqual(t.left, []);
    assert.match(t.program, /^holds\(more\(.*,azozo,former\(azozo\)\)\) :- on\("t:0\.0"\)\.$/m);
    assert.equal(await ask([ab("zazozon helam zol guzemel.")], ab("yel zazozon helam zol guzemel.")), "yes");
    assert.equal(await ask([ab("zazozon helam zol guzemel.")], ab("yel zazozon zol guzemel.")), "unknown");
    assert.equal(await ask([ab("zazozon helam zol guzemel.")], ab("yel zazozon zalazun zol guzemel.")), "unknown");
  });

  it("anything else beside the word stays left", () => {
    const left = (text: string) => tr(text).left.map((l) => l.key);
    assert.deepEqual(left(ab("zalazun thomam haram vudurul.")), ["overlay:residue:adverb"]);
    assert.deepEqual(left(ab("zalazun haram thevum vudurul.")), ["overlay:residue:adverb"]);
    assert.deepEqual(left(ab("zalazun theyomazozon haram vudurul.")), ["overlay:residue:adverb"]);
    assert.deepEqual(left(ab("zazozon vozuyexal helam.")), ["overlay:former_climate:adverb"]);
    assert.deepEqual(left(ab("zazozon hal vozuyel helam.")), ["overlay:former_climate:adverb"]);
    assert.deepEqual(left(ab("zalazun helam zuol gohedam.")), ["slot:bar"]);
    assert.deepEqual(left(ab("zazozon thubom zol guzemel.")), ["slot:bar"]);
  });
});
