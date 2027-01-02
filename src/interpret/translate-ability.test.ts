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

describe("translate: the ability row (row 61, can-and-cant.md#ability, #ability-fallback)", () => {
  it("a verbless `oda` on /h/ is about an activity it does not name", async () => {
    const t = tr(ab("zazozon hodaxol."));
    assert.deepEqual(t.left, []);
    assert.match(t.program, /^holds\(able\(back,act\(unnamed\("t:0\.0"\),z\(azozo\)\)\)\) :- on\("t:0\.0"\)\.$/m);
    assert.equal(await ask([ab("zazozon hodaxol.")], ab("zazozon vozuyexol.")), "unknown");
    // It names no act, so no *can* clashes with it.
    assert.deepEqual(await clashed(ab("zazozon hodaxul."), ab("zazozon vozuyexal.")), []);
  });

  it("a resumed `oda` word is the same activity, still not named", () => {
    // can-and-cant.md#ability-fallback: with `-r` it resumes an earlier one by the ordinary resume, across turns and
    // through a resume of a resume, on /h/ and on /v/.
    const acts = (...texts: string[]) => [...tr(...texts).program.matchAll(/^holds\(able\(\w+,(act\(unnamed\("[^"]+"\),z\(\w+\)\))\)\) :- on/gm)].map((m) => m[1]);
    assert.deepEqual(acts(ab("zazozon hodaxol."), ab("zalazun hodaxor."), ab("zahelan hodaxor.")), ['act(unnamed("t:0.0"),z(azozo))', 'act(unnamed("t:0.0"),z(alazu))', 'act(unnamed("t:0.0"),z(ahela))']);
    assert.deepEqual(acts(ab("zazozon vodaxol. zalazun vodaxor.")), ['act(unnamed("t:0.0"),z(azozo))', 'act(unnamed("t:0.0"),z(alazu))']);
    // The ability vowel is part of the stem, so another vowel resumes nothing and is an activity of its own.
    assert.deepEqual(acts(ab("zazozon hodaxol. zalazun hodaxar.")), ['act(unnamed("t:0.0"),z(azozo))', 'act(unnamed("t:0.1"),z(alazu))']);
    // An antecedent that named its activity has no row yet.
    assert.deepEqual(tr(ab("zazozon hodaxol dodozel vowurol. zalazun hodaxor.")).left.map((l) => `${l.reading} ${l.reason} ${l.key}`), ["t:0.1 noRow overlay:ability:adverb"]);
  });

  it("`oda` on /h/ with a verb is the same term as the vowel in the verb", async () => {
    const t = tr(ab("zazozon hodaxol dodozel vowurol."));
    assert.deepEqual(t.left, []);
    assert.match(t.program, /^holds\(able\(back,owuro\(z\(azozo\),d\(odoze\)\)\)\) :- on\("t:0\.0"\)\.$/m);
    assert.equal(await ask([ab("zazozon hodaxol dodozel vowurol.")], ab("zazozon dodozel vowuroxol.")), "yes");
  });

  it("the vowel in the verb claims no act", async () => {
    const t = tr(ab("zalazun vozuyexol."));
    assert.deepEqual(t.left, []);
    assert.match(t.program, /^holds\(able\(back,ozuye\(z\(alazu\)\)\)\) :- on\("t:0\.0"\)\.$/m);
    assert.doesNotMatch(t.program, /^holds\(ozuye/m);
    assert.equal(await ask([ab("zalazun vozuyexol.")], ab("zalazun vozuyel.")), "unknown");
    assert.equal(await ask([ab("zalazun vozuyexol.")], ab("zalazun vozuyexal.")), "unknown");
    // A resume keeps the vowel (`vowuroxar`).
    assert.equal(await ask([ab("zazozon vowuroxal. zalazun vowuroxar.")], ab("zalazun vowuroxal.")), "yes");
  });

  it("`oda` on /w/ grades the adjective's detail, as the vowel built into the adjective does", async () => {
    const t = tr(ab("zazozon dogozel wodaxam guzemel vayebel."));
    assert.deepEqual(t.left, []);
    assert.match(t.program, ab(/^detail\(nm\("t:0\.0",d\),dt\("slot:adj",able\(open,"guzemel"\)\)\) :- on\("t:0\.0"\)\.$/m, "guzemel"));
    // The normal reading: the built vowel is the same term, by the plain word, for a role word too.
    for (const [built, oda] of [
      [ab("zazozon dogozel guzemexal vayebel."), ab("zazozon dogozel wodaxal guzemel vayebel.")],
      [ab("zazozon dogozel gwuzaruyoxam vayebel."), ab("zazozon dogozel wodaxam gwuzaruyom vayebel.")],
    ] as const) {
      const a = tr(built);
      assert.deepEqual(a.left, [], built);
      assert.equal(a.program, tr(oda).program, built);
    }
    assert.match(tr(ab("zazozon dogozel gwuzaruyoxam vayebel.")).program, ab(/dt\("slot:adj",able\(open,"gwuzaruyom"\)\)/, "gwuzaruyom"));
  });

  it("an adjective a name can or can't be is no property of it, and what it can or can't be is said", () => {
    for (const [text, vowel] of [[ab("zazozon dalazun wodaxul guzemel vayebel."), "close"], [ab("zazozon dalazun guzemexul vayebel."), "close"], [ab("zazozon dalazun wodaxal guzemel vayebel."), "open"]] as const) {
      const t = tr(text);
      assert.deepEqual(t.left, [], text);
      assert.ok(t.program.includes(`\nholds(able(${vowel},uzeme(z(alazu)))) :- on("t:0.0").`), text);
      assert.doesNotMatch(t.program, /holds\(isa\(alazu,uzeme\)\)/, text);
    }
    // The plain adjective is (row 1).
    assert.match(tr(ab("zazozon dalazun guzemel vayebel.")).program, /^holds\(isa\(alazu,uzeme\)\) :- on\("t:0\.0"\)\.$/m);
  });

  it("a stated act gives can", async () => {
    assert.equal(await ask([ab("zalazun vozuyel.")], ab("zalazun vozuyexal.")), "yes");
    assert.doesNotMatch(tr(ab("zalazun vozuyel.")).program, /abl\(/);
  });

  it("an act stated with more said of it gives can of the act, and not the other way round", async () => {
    // can-and-cant.md#ability: "If Azozon sings, he can sing".
    assert.equal(await ask([ab("zazozon vowurol han.")], ab("zazozon vowurol hodaxal.")), "yes");
    assert.equal(await ask([ab("zazozon vowurothul.")], ab("zazozon vowurol hodaxal.")), "yes");
    assert.equal(await ask([ab("zazozon abam zalazun vowurol.")], ab("zazozon vowurol hodaxal.")), "yes");
    assert.equal(await ask([ab("zazozon vowurol dahelan.")], ab("zazozon vowuroxal.")), "yes");
    assert.equal(await ask([ab("zazozon vowurol.")], ab("zazozon vowurol dahelan hodaxal.")), "unknown");
    assert.equal(await ask([ab("zazozon vowurol han.")], ab("zalazun vowurol hodaxal.")), "unknown");
    // It clashes with *can never*, and a denied *can* takes no *can* from it, as from the plain act.
    assert.deepEqual(await clashed(ab("zazozon vowurol dahelan."), ab("zazozon vowuroxul.")), [["t:0.0", "t:0.1"]]);
    assert.equal(await ask([ab("zazozon vowurol dahelan. zazozon vowuroxal vul.")], ab("zazozon vowuroxal.")), "no");
    assert.deepEqual(await clashed(ab("zazozon vowurol dahelan."), ab("zazozon vowuroxal vul.")), []);
    // A log with no such claim gets no rule for it.
    assert.doesNotMatch(tr(ab("zazozon vowurol. zazozon vowuroxal.")).program, /abl\(T\), fits/);
  });

  it("the clashes that hold at any time", async () => {
    for (const pair of [
      [ab("zalazun vozuyexal."), ab("zalazun vozuyexul.")],
      [ab("zalazun vozuyexol."), ab("zalazun vozuyexul.")],
      [ab("zalazun vozuyexel."), ab("zalazun vozuyexul.")],
      [ab("zalazun vozuyexel."), ab("zalazun vozuyexal.")],
      [ab("zalazun vozuyel."), ab("zalazun vozuyexul.")],
    ]) {
      assert.deepEqual(await clashed(...pair), [["t:0.0", "t:0.1"]], pair.join(" "));
    }
  });

  it("no clash for can't-for-now against can, nor for-now or yet against a stated act", async () => {
    for (const pair of [
      [ab("zalazun vozuyexol."), ab("zalazun vozuyexal.")],
      [ab("zalazun vozuyexol."), ab("zalazun vozuyel.")],
      [ab("zalazun vozuyexel."), ab("zalazun vozuyel.")],
    ]) {
      assert.deepEqual(await clashed(...pair), [], pair.join(" "));
    }
  });

  it("the vowel on a verbless claim's one /ɡ/ quality is its verb form's ability", async () => {
    const t = tr(ab("zazozon gozuyexal."));
    assert.deepEqual(t.left, []);
    assert.match(t.program, /^holds\(able\(open,ozuye\(z\(azozo\)\)\)\) :- on\("t:0\.0"\)\.$/m);
    assert.doesNotMatch(t.program, /^holds\(isa\(azozo,ozuye\)\)/m);
    // The normal reading: the quality, `oda` on /w/ before it, and the verb form are one program, and a stated quality
    // gives *can* of it (`asact(Q, A)`).
    assert.equal(t.program, tr(ab("zazozon vozuyexal.")).program);
    assert.equal(tr(ab("zazozon wodaxal gozuyel.")).program, t.program);
    assert.match(t.program, /^asact\(isa\(azozo,ozuye\),ozuye\(z\(azozo\)\)\)\.$/m);
    assert.equal(await ask([ab("zazozon gozuyel.")], ab("zazozon vozuyexal.")), "yes");
    // A verb with more than its doer has no quality form.
    assert.doesNotMatch(tr(ab("zazozon dodozel vowuroxal.")).program, /asact/);
    // Either form answers the other, whatever the vowel, and `oda` on /w/ before the plain quality is the same claim.
    assert.equal(await ask([ab("zazozon gozuyexal.")], ab("zazozon vozuyexal.")), "yes");
    assert.equal(await ask([ab("zazozon vozuyexal.")], ab("zazozon gozuyexal.")), "yes");
    assert.equal(await ask([ab("zazozon vozuyexal.")], ab("zazozon wodaxal gozuyel.")), "yes");
    assert.equal(await ask([ab("zazozon gayebexul.")], ab("zazozon vayebexul.")), "yes");
    // Row 61: *can* clashes with the stated *can never*.
    assert.equal(await ask([ab("zazozon gayebexul.")], ab("zazozon vayebexal.")), "no");
    // It claims neither the quality nor the act, and a stated act gives it as it gives the verb form.
    assert.equal(await ask([ab("zazozon gozuyexal.")], ab("zazozon gozuyel.")), "unknown");
    assert.equal(await ask([ab("zazozon gozuyexal.")], ab("zazozon vozuyel.")), "unknown");
    assert.equal(await ask([ab("zazozon vozuyel.")], ab("zazozon gozuyexal.")), "yes");
    // The vowel built in and `oda` on /w/ before the plain word are one word to a question, for a role word too, and
    // the plain quality gives its *can* in either spelling.
    for (const [stated, question] of [
      [ab("zazozon gozuyexal."), ab("zazozon wodaxal gozuyel.")],
      [ab("zazozon wodaxal gozuyel."), ab("zazozon gozuyexal.")],
      [ab("zazozon gozuyel."), ab("zazozon gozuyexal.")],
      [ab("zalazun gwuzaruyoxam."), ab("zalazun wodaxam gwuzaruyom.")],
      [ab("zalazun gwuzaruyom."), ab("zalazun gwuzaruyoxam.")],
    ] as const) {
      assert.equal(await ask([stated], question), "yes", `${stated} ${question}`);
    }
    assert.equal(await ask([ab("zazozon wodaxal gozuyel.")], ab("zazozon gozuyel.")), "unknown");
    assert.equal(await ask([ab("zazozon gozuyexul.")], ab("zazozon wodaxal gozuyel.")), "no");
    assert.equal(await ask([ab("zazozon gozuyexal.")], ab("zazozon wodaxal gayebel.")), "unknown");
    // A role word has no verb form: *can* covers the classification.
    assert.match(tr(ab("zalazun gwuzaruyoxam.")).program, /^holds\(able\(open,isa\(alazu,rw\(z,u,aruyo_m\)\)\)\) :- on\("t:0\.0"\)\.$/m);
    assert.equal(tr(ab("zalazun wodaxam gwuzaruyom.")).program, tr(ab("zalazun gwuzaruyoxam.")).program);
  });

  it("a quality's ability clashes as its verb form does", async () => {
    for (const pair of [
      [ab("zazozon gozuyexal."), ab("zazozon vozuyexul.")],
      [ab("zazozon vozuyexal."), ab("zazozon gozuyexul.")],
      [ab("zazozon gozuyexel."), ab("zazozon vozuyexal.")],
      [ab("zazozon vozuyexel."), ab("zazozon gozuyexal.")],
      [ab("zazozon gayebexul."), ab("zazozon vayebel.")],
    ]) {
      assert.deepEqual(await clashed(...pair), [["t:0.0", "t:0.1"]], pair.join(" "));
    }
    for (const pair of [
      [ab("zazozon gozuyexol."), ab("zazozon vozuyexal.")],
      [ab("zazozon gozuyexel."), ab("zazozon vozuyel.")],
    ]) {
      assert.deepEqual(await clashed(...pair), [], pair.join(" "));
    }
  });

  it("the fixture's questions (fixtures/solve-ability.txt)", async () => {
    const log = [ab("zazozon gozuyexal."), ab("zazozon gayebexul."), ab("zalazun vozuyexal.")];
    for (const [question, verdict] of [
      [ab("zazozon gozuyexal."), "yes"],
      [ab("zazozon vozuyexal."), "yes"],
      [ab("zazozon vozuyel."), "unknown"],
      [ab("zazozon gayebexul."), "yes"],
      [ab("zazozon vayebexul."), "yes"],
      [ab("zazozon vayebexal."), "no"],
      [ab("zalazun gozuyexal."), "yes"],
    ] as const) {
      assert.equal(await ask(log, ab(`yel ${question}`)), verdict, question);
    }
  });

  it("a denied can is the being able, denied", async () => {
    // joins.md#negation-u: the denial reaches the one item of its list, the word with *can* in it.
    const t = tr(ab("zazozon vozuyexal vul."));
    assert.deepEqual(t.left, []);
    assert.match(t.program, /^holds\(neg\(able\(open,ozuye\(z\(azozo\)\)\)\)\) :- on\("t:0\.0"\)\.$/m);
    assert.match(t.program, /^unable\(ozuye\(z\(azozo\)\)\) :- on\("t:0\.0"\)\.$/m);
    // The quality is its verb form (normalize.ts), denied too.
    assert.equal(tr(ab("zazozon gozuyexal gul.")).program, t.program);
    assert.match(tr(ab("zalazun gwuzaruyoxam gum.")).program, /^holds\(neg\(able\(open,isa\(alazu,rw\(z,u,aruyo_m\)\)\)\)\) :- on/m);
    for (const [stated, question, verdict] of [
      [ab("zazozon vozuyexal vul."), ab("zazozon vozuyexal."), "no"],
      [ab("zazozon vozuyexal vul."), ab("zazozon vozuyexul."), "unknown"],
      [ab("zazozon vozuyexul vul."), ab("zazozon vozuyexul."), "no"],
      [ab("zazozon vozuyexul vul."), ab("zazozon vozuyexal."), "unknown"],
      [ab("zazozon vozuyexal vul."), ab("zazozon vozuyel."), "unknown"],
      [ab("zazozon gozuyexal gul."), ab("zazozon gozuyel."), "unknown"],
      [ab("zazozon gozuyexal gul."), ab("zazozon vozuyexal."), "no"],
      [ab("zalazun gwuzaruyoxam gum."), ab("zalazun gwuzaruyoxam."), "no"],
      [ab("zalazun gwuzaruyoxam gum."), ab("zalazun gwuzaruyom."), "unknown"],
    ] as const) {
      assert.equal(await ask([stated], question), verdict, `${stated} ${question}`);
    }
  });

  it("not able never clashes with the act, which still clashes with can never", async () => {
    for (const act of [ab("zazozon vozuyel."), ab("zazozon gozuyel.")]) {
      assert.deepEqual(await clashed(ab("zazozon vozuyexal vul."), act), [], act);
      assert.equal(await ask([ab("zazozon vozuyexal vul."), act], ab("zazozon vozuyexal.")), "no", act);
      assert.deepEqual(await clashed(ab("zazozon vozuyexal vul."), act, ab("zazozon vozuyexul.")), [["t:0.1", "t:0.2"]], act);
    }
    // A stated *can* is denied; an act that fits the denied one gives no *can* either.
    assert.deepEqual(await clashed(ab("zazozon vozuyexal vul."), ab("zazozon gozuyexal.")), [["t:0.0", "t:0.1"]]);
    const seen = [ab("zazozon dodozel vayebexal vul."), ab("zazozon dodozel gelazem vayebel.")];
    assert.deepEqual(await clashed(...seen), []);
    assert.equal(await ask(seen, ab("zazozon dodozel gelazem vayebexal.")), "no");
  });

  it("a quality with the vowel in a list of several, and a denial of several, stay left", async () => {
    for (const text of [ab("zazozon gozuyexal gelazem gal."), ab("zazozon vozuyexal vowuroxal vul."), ab("zazozon hodaxal vul.")]) {
      assert.deepEqual(tr(text).left.map((l) => l.reason), ["noRow"], text);
    }
    assert.equal(await ask([ab("zazozon gozuyexal gelazem gal.")], ab("zazozon gozuyel.")), "unknown");
  });

  it("a clause of an *and* join and a sentence that is another's term say what can be, not what is", async () => {
    const joined = ab("zalazun vozuyexal xal zazozon vowurol.");
    assert.deepEqual(tr(joined).left, []);
    assert.equal(await ask([joined], ab("zalazun vozuyel.")), "unknown");
    assert.equal(await ask([joined], ab("zalazun vozuyexal.")), "yes");
    assert.equal(await ask([joined], ab("zazozon vowurol.")), "yes");
    assert.equal(await ask([ab("zalazun vozuyexal vul xal zazozon vowurol.")], ab("zalazun vozuyexal.")), "no");
    assert.equal(await ask([ab("zalazun vozuyexul xal zazozon vowurol.")], ab("zalazun vozuyel.")), "no");
    assert.equal(await ask([ab("zalazun gwuzaruyoxam xal zazozon vowurol.")], ab("zalazun gwuzaruyom.")), "unknown");
    const told = (verb: string) => ab(`zazozon vezuyol balazun darl zahelan ${verb}.`);
    assert.equal(await ask([told(ab("vozuyexal"))], told(ab("vozuyel"))), "unknown");
    assert.equal(await ask([told(ab("vozuyexal"))], told(ab("vozuyexal"))), "yes");
    assert.equal(await ask([told(ab("vozuyel"))], told(ab("vozuyexal"))), "unknown");
  });

  it("an ability in an item, a step or a condition stays left, since its term would say the act", () => {
    const left = (text: string) => tr(text).left.map((l) => l.key ?? l.construction);
    assert.deepEqual(left(ab("zalazun vozuyexal xel zazozon vowurol.")), ["clauseJoin"]);
    assert.deepEqual(left(ab("zalazun vozuyexal xan zazozon vowurol.")), ["clauseJoin"]);
    assert.deepEqual(left(ab("zazozon vowurol thohem blarl zalazun vozuyexul.")), ["overlay:clause_hinge:stance"]);
  });

  it("an ability beside another frame stays left", () => {
    assert.deepEqual(tr(ab("zazozon thomam vozuyexal.")).left.map((l) => l.key), ["xFamily:ability"]);
    assert.deepEqual(tr(ab("zazozon thomam hodaxal dodozel vowurol.")).left.map((l) => l.key), ["overlay:ability:adverb"]);
  });
});
