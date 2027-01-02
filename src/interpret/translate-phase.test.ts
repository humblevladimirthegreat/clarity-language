import assert from "node:assert/strict";
import { before, describe, it } from "node:test";

import { buildLog } from "./log.js";
import { readText } from "./read.js";
import { clashes, stands } from "./solve.js";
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
const leftKeys = (text: string) => tr(text).left.map((l) => `${l.reason} ${l.key}`);

describe("translate: the phase row (row 72, already-still-yet.md#stage-of-change)", () => {
  it("*already* and *still* claim the event, with the stage beside it", async () => {
    const t = tr(ab("zazozon havem vowurol."), ab("zazozon hawum vozuyel."));
    assert.deepEqual(t.left, []);
    assert.match(t.program, /^holds\(owuro\(z\(azozo\)\)\) :- on\("t:0\.0"\)\.$/m);
    assert.match(t.program, /^holds\(already\(owuro\(z\(azozo\)\)\)\) :- on\("t:0\.0"\)\.$/m);
    assert.match(t.program, /^holds\(ozuye\(z\(azozo\)\)\) :- on\("t:0\.1"\)\.$/m);
    assert.match(t.program, /^holds\(still\(ozuye\(z\(azozo\)\)\)\) :- on\("t:0\.1"\)\.$/m);
    // The fixture's questions of ph1 and ph2. A question with a stage word is asked inside that stage's term.
    assert.equal(await ask([ab("zazozon havem vowurol.")], ab("yel zazozon vowurol.")), "yes");
    assert.equal(await ask([ab("zazozon havem vowurol.")], ab("yel zazozon hawum vowurol.")), "unknown");
    assert.equal(await ask([ab("zazozon hawum vozuyel.")], ab("yel zazozon vozuyel.")), "yes");
    // What is so now has come, but may not have been so before; what is always so was.
    assert.equal(await ask([ab("zazozon vowurol.")], ab("yel zazozon havem vowurol.")), "yes");
    assert.equal(await ask([ab("zazozon vowurol.")], ab("yel zazozon havel vowurol.")), "unknown");
    assert.equal(await ask([ab("zazozon vowurol.")], ab("yel zazozon hawum vowurol.")), "unknown");
    assert.equal(await ask([ab("zazozon vowurol hual.")], ab("yel zazozon hawum vowurol.")), "yes");
  });

  it("the ending grades the stage as a mark beside its term (row 100)", async () => {
    assert.match(tr(ab("zazozon haver vowurol.")).program, /^holds\(already\(owuro\(z\(azozo\)\)\)\) :- on\("t:0\.0"\)\.$/m);
    assert.equal(await ask([ab("zazozon haver vowurol.")], ab("yel zazozon havel vowurol.")), "unknown");
    assert.equal(await ask([ab("zazozon haver vowurol.")], ab("yel zazozon havem vowurol.")), "yes");
  });

  it("*not yet* denies the event, with `notyet(T)` beside the denial", async () => {
    const t = tr(ab("zalazun thelom vudurul."));
    assert.deepEqual(t.left, []);
    assert.match(t.program, /^holds\(neg\(uduru\(z\(alazu\)\)\)\) :- on\("t:0\.0"\)\.$/m);
    assert.match(t.program, /^holds\(notyet\(uduru\(z\(alazu\)\)\)\) :- on\("t:0\.0"\)\.$/m);
    assert.doesNotMatch(t.program, /^holds\(uduru/m);
    // The fixture's questions of ph3.
    assert.equal(await ask([ab("zalazun thelom vudurul.")], ab("yel zalazun vudurul.")), "no");
    assert.equal(await ask([ab("zalazun thelom vudurul.")], ab("yel zalazun thelom vudurul.")), "yes");
    // The change has not come, so a claim that it has clashes with it.
    assert.deepEqual(await clashed(ab("zalazun vudurul."), ab("zalazun thelor vudurul.")), [["t:0.0", "t:0.1"]]);
  });

  it("*no longer* denies the event now, with `nolonger(T)` beside the denial", async () => {
    const text = ab("zazozon huvum vowurol el blohahal.");
    const t = tr(text);
    assert.deepEqual(t.left, []);
    assert.match(t.program, /^holds\(nolonger\(owuro\(.*\)\)\) :- on\("t:0\.0"\)\.$/m);
    assert.match(t.program, /^holds\(neg\(owuro\(.*\)\)\) :- on\("t:0\.0"\)\.$/m);
    assert.doesNotMatch(t.program, /^holds\(owuro/m);
    // The fixture's questions of ph4.
    assert.equal(await ask([text], ab("yel zazozon vowurol el blohahal.")), "no");
    assert.equal(await ask([text], ab("yel zazozon huvum vowurol el blohahal.")), "yes");
    assert.equal(await ask([text], ab("yel zazozon vowurol.")), "unknown");
    assert.equal(await ask([ab("zazozon vowurol.")], ab("yel zazozon huvum vowurol.")), "no");
    assert.equal(await ask([ab("zazozon vowurol vul.")], ab("yel zazozon huvum vowurol.")), "unknown");
  });

  it("*no longer* ends a claim of an earlier turn and does not clash with it", async () => {
    for (const before of [ab("zazozon vowurol."), ab("zazozon hawum vowurol."), ab("zazozon havem vowurol."), ab("zazozon hual vowurol helam."), ab("zazozon vowurol el blohahal.")]) {
      const log = [before, ab("zazozon huvul vowurol.")];
      assert.deepEqual(await clashed(...log), [], before);
      assert.equal(await ask(log, ab("yel zazozon vowurol.")), "no", before);
      assert.deepEqual((await stands(logOf(...log), { lexicon: tables })).stands.map((r) => r.label), ["in", "in"], before);
    }
    // In one turn, or said again later, the claim is about the same now; and a denial it clashed with still does.
    assert.deepEqual(await clashed(ab("zazozon vowurol. zazozon huvum vowurol.")), [["t:0.0", "t:0.1"]]);
    assert.deepEqual(await clashed(ab("zazozon huvum vowurol."), ab("zazozon vowurol.")), [["t:0.0", "t:0.1"]]);
    assert.deepEqual(await clashed(ab("zazozon vowurol vul."), ab("zazozon vowurol."), ab("zazozon huvum vowurol.")), [["t:0.0", "t:0.1"]]);
    assert.deepEqual(await clashed(ab("zazozon vowurol."), ab("zazozon huvum vowurol."), ab("zazozon vowurol vul.")), []);
  });

  it("*never* leaves nothing to stop", async () => {
    assert.equal(await ask([ab("zazozon hal vowurol.")], ab("yel zazozon huvum vowurol.")), "no");
    assert.equal(await ask([ab("zazozon huvum vowurol.")], ab("yel zazozon hal vowurol.")), "no");
  });

  it("on `/w/` the stage grades one adjective, which then says the adjective only when it still or already holds", async () => {
    const still = ab("zazozon dogozel wawum guzemel vayebel.");
    const gone = ab("zazozon dogozel wuvum guzemel vayebel.");
    const t = tr(still, gone);
    assert.deepEqual(t.left, []);
    assert.match(t.program, ab(/dt\("slot:adj",still\("guzemel"\)\)/, "guzemel"));
    assert.match(t.program, ab(/dt\("slot:adj",nolonger\("guzemel"\)\)/, "guzemel"));
    // The fixture's questions of ph5 and ph6.
    assert.equal(await ask([still], ab("yel zazozon dogozel guzemel vayebel.")), "yes");
    assert.equal(await ask([gone], ab("yel zazozon dogozel guzemel vayebel.")), "unknown");
    assert.equal(await ask([gone], ab("yel zazozon dogozel wuvum guzemel vayebel.")), "yes");
    assert.equal(await ask([gone], ab("yel zazozon dogozel vayebel.")), "yes");
    // A named thing's adjective is its property only while it holds.
    assert.match(tr(ab("zazozon dalazun wawum guzemel vayebel.")).program, /^holds\(isa\(alazu,uzeme\)\)/m);
    assert.doesNotMatch(tr(ab("zazozon dalazun welom guzemel vayebel.")).program, /isa\(alazu,uzeme\)/);
  });

  it("a channel of your own over the word goes to the notes", async () => {
    const t = tr(ab("zalazun thugem hawum vehohel."));
    assert.deepEqual(t.left, []);
    assert.deepEqual(t.notes.map((n) => n.frame.key), ["overlay:evidential:stance"]);
    assert.match(t.program, /^holds\(still\(ehohe\(z\(alazu\)\)\)\) :- on\("t:0\.0"\)\.$/m);
  });

  it("beside any other frame the word has no row, but *no longer* over a say word (row 6)", () => {
    assert.deepEqual(leftKeys(ab("zalazun thomam thelom vudurul.")), ["noRow overlay:phasal:stance"]);
    assert.deepEqual(leftKeys(ab("zazozon theyomalazun hawum vowurol.")), ["noRow overlay:phasal:adverb"]);
    assert.deepEqual(leftKeys(ab("zazozon havem vazuvol har.")), ["noRow overlay:phasal:adverb"]);
    assert.deepEqual(leftKeys(ab("zazozon havem vazuvol hal.")), ["noRow overlay:phasal:adverb"]);
    // On `/w/` before a verbless claim's predicate the word would cover the claim, which the `/h/` word says.
    assert.deepEqual(leftKeys(ab("zazozon wuvum guzemel hanurul.")), ["noRow overlay:phasal:nextDescriber"]);
    assert.deepEqual(leftKeys(ab("zazozon huvum guzemel.")), []);
    assert.deepEqual(leftKeys(ab("zazozon huvum hwuvam vowurol.")), []);
  });
});
