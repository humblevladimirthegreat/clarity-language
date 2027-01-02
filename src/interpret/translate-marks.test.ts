// What a word says beside its claim (row 100, translate-marks.ts), and the words that take something back of the one they grade (`hedgeOf`).
import assert from "node:assert/strict";
import { before, describe, it } from "node:test";

import { loadDefaultTables } from "../parse/default-tables.js";
import { buildLog, readQuestion } from "./log.js";
import { readText } from "./read.js";
import { clashes, fill } from "./solve.js";
import { follows } from "./solve-questions.js";
import { warmSolver } from "./solve-warm.js";
import { translate } from "./translate.js";
import { ab } from "../ageben-marks.js";

// The solver's start, once per shard: setup, not the first test's time (solve-warm.ts).
before(warmSolver);

const tables = loadDefaultTables();
const read = (said: string) => buildLog([{ speaker: "a", at: 0, text: said }], tables);
const check = async (said: string, answers: Record<string, string>): Promise<void> => {
  const log = read(said);
  for (const [asked, right] of Object.entries(answers)) assert.equal((await follows(log, readText(asked, tables)[0]!, { lexicon: tables, asker: { turn: 0 } })).verdict, right, `${said} ? ${asked}`);
};
const clashed = async (said: string): Promise<boolean> => (await clashes(read(said), { lexicon: tables })).clashes.length > 0;
const left = (said: string): string[] => translate(read(said), { lexicon: tables }).left.map((l) => `${l.reason} ${l.key}`);

describe("marks: a question with the word asks for it too", () => {
  it("a fill question asks for the mark as well", async () => {
    const who = async (said: string) => (await fill(read(said), readText(ab("yel zazozonx dar vezuyol."), tables)[0]!, { lexicon: tables, asker: { turn: 0 } })).fillers.map((f) => f.term.join(" "));
    assert.deepEqual(await who(ab("zazozonx vezuyol dalazun.")), [ab("dalazun")]);
    assert.deepEqual(await who(ab("zazozon vezuyol dalazun.")), []);
  });
  it("LIVE is present and MEMORY past (knowing.md#live-vs-memory)", async () => {
    await check(ab("zazozon thevum vowurol."), { [ab("zazozon thugem vowurol.")]: "unknown", [ab("zazozon vowurol.")]: "yes" });
    await check(ab("zazozon thubom vowurol."), { [ab("zazozon thevum vowurol.")]: "unknown" });
    await check(ab("zazozon zalazun zal thevum vowurol."), { [ab("zazozon thevum vowurol.")]: "yes", [ab("zazozon thugem vowurol.")]: "unknown" });
    // A bare sentence keeps the channel before it, and a holder's channel has a time as yours has.
    await check(ab("zazozon thevum vowurol. zalazun vozuyel."), { [ab("zalazun thevum vozuyel.")]: "yes", [ab("zalazun thugem vozuyel.")]: "unknown" });
    await check(ab("zazozon thevumalazun vowurol."), { [ab("zazozon thevumalazun vowurol.")]: "yes", [ab("zazozon thugemalazun vowurol.")]: "unknown" });
  });

  it("a channel says which one it is, how strong the evidence is, and whom or when it names", async () => {
    // evidentiality.md#evidentiality: "each one says what your claim rests on".
    await check(ab("zazozon thebam vowurol."), { [ab("zazozon vowurol.")]: "yes", [ab("zazozon thanam vowurol.")]: "unknown", [ab("zazozon thebal vowurol.")]: "unknown", [ab("zazozon thebar vowurol.")]: "unknown" });
    await check(ab("zazozon vowurol."), { [ab("zazozon thebam vowurol.")]: "unknown" });
    await check(ab("zahelan thevum vagamul."), { [ab("zahelan thevul vagamul.")]: "unknown", [ab("zahelan thevur vagamul.")]: "unknown", [ab("zahelan thevum vagamul.")]: "yes" });
    await check(ab("zalazun thebam blazozon vowurol. zalazun vehohel."), { [ab("zalazun thebam blahelan vowurol.")]: "unknown", [ab("zalazun thebam vowurol.")]: "yes", [ab("zalazun thebam blazozon vehohel.")]: "yes", [ab("zalazun thebam blahelan vehohel.")]: "unknown" });
    await check(ab("zalazun thebam blugorum grugel vowurol."), { [ab("zalazun thebam blugorum gragel vowurol.")]: "unknown", [ab("zalazun thebam blugorum grugel vowurol.")]: "yes" });
    await check(ab("zalazun thebam blazozon vowurol vul."), { [ab("zalazun thebam blahelan vowurol.")]: "no" });
    // On LIVE an offset only repeats *now* (dated-channel.md#now).
    await check(ab("zalazun thugem vowurol."), { [ab("zalazun thugem blugorum gramol vowurol.")]: "yes" });
  });

  it("the date of a plan or a want, and how far a plan or a scene goes, are asked for too", async () => {
    await check(ab("zuwen thagom blazurom gragel vowurol."), { [ab("zuwen thagom blazurom grabal vowurol.")]: "unknown", [ab("zuwen thagom blazurom gragel vowurol.")]: "yes" });
    await check(ab("zazozon thalom bl_#22,7 vowurol.", "zazozon thalom", "vowurol"), { [ab("zazozon thalom bl_#23,7 vowurol.", "zazozon thalom", "vowurol")]: "unknown", [ab("zazozon thalom bl_#22,7 vowurol.", "zazozon thalom", "vowurol")]: "yes", [ab("zazozon thalom vowurol.")]: "yes" });
    // intention.md: `-m` is the steps, a level of its own.
    await check(ab("zuwen thagor vowurol."), { [ab("zuwen thagom vowurol.")]: "unknown", [ab("zuwen thagor vowurol.")]: "yes" });
    const scene = read(ab("zalazun theyum vowurol."));
    for (const [asked, right] of [[ab("zalazun theyul vowurol."), "unknown"], [ab("zalazun theyum vowurol."), "yes"]] as const)
      assert.equal((await follows(scene, readQuestion(scene, asked, tables, { speaker: "a" })[0]!, { lexicon: tables })).verdict, right, asked);
  });

  it("a person has their people in the role that says so (plurality.md#associative)", async () => {
    await check(ab("zazozon dazozonx vayebel."), { [ab("zazozonx dazozonx vayebel.")]: "unknown", [ab("zazozon dazozonx vayebel.")]: "yes" });
    await check(ab("zazozon vazozonx."), { [ab("zazozonx vazozonx.")]: "unknown" });
  });

  it("a claim measured from a snapshot nobody claims is no claim of now (as-of.md#as-of)", async () => {
    assert.equal(await clashed(ab("zazozon hunom bl_#22,7 vehohel. zazozon vehohel vul.", "zazozon hunom", "vehohel. zazozon vehohel vul")), false);
    assert.equal(await clashed(ab("zazozon hunom bl_#22,7 vehohel. zazozon hunom bl_#22,7 vehohel vul.", "zazozon hunom", "vehohel. zazozon hunom", "vehohel vul")), true);
    assert.equal(await clashed(ab("zazozon henam bl_#22,7 vehohel. zazozon vehohel vul.", "zazozon henam", "vehohel. zazozon vehohel vul")), true);
    await check(ab("zazozon hunom bl_#22,7 vehohel. zazozon vehohel vul.", "zazozon hunom", "vehohel. zazozon vehohel vul"), { [ab("zazozon vehohel.")]: "no", [ab("zazozon hunom bl_#22,7 vehohel.", "zazozon hunom", "vehohel")]: "yes", [ab("zazozon hunom bl_#23,7 vehohel.", "zazozon hunom", "vehohel")]: "unknown" });
    // No rule about sitting takes it.
    await check(ab("zazozon hunom bl_#22,7 vehohel. zalazun vowurol thohem blarl zazozon vehohel.", "zazozon hunom", "vehohel. zalazun vowurol thohem blarl zazozon vehohel"), { [ab("zalazun vowurol.")]: "unknown" });
  });

  it("a claim of one time and a denial of the other do not clash", async () => {
    assert.equal(await clashed(ab("zazozon thevum vowurol. zazozon thugem vowurol vul.")), false);
    assert.equal(await clashed(ab("zazozon thevumalazun vowurol. zazozon thugemalazun vowurol vul.")), false);
    assert.equal(await clashed(ab("zazozon thevum vowurol. zazozon thevum vowurol vul.")), true);
    await check(ab("zazozon thevum vowurol vul."), { [ab("zazozon thugem vowurol.")]: "unknown", [ab("zazozon thevum vowurol.")]: "no", [ab("zazozon vowurol.")]: "no" });
  });

  it(ab("the ends of the settled-to-passing scale, `-m` the best guess (knowing.md#when-unsure)", "-m"), async () => {
    await check(ab("zuwen thalor vowurol."), { [ab("zuwen thalol vowurol.")]: "unknown", [ab("zuwen thalor vowurol.")]: "yes", [ab("zuwen thalom vowurol.")]: "yes" });
    await check(ab("zuwen thagor vowurol."), { [ab("zuwen thagol vowurol.")]: "unknown" });
    await check(ab("zuwen thogem vowurol."), { [ab("zuwen thogel vowurol.")]: "unknown", [ab("zuwen thogem vowurol.")]: "yes" });
    await check(ab("zazozon huvur vowurol."), { [ab("zazozon huvul vowurol.")]: "unknown", [ab("zazozon huvum vowurol.")]: "yes" });
    await check(ab("zazozon dogozel wawul guzemel vayebel."), { [ab("zazozon dogozel wawur guzemel vayebel.")]: "unknown", [ab("zazozon dogozel wawum guzemel vayebel.")]: "yes" });
  });

  it("CAUSE says how the outcome comes about (cause.md#mechanism)", async () => {
    await check(ab("zazozon vowurol thahum blerulal."), { [ab("zazozon vowurol thewom thahum blerulal.")]: "unknown" });
    await check(ab("zazozon vowurol thewom thahum blerulal."), { [ab("zazozon vowurol thewom thahum blerulal.")]: "yes", [ab("zazozon vowurol thahum blerulal.")]: "yes" });
  });

  it("a person with their people is more than the person (plurality.md#associative)", async () => {
    await check(ab("zuwen vowurol."), { [ab("zuwenx vowurol.")]: "unknown" });
    await check(ab("zazozonx vowurol."), { [ab("zazozon vowurol.")]: "yes", [ab("zazozonx vowurol.")]: "yes" });
    await check(ab("zazozon vowurol."), { [ab("zazozonx vowurol.")]: "unknown" });
    // Of two joined people only the one with `-x` needs a reading that says so.
    await check(ab("zazozonx vowurol. zalazun vowurol."), { [ab("zazozonx zalazun zam vowurol.")]: "yes", [ab("zazozon zalazunx zam vowurol.")]: "unknown" });
    assert.equal(await clashed(ab("zazozonx vowurol. ul zazozor vowurol vul.")), false);
    await check(ab("zazozonx vowurol. ul zazozor vowurol vul."), { [ab("zazozon vowurol.")]: "no" });
  });

  it("a degree on a restrictor waits for a reading that has it (very-and-slightly.md#grading-a-quality)", async () => {
    await check(ab("zazozon vowurol hal."), { [ab("zazozon vowurol wamezem hal.")]: "unknown" });
    await check(ab("zazozon vowurol wamezem hal."), { [ab("zazozon vowurol hal.")]: "yes", [ab("zazozon vowurol wamezem hal.")]: "yes" });
    assert.deepEqual(left(ab("zazozon vowurol wamezem hal.")), []);
    await check(ab("zazozon godozel."), { [ab("zazozon wuhuram godozel.")]: "unknown" });
    await check(ab("zazozon wuhuram godozel."), { [ab("zazozon wuhuram godozel.")]: "yes", [ab("zazozon godozel.")]: "yes" });
  });
});

describe("a word that takes something back of the one it grades", () => {
  it("a likelihood beside a channel is no claim (number-roles.md#number-as-stance-by-marker)", async () => {
    await check(ab("verulal thubol th+50."), { [ab("verulal.")]: "unknown", [ab("verulal thubol th+50.")]: "yes" });
  });

  it(ab("`waburom` fits in part, and a mention speaks of the spelling"), async () => {
    await check(ab("zazozon waburom godozel."), { [ab("zazozon godozel.")]: "unknown", [ab("zazozon waburom godozel.")]: "yes" });
    await check(ab("glegol z<kimchi> gamezem."), { [ab("z<kimchi> gamezem.")]: "unknown", [ab("glegol z<kimchi> gamezem.")]: "yes" });
    await check(ab("z<kimchi> gamezem."), { [ab("glegol z<kimchi> gamezem.")]: "unknown" });
    assert.deepEqual([left(ab("zazozon waburom godozel.")), left(ab("glegol z<kimchi> gamezem."))], [[], []]);
  });

  it("a plain degree word on a frame word leaves the answer as it is without the word (very-and-slightly.md#grading-a-quality)", async () => {
    await check(ab("zazozon vowurol wuhuram thebam."), { [ab("zazozon vowurol.")]: "yes", [ab("zazozon vowurol thebam.")]: "yes" });
    await check(ab("zazozon vowurol welazem thomam."), { [ab("zazozon vowurol.")]: "unknown" });
    await check(ab("zazozon vowurol welazem tholezem."), { [ab("zazozon vowurol.")]: "yes" });
    await check(ab("zazozon vowurol welazem theguyom."), { [ab("zazozon vowurol.")]: "unknown" });
    await check(ab("zazozon wadowem thelom vowurol."), { [ab("zazozon vowurol.")]: "no" });
    assert.deepEqual([left(ab("zazozon vowurol wuhuram thebam.")), left(ab("zazozon vowurol welazem thomam.")), left(ab("zazozon vowurol welazem theguyom."))], [["dropped slot:nextDescriber"], [], []]);
  });

  it("a hedge on a frame no row reads leaves the sentence out, and the reason names the word", async () => {
    for (const [said, asked] of [[ab("zazozon vowurol waburom thebam."), ab("zazozon vowurol.")], [ab("zazozon vowurol waburom hual."), ab("zazozon vowurol hual.")], [ab("zazozon waburom thelom vowurol."), ab("zazozon vowurol.")]] as const) {
      await check(said, { [asked]: "unknown" });
      assert.match(left(said).join(), ab(/^hedged by "waburom" /, "waburom"), said);
    }
    assert.deepEqual(left(ab("zazozon vowurol wruwul thebam.")), [ab('hedged by "wruwul" overlay:evidential:stance', "wruwul")]);
    // *Almost always* has a reading of its own (special-values.md#special-number-as-verb-and-adverb).
    assert.deepEqual(left(ab("zazozon vowurol wruwul hual.")), []);
  });

  it("a hedge right before *because* or *although* leaves the link open, and both facts stand (longer-chains.md#complex-chaining)", async () => {
    await check(ab("zahelan vudurul waburom thahum blerulal."), { [ab("zahelan vudurul.")]: "yes", [ab("zahelan vudurul thahum blerulal.")]: "unknown", [ab("zahelan vudurul waburom thahum blerulal.")]: "yes" });
    const said = (hinge: string) => ab(`zahelan vudurul ${hinge} blarl zalazun vezuyol.`);
    for (const hinge of [ab("thahum"), ab("thezem")]) await check(said(ab(`waburom ${hinge}`)), { [ab("zahelan vudurul.")]: "yes", [ab("zalazun vezuyol.")]: "yes", [said(hinge)]: "unknown", [said(ab(`waburom ${hinge}`))]: "yes", [said(ab(`thomam ${hinge}`))]: "unknown", [said(ab(`wruwul ${hinge}`))]: "unknown" });
    // The link said in full is no answer to *sort of because*, as a full fit is none to *sort of a dog*.
    await check(said(ab("thahum")), { [said(ab("waburom thahum"))]: "unknown" });
    await check(said(ab("wruwul thahum")), { [ab("zahelan vudurul.")]: "yes", [said(ab("thahum"))]: "unknown" });
    // The fault the ending adds is held back with the link.
    await check(said(ab("waburom thahul")), { [said(ab("thahul"))]: "unknown", [said(ab("waburom thahul"))]: "yes", [said(ab("waburom thahum"))]: "yes" });
    await check(said(ab("waburom thahum")), { [said(ab("waburom thahul"))]: "unknown" });
    assert.deepEqual([left(said(ab("waburom thahum"))), left(said(ab("waburom thezem"))), left(said(ab("wruwul thahum")))], [[], [], []]);
  });

  it("a hedged link holds in a holder's view and for each member of a set", async () => {
    await check(ab("zahelan thevumalazun vudurul waburom thahum blerulal."), { [ab("zahelan thevumalazun vudurul.")]: "yes", [ab("zahelan thevumalazun vudurul thahum blerulal.")]: "unknown", [ab("zahelan thevumalazun vudurul waburom thahum blerulal.")]: "yes", [ab("zahelan vudurul.")]: "unknown" });
    await check(ab("zual godozel vehohel waburom thahum blerulal. zazozon godozel."), { [ab("zazozon vehohel.")]: "yes", [ab("zazozon vehohel thahum blerulal.")]: "unknown", [ab("zazozon vehohel waburom thahum blerulal.")]: "yes" });
  });

  it("a hedged link beside a frame no row reads with it leaves the sentence out, and the reason names the word", () => {
    const hedged = ab('hedged by "waburom" overlay:clause_hinge:stance', "waburom");
    for (const said of [
      ab("thomam zahelan vudurul waburom thahum blerulal."),
      ab("zahelan vudurul thomam waburom thahum blerulal."),
      ab("zahelan vudurul thebem waburom thahum blerulal."),
      ab("zahelan huam vudurul waburom thahum blerulal."),
      ab("zahelan vudurul waburom thahum thul blarl zalazun vezuyol."),
      ab("zahelan vudurul hwovol waburom thahum blerulal."),
      ab("zahelan vudurul waburom thezem thohem blerulal."),
      ab("zahelan vudurul waburom thohem blerulal."),
      ab("zahelan vudurul waburom wruwul thahum blerulal."),
    ]) assert.deepEqual(left(said), [hedged], said);
  });

  it("an error bound makes a count a range (stacked-markers.md#stacked-markers)", async () => {
    await check(ab("zazozon dogozelx wruabal grazal vayebel."), { [ab("zazozon dogozelx grazal vayebel.")]: "unknown", [ab("zazozon dogozelx wruabal grazal vayebel.")]: "yes" });
    const count = (said: string) => /^count\(.*,(rng\(.*\))\) :-/m.exec(translate(read(said), { lexicon: tables }).program)?.[1];
    assert.equal(count(ab("zazozon dogozelx wruabal grazal vayebel.")), ab("rng(v(4),v(6),oel)", "oel"));
    assert.equal(count(ab("zazozon dogozelx w+-5% g+100 vayebel.")), ab("rng(v(95),v(105),oel)", "oel"));
    assert.equal(count(ab("zogozelx w+-2%* g+40% vehohel.")), ab("rng(pct(38),pct(42),oel)", "oel"));
    assert.deepEqual(left(ab("zazozon dogozelx wruabal grazal vayebel.")), []);
  });
});

describe("marks: what a say goes against (permission-consent.md#say-words)", () => {
  it("*contrary to* and a noun is about the act after the say word, and about the say before it", async () => {
    const [act, say] = [ab("zazozon vowurol hwuvam uom blerulal."), ab("zazozon vowurol uom blerulal hwuvam.")];
    await check(act, { [act]: "yes", [say]: "unknown" });
    await check(say, { [act]: "unknown", [say]: "yes", [ab("zazozon vowurol hwuvam.")]: "yes" });
    await check(ab("zazozon vowurol uom blalazun hwuvam."), { [ab("zazozon vowurol uom blalazun hwuvam.")]: "yes", [say]: "unknown" });
    assert.deepEqual(left(say), []);
  });
});

it("what possibly covers is not claimed, and leaves a denial be (scope-islands.md#scope-islands)", async () => {
  await check(ab("zazozon hogugem vowurol."), { [ab("zazozon vowurol.")]: "unknown", [ab("zazozon hogugem vowurol.")]: "yes", [ab("zazozon vowurol hogugem.")]: "yes", [ab("zazozon vowurol vul.")]: "unknown" });
  await check(ab("zazozon hogugem vowurol vul."), { [ab("zazozon vowurol.")]: "unknown", [ab("zazozon vowurol vul.")]: "unknown" });
  await check(ab("zual gogozel hogugem vowurol. zazozon gogozel."), { [ab("zazozon vowurol.")]: "unknown", [ab("zual gogozel hogugem vowurol.")]: "yes" });
  await check(ab("zazozon vowurol veruvol val hogugem."), { [ab("zazozon vowurol hogugem.")]: "yes", [ab("zazozon vowurol.")]: "unknown" });
  await check(ab("zazozon hogugem godozel. zual godozel vowurol."), { [ab("zazozon godozel.")]: "unknown", [ab("zazozon vowurol.")]: "unknown" });
  for (const said of [ab("zazozon hogugem vowurol."), ab("zual gogozel hogugem vowurol. zazozon gogozel.")]) assert.equal(await clashed(ab(`${said} zazozon vowurol vul.`)), false, said);
});

describe("what *possibly* or an unclaimed snapshot covers in one clause is that clause's alone (scope-islands.md#scope-islands, as-of.md#as-of)", () => {
  const [sits, maySit, would] = [ab("zalazun vehohel."), ab("zalazun hogugem vehohel."), ab("zalazun hunom bl_#22,7 vehohel.")];
  const [walks, mayWalk] = [ab("zazozon vowurol."), ab("zazozon hogugem vowurol.")];
  // Each sentence says *Alazun may be sitting* and *Azozon walks*, in two clauses.
  for (const said of [ab("zalazun hogugem vehohel xal zazozon vowurol."), ab("zazozon vowurol xal zalazun hogugem vehohel."), ab("zalazun hogugem vehohel xan zazozon vowurol."), ab("zuwen varn zalazun hogugem vehohel xal zazozon vowurol."), ab("zazozon vowurol thahum blarl zalazun hogugem vehohel."), ab("zazozon vowurol thahum blarl. zalazun hogugem vehohel."), ab("zazozon vowurol thezem blarl zalazun hogugem vehohel."), ab("zazozon vowurol hahom blarl zalazun hogugem vehohel."), ab("zazozon vowurol herom blarl zalazun hogugem vehohel."), ab("zazozon vowurol theyom blarl zalazun hogugem vehohel.")]) {
    it(said, async () => {
      await check(said, { [sits]: "unknown", [maySit]: "yes", [walks]: "yes", [mayWalk]: "unknown", [ab("zalazun vehohel vul.")]: "unknown" });
      assert.equal(await clashed(ab(`${said} zalazun vehohel vul.`)), false);
    });
  }

  it("on the outcome of *because*, *although* and *so*, the other clause is claimed", async () => {
    for (const said of [ab("zazozon hogugem vowurol thahum blarl zalazun vehohel."), ab("zazozon hogugem vowurol thezem blarl zalazun vehohel."), ab("zazozon hogugem vowurol hahom blarl zalazun vehohel.")]) await check(said, { [sits]: "yes", [walks]: "unknown", [mayWalk]: "yes", [said]: "yes" });
  });

  it("the whole sentence says itself, and not the one without the word", async () => {
    for (const [said, plain] of [[ab("zalazun hogugem vehohel xal zazozon vowurol."), ab("zalazun vehohel xal zazozon vowurol.")], [ab("zalazun hogugem vehohel xan zazozon vowurol."), ab("zalazun vehohel xan zazozon vowurol.")], [ab("zazozon vowurol thahum blarl zalazun hogugem vehohel."), ab("zazozon vowurol thahum blarl zalazun vehohel.")]] as const) await check(said, { [said]: "yes", [plain]: "unknown" });
    await check(ab("zalazun hogugem vehohel xan zazozon vowurol."), { [ab("zazozon vowurol xan zalazun hogugem vehohel.")]: "unknown" });
    await check(ab("zalazun hogugem vehohel. zazozon vowurol."), { [ab("zalazun hogugem vehohel xam zazozon vowurol.")]: "yes" });
  });

  it("an unclaimed snapshot is as *possibly* is, and a claimed one and *already* keep the plain claim", async () => {
    for (const join of [ab("xal zazozon vowurol."), undefined]) {
      const say = (word: string) => (join ? ab(`zalazun ${word} vehohel ${join}`) : ab(`zazozon vowurol thahum blarl zalazun ${word} vehohel.`));
      await check(say(ab("hunom bl_#22,7")), { [sits]: "unknown", [would]: "yes", [walks]: "yes" });
      await check(say(ab("henam bl_#22,7")), { [sits]: "yes", [walks]: "yes" });
      await check(say(ab("huvam")), { [sits]: "yes", [ab("zalazun huvam vehohel.")]: "yes" });
    }
  });

  it("one item of an *or* join or a *neither* is its view", async () => {
    await check(ab("zalazun hogugem vehohel xel zazozon vowurol. zazozon vowurol vul."), { [sits]: "unknown", [maySit]: "yes" });
    await check(ab("zalazun hogugem vehohel xul zazozon vowurol."), { [sits]: "unknown", [maySit]: "no", [walks]: "no", [ab("zalazun hogugem vehohel xul zazozon vowurol.")]: "yes" });
  });

  it("each of several, and each joined clause, of a condition", async () => {
    await check(ab("zazozon vowurol thahum blarl zalazun zahelan zam hogugem vehohel."), { [sits]: "unknown", [maySit]: "yes" });
    await check(ab("zazozon vowurol thahum blarl zalazun hogugem vehohel xam zahelan veruvol."), { [sits]: "unknown", [maySit]: "yes", [ab("zahelan veruvol.")]: "yes" });
  });

  it("an *if* claims neither clause, and has no row with the word on its outcome, nor has an ability beside the word", async () => {
    await check(ab("zazozon vowurol thohem blarl zalazun hogugem vehohel."), { [sits]: "unknown", [maySit]: "unknown", [walks]: "unknown" });
    const outcome = ab("zazozon hogugem vowurol thohem blarl zalazun vehohel.");
    assert.equal(left(outcome).length, 1);
    await check(ab(`${outcome} zazozon vowurol vul.`), { [sits]: "unknown" });
    assert.deepEqual(left(ab("zalazun hogugem vozuyexal xal zazozon vowurol.")), ["noRow undefined"]);
  });
});

describe("marks: which of a new noun and another word covers the other (word-reach.md#earlier-covers-later)", () => {
  /** Whether each order answers the other: the tighter one says the looser. */
  const oneWay = async (tighter: string, looser: string): Promise<void> => {
    await check(tighter, { [tighter]: "yes", [looser]: "yes" });
    await check(looser, { [looser]: "yes", [tighter]: "unknown" });
  };

  it("*always* and a say word before the noun may take another one each time", async () => {
    await oneWay(ab("zodozel hual vowurol."), ab("hual zodozel vowurol."));
    await oneWay(ab("zazozon dodozel hual vayebel."), ab("zazozon hual dodozel vayebel."));
    await oneWay(ab("zazozon vowurol ael blohahal hwuvam."), ab("zazozon vowurol hwuvam ael blohahal."));
    await oneWay(ab("zodozel hwuvol vowurol."), ab("hwuvol zodozel vowurol."));
  });

  it("*never* and a ban before the noun take in every one", async () => {
    await oneWay(ab("hal zodozel vowurol."), ab("zodozel hal vowurol."));
    await oneWay(ab("zazozon vowurol hwuvum ael blohahal."), ab("zazozon vowurol ael blohahal hwuvum."));
  });

  it("a plan, a want, a decision, a prescription and *still* before the noun may be about any one", async () => {
    for (const word of [ab("thagom"), ab("thalom"), ab("thogem"), ab("thobathem")]) {
      await oneWay(ab(`zazozon vowurol ael blohahal ${word}.`), ab(`zazozon ${word} vowurol ael blohahal.`));
    }
    await oneWay(ab("zodozel hawum vowurol."), ab("hawum zodozel vowurol."));
  });

  it("*no longer* and *not yet* before the noun take in every one", async () => {
    await oneWay(ab("huvum zodozel vowurol."), ab("zodozel huvum vowurol."));
    await oneWay(ab("thelom zodozel vowurol."), ab("zodozel thelom vowurol."));
  });

  it("a denied act turns the order round: a gift you ought not to give leaves the others open", async () => {
    await oneWay(ab("zahelan thobathem dewal vabuyol vul."), ab("zahelan dewal thobathem vabuyol vul."));
    await oneWay(ab("zahelan hwuvam dewal vabuyol vul."), ab("zahelan dewal hwuvam vabuyol vul."));
    await oneWay(ab("zahelan dewal hwuvum vabuyol vul."), ab("zahelan hwuvum dewal vabuyol vul."));
  });

  it("*already* and a channel have no order", async () => {
    await check(ab("havem zodozel vowurol."), { [ab("zodozel havem vowurol.")]: "yes" });
    await check(ab("theyom zodozel vowurol."), { [ab("zodozel theyom vowurol.")]: "yes" });
  });

  it("each of two say words is asked about by itself", async () => {
    await check(ab("zagebel vowurol hwovum hwuvam."), { [ab("zagebel vowurol hwuvam.")]: "yes", [ab("hwuvam zagebel vowurol.")]: "yes", [ab("zagebel vowurol hwovum.")]: "yes", [ab("hwovum zagebel vowurol.")]: "unknown" });
  });

  it("a name and a title take no part, and a question with no noun there asks for no order", async () => {
    await check(ab("hual zazozon vowurol."), { [ab("zazozon hual vowurol.")]: "yes" });
    // `aen` makes the walk and its lake the title of an act (proper-names.md#titled-phrases).
    await check(ab("zazozon vowurol hwuvam aen blohahal."), { [ab("zazozon vowurol aen blohahal hwuvam.")]: "yes" });
    await check(ab("zazozon vowurol hwuvam ael blohahal."), { [ab("zazozon vowurol hwuvam.")]: "yes" });
    await check(ab("hual zodozel vowurol."), { [ab("zodozel vowurol.")]: "yes" });
  });
});
