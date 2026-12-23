import assert from "node:assert/strict";
import { before, describe, it } from "node:test";

import { buildLog } from "./log.js";
import { readText } from "./read.js";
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
/** The program's `holds` rules of the last reading, `t:0.<at>`: each head and body as written. */
const rules = (program: string, at: number) => [...program.matchAll(new RegExp(`^holds\\((.*)\\) :- (.*), on\\("t:0\\.${at}"\\)\\.$`, "gm"))].map((m) => `${m[1]} :- ${m[2]}`);
/** The left-out keys of a translation. */
const left = (...texts: string[]) => tr(...texts).left.map((l) => `${l.reason} ${l.key ?? l.construction}`);

const CATS = ["zazozon gogozel.", "zalazun gogozel.", "zahelan godozel."];

describe("translate: a closed `zual` with leftovers or no kind (rows 8 and 88, joins.md#everything-ua)", () => {
  it("*every K but X* is row 8 with each leftover an exception (universals-domains.md#universals-domains-generics)", async () => {
    const text = "zazozon zual gogozel vezuvel.";
    const t = tr(...CATS, text);
    assert.deepEqual(t.left, []);
    assert.deepEqual(rules(t.program, 3), ["ezuve(z(X)) :- holds(isa(X,ogoze)), X!=azozo"]);
    assert.equal(await ask([...CATS, text], "zalazun vezuvel."), "yes");
    assert.equal(await ask([...CATS, text], "zazozon vezuvel."), "unknown");
    assert.equal(await ask([...CATS, text], "zahelan vezuvel."), "unknown");
  });

  it("*everything* and *everything but X* range over any kind the log puts a thing in (row 88, rank-joins.md#invert-u-stacks)", async () => {
    assert.deepEqual(rules(tr("zual vehohel.").program, 0), ["ehohe(z(X)) :- holds(isa(X,K))"]);
    assert.deepEqual(rules(tr("zalazun zazozon zual vezuvel.").program, 0), ["ezuve(z(X)) :- holds(isa(X,K)), X!=alazu, X!=azozo"]);
    assert.equal(await ask([...CATS, "zual vehohel."], "zahelan vehohel."), "yes");
    // A thing no fact puts in a kind is not one the situation names.
    assert.equal(await ask(["zual vehohel."], "zahelan vehohel."), "unknown");
    // A leftover through a resume pronoun is the one it resumes.
    const pronoun = [...CATS, "zazozon vowurol.", "zazozor zual vezuvel."];
    assert.equal(await ask(pronoun, "zahelan vezuvel."), "yes");
    assert.equal(await ask(pronoun, "zazozon vezuvel."), "unknown");
    // The head denied, as row 8's is.
    assert.equal(await ask([...CATS, "zazozon zual vezuvel vul."], "zalazun vezuvel vul."), "yes");
  });

  it("under a say word each member gets the say, and a say word first adds a whole term each set has its own (permission-consent.md#say-reach)", async () => {
    const file = "z<src/b.ts> gavonal.";
    for (const text of ["zazozon d<src/a.ts> dual varuyol hwuval.", "zazozon d<src/a.ts> dual gavonal varuyol hwuval.", "zazozon dual varuyol hwuval."]) {
      assert.deepEqual(tr(text).left, [], text);
      assert.equal(await ask([file, text], "zazozon d<src/b.ts> varuyol hwuval."), "yes", text);
    }
    assert.equal(await ask([file, "z<src/a.ts> gavonal.", "zazozon d<src/a.ts> dual varuyol hwuval."], "zazozon d<src/a.ts> varuyol hwuval."), "unknown");
    // The whole term, a rule with no body: no kind is `all`, the leftovers inside it.
    const whole = (text: string) => [...tr(text).program.matchAll(/^holds\((say\(.*every\(.*\))\) :- on\("t:0\.0"\)\.$/gm)].map((m) => m[1]);
    const sets = ["hwuval zazozon dual varuyol.", "hwuval zazozon d<src/a.ts> dual varuyol.", "hwuval zazozon d<src/a.ts> dual gavonal varuyol.", "hwuval zazozon dual gavonal varuyol."];
    assert.deepEqual(sets.map(whole), [
      ["say(rules,v,close,open,concrete,aruyo(z(azozo),d(every(all))))"],
      ['say(rules,v,close,open,concrete,aruyo(z(azozo),d(every(all,but(lit("src/a.ts"))))))'],
      ['say(rules,v,close,open,concrete,aruyo(z(azozo),d(every(avona,but(lit("src/a.ts"))))))'],
      ["say(rules,v,close,open,concrete,aruyo(z(azozo),d(every(avona))))"],
    ]);
  });

  it("leaves open `zuam`, a leftover no name or literal gives, a collective verb, nested leftovers and other frames on it with no row", () => {
    for (const text of [
      "zazozon zuam vezuvel.",
      "zuam vezuvel.",
      "zodozel zual vezuvel.",
      "zual vezuvelx.",
      "zazozon zalazun zal zahelan zual vezuvel.",
      "zazozon zual vezuvel thohem blarl zalazun guzemel.",
      "thevumayan zazozon zual vezuvel.",
    ]) {
      assert.deepEqual(left(text), ["noRow joinSeries:everythingBut"], text);
    }
  });
});

describe("translate: a closed `zual` bounded by a role compound (row 89, universals-domains.md#kind-domains)", () => {
  it("covers the undergoers of the event whose doer is the `bl-` word, `C[X]` written as the plain claim is", async () => {
    assert.deepEqual(rules(tr("zual gwedanam bluwen vezuvel.").program, 0), ['ezuve(z(X)) :- holds(ana(z(sp("a")),d(X)))']);
    assert.deepEqual(rules(tr("zazozon zual gwedanam bluwen vezuvel.").program, 0), ['ezuve(z(X)) :- holds(ana(z(sp("a")),d(X))), X!=azozo']);
    const known = ["zuwen dahelan vanam.", "zuwen dazozon vanam."];
    assert.equal(await ask([...known, "zual gwedanam bluwen vezuvel."], "zahelan vezuvel."), "yes");
    assert.equal(await ask(["zual gwedanam bluwen vezuvel."], "zahelan vezuvel."), "unknown");
    assert.equal(await ask([...known, "zazozon zual gwedanam bluwen vezuvel."], "zazozon vezuvel."), "unknown");
    assert.equal(await ask([...known, "zual gwedanam bluwen vezuvel vul."], "zahelan vezuvel vul."), "yes");
  });

  it("reach `u` with no `bl-` word is *whoever* / *whatever*: the member alone on the compound's part (universals-domains.md#not-every)", async () => {
    assert.deepEqual(rules(tr("zual gwuzowurol vezuvel.").program, 0), ["ezuve(z(X)) :- holds(owuro(z(X)))"]);
    assert.deepEqual(rules(tr("zual gwudayebel vowurol.").program, 0), ["owuro(z(X)) :- holds(ayebe(d(X)))"]);
    assert.equal(await ask(["zazozon vowurol.", "zual gwuzowurol vezuvel."], "zazozon vezuvel."), "yes");
  });

  it("under a say word each member the event names gets the say, and a say word first adds the set's whole term", async () => {
    const facts = ["z<src> d<src/a.ts> vovonal.", "z<lib> d<lib/b.ts> vovonal."];
    const grant = "zazozon dual gwedovonal bl<src> varuyol hwuval.";
    assert.deepEqual(tr(grant).left, []);
    assert.equal(await ask([...facts, grant], "zazozon d<src/a.ts> varuyol hwuval."), "yes");
    assert.equal(await ask([...facts, grant], "zazozon d<lib/b.ts> varuyol hwuval."), "unknown");
    assert.equal(await ask([facts[0]!, "zazozon d<src/a.ts> dual gwedovonal bl<src> varuyol hwuval."], "zazozon d<src/a.ts> varuyol hwuval."), "unknown");
    const whole = (text: string) => [...tr(text).program.matchAll(/^holds\((say\(.*every\(.*\))\) :- on\("t:0\.0"\)\.$/gm)].map((m) => m[1]);
    assert.deepEqual(["hwuval zazozon dual gwedovonal bl<src> varuyol.", "hwuval zazozon d<src/a.ts> dual gwedovonal bl<src> varuyol."].map(whole), [
      ['say(rules,v,close,open,concrete,aruyo(z(azozo),d(every(set(d,ovona(z(lit("src"))))))))'],
      ['say(rules,v,close,open,concrete,aruyo(z(azozo),d(every(set(d,ovona(z(lit("src")))),but(lit("src/a.ts"))))))'],
    ]);
  });

  it("leaves other parts, reaches and joins with a role compound, and other frames on it, with no row", () => {
    for (const text of [
      "zual gwezanam blayan vezuvel.",
      "zual gwozeduyol vezuvel.",
      "zuam gwedanam blayan vezuvel.",
      "zual gwedanam blayan zul vezuvel.",
      "zual gwedanam vezuvel.",
      "zual gwudanam blayan vezuvel.",
      "zual gwubezuyol vezuvel.",
      "zual gwedanam blayan vezuvel thohem guzemel.",
    ]) {
      assert.deepEqual(left(text), ["noRow joinSeries:everythingBut"], text);
    }
  });
});
