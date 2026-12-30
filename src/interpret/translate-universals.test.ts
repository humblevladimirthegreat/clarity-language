import assert from "node:assert/strict";
import { before, describe, it } from "node:test";

import { buildLog, readQuestion } from "./log.js";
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
/** As {@link ask}, of a question with a noun of its own (`zodozel`), read after the log as a turn's is. */
const askNew = async (texts: string[], question: string) => {
  const log = logOf(...texts);
  const [reading] = readQuestion(log, question, tables, { speaker: "a" });
  return (await follows(log, reading!, { lexicon: tables })).verdict;
};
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

  it("a kind with a second adjective covers what both describe (list-structure.md#a-word-for-the-whole-list)", async () => {
    const text = "zual godozel gelazem vowurol.";
    const t = tr(text);
    assert.deepEqual(t.left, []);
    assert.deepEqual(rules(t.program, 0), ['owuro(z(X)) :- holds(isa(X,odoze)), detail(X,dt("slot:adj","gelazem"))']);
    assert.equal(await askNew(["zodozel gelazem vehohel.", text], "yel zodozer vowurol."), "yes");
    assert.equal(await askNew(["zodozel gonumul vehohel.", text], "yel zodozer vowurol."), "unknown");
    assert.equal(await askNew([text], "yel zual godozel vowurol."), "unknown");
    assert.equal(await askNew(["zul godozel gelazem vowurol."], "yel zodozel gelazem vowurol."), "no");
    const owned = "zual godozel gelazem om blazozon vowurol.";
    assert.deepEqual(left(owned), []);
    assert.equal(await askNew([owned], "yel zodozel gelazem om blazozon vowurol."), "yes");
    assert.equal(await askNew([owned], "yel zodozel om blazozon vowurol."), "unknown");
    // The kind itself (universals-domains.md#kind-reference): the big cat's extinction is not the cat's.
    const extinct = "zuan gogozel gelazem guyazum.";
    assert.deepEqual(left(extinct), []);
    assert.equal(await askNew([extinct], "yel zuan gogozel gelazem guyazum."), "yes");
    assert.equal(await askNew([extinct], "yel zuan gogozel guyazum."), "unknown");
  });

  it("a kind with an owner covers that owner's only (social-ties.md#genitive, list-structure.md#a-word-for-the-whole-list)", async () => {
    const text = "zual godozel om blazozon vowurol.";
    const t = tr(text);
    assert.deepEqual(t.left, []);
    assert.deepEqual(rules(t.program, 0), ['owuro(z(X)) :- holds(isa(X,odoze)), detail(X,dt("hookJob:genitive","om",azozo,w))']);
    assert.equal(await askNew([text], "yel zodozel om blazozon vowurol."), "yes");
    assert.equal(await askNew([text], "yel zodozel om blalazun vowurol."), "unknown");
    // The dog the log names, by whose it is.
    assert.equal(await askNew(["zodozel om blazozon vehohel.", text], "yel zodozer vowurol."), "yes");
    assert.equal(await askNew(["zodozel om blalazun vehohel.", text], "yel zodozer vowurol."), "unknown");
    // *No K*, an open set, a say word that covers the set.
    assert.equal(await askNew(["zul godozel om blazozon vowurol."], "yel zodozel om blazozon vowurol."), "no");
    assert.equal(await askNew(["zul godozel om blazozon vowurol."], "yel zodozel om blalazun vowurol."), "unknown");
    assert.equal(await askNew(["zuam godozel om blazozon vowurol."], "yel zodozel om blazozon vowurol."), "unknown");
    const say = "hwuval zual godozel om blazozon vowurol.";
    assert.equal(await askNew(["zodozel om blazozon vehohel.", say], "yel zodozer vowurol hwuval."), "yes");
    assert.equal(await askNew(["zodozel om blalazun vehohel.", say], "yel zodozer vowurol hwuval."), "unknown");
    assert.equal(await askNew([say], "yel hwuval zual godozel om blazozon vowurol."), "yes");
    assert.equal(await askNew([say], "yel hwuval zual godozel vowurol."), "unknown");
    // The owner is the kind's with an item left out too (row 8): every dog of Alazun's but this one.
    const but = "zazozon zual godozel om blalazun vowurol.";
    assert.deepEqual(left(but), []);
    assert.equal(await askNew(["zodozel om blalazun vehohel.", but], "yel zodozer vowurol."), "yes");
    // Azozon may be the one dog of Alazun's that whoever asks takes to be there (universals-domains.md#universals-domains-generics).
    assert.equal(await askNew([but], "yel zodozel om blalazun vowurol."), "unknown");
    assert.equal(await askNew([but], "yel zodozel om blahelan vowurol."), "unknown");
    assert.equal(await askNew([but], "yel zazozon vowurol."), "unknown");
    assert.equal(await askNew(["zodozel om blahelan vehohel.", but], "yel zodozer vowurol."), "unknown");
    // No row under a hinge.
    assert.deepEqual(left(`${text.slice(0, -1)} thohem blarl zalazun vehohel.`), ["noRow joinSeries:everythingBut"]);
  });

  it("*everything* and *everything but X* range over everyone, named or not (row 88, rank-joins.md#invert-u-stacks)", async () => {
    assert.deepEqual(rules(tr("zual vehohel.").program, 0), ["ehohe(z(X)) :- any(X)"]);
    assert.deepEqual(rules(tr("zalazun zazozon zual vezuvel.").program, 0), ["ezuve(z(X)) :- any(X), X!=alazu, X!=azozo"]);
    assert.equal(await ask([...CATS, "zual vehohel."], "zahelan vehohel."), "yes");
    // Someone no fact puts in a kind is one of everyone too (joins.md#everything-ua).
    assert.equal(await ask(["zual vehohel."], "zahelan vehohel."), "yes");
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

describe("translate: an open *every* only could be (row 10, usually-vs-must.md#general-claims)", () => {
  const police = "zalazun gebayol.";

  it("so with a reason too, whose link holds only of whoever the outcome does", async () => {
    const because = "gebayol vowurol thahum blarl zazozon vozuyel.";
    for (const [every, right] of [["zuam", "unknown"], ["zual", "yes"]] as const) {
      const said = [`${every} ${because}`, police];
      assert.deepEqual([await ask(said, "zalazun vowurol."), await ask(said, "zalazun vowurol thahum blarl zazozon vozuyel."), await ask(said, "zazozon vozuyel.")], [right, right, "yes"], every);
    }
    assert.equal(await ask([`zuam ${because}`, police, "zalazun vowurol vul."], "zalazun vowurol."), "no");
    assert.deepEqual(left("zuam gebayol vowurol thebem thahum blarl zazozon vozuyel."), ["noRow overlay:clause_hinge:stance"]);
  });

  it("denied, it holds by default until its claim does", async () => {
    const said = ["zuam gebayol vowurol vul.", police];
    const byDefault = async (texts: string[]) => (await follows(logOf(...texts), readText("zalazun vowurol.", tables)[0]!, { lexicon: tables, defaults: true })).verdict;
    assert.deepEqual([await ask(said, "zalazun vowurol."), await byDefault(said), await byDefault([...said, "zalazun vowurol."])], ["unknown", "no", "yes"]);
  });
});

describe("translate: *except* and *instead* before a sentence (hooks.md#discourse-hooks)", () => {
  it("*except* takes out whom it names, in a list too", async () => {
    const all = ["zual vowurol. ul zazozon zalazun zal."];
    assert.deepEqual(left(...all), []);
    assert.deepEqual([await ask(all, "zahelan vowurol."), await ask(all, "zazozon vowurol.")], ["yes", "unknown"]);
    assert.equal(await ask(["zual vowurol. ul zuwen."], "zahelan vowurol."), "yes");
  });

  it("*except* takes out a person of the turn, so the two sentences never contradict each other", async () => {
    for (const who of ["zuwen", "zayam", "zayan", "zawan"]) {
      const said = [`zual vowurol. ul ${who} vowurol vul.`];
      const found = (await clashes(logOf(...said), { lexicon: tables })).clashes;
      assert.deepEqual([left(...said), found, await ask(said, "zazozon vowurol.")], [[], [], "yes"], who);
    }
    const mine = async (said: string) => (await follows(logOf(said), readText("zuwen vowurol.", tables)[0]!, { lexicon: tables, asker: "a" })).verdict;
    assert.deepEqual([await mine("zual vowurol."), await mine("zual vowurol. ul zuwen vowurol vul."), await mine("zual vowurol. ul zuwen.")], ["yes", "no", "unknown"]);
    // Out of a list too, but not out of an *or* list, nor *we*, who may take in one of the list.
    assert.equal(await ask(["zazozon zuwen zal vowurol. ul zuwen vowurol vul."], "zazozon vowurol."), "yes");
    for (const said of ["zuwen zalazun zel vowurol. ul zuwen vowurol vul.", "zazozon zalazun zal vowurol. ul zayam vowurol vul."]) assert.deepEqual(left(said), ["noRow edge:hook"], said);
  });

  it("after an open *except* nothing follows for anyone else, who only could be (discourse-hooks.md#discourse)", async () => {
    const of = (said: string, hook: string) => [`${said} ${hook} zazozon vowurol vul.`];
    for (const said of ["zual vowurol.", "zazozon zalazun zahelan zal vowurol."]) {
      assert.deepEqual(left(...of(said, "um")), [], said);
      assert.deepEqual([await ask(of(said, "um"), "zalazun vowurol."), await ask(of(said, "um"), "zazozon vowurol.")], ["unknown", "no"], said);
      assert.deepEqual([await ask(of(said, "ul"), "zalazun vowurol."), await ask(of(said, "ul"), "zazozon vowurol.")], ["yes", "no"], said);
    }
    assert.equal(await ask(["zalazun vowurol.", ...of("zual vowurol.", "um")], "zalazun vowurol."), "yes");
  });

  it("a claim has no row when more is taken out of it than names, or when its list has no rule for one", async () => {
    for (const out of ["ul zual gebayol.", "ul zual gebayol vowurol vul.", "ul zazozon el zalazun.", "ul zodozel."]) {
      const said = `zual vowurol. ${out}`;
      assert.ok(left(said).includes("noRow edge:hook"), said);
      assert.equal(await ask([said], "zalazun vowurol."), "unknown", said);
    }
    assert.equal(await ask(["zazozon zalazun zul vowurol. ul zalazun."], "zalazun vowurol."), "unknown");
  });

  it("*instead* takes back the claim before it, whether or not a row reads the new one", async () => {
    const said = "zazozon vowurol. el zual gebayol zul vowurol.";
    assert.deepEqual(left(said), ["noRow joinSeries:everythingBut"]);
    assert.equal(await ask([said], "zazozon vowurol."), "unknown");
  });
});

describe("translate: a closed `zual` beside a list or a second set (rows 8, 11 and 88, permission-consent.md#say-reach)", () => {
  const file = "z<src/a.ts> gavonal.";
  const other = "z<src/b.ts> gavonal.";

  it("a list on any role, or a verb's landmarks, holds of each member for each member of the set", async () => {
    const sent = "zazozon dual gavonal vobohal balazun bahelan bal.";
    assert.deepEqual(rules(tr(file, sent).program, 1).filter((r) => r.includes("member(")), ['oboha(z(azozo),d(X),b(M)) :- holds(isa(X,avona)), member(ls("t:0.1",b),M,G)']);
    assert.equal(await ask([file, sent], "zazozon d<src/a.ts> vobohal bahelan."), "yes");
    // A thing the log puts in no kind is not in the set.
    assert.equal(await ask([sent], "zazozon d<src/a.ts> vobohal bahelan."), "unknown");
    assert.equal(await ask([file, "zazozon zalazun zal dual gavonal vayebel."], "zalazun d<src/a.ts> vayebel."), "yes");
    assert.equal(await ask(["zazozon gogozel.", "zual gogozel vowurol el blohahal blezahol blal."], "zazozon vowurol el blezahol."), "yes");
    const but = [file, other, "zazozon d<src/a.ts> dual gavonal vobohal balazun bahelan bal."];
    assert.equal(await ask(but, "zazozon d<src/b.ts> vobohal balazun."), "yes");
    assert.equal(await ask(but, "zazozon d<src/a.ts> vobohal balazun."), "unknown");
  });

  it("under a say word each member of both gets the say", async () => {
    const ban = "zazozon dual gavonal vobohal balazun bahelan bal hwovul.";
    assert.equal(await ask([file, ban], "zazozon d<src/a.ts> vobohal balazun hwovul."), "yes");
    assert.equal(await ask([file, ban], "zazozon d<src/a.ts> vobohal bahelan hwoval."), "no");
  });

  it("two sets hold for every pair in them, a set with no kind for everyone", async () => {
    const log = [file, "zalazun geyel."];
    for (const [text, say] of [["zazozon dual gavonal vobohal bual geyel", ""], ["zazozon dual gavonal vobohal bual", ""], ["zazozon dual gavonal vobohal bual geyel", " hwovul"]] as const) {
      assert.deepEqual(tr(...log, `${text}${say}.`).left, [], text);
      assert.equal(await ask([...log, `${text}${say}.`], `zazozon d<src/a.ts> vobohal balazun${say}.`), "yes", text);
      assert.equal(await ask([...log, `${text}${say}.`], `zazozon d<src/a.ts> vobohal bahelan${say}.`), text.endsWith("bual") ? "yes" : "unknown", text);
    }
    // The say word first: both sets are in the one whole term.
    assert.match(tr("hwovul zazozon dual gavonal vobohal bual geyel.").program, /^holds\(say\(.*d\(every\(avona\)\),b\(every\(eye\)\)\)\)\) :- on\("t:0\.0"\)\.$/m);
  });

  it("two *and* lists claim no pair, a set and a list under *if* stay whole, and a second set beside MAY has no row", async () => {
    assert.equal(await ask(["zazozon dabedal daledel dal vobohal balazun bahelan bal."], "zazozon dabedal vobohal balazun."), "unknown");
    const under = [file, "zazozon dual gavonal vobohal balazun bahelan bal thohem blerulal.", "zerulal vuzuvem."];
    assert.deepEqual(tr(...under).left.flatMap((l) => [l.reason, ...(l.unused ?? [])]), ["dropped", 'list joinSeries:and "balazun bahelan bal"']);
    assert.equal(await ask(under, "zazozon d<src/a.ts> vobohal balazun."), "unknown");
    assert.deepEqual(left("thomam zazozon dual gavonal vobohal bual geyel."), ["noRow joinSeries:everythingBut"]);
  });

  it("a condition over a set's say word bans each member once it holds, and says nothing outright", async () => {
    const ban = [file, "zazozon dual gavonal vobohal balazun thohem blerulal hwovul."];
    const asked = "zazozon d<src/a.ts> vobohal balazun hwovul.";
    assert.equal(await ask(ban, asked), "unknown");
    assert.equal(await ask([...ban, "zerulal vuzuvem."], asked), "yes");
    // A list beside the set has no row there: the hinge runs per member of the set only.
    assert.deepEqual(left("zazozon dual gavonal vobohal balazun bahelan bal thohem blerulal hwovul."), ["noRow frameCombination"]);
  });
});

describe("translate: a closed `zual` bounded by a role compound (row 89, universals-domains.md#kind-domains)", () => {
  /** The first reading's rules but the set's label rule: what the claim says of each member. */
  const members = (program: string) => rules(program, 0).filter((r) => !/ :- holds\(isa\(X,(?:kd\()?rw\(/.test(r));

  it("has whoever the log calls by the set's own label in the set, `C[X]` from `L[X]`", async () => {
    const label = 'isa(X,kd(rw(d,e,ana_m),w(dt("slot:adj","gwedanam",azozo,w))))';
    assert.deepEqual(rules(tr("zual gwedanam blazozon vowurol.").program, 0), [`ana_m(z(azozo),d(X)) :- holds(${label})`, "owuro(z(X)) :- holds(ana_m(z(azozo),d(X)))"]);
    const said = ["zual gwedanam blazozon vowurol.", "zalazun gwedanam blazozon."];
    assert.equal(await ask(said, "zalazun vowurol."), "yes");
    assert.equal(await ask(said, "zahelan vowurol."), "unknown");
    assert.equal(await ask(["zual gwedanam blazozon vowurol.", "zalazun gwedanam blahelan."], "zalazun vowurol."), "unknown");
    assert.equal(await ask(["zual gwuzowurol vozuyel.", "zalazun gwuzowurol."], "zalazun vozuyel."), "yes");
  });

  it("the label alone says the act, and no more (roles.md#saying-someone-does-it)", async () => {
    for (const [said, asked, right] of [
      ["zalazun gwuzowurol.", "zalazun vowurol.", "yes"],
      ["zalazun gwuzowurol.", "zahelan vowurol.", "unknown"],
      ["zalazun gwudayebel.", "zalazun vayebel.", "unknown"],
      // A practiced role is not one act.
      ["zalazun gwozowurol.", "zalazun vowurol.", "unknown"],
    ] as const) assert.equal(await ask([said], asked), right, `${said} ? ${asked}`);
    assert.equal((await clashes(logOf("zalazun gwuzowurol.", "zalazun vowurol vul."), { lexicon: tables })).clashes.length, 1);
  });

  it("is held by the same claim of everyone, and never the other way", async () => {
    for (const narrower of ["zual gwedanam blazozon vowurol.", "zexual blohahal vowurol."]) {
      assert.equal(await ask(["zual vowurol."], narrower), "yes", narrower);
      assert.equal(await ask([narrower], "zual vowurol."), "unknown", narrower);
      assert.equal(await ask(["zual vozuyel."], narrower), "unknown", narrower);
    }
  });

  it("covers the undergoers of the event whose doer is the `bl-` word, `C[X]` written as the plain claim is", async () => {
    assert.deepEqual(members(tr("zual gwedanam bluwen vezuvel.").program), ['ezuve(z(X)) :- holds(ana_m(z(sp("a")),d(X)))']);
    assert.deepEqual(members(tr("zazozon zual gwedanam bluwen vezuvel.").program), ['ezuve(z(X)) :- holds(ana_m(z(sp("a")),d(X))), X!=azozo']);
    const known = ["zuwen dahelan vanam.", "zuwen dazozon vanam."];
    assert.equal(await ask([...known, "zual gwedanam bluwen vezuvel."], "zahelan vezuvel."), "yes");
    assert.equal(await ask(["zual gwedanam bluwen vezuvel."], "zahelan vezuvel."), "unknown");
    assert.equal(await ask([...known, "zazozon zual gwedanam bluwen vezuvel."], "zazozon vezuvel."), "unknown");
    assert.equal(await ask([...known, "zual gwedanam bluwen vezuvel vul."], "zahelan vezuvel vul."), "yes");
  });

  it("reach `u` with no `bl-` word is *whoever* / *whatever*: the member alone on the compound's part (universals-domains.md#not-every)", async () => {
    assert.deepEqual(members(tr("zual gwuzowurol vezuvel.").program), ["ezuve(z(X)) :- holds(owuro(z(X)))"]);
    assert.deepEqual(members(tr("zual gwudayebel vowurol.").program), ["owuro(z(X)) :- holds(ayebe(d(X)))"]);
    assert.deepEqual(members(tr("zual gwubezuyol vezuvel.").program), ["ezuve(z(X)) :- holds(ezuyo(b(X)))"]);
    assert.equal(await ask(["zazozon vowurol.", "zual gwuzowurol vezuvel."], "zazozon vezuvel."), "yes");
    assert.equal(await ask(["vezuyol balazun.", "zual gwubezuyol vezuvel."], "zalazun vezuvel."), "yes");
  });

  it("under a say word each member the event names gets the say, and a say word first adds the set's whole term", async () => {
    const facts = ["z<src> d<src/a.ts> vovonal.", "z<lib> d<lib/b.ts> vovonal."];
    const undergoers = "dual gwedovonal";
    const grant = `zazozon ${undergoers} bl<src> varuyol hwuval.`;
    assert.deepEqual(tr(grant).left, []);
    assert.equal(await ask([...facts, grant], "zazozon d<src/a.ts> varuyol hwuval."), "yes");
    assert.equal(await ask([...facts, grant], "zazozon d<lib/b.ts> varuyol hwuval."), "unknown");
    assert.equal(await ask([facts[0]!, `zazozon d<src/a.ts> ${undergoers} bl<src> varuyol hwuval.`], "zazozon d<src/a.ts> varuyol hwuval."), "unknown");
    const whole = (text: string) => [...tr(text).program.matchAll(/^holds\((say\(.*every\(.*\))\) :- on\("t:0\.0"\)\.$/gm)].map((m) => m[1]);
    assert.deepEqual([`hwuval zazozon ${undergoers} bl<src> varuyol.`, `hwuval zazozon d<src/a.ts> ${undergoers} bl<src> varuyol.`].map(whole), [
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
      "zual gwedanam blayan vezuvel thohem bluzemel.",
    ]) {
      assert.deepEqual(left(text), ["noRow joinSeries:everythingBut"], text);
    }
  });
});

describe("translate: a pair of tags is its two (tag-pronouns.md#tag-pairs)", () => {
  it("a claim about both is about each, and what is said of one is not said of both", async () => {
    const one = ["zodozel zwal guzemel.", "zogozel zwol vehohel."];
    assert.equal(await askNew(one, "yel zwaor guzemel."), "unknown");
    assert.equal(await askNew([...one, "zwor guzemel."], "yel zwaor guzemel."), "yes");
    const both = ["zodozel zwal vowurol.", "zogozel zwol vehohel.", "zwaor guzemel.", "zazozon dwaor vayebel."];
    assert.deepEqual(left(...both), []);
    for (const asked of ["yel zwar guzemel.", "yel zwor guzemel.", "yel zwaor guzemel.", "yel zazozon dogozer vayebel."]) assert.equal(await askNew(both, asked), "yes", asked);
    assert.equal(await askNew(["zeyel zwan deyel dwon vezuyol.", "zwaon vowurol."], "yel zwon vowurol."), "yes");
  });
});

describe("translate: a hinge over bound tags and over two sets (row 22, universals-domains.md#bound-tags)", () => {
  const people = ["zazozon geyel.", "zahelan geyel.", "z<src/a.ts> gavonal.", "z<src/b.ts> gavonal."];
  const holds = "zual zwal dual dwol vohurol thohem blarl zwar dwor velobal.";
  /** The pairs the program's member conditionals are built for. */
  const pairs = (program: string) => [...program.matchAll(/^pair\("[^"]*",(.*)\)\.$/gm)].map((m) => m[1]);

  it("a tag names the member as a resume of the kind does, with or without a kind", async () => {
    for (const set of ["zual gogozel zwal", "zual zwal"]) {
      const log = [...CATS, `${set} vezuvel thohem blarl zwar guzemel.`, "zazozon guzemel."];
      assert.deepEqual(left(...log), [], set);
      assert.equal(await ask(log, "zazozon vezuvel."), "yes", set);
      assert.equal(await ask(log, "zalazun vezuvel."), "unknown", set);
    }
  });

  it("*everyone A and everything O: A holds O if A carries O* holds for the pair the condition is said of", async () => {
    const log = [...people, holds, "zazozon d<src/a.ts> velobal."];
    assert.deepEqual(left(...log), []);
    assert.equal(await ask(log, "zazozon d<src/a.ts> vohurol."), "yes");
    assert.equal(await ask(log, "zazozon vohurol."), "yes");
    assert.equal(await ask(log, "zahelan d<src/a.ts> vohurol."), "unknown");
    assert.equal(await ask(log, "zazozon d<src/b.ts> vohurol."), "unknown");
    // Back: with the outcome denied, the condition is.
    assert.equal(await ask([...people, holds, "zazozon d<src/a.ts> vohurol vul."], "zazozon d<src/a.ts> velobal."), "no");
    // The sets' kinds, each resumed.
    const kinds = "zual geyel dual gavonal vohurol thohem blarl zeyer davonar velobal.";
    assert.equal(await ask([...people, kinds, "zazozon d<src/a.ts> velobal."], "zazozon d<src/a.ts> vohurol."), "yes");
    assert.equal(await ask([...people, kinds, "zalazun d<src/a.ts> velobal."], "zalazun d<src/a.ts> vohurol."), "unknown");
  });

  it("*only if*, *iff* and *unless* run on the pair too, and so does MAY in the condition", async () => {
    const hinged = (hinge: string, may = "") => `zual geyel zwal dual gavonal dwol vohurol ${hinge} zwar dwor ${may}velobal.`;
    const [held, carried] = ["zazozon d<src/a.ts> vohurol.", "zazozon d<src/a.ts> velobal."];
    assert.equal(await ask([...people, hinged("thebem blarl"), held], carried), "yes");
    assert.equal(await ask([...people, hinged("thewum blarl"), held], carried), "yes");
    assert.equal(await ask([...people, hinged("thewum blarl"), carried], held), "yes");
    assert.equal(await ask([...people, hinged("thohem blurl"), "zazozon d<src/a.ts> velobal vul."], held), "yes");
    assert.equal(await ask([...people, hinged("thohem blarl", "thomam "), carried], held), "yes");
  });

  it("two tags on one kind keep the two members apart, in a question about the whole too", async () => {
    const crossed = "zual gogozel zwal dual gogozel dwol vayebel thohem blarl zwor dwar vayebel.";
    const log = [...CATS, crossed, "zazozon dalazun vayebel."];
    assert.equal(await ask(log, "zalazun dazozon vayebel."), "yes");
    assert.equal(await ask(log, "zazozon dazozon vayebel."), "unknown");
    assert.equal(await askNew([...CATS, crossed], `yel ${crossed}`), "yes");
    assert.equal(await askNew([...CATS, crossed], "yel zual gogozel zwal dual gogozel dwol vayebel thohem blarl zwar dwor vayebel."), "unknown");
    // A question about one pair's conditional.
    assert.equal(await ask([...people, holds], "zazozon d<src/a.ts> vohurol thohem blarl zazozon d<src/a.ts> velobal."), "yes");
    assert.equal(await ask([...people, holds], "zazozon d<src/a.ts> vohurol thohem blarl zazozon d<src/b.ts> velobal."), "unknown");
  });

  it("builds only the pairs a claim names, through a chain of hinges too", async () => {
    const sees = "zual geyel zwal dual gavonal dwol vayebel thohem blarl zwar dwor vohurol.";
    const log = [...people, sees, holds, "zazozon d<src/a.ts> velobal."];
    assert.deepEqual(pairs(tr(...people, sees, holds).program), []);
    assert.deepEqual(pairs(tr(...log).program), ['azozo,lit("src/a.ts")', 'azozo,lit("src/a.ts")']);
    assert.equal(await ask(log, "zazozon d<src/a.ts> vayebel."), "yes");
    // A set with no kind holds everyone, and one of a kind only the ones the log puts in it.
    assert.deepEqual(pairs(tr(...people, holds, "zalazun d<src/a.ts> velobal.").program), ['alazu,lit("src/a.ts")']);
  });

  it("a set the condition does not name takes each member, and so does one a denied claim leaves unsaid", async () => {
    const kind = "zual geyel zwal dual gavonal dwol vohurol";
    const awake = [...people, `${kind} thohem blarl zwar guzemel.`, "zazozon guzemel."];
    assert.deepEqual(pairs(tr(...awake).program), ['azozo,lit("src/a.ts")', 'azozo,lit("src/b.ts")']);
    for (const file of ["src/a.ts", "src/b.ts"]) assert.equal(await ask(awake, `zazozon d<${file}> vohurol.`), "yes");
    assert.equal(await ask(awake, "zazozon vohurol."), "yes");
    assert.equal(await ask(awake, "zahelan d<src/a.ts> vohurol."), "unknown");
    const rain = [...people, `${kind} thohem blerulal.`];
    assert.equal(await ask([...rain, "zerulal vuzuvem."], "zahelan d<src/b.ts> vohurol."), "yes");
    assert.equal(await ask(rain, "zahelan d<src/b.ts> vohurol."), "unknown");
    // *Azozon carries nothing* is a denial of each file, and *Azozon holds nothing* of each one held.
    const unless = [...people, `${kind} thohem blurl zwar dwor velobal.`, "zazozon velobal vul."];
    assert.equal(await ask(unless, "zazozon vohurol."), "yes");
    assert.equal(await ask([...people, holds, "zazozon vohurol vul."], "zazozon d<src/a.ts> velobal."), "no");
  });

  it("a say word on the outcome is said of each pair once the condition holds", async () => {
    const ban = [...people, "zazozon dual gavonal vobohal bual geyel thohem blerulal hwovul."];
    const asked = "zazozon d<src/a.ts> vobohal bahelan hwovul.";
    assert.deepEqual(left(...ban), []);
    assert.equal(await ask(ban, asked), "unknown");
    assert.equal(await ask([...ban, "zerulal vuzuvem."], asked), "yes");
  });

  it("leaves a resume of the kind both sets share, a set with leftovers and MAY over the hinge with no row", () => {
    const sees = "zual gogozel zwal dual gogozel dwol vayebel thohem blarl";
    assert.deepEqual(left("zual gogozel dual gogozel vayebel thohem blarl zogozer guzemel."), ["noRow overlay:clause_hinge:stance"]);
    assert.deepEqual(left("zazozon zual zwal dual dwol vohurol thohem blarl zwar dwor velobal."), ["noRow joinSeries:everythingBut"]);
    assert.deepEqual(left(`thomam ${sees} zwar guzemel.`), ["noRow joinSeries:everythingBut"]);
  });
});

describe("translate: which of an *every* phrase and a new noun covers the other (word-reach.md#earlier-covers-later)", () => {
  const EACH = "zual godozel dogozel vayebel.";
  const ONE = "dogozel zual godozel vayebel.";

  it("*one cat that every dog sees* says that every dog sees a cat, and not the other way round", async () => {
    assert.deepEqual([await askNew([EACH], ONE), await askNew([ONE], EACH)], ["unknown", "yes"]);
    assert.deepEqual([await askNew([EACH], EACH), await askNew([ONE], ONE)], ["yes", "yes"]);
    assert.deepEqual([await askNew([EACH], "zogozel vuzuvem."), await askNew([ONE], "zogozel vuzuvem.")], ["unknown", "yes"]);
    for (const text of [EACH, ONE]) assert.equal(await askNew([text, "zahelan godozel."], "zahelan dogozel vayebel."), "yes", text);
    assert.equal(await askNew([ONE, "zahelan godozel."], "zahelan dogozer vayebel."), "yes");
  });

  it("so with an open *every*, a place, a count and a say word", async () => {
    const pairs = [
      ["zuam godozel dogozel vayebel.", "dogozel zuam godozel vayebel."],
      ["zual godozel vezuvel aen blohahal.", "aen blohahal zual godozel vezuvel."],
      ["zual godozel dogozel gragel vayebel.", "dogozel gragel zual godozel vayebel."],
      ["zual godozel dogozel vayebel hwuvam blalazun.", "dogozel zual godozel vayebel hwuvam blalazun."],
    ] as const;
    for (const [each, one] of pairs) assert.deepEqual([await askNew([each], one), await askNew([one], each)], ["unknown", "yes"], one);
    assert.equal(await askNew(["hwuvam blalazun zual godozel dogozel vayebel."], "hwuvam blalazun dogozel zual godozel vayebel."), "unknown");
    assert.equal(await askNew(["hwuvam blalazun dogozel zual godozel vayebel."], "zogozel vuzuvem."), "unknown");
    assert.equal(await askNew(["hwuvam blalazun dogozel zual godozel vayebel."], "hwuvam blalazun dogozel zual godozel vayebel."), "yes");
  });

  it("*a cat that no dog sees* leaves the other cats open, and so does one that none may see", async () => {
    const none = "dogozel zul godozel vayebel.";
    assert.equal(await askNew([none], "zul godozel dogozel vayebel."), "unknown");
    assert.equal(await askNew(["zul godozel dogozel vayebel."], none), "unknown");
    assert.equal(await askNew(["dogozel zual godozel vayebel hwuvum blalazun."], "zual godozel dogozel vayebel hwuvum blalazun."), "unknown");
    assert.equal(await askNew(["zual godozel dogozel vayebel hwuvum blalazun."], "zual godozel dogozel vayebel hwuvum blalazun."), "yes");
    const clash = async (...texts: string[]) => (await clashes(logOf(...texts), { lexicon: tables })).clashes.length > 0;
    const seen = ["zazozon godozel.", "zazozon dogozel vayebel."];
    assert.deepEqual([await clash(none, ...seen), await clash("zul godozel dogozel vayebel.", ...seen)], [false, true]);
    assert.equal(await clash(none, "zazozon godozel.", "zazozon dogozer vayebel."), true);
  });

  it("someone who sees everyone is one and the same for all of them", async () => {
    const [each, one] = ["dual zodozel vayebel.", "zodozel dual vayebel."];
    assert.deepEqual([await askNew([each], one), await askNew([one], each)], ["unknown", "yes"]);
    assert.equal(await askNew(["zodozel gamayam dual vayebel."], one), "yes");
  });

  it("whoever is in the act is in the set it names, whoever else is in it (universals-domains.md#not-every)", async () => {
    const seen = ["zual gwudayebel vezuvel.", "zazozon dalazun vayebel."];
    assert.deepEqual([await ask(seen, "zalazun vezuvel."), await ask(seen, "zazozon vezuvel."), await ask(seen, "zahelan vezuvel.")], ["yes", "unknown", "unknown"]);
    assert.equal(await ask([seen[0]!, "zazozon dalazun vayebel vul."], "zalazun vezuvel."), "unknown");
    const told = ["zual gwubezuyol vezuvel.", "zazozon balazun vezuyol."];
    assert.deepEqual([await ask(told, "zalazun vezuvel."), await ask(told, "zazozon vezuvel.")], ["yes", "unknown"]);
    assert.equal(await ask(["zual gwedanam blazozon vezuvel.", "zazozon dalazun vanam hadurom."], "zalazun vezuvel."), "yes");
  });

  it("a list of names has the word of a role compound, one by one (list-structure.md#a-word-for-the-whole-list)", async () => {
    const both = "zalazun zazozon zam gwuzowurol.";
    const walk = ["zalazun vowurol.", "zazozon vowurol."];
    assert.deepEqual([await ask(walk, both), await ask(walk.slice(1), both), await ask([walk[0]!, "zazozon vowurol vul."], both), await ask([walk[0]!, "zazozon gwuzowurol gul."], both)], ["yes", "unknown", "unknown", "no"]);
    // A closed list says that nobody else is one, which no act says.
    assert.equal(await ask(walk, "zalazun zazozon zal gwuzowurol."), "unknown");
    assert.deepEqual([await ask([both], "zalazun vowurol."), await ask([both], "zazozon gwuzowurol."), await ask([both], "zahelan gwuzowurol.")], ["yes", "yes", "unknown"]);
    assert.equal(await ask(["zazozon balazun vezuyol.", "zazozon bahelan vezuyol."], "zalazun zahelan zam gwubezuyol."), "yes");
    assert.deepEqual(left(both), []);
  });
});
