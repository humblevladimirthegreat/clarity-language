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
    assert.match(t.program, /^holds\(able\(back,act\(unnamed\("t:0\.0"\),z\(azozo\)\)\)\) :- on\("t:0\.0"\)\.$/m);
    assert.equal(await ask(["zazozon hodaxol."], "zazozon vozuyexol."), "unknown");
    // It names no act, so no *can* clashes with it.
    assert.deepEqual(await clashed("zazozon hodaxul.", "zazozon vozuyexal."), []);
  });

  it("a resumed `oda` word is the same activity, still not named", () => {
    // can-and-cant.md#ability-fallback: with `-r` it resumes an earlier one by the ordinary resume, across turns and
    // through a resume of a resume, on /h/ and on /v/.
    const acts = (...texts: string[]) => [...tr(...texts).program.matchAll(/^holds\(able\(\w+,(act\(unnamed\("[^"]+"\),z\(\w+\)\))\)\) :- on/gm)].map((m) => m[1]);
    assert.deepEqual(acts("zazozon hodaxol.", "zalazun hodaxor.", "zahelan hodaxor."), ['act(unnamed("t:0.0"),z(azozo))', 'act(unnamed("t:0.0"),z(alazu))', 'act(unnamed("t:0.0"),z(ahela))']);
    assert.deepEqual(acts("zazozon vodaxol. zalazun vodaxor."), ['act(unnamed("t:0.0"),z(azozo))', 'act(unnamed("t:0.0"),z(alazu))']);
    // The ability vowel is part of the stem, so another vowel resumes nothing and is an activity of its own.
    assert.deepEqual(acts("zazozon hodaxol. zalazun hodaxar."), ['act(unnamed("t:0.0"),z(azozo))', 'act(unnamed("t:0.1"),z(alazu))']);
    // An antecedent that named its activity has no row yet.
    assert.deepEqual(tr("zazozon hodaxol dodozel vowurol. zalazun hodaxor.").left.map((l) => `${l.reading} ${l.reason} ${l.key}`), ["t:0.1 noRow overlay:ability:adverb"]);
  });

  it("`oda` on /h/ with a verb is the same term as the vowel in the verb", async () => {
    const t = tr("zazozon hodaxol dodozel vowurol.");
    assert.deepEqual(t.left, []);
    assert.match(t.program, /^holds\(able\(back,owuro\(z\(azozo\),d\(odoze\)\)\)\) :- on\("t:0\.0"\)\.$/m);
    assert.equal(await ask(["zazozon hodaxol dodozel vowurol."], "zazozon dodozel vowuroxol."), "yes");
  });

  it("the vowel in the verb claims no act", async () => {
    const t = tr("zalazun vozuyexol.");
    assert.deepEqual(t.left, []);
    assert.match(t.program, /^holds\(able\(back,ozuye\(z\(alazu\)\)\)\) :- on\("t:0\.0"\)\.$/m);
    assert.doesNotMatch(t.program, /^holds\(ozuye/m);
    assert.equal(await ask(["zalazun vozuyexol."], "zalazun vozuyel."), "unknown");
    assert.equal(await ask(["zalazun vozuyexol."], "zalazun vozuyexal."), "unknown");
    // A resume keeps the vowel (`vowuroxar`).
    assert.equal(await ask(["zazozon vowuroxal. zalazun vowuroxar."], "zalazun vowuroxal."), "yes");
  });

  it("`oda` on /w/ grades the adjective's detail, as the vowel built into the adjective does", async () => {
    const t = tr("zazozon dogozel wodaxam guzemel vayebel.");
    assert.deepEqual(t.left, []);
    assert.match(t.program, /^detail\(nm\("t:0\.0",d\),dt\("slot:adj",able\(open,"guzemel"\)\)\) :- on\("t:0\.0"\)\.$/m);
    // The normal reading: the built vowel is the same term, by the plain word, for a role word too.
    for (const [built, oda] of [
      ["zazozon dogozel guzemexal vayebel.", "zazozon dogozel wodaxal guzemel vayebel."],
      ["zazozon dogozel gwuzaruyoxam vayebel.", "zazozon dogozel wodaxam gwuzaruyom vayebel."],
    ] as const) {
      const a = tr(built);
      assert.deepEqual(a.left, [], built);
      assert.equal(a.program, tr(oda).program, built);
    }
    assert.match(tr("zazozon dogozel gwuzaruyoxam vayebel.").program, /dt\("slot:adj",able\(open,"gwuzaruyom"\)\)/);
  });

  it("an adjective a name can or can't be is no property of it", () => {
    for (const [text, dropped] of [["zazozon dalazun wodaxul guzemel vayebel.", "wodaxul guzemel"], ["zazozon dalazun guzemexul vayebel.", "guzemexul"], ["zazozon dalazun wodaxal guzemel vayebel.", "wodaxal guzemel"]] as const) {
      const t = tr(text);
      assert.deepEqual(t.left.flatMap((l) => [l.reason, ...(l.unused ?? [])]), ["dropped", `detail slot:adj "${dropped}"`], text);
      assert.doesNotMatch(t.program, /isa\(alazu,uzeme\)/, text);
    }
    // The plain adjective is (row 1).
    assert.match(tr("zazozon dalazun guzemel vayebel.").program, /^holds\(isa\(alazu,uzeme\)\) :- on\("t:0\.0"\)\.$/m);
  });

  it("a stated act gives can", async () => {
    assert.equal(await ask(["zalazun vozuyel."], "zalazun vozuyexal."), "yes");
    assert.doesNotMatch(tr("zalazun vozuyel.").program, /abl\(/);
  });

  it("an act stated with more said of it gives can of the act, and not the other way round", async () => {
    // can-and-cant.md#ability: "If Azozon sings, he can sing".
    assert.equal(await ask(["zazozon vowurol han."], "zazozon vowurol hodaxal."), "yes");
    assert.equal(await ask(["zazozon vowurothul."], "zazozon vowurol hodaxal."), "yes");
    assert.equal(await ask(["zazozon abam zalazun vowurol."], "zazozon vowurol hodaxal."), "yes");
    assert.equal(await ask(["zazozon vowurol dahelan."], "zazozon vowuroxal."), "yes");
    assert.equal(await ask(["zazozon vowurol."], "zazozon vowurol dahelan hodaxal."), "unknown");
    assert.equal(await ask(["zazozon vowurol han."], "zalazun vowurol hodaxal."), "unknown");
    // It clashes with *can never*, and a denied *can* takes no *can* from it, as from the plain act.
    assert.deepEqual(await clashed("zazozon vowurol dahelan.", "zazozon vowuroxul."), [["t:0.0", "t:0.1"]]);
    assert.equal(await ask(["zazozon vowurol dahelan. zazozon vowuroxal vul."], "zazozon vowuroxal."), "no");
    assert.deepEqual(await clashed("zazozon vowurol dahelan.", "zazozon vowuroxal vul."), []);
    // A log with no such claim gets no rule for it.
    assert.doesNotMatch(tr("zazozon vowurol. zazozon vowuroxal.").program, /abl\(T\), fits/);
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

  it("the vowel on a verbless claim's one /ɡ/ quality is its verb form's ability", async () => {
    const t = tr("zazozon gozuyexal.");
    assert.deepEqual(t.left, []);
    assert.match(t.program, /^holds\(able\(open,ozuye\(z\(azozo\)\)\)\) :- on\("t:0\.0"\)\.$/m);
    assert.doesNotMatch(t.program, /^holds\(isa\(azozo,ozuye\)\)/m);
    // The normal reading: the quality, `oda` on /w/ before it, and the verb form are one program, and a stated quality
    // gives *can* of it (`asact(Q, A)`).
    assert.equal(t.program, tr("zazozon vozuyexal.").program);
    assert.equal(tr("zazozon wodaxal gozuyel.").program, t.program);
    assert.match(t.program, /^asact\(isa\(azozo,ozuye\),ozuye\(z\(azozo\)\)\)\.$/m);
    assert.equal(await ask(["zazozon gozuyel."], "zazozon vozuyexal."), "yes");
    // A verb with more than its doer has no quality form.
    assert.doesNotMatch(tr("zazozon dodozel vowuroxal.").program, /asact/);
    // Either form answers the other, whatever the vowel, and `oda` on /w/ before the plain quality is the same claim.
    assert.equal(await ask(["zazozon gozuyexal."], "zazozon vozuyexal."), "yes");
    assert.equal(await ask(["zazozon vozuyexal."], "zazozon gozuyexal."), "yes");
    assert.equal(await ask(["zazozon vozuyexal."], "zazozon wodaxal gozuyel."), "yes");
    assert.equal(await ask(["zazozon gayebexul."], "zazozon vayebexul."), "yes");
    // Row 61: *can* clashes with the stated *can never*.
    assert.equal(await ask(["zazozon gayebexul."], "zazozon vayebexal."), "no");
    // It claims neither the quality nor the act, and a stated act gives it as it gives the verb form.
    assert.equal(await ask(["zazozon gozuyexal."], "zazozon gozuyel."), "unknown");
    assert.equal(await ask(["zazozon gozuyexal."], "zazozon vozuyel."), "unknown");
    assert.equal(await ask(["zazozon vozuyel."], "zazozon gozuyexal."), "yes");
    // The vowel built in and `oda` on /w/ before the plain word are one word to a question, for a role word too, and
    // the plain quality gives its *can* in either spelling.
    for (const [stated, question] of [
      ["zazozon gozuyexal.", "zazozon wodaxal gozuyel."],
      ["zazozon wodaxal gozuyel.", "zazozon gozuyexal."],
      ["zazozon gozuyel.", "zazozon gozuyexal."],
      ["zalazun gwuzaruyoxam.", "zalazun wodaxam gwuzaruyom."],
      ["zalazun gwuzaruyom.", "zalazun gwuzaruyoxam."],
    ] as const) {
      assert.equal(await ask([stated], question), "yes", `${stated} ${question}`);
    }
    assert.equal(await ask(["zazozon wodaxal gozuyel."], "zazozon gozuyel."), "unknown");
    assert.equal(await ask(["zazozon gozuyexul."], "zazozon wodaxal gozuyel."), "no");
    assert.equal(await ask(["zazozon gozuyexal."], "zazozon wodaxal gayebel."), "unknown");
    // A role word has no verb form: *can* covers the classification.
    assert.match(tr("zalazun gwuzaruyoxam.").program, /^holds\(able\(open,isa\(alazu,rw\(z,u,aruyo_m\)\)\)\) :- on\("t:0\.0"\)\.$/m);
    assert.equal(tr("zalazun wodaxam gwuzaruyom.").program, tr("zalazun gwuzaruyoxam.").program);
  });

  it("a quality's ability clashes as its verb form does", async () => {
    for (const pair of [
      ["zazozon gozuyexal.", "zazozon vozuyexul."],
      ["zazozon vozuyexal.", "zazozon gozuyexul."],
      ["zazozon gozuyexel.", "zazozon vozuyexal."],
      ["zazozon vozuyexel.", "zazozon gozuyexal."],
      ["zazozon gayebexul.", "zazozon vayebel."],
    ]) {
      assert.deepEqual(await clashed(...pair), [["t:0.0", "t:0.1"]], pair.join(" "));
    }
    for (const pair of [
      ["zazozon gozuyexol.", "zazozon vozuyexal."],
      ["zazozon gozuyexel.", "zazozon vozuyel."],
    ]) {
      assert.deepEqual(await clashed(...pair), [], pair.join(" "));
    }
  });

  it("the fixture's questions (fixtures/solve-ability.txt)", async () => {
    const log = ["zazozon gozuyexal.", "zazozon gayebexul.", "zalazun vozuyexal."];
    for (const [question, verdict] of [
      ["zazozon gozuyexal.", "yes"],
      ["zazozon vozuyexal.", "yes"],
      ["zazozon vozuyel.", "unknown"],
      ["zazozon gayebexul.", "yes"],
      ["zazozon vayebexul.", "yes"],
      ["zazozon vayebexal.", "no"],
      ["zalazun gozuyexal.", "yes"],
    ] as const) {
      assert.equal(await ask(log, `yel ${question}`), verdict, question);
    }
  });

  it("a denied can is the being able, denied", async () => {
    // joins.md#negation-u: the denial reaches the one item of its list, the word with *can* in it.
    const t = tr("zazozon vozuyexal vul.");
    assert.deepEqual(t.left, []);
    assert.match(t.program, /^holds\(neg\(able\(open,ozuye\(z\(azozo\)\)\)\)\) :- on\("t:0\.0"\)\.$/m);
    assert.match(t.program, /^unable\(ozuye\(z\(azozo\)\)\) :- on\("t:0\.0"\)\.$/m);
    // The quality is its verb form (normalize.ts), denied too.
    assert.equal(tr("zazozon gozuyexal gul.").program, t.program);
    assert.match(tr("zalazun gwuzaruyoxam gum.").program, /^holds\(neg\(able\(open,isa\(alazu,rw\(z,u,aruyo_m\)\)\)\)\) :- on/m);
    for (const [stated, question, verdict] of [
      ["zazozon vozuyexal vul.", "zazozon vozuyexal.", "no"],
      ["zazozon vozuyexal vul.", "zazozon vozuyexul.", "unknown"],
      ["zazozon vozuyexul vul.", "zazozon vozuyexul.", "no"],
      ["zazozon vozuyexul vul.", "zazozon vozuyexal.", "unknown"],
      ["zazozon vozuyexal vul.", "zazozon vozuyel.", "unknown"],
      ["zazozon gozuyexal gul.", "zazozon gozuyel.", "unknown"],
      ["zazozon gozuyexal gul.", "zazozon vozuyexal.", "no"],
      ["zalazun gwuzaruyoxam gum.", "zalazun gwuzaruyoxam.", "no"],
      ["zalazun gwuzaruyoxam gum.", "zalazun gwuzaruyom.", "unknown"],
    ] as const) {
      assert.equal(await ask([stated], question), verdict, `${stated} ${question}`);
    }
  });

  it("not able never clashes with the act, which still clashes with can never", async () => {
    for (const act of ["zazozon vozuyel.", "zazozon gozuyel."]) {
      assert.deepEqual(await clashed("zazozon vozuyexal vul.", act), [], act);
      assert.equal(await ask(["zazozon vozuyexal vul.", act], "zazozon vozuyexal."), "no", act);
      assert.deepEqual(await clashed("zazozon vozuyexal vul.", act, "zazozon vozuyexul."), [["t:0.1", "t:0.2"]], act);
    }
    // A stated *can* is denied; an act that fits the denied one gives no *can* either.
    assert.deepEqual(await clashed("zazozon vozuyexal vul.", "zazozon gozuyexal."), [["t:0.0", "t:0.1"]]);
    const seen = ["zazozon dodozel vayebexal vul.", "zazozon dodozel gelazem vayebel."];
    assert.deepEqual(await clashed(...seen), []);
    assert.equal(await ask(seen, "zazozon dodozel gelazem vayebexal."), "no");
  });

  it("a quality with the vowel in a list of several, and a denial of several, stay left", async () => {
    for (const text of ["zazozon gozuyexal gelazem gal.", "zazozon vozuyexal vowuroxal vul.", "zazozon hodaxal vul."]) {
      assert.deepEqual(tr(text).left.map((l) => l.reason), ["noRow"], text);
    }
    assert.equal(await ask(["zazozon gozuyexal gelazem gal."], "zazozon gozuyel."), "unknown");
  });

  it("a clause of an *and* join and a sentence that is another's term say what can be, not what is", async () => {
    const joined = "zalazun vozuyexal xal zazozon vowurol.";
    assert.deepEqual(tr(joined).left, []);
    assert.equal(await ask([joined], "zalazun vozuyel."), "unknown");
    assert.equal(await ask([joined], "zalazun vozuyexal."), "yes");
    assert.equal(await ask([joined], "zazozon vowurol."), "yes");
    assert.equal(await ask(["zalazun vozuyexal vul xal zazozon vowurol."], "zalazun vozuyexal."), "no");
    assert.equal(await ask(["zalazun vozuyexul xal zazozon vowurol."], "zalazun vozuyel."), "no");
    assert.equal(await ask(["zalazun gwuzaruyoxam xal zazozon vowurol."], "zalazun gwuzaruyom."), "unknown");
    const told = (verb: string) => `zazozon vezuyol balazun darl zahelan ${verb}.`;
    assert.equal(await ask([told("vozuyexal")], told("vozuyel")), "unknown");
    assert.equal(await ask([told("vozuyexal")], told("vozuyexal")), "yes");
    assert.equal(await ask([told("vozuyel")], told("vozuyexal")), "unknown");
  });

  it("an ability in an item, a step or a condition stays left, since its term would say the act", () => {
    const left = (text: string) => tr(text).left.map((l) => l.key ?? l.construction);
    assert.deepEqual(left("zalazun vozuyexal xel zazozon vowurol."), ["clauseJoin"]);
    assert.deepEqual(left("zalazun vozuyexal xan zazozon vowurol."), ["clauseJoin"]);
    assert.deepEqual(left("zazozon vowurol thohem blarl zalazun vozuyexul."), ["overlay:clause_hinge:stance"]);
  });

  it("an ability beside another frame stays left", () => {
    assert.deepEqual(tr("zazozon thomam vozuyexal.").left.map((l) => l.key), ["xFamily:ability"]);
    assert.deepEqual(tr("zazozon thomam hodaxal dodozel vowurol.").left.map((l) => l.key), ["overlay:ability:adverb"]);
  });
});
