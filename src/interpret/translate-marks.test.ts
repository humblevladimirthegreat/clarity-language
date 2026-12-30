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
    const who = async (said: string) => (await fill(read(said), readText("yel zazozonx dar vezuyol.", tables)[0]!, { lexicon: tables, asker: { turn: 0 } })).fillers.map((f) => f.term.join(" "));
    assert.deepEqual(await who("zazozonx vezuyol dalazun."), ["dalazun"]);
    assert.deepEqual(await who("zazozon vezuyol dalazun."), []);
  });
  it("LIVE is present and MEMORY past (knowing.md#live-vs-memory)", async () => {
    await check("zazozon thevum vowurol.", { "zazozon thugem vowurol.": "unknown", "zazozon vowurol.": "yes" });
    await check("zazozon thubom vowurol.", { "zazozon thevum vowurol.": "unknown" });
    await check("zazozon zalazun zal thevum vowurol.", { "zazozon thevum vowurol.": "yes", "zazozon thugem vowurol.": "unknown" });
    // A bare sentence keeps the channel before it, and a holder's channel has a time as yours has.
    await check("zazozon thevum vowurol. zalazun vozuyel.", { "zalazun thevum vozuyel.": "yes", "zalazun thugem vozuyel.": "unknown" });
    await check("zazozon thevumalazun vowurol.", { "zazozon thevumalazun vowurol.": "yes", "zazozon thugemalazun vowurol.": "unknown" });
  });

  it("a channel says which one it is, how strong the evidence is, and whom or when it names", async () => {
    // evidentiality.md#evidentiality: "each one says what your claim rests on".
    await check("zazozon thebam vowurol.", { "zazozon vowurol.": "yes", "zazozon thanam vowurol.": "unknown", "zazozon thebal vowurol.": "unknown", "zazozon thebar vowurol.": "unknown" });
    await check("zazozon vowurol.", { "zazozon thebam vowurol.": "unknown" });
    await check("zahelan thevum vagamul.", { "zahelan thevul vagamul.": "unknown", "zahelan thevur vagamul.": "unknown", "zahelan thevum vagamul.": "yes" });
    await check("zalazun thebam blazozon vowurol. zalazun vehohel.", { "zalazun thebam blahelan vowurol.": "unknown", "zalazun thebam vowurol.": "yes", "zalazun thebam blazozon vehohel.": "yes", "zalazun thebam blahelan vehohel.": "unknown" });
    await check("zalazun thebam blugorum grugel vowurol.", { "zalazun thebam blugorum gragel vowurol.": "unknown", "zalazun thebam blugorum grugel vowurol.": "yes" });
    await check("zalazun thebam blazozon vowurol vul.", { "zalazun thebam blahelan vowurol.": "no" });
    // On LIVE an offset only repeats *now* (dated-channel.md#now).
    await check("zalazun thugem vowurol.", { "zalazun thugem blugorum gramol vowurol.": "yes" });
  });

  it("the date of a plan or a want, and how far a plan or a scene goes, are asked for too", async () => {
    await check("zuwen thagom blazurom gragel vowurol.", { "zuwen thagom blazurom grabal vowurol.": "unknown", "zuwen thagom blazurom gragel vowurol.": "yes" });
    await check("zazozon thalom bl_#22,7 vowurol.", { "zazozon thalom bl_#23,7 vowurol.": "unknown", "zazozon thalom bl_#22,7 vowurol.": "yes", "zazozon thalom vowurol.": "yes" });
    // intention.md: `-m` is the steps, a level of its own.
    await check("zuwen thagor vowurol.", { "zuwen thagom vowurol.": "unknown", "zuwen thagor vowurol.": "yes" });
    const scene = read("zalazun theyum vowurol.");
    for (const [asked, right] of [["zalazun theyul vowurol.", "unknown"], ["zalazun theyum vowurol.", "yes"]] as const)
      assert.equal((await follows(scene, readQuestion(scene, asked, tables, { speaker: "a" })[0]!, { lexicon: tables })).verdict, right, asked);
  });

  it("a person has their people in the role that says so (plurality.md#associative)", async () => {
    await check("zazozon dazozonx vayebel.", { "zazozonx dazozonx vayebel.": "unknown", "zazozon dazozonx vayebel.": "yes" });
    await check("zazozon vazozonx.", { "zazozonx vazozonx.": "unknown" });
  });

  it("a claim measured from a snapshot nobody claims is no claim of now (as-of.md#as-of)", async () => {
    assert.equal(await clashed("zazozon hunom bl_#22,7 vehohel. zazozon vehohel vul."), false);
    assert.equal(await clashed("zazozon hunom bl_#22,7 vehohel. zazozon hunom bl_#22,7 vehohel vul."), true);
    assert.equal(await clashed("zazozon henam bl_#22,7 vehohel. zazozon vehohel vul."), true);
    await check("zazozon hunom bl_#22,7 vehohel. zazozon vehohel vul.", { "zazozon vehohel.": "no", "zazozon hunom bl_#22,7 vehohel.": "yes", "zazozon hunom bl_#23,7 vehohel.": "unknown" });
    // No rule about sitting takes it.
    await check("zazozon hunom bl_#22,7 vehohel. zalazun vowurol thohem blarl zazozon vehohel.", { "zalazun vowurol.": "unknown" });
  });

  it("a claim of one time and a denial of the other do not clash", async () => {
    assert.equal(await clashed("zazozon thevum vowurol. zazozon thugem vowurol vul."), false);
    assert.equal(await clashed("zazozon thevumalazun vowurol. zazozon thugemalazun vowurol vul."), false);
    assert.equal(await clashed("zazozon thevum vowurol. zazozon thevum vowurol vul."), true);
    await check("zazozon thevum vowurol vul.", { "zazozon thugem vowurol.": "unknown", "zazozon thevum vowurol.": "no", "zazozon vowurol.": "no" });
  });

  it("the ends of the settled-to-passing scale, `-m` the best guess (knowing.md#when-unsure)", async () => {
    await check("zuwen thalor vowurol.", { "zuwen thalol vowurol.": "unknown", "zuwen thalor vowurol.": "yes", "zuwen thalom vowurol.": "yes" });
    await check("zuwen thagor vowurol.", { "zuwen thagol vowurol.": "unknown" });
    await check("zuwen thogem vowurol.", { "zuwen thogel vowurol.": "unknown", "zuwen thogem vowurol.": "yes" });
    await check("zazozon huvur vowurol.", { "zazozon huvul vowurol.": "unknown", "zazozon huvum vowurol.": "yes" });
    await check("zazozon dogozel wawul guzemel vayebel.", { "zazozon dogozel wawur guzemel vayebel.": "unknown", "zazozon dogozel wawum guzemel vayebel.": "yes" });
  });

  it("CAUSE says how the outcome comes about (cause.md#mechanism)", async () => {
    await check("zazozon vowurol thahum blerulal.", { "zazozon vowurol thewom thahum blerulal.": "unknown" });
    await check("zazozon vowurol thewom thahum blerulal.", { "zazozon vowurol thewom thahum blerulal.": "yes", "zazozon vowurol thahum blerulal.": "yes" });
  });

  it("a person with their people is more than the person (plurality.md#associative)", async () => {
    await check("zuwen vowurol.", { "zuwenx vowurol.": "unknown" });
    await check("zazozonx vowurol.", { "zazozon vowurol.": "yes", "zazozonx vowurol.": "yes" });
    await check("zazozon vowurol.", { "zazozonx vowurol.": "unknown" });
    // Of two joined people only the one with `-x` needs a reading that says so.
    await check("zazozonx vowurol. zalazun vowurol.", { "zazozonx zalazun zam vowurol.": "yes", "zazozon zalazunx zam vowurol.": "unknown" });
    assert.equal(await clashed("zazozonx vowurol. ul zazozor vowurol vul."), false);
    await check("zazozonx vowurol. ul zazozor vowurol vul.", { "zazozon vowurol.": "no" });
  });

  it("a degree on a restrictor waits for a reading that has it (very-and-slightly.md#grading-a-quality)", async () => {
    await check("zazozon vowurol hal.", { "zazozon vowurol wamezem hal.": "unknown" });
    await check("zazozon vowurol wamezem hal.", { "zazozon vowurol hal.": "yes", "zazozon vowurol wamezem hal.": "yes" });
    assert.deepEqual(left("zazozon vowurol wamezem hal."), []);
    await check("zazozon godozel.", { "zazozon wuhuram godozel.": "unknown" });
    await check("zazozon wuhuram godozel.", { "zazozon wuhuram godozel.": "yes", "zazozon godozel.": "yes" });
  });
});

describe("a word that takes something back of the one it grades", () => {
  it("a likelihood beside a channel is no claim (number-roles.md#number-as-stance-by-marker)", async () => {
    await check("verulal thubol th+50.", { "verulal.": "unknown", "verulal thubol th+50.": "yes" });
  });

  it("`waburom` fits in part, and a mention speaks of the spelling", async () => {
    await check("zazozon waburom godozel.", { "zazozon godozel.": "unknown", "zazozon waburom godozel.": "yes" });
    await check("glegol z<kimchi> gamezem.", { "z<kimchi> gamezem.": "unknown", "glegol z<kimchi> gamezem.": "yes" });
    await check("z<kimchi> gamezem.", { "glegol z<kimchi> gamezem.": "unknown" });
    assert.deepEqual([left("zazozon waburom godozel."), left("glegol z<kimchi> gamezem.")], [[], []]);
  });

  it("a plain degree word on a frame word leaves the answer as it is without the word (very-and-slightly.md#grading-a-quality)", async () => {
    await check("zazozon vowurol wuhuram thebam.", { "zazozon vowurol.": "yes", "zazozon vowurol thebam.": "yes" });
    await check("zazozon vowurol welazem thomam.", { "zazozon vowurol.": "unknown" });
    await check("zazozon vowurol welazem tholezem.", { "zazozon vowurol.": "yes" });
    await check("zazozon vowurol welazem theguyom.", { "zazozon vowurol.": "unknown" });
    await check("zazozon wadowem thelom vowurol.", { "zazozon vowurol.": "no" });
    assert.deepEqual([left("zazozon vowurol wuhuram thebam."), left("zazozon vowurol welazem thomam."), left("zazozon vowurol welazem theguyom.")], [["dropped slot:nextDescriber"], [], []]);
  });

  it("a hedge on a frame no row reads leaves the sentence out, and the reason names the word", async () => {
    for (const [said, asked] of [["zazozon vowurol waburom thebam.", "zazozon vowurol."], ["zazozon vowurol waburom hual.", "zazozon vowurol hual."], ["zazozon waburom thelom vowurol.", "zazozon vowurol."]] as const) {
      await check(said, { [asked]: "unknown" });
      assert.match(left(said).join(), /^hedged by "waburom" /, said);
    }
    assert.deepEqual(left("zazozon vowurol wruwul thebam."), ['hedged by "wruwul" overlay:evidential:stance']);
    // *Almost always* has a reading of its own (special-values.md#special-number-as-verb-and-adverb).
    assert.deepEqual(left("zazozon vowurol wruwul hual."), []);
  });

  it("a hedge right before *because* or *although* leaves the link open, and both facts stand (longer-chains.md#complex-chaining)", async () => {
    await check("zahelan vudurul waburom thahum blerulal.", { "zahelan vudurul.": "yes", "zahelan vudurul thahum blerulal.": "unknown", "zahelan vudurul waburom thahum blerulal.": "yes" });
    const said = (hinge: string) => `zahelan vudurul ${hinge} blarl zalazun vezuyol.`;
    for (const hinge of ["thahum", "thezem"]) await check(said(`waburom ${hinge}`), { "zahelan vudurul.": "yes", "zalazun vezuyol.": "yes", [said(hinge)]: "unknown", [said(`waburom ${hinge}`)]: "yes", [said(`thomam ${hinge}`)]: "unknown", [said(`wruwul ${hinge}`)]: "unknown" });
    // The link said in full is no answer to *sort of because*, as a full fit is none to *sort of a dog*.
    await check(said("thahum"), { [said("waburom thahum")]: "unknown" });
    await check(said("wruwul thahum"), { "zahelan vudurul.": "yes", [said("thahum")]: "unknown" });
    // The fault the ending adds is held back with the link.
    await check(said("waburom thahul"), { [said("thahul")]: "unknown", [said("waburom thahul")]: "yes", [said("waburom thahum")]: "yes" });
    await check(said("waburom thahum"), { [said("waburom thahul")]: "unknown" });
    assert.deepEqual([left(said("waburom thahum")), left(said("waburom thezem")), left(said("wruwul thahum"))], [[], [], []]);
  });

  it("a hedged link holds in a holder's view and for each member of a set", async () => {
    await check("zahelan thevumalazun vudurul waburom thahum blerulal.", { "zahelan thevumalazun vudurul.": "yes", "zahelan thevumalazun vudurul thahum blerulal.": "unknown", "zahelan thevumalazun vudurul waburom thahum blerulal.": "yes", "zahelan vudurul.": "unknown" });
    await check("zual godozel vehohel waburom thahum blerulal. zazozon godozel.", { "zazozon vehohel.": "yes", "zazozon vehohel thahum blerulal.": "unknown", "zazozon vehohel waburom thahum blerulal.": "yes" });
  });

  it("a hedged link beside a frame no row reads with it leaves the sentence out, and the reason names the word", () => {
    const hedged = 'hedged by "waburom" overlay:clause_hinge:stance';
    for (const said of [
      "thomam zahelan vudurul waburom thahum blerulal.",
      "zahelan vudurul thomam waburom thahum blerulal.",
      "zahelan vudurul thebem waburom thahum blerulal.",
      "zahelan huam vudurul waburom thahum blerulal.",
      "zahelan vudurul waburom thahum thul blarl zalazun vezuyol.",
      "zahelan vudurul hwovol waburom thahum blerulal.",
      "zahelan vudurul waburom thezem thohem blerulal.",
      "zahelan vudurul waburom thohem blerulal.",
      "zahelan vudurul waburom wruwul thahum blerulal.",
    ]) assert.deepEqual(left(said), [hedged], said);
  });

  it("an error bound makes a count a range (stacked-markers.md#stacked-markers)", async () => {
    await check("zazozon dogozelx wruabal grazal vayebel.", { "zazozon dogozelx grazal vayebel.": "unknown", "zazozon dogozelx wruabal grazal vayebel.": "yes" });
    const count = (said: string) => /^count\(.*,(rng\(.*\))\) :-/m.exec(translate(read(said), { lexicon: tables }).program)?.[1];
    assert.equal(count("zazozon dogozelx wruabal grazal vayebel."), "rng(v(4),v(6),oel)");
    assert.equal(count("zazozon dogozelx w+-5% g+100 vayebel."), "rng(v(95),v(105),oel)");
    assert.equal(count("zogozelx w+-2%* g+40% vehohel."), "rng(pct(38),pct(42),oel)");
    assert.deepEqual(left("zazozon dogozelx wruabal grazal vayebel."), []);
  });
});

describe("marks: what a say goes against (permission-consent.md#say-words)", () => {
  it("*contrary to* and a noun is about the act after the say word, and about the say before it", async () => {
    const [act, say] = ["zazozon vowurol hwuvam uom blerulal.", "zazozon vowurol uom blerulal hwuvam."];
    await check(act, { [act]: "yes", [say]: "unknown" });
    await check(say, { [act]: "unknown", [say]: "yes", "zazozon vowurol hwuvam.": "yes" });
    await check("zazozon vowurol uom blalazun hwuvam.", { "zazozon vowurol uom blalazun hwuvam.": "yes", [say]: "unknown" });
    assert.deepEqual(left(say), []);
  });
});

it("what possibly covers is not claimed, and leaves a denial be (scope-islands.md#scope-islands)", async () => {
  await check("zazozon hogugem vowurol.", { "zazozon vowurol.": "unknown", "zazozon hogugem vowurol.": "yes", "zazozon vowurol hogugem.": "yes", "zazozon vowurol vul.": "unknown" });
  await check("zazozon hogugem vowurol vul.", { "zazozon vowurol.": "unknown", "zazozon vowurol vul.": "unknown" });
  await check("zual gogozel hogugem vowurol. zazozon gogozel.", { "zazozon vowurol.": "unknown", "zual gogozel hogugem vowurol.": "yes" });
  await check("zazozon vowurol veruvol val hogugem.", { "zazozon vowurol hogugem.": "yes", "zazozon vowurol.": "unknown" });
  await check("zazozon hogugem godozel. zual godozel vowurol.", { "zazozon godozel.": "unknown", "zazozon vowurol.": "unknown" });
  for (const said of ["zazozon hogugem vowurol.", "zual gogozel hogugem vowurol. zazozon gogozel."]) assert.equal(await clashed(`${said} zazozon vowurol vul.`), false, said);
});

describe("marks: which of a new noun and another word covers the other (word-reach.md#earlier-covers-later)", () => {
  /** Whether each order answers the other: the tighter one says the looser. */
  const oneWay = async (tighter: string, looser: string): Promise<void> => {
    await check(tighter, { [tighter]: "yes", [looser]: "yes" });
    await check(looser, { [looser]: "yes", [tighter]: "unknown" });
  };

  it("*always* and a say word before the noun may take another one each time", async () => {
    await oneWay("zodozel hual vowurol.", "hual zodozel vowurol.");
    await oneWay("zazozon dodozel hual vayebel.", "zazozon hual dodozel vayebel.");
    await oneWay("zazozon vowurol ael blohahal hwuvam.", "zazozon vowurol hwuvam ael blohahal.");
    await oneWay("zodozel hwuvol vowurol.", "hwuvol zodozel vowurol.");
  });

  it("*never* and a ban before the noun take in every one", async () => {
    await oneWay("hal zodozel vowurol.", "zodozel hal vowurol.");
    await oneWay("zazozon vowurol hwuvum ael blohahal.", "zazozon vowurol ael blohahal hwuvum.");
  });

  it("a plan, a want, a decision, a prescription and *still* before the noun may be about any one", async () => {
    for (const word of ["thagom", "thalom", "thogem", "thobathem"]) {
      await oneWay(`zazozon vowurol ael blohahal ${word}.`, `zazozon ${word} vowurol ael blohahal.`);
    }
    await oneWay("zodozel hawum vowurol.", "hawum zodozel vowurol.");
  });

  it("*no longer* and *not yet* before the noun take in every one", async () => {
    await oneWay("huvum zodozel vowurol.", "zodozel huvum vowurol.");
    await oneWay("thelom zodozel vowurol.", "zodozel thelom vowurol.");
  });

  it("a denied act turns the order round: a gift you ought not to give leaves the others open", async () => {
    await oneWay("zahelan thobathem dewal vabuyol vul.", "zahelan dewal thobathem vabuyol vul.");
    await oneWay("zahelan hwuvam dewal vabuyol vul.", "zahelan dewal hwuvam vabuyol vul.");
    await oneWay("zahelan dewal hwuvum vabuyol vul.", "zahelan hwuvum dewal vabuyol vul.");
  });

  it("*already* and a channel have no order", async () => {
    await check("havem zodozel vowurol.", { "zodozel havem vowurol.": "yes" });
    await check("theyom zodozel vowurol.", { "zodozel theyom vowurol.": "yes" });
  });

  it("each of two say words is asked about by itself", async () => {
    await check("zagebel vowurol hwovum hwuvam.", { "zagebel vowurol hwuvam.": "yes", "hwuvam zagebel vowurol.": "yes", "zagebel vowurol hwovum.": "yes", "hwovum zagebel vowurol.": "unknown" });
  });

  it("a name and a title take no part, and a question with no noun there asks for no order", async () => {
    await check("hual zazozon vowurol.", { "zazozon hual vowurol.": "yes" });
    // `aen` makes the walk and its lake the title of an act (proper-names.md#titled-phrases).
    await check("zazozon vowurol hwuvam aen blohahal.", { "zazozon vowurol aen blohahal hwuvam.": "yes" });
    await check("zazozon vowurol hwuvam ael blohahal.", { "zazozon vowurol hwuvam.": "yes" });
    await check("hual zodozel vowurol.", { "zodozel vowurol.": "yes" });
  });
});
