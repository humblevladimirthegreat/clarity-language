import assert from "node:assert/strict";
import { before, describe, it } from "node:test";

import { buildLog } from "./log.js";
import { readText } from "./read.js";
import { clashes } from "./solve.js";
import { follows } from "./solve-questions.js";
import { ownProgram, translate } from "./translate.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { warmSolver } from "./solve-warm.js";
import { endingPattern } from "../forms/word-endings.js";
import { ENDING } from "../grammar/jobs.generated.js";
import { ab } from "../ageben-marks.js";

// The solver's start, once per shard: setup, not the first test's time (solve-warm.ts).
before(warmSolver);

const tables = loadDefaultTables();
const logOf = (...texts: string[]) => buildLog(texts.map((text, at) => ({ speaker: "a", at, text })), tables);
const tr = (...texts: string[]) => translate(logOf(...texts), { lexicon: tables });
const ask = async (texts: string[], question: string) => (await follows(logOf(...texts), readText(question, tables)[0]!, { lexicon: tables })).verdict;
const clashed = async (...texts: string[]) => (await clashes(logOf(...texts), { lexicon: tables })).clashes.map((c) => c.readings);
/** A pattern for a speech-act verb: a `/v/` word with the named stand-in ending. */
const ACT_VERB = `v[a-z]+${endingPattern([ENDING.standInNamed])}`;
/** The `holds` lines of a program that are not the speech-act verb's own term. */
const besideVerb = (...texts: string[]) => ownProgram(tr(...texts).program).split("\n").filter((l) => l.startsWith("holds(") && !new RegExp(`^holds\\(${ACT_VERB}\\(`).test(l));

describe("translate: the speaker's own speech act (row 74, stand-in-roles.md#speech-act-verbs)", () => {
  it("your own statement and confirmation claim the sentence, beside the verb's term", async () => {
    const t = tr(ab("zuwen varn zalazun vehohel."), ab("zuwen vaorn zazozon vowurol."));
    assert.deepEqual(t.left, []);
    assert.match(t.program, ab(/^holds\(varn\(z\(sp\("a"\)\),d\(cl\(ehohe\(z\(alazu\)\)\)\)\)\) :- on\("t:0\.0"\)\.$/m, "varn"));
    assert.match(t.program, /^holds\(ehohe\(z\(alazu\)\)\) :- on\("t:0\.0"\)\.$/m);
    assert.match(t.program, /^holds\(owuro\(z\(azozo\)\)\) :- on\("t:0\.1"\)\.$/m);
    // The fixture's questions of sa1 and sa2.
    assert.equal(await ask([ab("zuwen varn zalazun vehohel.")], ab("yel zalazun vehohel.")), "yes");
    assert.equal(await ask([ab("zuwen vaorn zazozon vowurol.")], ab("yel zazozon vowurol.")), "yes");
  });

  it("your own statement that something may be so does not claim that it is", async () => {
    for (const word of [ab("hogugem"), ab("hunom bl_#22,7")]) assert.equal(await ask([ab(`zuwen varn zalazun ${word} vehohel.`)], ab("yel zalazun vehohel.")), "unknown");
  });

  it("your own denial claims the sentence's denial, and clashes with a claim of the sentence", async () => {
    assert.deepEqual(besideVerb(ab("zuwen vuorn zalazun veruvol.")), ['holds(neg(eruvo(z(alazu)))) :- on("t:0.0").']);
    assert.equal(await ask([ab("zuwen vuorn zalazun veruvol.")], ab("yel zalazun veruvol.")), "no");
    assert.deepEqual(await clashed(ab("zuwen varn zalazun vehohel."), ab("zuwen vuorn zalazun vehohel.")), [["t:0.0", "t:0.1"]]);
    assert.deepEqual(await clashed(ab("zuwen vuorn zalazun veruvol."), ab("zalazun veruvol.")), [["t:0.0", "t:0.1"]]);
  });

  it("a reported act claims nothing of its sentence, with another subject or with none", async () => {
    assert.deepEqual(besideVerb(ab("zazozon vaorn zalazun vezuvel."), ab("varn zazozon vozuyel."), ab("zazozon vuorn zalazun vehohel.")), []);
    assert.equal(await ask([ab("zazozon vaorn zalazun vezuvel.")], ab("yel zalazun vezuvel.")), "unknown");
    assert.deepEqual(await clashed(ab("varn zalazun vehohel."), ab("zazozon vaorn zalazun vehohel."), ab("zuwen vuorn zalazun vehohel.")), []);
  });

  it("a bare verb leaves open who made the act, with no subject term; a person told is the verb's own role", async () => {
    // stand-in-roles.md#speech-act-verbs: "Without a subject, the verb leaves open who made the act".
    const bare = tr(ab("varn zalazun vehohel."));
    assert.deepEqual(bare.left, []);
    assert.deepEqual(ownProgram(bare.program).split("\n").filter((l) => l.startsWith("holds(")), [ab('holds(varn(d(cl(ehohe(z(alazu)))))) :- on("t:0.0").', "varn")]);
    assert.equal(await ask([ab("varn zalazun vehohel.")], ab("yel zalazun vehohel.")), "unknown");
    // A role of its own beside its sentence: the act term with each role, and nothing left.
    const told = tr(ab("zazozon balazun varn zalazun vehohel."));
    assert.deepEqual(told.left, []);
    assert.match(told.program, ab(/^holds\(varn\(z\(azozo\),d\(cl\(ehohe\(z\(alazu\)\)\)\),b\(alazu\)\)\) :- on\("t:0\.0"\)\.$/m, "varn"));
  });

  it("the other six verbs claim nothing of their sentence, your own too", () => {
    assert.deepEqual(besideVerb(...[ab("vorn"), ab("vern"), ab("vurn"), ab("vaern"), ab("vuern"), ab("vuarn")].map((verb) => ab(`zuwen ${verb} zalazun vudurul.`))), []);
  });

  it("reads a plain statement of the one speaker only", async () => {
    // Several speakers, a denied verb, and the act asked as a question.
    assert.deepEqual(besideVerb(ab("zuwenx varn zalazun vehohel."), ab("zuwen thul varn zalazun vehohel.")), []);
    assert.equal(await ask([ab("zalazun vehohel.")], ab("yel zuwen vuorn zalazun vehohel.")), "unknown");
    // The person told goes before the verb, and the act is still yours.
    assert.deepEqual(besideVerb(ab("zuwen balazun varn zalazun vehohel.")), ['holds(ehohe(z(alazu))) :- on("t:0.0").']);
  });

  it("claims the sentence by its own term: its denial, and the group of a joined one", async () => {
    assert.deepEqual(besideVerb(ab("zuwen varn zalazun vehohel vul.")), ['holds(neg(ehohe(z(alazu)))) :- on("t:0.0").']);
    assert.deepEqual(await clashed(ab("zuwen varn zalazun vehohel vul."), ab("zalazun vehohel.")), [["t:0.0", "t:0.1"]]);
    // Your denial of a denied sentence claims it.
    assert.deepEqual(besideVerb(ab("zuwen vuorn zalazun vehohel vul.")), ['holds(ehohe(z(alazu))) :- on("t:0.0").']);
    const joined = ab("zuwen varn zalazun vehohel xal zahelan veruvol.");
    assert.ok(besideVerb(joined).includes('holds(grp("t:0.0","d")) :- on("t:0.0").'));
    assert.equal(await ask([joined], ab("yel zahelan veruvol.")), "yes");
    assert.equal(await ask([ab("zuwen vuorn zalazun vehohel xal zahelan veruvol."), ab("zalazun vehohel.")], ab("yel zahelan veruvol.")), "no");
  });
});

describe("translate: a sentence after a speech-act verb is its own term (row 64, stand-in-roles.md#speech-act-verbs)", () => {
  const verbTerm = (text: string) => new RegExp(`^holds\\((${ACT_VERB}\\(.*)\\) :- on\\("t:0\\.0"\\)\\.$`, "m").exec(tr(text).program)?.[1];

  it("a standalone stance join leaves the sentence's term untouched, and is a note on the sentence", async () => {
    const t = tr(ab("zuwen varn zalazun thul vehohel."));
    assert.deepEqual(t.left, []);
    assert.deepEqual(t.notes.map((n) => `${n.reading} ${n.frame.key}`), ["t:0.0/d joinSeries:not:standalone"]);
    assert.equal(verbTerm(ab("zuwen varn zalazun thul vehohel.")), ab('varn(z(sp("a")),d(cl(ehohe(z(alazu)))))', "varn"));
    assert.equal(await ask([ab("zuwen varn zalazun thul vehohel.")], ab("yel zalazun vehohel.")), "yes");
  });

  it("a denied sentence is `cl(neg(T))`, which a plain one never fits, either way", async () => {
    const denied = ab("zazozon varn zalazun vehohel vul.");
    assert.deepEqual(tr(denied).left, []);
    assert.equal(verbTerm(denied), ab("varn(z(azozo),d(cl(neg(ehohe(z(alazu))))))", "varn"));
    assert.equal(await ask([denied], ab(`yel ${denied}`)), "yes");
    assert.equal(await ask([denied], ab("yel zazozon varn zalazun vehohel.")), "unknown");
    assert.equal(await ask([ab("zazozon varn zalazun vehohel.")], ab(`yel ${denied}`)), "unknown");
  });

  it("a joined sentence is its group's term, whose rules claim nothing while it is only reported", async () => {
    const joined = ab("zazozon varn zalazun vehohel xal zahelan veruvol.");
    const t = tr(joined);
    assert.deepEqual(t.left, []);
    assert.equal(verbTerm(joined), ab('varn(z(azozo),d(cl(grp("t:0.0","d"))))', "varn"));
    assert.match(t.program, /^holds\(ehohe\(z\(alazu\)\)\) :- holds\(grp\("t:0\.0","d"\)\), on\("t:0\.0"\)\.$/m);
    assert.equal(await ask([joined], ab(`yel ${joined}`)), "yes");
    assert.equal(await ask([joined], ab("yel zalazun vehohel.")), "unknown");
    // An or list is another sentence, and a sequence keeps its order.
    assert.equal(await ask([joined], ab("yel zazozon varn zalazun vehohel xel zahelan veruvol.")), "unknown");
    assert.equal(await ask([ab("zazozon varn zalazun vehohel xan zahelan veruvol.")], ab("yel zazozon varn zahelan veruvol xan zalazun vehohel.")), "unknown");
  });

  it("a joined sentence that is no group has no row, and is never `cl(be)`", () => {
    // A restrictor on a clause of the sentence.
    assert.deepEqual(tr(ab("zazozon varn zalazun vehohel xal zalazur hual veruvol.")).left.map((l) => `${l.reason} ${l.construction}`), ["noRow clauseJoin"]);
  });

  it("a clause of the sentence, or an item of an *or* list or a denial, can resume an earlier word (pronouns.md#resume-r)", async () => {
    const said = ab("zazozon varn zalazun vehohel xal zalazur veruvol.");
    assert.deepEqual(tr(said).left, []);
    assert.equal(await ask([said], ab("yel zazozon varn zalazun vehohel xal zalazun veruvol.")), "yes");
    assert.equal(await ask([said], ab("yel zalazun vehohel.")), "unknown");
    assert.equal(await ask([ab("zalazun vowurol xel zalazur vehohel. zalazun vowurol vul.")], ab("yel zalazun vehohel.")), "yes");
    assert.equal(await ask([ab("zalazun vowurol xul zalazur vehohel.")], ab("yel zalazun vehohel.")), "no");
    assert.equal(await ask([ab("zodozel vowurol xel zodozer vehohel.")], ab("yel zodozel vuzuvem.")), "unknown");
  });

  it("a first mention in a clause of the sentence is said as its kind, and brings no such thing in", async () => {
    const said = ab("zazozon varn zalazun dodozel vayebel xal zahelan veruvol.");
    assert.deepEqual(tr(said).left, []);
    assert.doesNotMatch(tr(said).program, /isa\(nm|nm\("t:0\.0/);
    assert.equal(await ask([said], ab(`yel ${said}`)), "yes");
    assert.equal(await ask([said], ab("yel zazozon varn zalazun dogozel vayebel xal zahelan veruvol.")), "unknown");
  });
});

describe("translate: a stand-in right before a period stands for the next sentence (sentence-linkers.md#past-a-period)", () => {
  const same = async (before: string, inline: string, question: string, verdict: string) => {
    assert.deepEqual(tr(before).left, [], before);
    assert.deepEqual([await ask([before], question), await ask([inline], question)], [verdict, verdict], before);
  };

  it("a speech-act verb takes it as its content, as it takes the sentence right after it", async () => {
    await same(ab("zuwen vuorn. zodozel veruvol."), ab("zuwen vuorn zodozel veruvol."), ab("yel zodozel veruvol."), "no");
    await same(ab("zuwen varn. zalazun vehohel."), ab("zuwen varn zalazun vehohel."), ab("yel zalazun vehohel."), "yes");
    await same(ab("zuwen vuorn. zalazun vehohel vul."), ab("zuwen vuorn zalazun vehohel vul."), ab("yel zalazun vehohel."), "yes");
    await same(ab("zazozon varn. zalazun vehohel."), ab("zazozon varn zalazun vehohel."), ab("yel zalazun vehohel."), "unknown");
    await same(ab("zuwen vorn. zalazun vudurul."), ab("zuwen vorn zalazun vudurul."), ab("yel zalazun vudurul."), "unknown");
    assert.deepEqual(await clashed(ab("zuwen vuorn. zalazun veruvol."), ab("zalazun veruvol.")), [["t:0.0", "t:0.2"]]);
  });

  it("a stand-in in a role, and a chain of them, leaves nothing claimed", async () => {
    await same(ab("zazozon vezuyol balazun darl. zodozel veruvol."), ab("zazozon vezuyol balazun darl zodozel veruvol."), ab("yel zodozel veruvol."), "unknown");
    await same(ab("zazozon vayebel darn. zahelan vehohel."), ab("zazozon vayebel darn zahelan vehohel."), ab("yel zazozon vayebel darn zahelan vehohel."), "yes");
    await same(ab("gagugom zarn. zalazun vehohel."), ab("gagugom zarn zalazun vehohel."), ab("yel zalazun vehohel."), "unknown");
    await same(ab("zazozon vezuyol darl. zahelan vezuyol darl. zalazun veruvol."), ab("zazozon vezuyol darl zahelan vezuyol darl zalazun veruvol."), ab("yel zahelan vezuyol darl zalazun veruvol."), "unknown");
  });

  it(ab("only the one sentence is taken, and a later `darth` still reaches it"), async () => {
    const told = [ab("zuwen vuorn. zalazun vowurol. zahelan vaorn darth.")];
    assert.equal(await ask(told, ab("yel zalazun vowurol.")), "no");
    assert.equal(await ask(told, ab("yel zahelan vaorn zalazun vowurol.")), "yes");
    assert.equal(await ask([ab("zuwen vuorn. zalazun vowurol. zahelan veruvol.")], ab("yel zahelan veruvol.")), "yes");
  });

  it("a verb with its content, a verb with a word after it, a new act, a linker and another speaker take nothing", async () => {
    for (const text of [ab("zuwen vuorn darth. zalazun vowurol."), ab("zuwen varn balazun. zalazun vowurol."), ab("zuwen vuorn. yal zalazun vowurol."), ab("zuwen vuorn. xezem zalazun vowurol.")]) {
      assert.equal(await ask([ab(`zahelan veruvol. ${text}`)], ab("yel zalazun vowurol.")), "yes", text);
    }
    const two = buildLog([{ speaker: "a", at: 0, text: ab("zuwen vuorn.") }, { speaker: "b", at: 1, text: ab("zalazun vowurol.") }], tables);
    assert.equal((await follows(two, readText(ab("yel zalazun vowurol."), tables)[0]!, { lexicon: tables })).verdict, "yes");
  });

  it("a sentence whose holder has no row is left with it, and never claimed", () => {
    const t = tr(ab("zazozon vezuyol darl. zalazun thomam vehohel."));
    assert.deepEqual(t.left.map((l) => [l.reading, l.reason]), [["t:0.0", "unused"], ["t:0.1", "noRow"]]);
    assert.deepEqual(t.readings, []);
  });

  it("a hinge takes it as its condition: *if*, *only if*, *iff*, *unless* and *even if* claim it no more than the sentence with no period does", async () => {
    for (const hinge of [ab("thohem blarl"), ab("thebem blarl"), ab("thewum blarl"), ab("thohem blurl")]) {
      const host = ab(`zazozon veruvol ${hinge}`);
      await same(ab(`${host}. zalazun vowurol.`), ab(`${host} zalazun vowurol.`), ab("zalazun vowurol."), "unknown");
      await same(ab(`${host}. zalazun vowurol.`), ab(`${host} zalazun vowurol.`), ab("zazozon veruvol."), "unknown");
    }
    await same(ab("zazozon veruvol thezem thohem blarl. zalazun vowurol."), ab("zazozon veruvol thezem thohem blarl zalazun vowurol."), ab("zalazun vowurol."), "unknown");
    await same(ab("zazozon veruvol thezem thohem blarl. zalazun vowurol."), ab("zazozon veruvol thezem thohem blarl zalazun vowurol."), ab("zazozon veruvol."), "yes");
    // The hinge runs: with the condition told, the outcome holds.
    assert.equal(await ask([ab("zazozon veruvol thohem blarl. zalazun vowurol."), ab("zalazun vowurol.")], ab("zazozon veruvol.")), "yes");
    assert.equal(await ask([ab("zazozon veruvol thebem blarl. zalazun vowurol."), ab("zazozon veruvol.")], ab("zalazun vowurol.")), "yes");
  });

  it("*because*, *although* and a channel state it, also when it is a kind of clause the hinge has no row for", async () => {
    for (const hinge of [ab("thahum blarl"), ab("thebem thahum blarl"), ab("thezem blarl"), ab("hahom blarl"), ab("theyom blarl")]) {
      const host = ab(`zazozon veruvol ${hinge}`);
      await same(ab(`${host}. zalazun vowurol.`), ab(`${host} zalazun vowurol.`), ab("zalazun vowurol."), "yes");
      await same(ab(`${host}. zalazun vowurol.`), ab(`${host} zalazun vowurol.`), ab("zazozon veruvol."), "yes");
    }
    // A holder over the hinge holds the reason too.
    const view = ab("zazozon theyolazahelan veruvol thahum blarl");
    await same(ab(`${view}. zalazun vowurol.`), ab(`${view} zalazun vowurol.`), ab("zalazun vowurol."), "unknown");
    await same(ab(`${view}. zalazun vowurol.`), ab(`${view} zalazun vowurol.`), ab("zalazun theyolazahelan vowurol."), "yes");
    const left = ab("zazozon vowurol thahum blarl. zalazun vozuyexal.");
    assert.deepEqual(tr(left).left.map((l) => l.reading), ["t:0.0"]);
    assert.equal(await ask([left], ab("zalazun vozuyexal.")), "yes");
    // A condition with no row is no claim, nor is a reason inside one.
    assert.equal(await ask([ab("zazozon veruvol thohem blarl. zalazun vowurol vul.")], ab("zalazun vowurol.")), "unknown");
    assert.equal(await ask([ab("zazozon veruvol thohem blarl. zalazun vowurol thahum blarl. zahelan vozuyel.")], ab("zahelan vozuyel.")), "unknown");
    assert.equal(await ask([ab("zazozon veruvol thahum blarl. zalazun vowurol thahum blarl. zahelan vozuyel.")], ab("zahelan vozuyel.")), "yes");
  });

  it("a hinge takes no new act, no sentence with a linker, and nothing another speaker says", async () => {
    assert.equal(await ask([ab("zazozon veruvol thohem blarl. xezem zalazun vowurol.")], ab("zalazun vowurol.")), "yes");
    assert.equal(await ask([ab("zazozon veruvol thohem blarl. yal zalazun vowurol.")], ab("zalazun vowurol.")), "yes");
    const two = buildLog([{ speaker: "a", at: 0, text: ab("zazozon veruvol thohem blarl.") }, { speaker: "b", at: 1, text: ab("zalazun vowurol.") }], tables);
    assert.equal(two.readings[0]!.links.find((l) => l.kind === "grounds")?.to, undefined);
    assert.equal((await follows(two, readText(ab("zalazun vowurol."), tables)[0]!, { lexicon: tables })).verdict, "yes");
    assert.equal((await follows(two, readText(ab("zazozon veruvol."), tables)[0]!, { lexicon: tables })).verdict, "unknown");
  });

  it("a hinge's reading is as it was once the program is written", () => {
    const log = logOf(ab("zazozon veruvol thezem thohem blarl. zalazun vowurol."));
    translate(log, { lexicon: tables });
    const { frames, links } = log.readings[0]!;
    assert.deepEqual(frames.filter((f) => f.family === "hinge").map((f) => f.hosted?.kind), ["pronoun", "pronoun"]);
    assert.deepEqual(links.filter((l) => l.kind === "standIn").map((l) => l.to), [undefined]);
  });

  it("the readings are as they were once the program is written", () => {
    const log = logOf(ab("zuwen vuorn. zazozon vezuyol darl. zalazun vowurol."));
    translate(log, { lexicon: tables });
    assert.deepEqual(log.readings.map((r) => [r.claim.verb?.kind === "thing" && r.claim.verb.details.length, r.claim.roles.object?.kind]), [[0, undefined], [0, "pronoun"], [0, undefined]]);
  });
});
