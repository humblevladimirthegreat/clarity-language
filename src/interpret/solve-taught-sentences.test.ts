/** Solver tests from sentences a page teaches: each case is a log, then the questions a reader of the page could answer from it. */
import assert from "node:assert/strict";
import { before, describe, it } from "node:test";

import { loadDefaultTables } from "../parse/default-tables.js";
import { buildLog, readQuestion } from "./log.js";
import { readText } from "./read.js";
import type { SolveVerdict } from "./solve-browser.js";
import { follows } from "./solve-questions.js";
import { warmSolver } from "./solve-warm.js";
import { translate } from "./translate.js";
import { ab } from "../ageben-marks.js";

// The solver's start, once per shard: setup, not the first test's time (solve-warm.ts).
before(warmSolver);

const tables = loadDefaultTables();
const logOf = (texts: readonly string[]) => buildLog(texts.map((text, at) => ({ speaker: "a", at, text })), tables);

/** Holds a log to be read whole, and each question about it to its answer. */
async function answers(texts: readonly string[], questions: Readonly<Record<string, SolveVerdict>>): Promise<void> {
  const log = logOf(texts);
  assert.deepEqual(translate(log, { lexicon: tables }).left, [], texts.join(" "));
  const got = await Promise.all(Object.keys(questions).map(async (q) => [q, (await follows(log, readQuestion(log, q, tables)[0]!, { lexicon: tables })).verdict]));
  assert.deepEqual(Object.fromEntries(got), questions, texts.join(" "));
}

describe("solve: what a list word reaches (list-structure.md#a-word-for-the-whole-list)", () => {
  it("an adjective after the join is each name's, and leaves what the list does", async () => {
    await answers([ab("zazozon zalazun zal gelazem vowurol.")], { [ab("zalazun vowurol.")]: "yes", [ab("zalazun gelazem.")]: "yes", [ab("zazozon gelazem vowurol.")]: "yes", [ab("zahelan gelazem.")]: "unknown" });
    await answers([ab("zazozon zodozel zal gelazem vowurol.")], { [ab("zazozon gelazem.")]: "yes", [ab("zodozel gelazem vowurol.")]: "yes" });
    await answers([ab("zazozon zalazun zal vowurol.")], { [ab("zazozon zalazun zal gelazem vowurol.")]: "unknown" });
  });

  it("an adjective on *one of these* says it of no one member", () => {
    assert.deepEqual(translate(logOf([ab("zazozon zalazun zar gelazem vowurol.")]), { lexicon: tables }).left.map((l) => l.key), ["shared:distribute"]);
  });

  it("a hook after the last item is that item's alone", async () => {
    await answers([ab("zazozon zodozel om blalazun zal vowurol.")], { [ab("zodozel om blalazun vowurol.")]: "yes", [ab("zodozel vowurol.")]: "yes", [ab("zazozon om blalazun vowurol.")]: "unknown", [ab("zodozel om blahelan vowurol.")]: "unknown" });
    await answers([ab("zazozon zodozel om blohahal zal vowurol.")], { [ab("zodozel om blohahal vowurol.")]: "yes" });
  });

  it(ab("an `om` after a rank's scale is each item's, and the scale still ranks them"), async () => {
    await answers([ab("zodozel zogozel zol garolem om blahelan.")], { [ab("zodozel zogozel zol garolem om blahelan.")]: "yes", [ab("zodozel zogozel zol garolem.")]: "yes", [ab("zogozel zodozel zol garolem om blahelan.")]: "no" });
    await answers([ab("zodozel zogozel zol garolem.")], { [ab("zodozel zogozel zol garolem om blahelan.")]: "unknown" });
    // After an equative's factor too.
    await answers([ab("zazozon zalazun zoel gelazem hradol om blahelan.")], { [ab("zazozon zalazun zoel gelazem hradol om blahelan.")]: "yes", [ab("zazozon zalazun zoel gelazem hradol om blazozon.")]: "unknown" });
  });

  it(ab("an `om` on what joined verbs share is on each item of it, for each verb"), async () => {
    await answers([ab("zazozon vowurol vayebel val dodozel dogozel dal om blahelan.")], { [ab("zazozon vayebel dogozel om blahelan.")]: "yes", [ab("zazozon vayebel dodozel om blahelan.")]: "yes", [ab("zazozon vayebel dogozel om blalazun.")]: "unknown", [ab("zazozon vowurol.")]: "yes" });
    await answers([ab("zazozon vowurol vayebel val dodozel om blahelan.")], { [ab("zazozon vayebel dodozel om blahelan.")]: "yes" });
  });

  it("an `/h/` word after the join is each verb's, a time with its noun and a denied verb's too (verb-and-stance-joins.md#vp-clause-forms)", async () => {
    await answers([ab("zahelan vowurol veruvol val habam blerulal.")], { [ab("zahelan vowurol habam blerulal.")]: "yes", [ab("zahelan veruvol.")]: "yes", [ab("zahelan veruvol habam blanurul.")]: "unknown" });
    await answers([ab("zahelan vowurol veruvol vul habam blerulal.")], { [ab("zahelan veruvol habam blerulal.")]: "no", [ab("zahelan veruvol.")]: "unknown", [ab("zahelan veruvol habam blanurul.")]: "unknown" });
    await answers([ab("zahelan vowurol veruvol val vul habam blerulal.")], { [ab("zahelan vowurol veruvol val habam blerulal.")]: "no", [ab("zahelan vowurol habam blerulal.")]: "unknown" });
    await answers([ab("zahelan vowurol vul hahunom.")], { [ab("zahelan vowurol hahunom.")]: "no", [ab("zahelan vowurol.")]: "unknown" });
    // A word over the whole clause, and a time whose sentence is claimed too, are no detail of a verb: left out, not dropped.
    for (const text of [ab("zazozon vowurol vul havem."), ab("zazozon vowurol val hual."), ab("zazozon vowurol vozuyel val herom blarl zalazun vezuvel.")])
      assert.equal(translate(logOf([text]), { lexicon: tables }).left.length, 1, text);
  });
});

describe("solve: sets and their exceptions (joins.md#everything-ua, hooks.md#except-ul)", () => {
  it("an exception inside the phrase leaves out whom an item before the join does", async () => {
    await answers([ab("zual ul zazozon vowurol.")], { [ab("zazozon vowurol.")]: "unknown", [ab("zalazun vowurol.")]: "yes", [ab("zazozon zual vowurol.")]: "yes", [ab("zual vowurol.")]: "unknown" });
    await answers([ab("zazozon zual vowurol.")], { [ab("zual ul zazozon vowurol.")]: "yes" });
    await answers([ab("zual ul zazozon zalazun zal vowurol.")], { [ab("zalazun vowurol.")]: "unknown", [ab("zahelan vowurol.")]: "yes" });
  });

  it("an exception after the set's kind leaves them out too", async () => {
    await answers([ab("zual godozel ul zazozon vowurol. zalazun godozel. zazozon godozel.")], { [ab("zalazun vowurol.")]: "yes", [ab("zazozon vowurol.")]: "unknown", [ab("zazozon zual godozel vowurol.")]: "yes" });
    await answers([ab("zual godozel ul zazozon zalazun zal vowurol. zahelan godozel. zalazun godozel.")], { [ab("zahelan vowurol.")]: "yes", [ab("zalazun vowurol.")]: "unknown" });
    await answers([ab("zahelan dual godozel ul dazozon vayebel. zalazun godozel.")], { [ab("zahelan dalazun vayebel.")]: "yes", [ab("zahelan dazozon vayebel.")]: "unknown" });
  });

  it("a hook right after a topic word is on the topic, as its adjectives are (topic.md#topic)", async () => {
    await answers([ab("xodozel om blazozon zalen vezuvel.")], { [ab("zodozel om blazozon vezuvel.")]: "yes", [ab("zodozel vezuvel.")]: "yes", [ab("zodozel om blahelan vezuvel.")]: "unknown" });
    await answers([ab("xodozel gadamul om blazozon zalen vezuvel. zalen vowurol.")], { [ab("zodozel gadamul om blazozon vowurol.")]: "yes", [ab("zodozel gadamul vezuvel.")]: "yes" });
    await answers([ab("xodozel el blohahal zalen vezuvel.")], { [ab("zodozel el blohahal vezuvel.")]: "yes" });
  });

  it("an open exception inside the phrase has no row, since others may be excepted too", () => {
    assert.deepEqual(translate(logOf([ab("zual um zazozon vowurol.")]), { lexicon: tables }).left.map((l) => l.key), ["joinSeries:everythingBut"]);
  });
});

describe("solve: words that name no order, and whom a pointer means", () => {
  it("listed occasions are the same times in any order (more-occasions.md)", async () => {
    await answers([ab("zazozon vowurol herulal hanurul hal.")], { [ab("zazozon vowurol hanurul herulal hal.")]: "yes", [ab("zazozon vowurol herulal hal.")]: "unknown" });
    await answers([ab("zazozon vowurol herulal hanurul hual.")], { [ab("zazozon vowurol hanurul herulal hual.")]: "yes" });
  });

  it("*exists* beside another verb is the new noun itself (predication.md#existence)", async () => {
    const log = logOf([ab("zodozel vuzuvem. xodozer zalen vehohel.")]);
    const got = await Promise.all([ab("zodozel vuzuvem vehohel vam."), ab("zogozel vuzuvem vehohel vam.")].map(async (q) => (await follows(log, readText(q, tables)[0]!, { lexicon: tables })).verdict));
    assert.deepEqual(got, ["yes", "unknown"]);
    await answers([ab("zodozel vuzuvem vehohel vam.")], { [ab("zodozel vuzuvem.")]: "yes", [ab("zodozel vehohel.")]: "yes", [ab("zogozel vuzuvem.")]: "unknown" });
  });

  it("a pointer means the one *instead* put in the role, not the one it replaced (hooks.md#instead-el)", async () => {
    await answers([ab("zazozon el zalazun vowurol."), ab("zwezer vozuyel.")], { [ab("zalazun vozuyel.")]: "yes", [ab("zazozon vozuyel.")]: "unknown" });
    await answers([ab("zahelan dazozon el dalazun vayebel."), ab("zwuder vozuyel.")], { [ab("zalazun vozuyel.")]: "yes", [ab("zazozon vozuyel.")]: "unknown" });
    await answers([ab("zazozon al zalazun vowurol."), ab("zwezer vozuyel.")], { [ab("zazozon vozuyel.")]: "yes", [ab("zalazun vozuyel.")]: "unknown" });
  });
});

describe("solve: rows for a member in a *because*, for `uo` and for a sake word on an adjective", () => {
  it("the kind resumed in the condition of *because* is each member in turn (universals-domains.md#not-every)", async () => {
    await answers([ab("zual gogozel vezuvel thahum blarl zogozer guzemel."), ab("zahelan gogozel.")], {
      [ab("zual gogozel vezuvel thahum blarl zogozer guzemel.")]: "yes",
      [ab("zual gogozel guzemel.")]: "yes",
      [ab("zahelan guzemel.")]: "yes",
      [ab("zahelan vezuvel thahum blarl zahelar guzemel.")]: "yes",
      [ab("zazozon guzemel.")]: "unknown",
    });
    await answers([ab("zual gogozel vezuvel thahum thul blarl zogozer guzemel."), ab("zahelan gogozel.")], { [ab("zahelan vezuvel.")]: "yes", [ab("zahelan guzemel.")]: "unknown" });
    assert.deepEqual(translate(logOf([ab("zual gogozel vezuvel thahum blarl zogozer zazozon zam vowurol.")]), { lexicon: tables }).left.map((l) => l.key), ["overlay:clause_hinge:stance"]);
  });

  it("`uo` is the rank of the same names turned round (rank-joins.md#invert-u-stacks)", async () => {
    await answers([ab("zazozon zalazun zuol garolem.")], { [ab("zazozon zalazun zuol garolem.")]: "yes", [ab("zalazun zazozon zol garolem.")]: "yes", [ab("zazozon zalazun zol garolem.")]: "no", [ab("zalazun zazozon zuol garolem.")]: "no" });
    await answers([ab("zazozon zalazun zahelan zuol gamahum.")], { [ab("zahelan zazozon zol gamahum.")]: "yes", [ab("zalazun zahelan zuol gamahum.")]: "yes" });
    await answers([ab("zazozon zuol gamahum.")], { [ab("zazozon zuol gamahum.")]: "yes", [ab("zazozon zol gamahum.")]: "unknown" });
    // With no scale the list is ranked by what matters, and nothing says that any one of them walks.
    const log = logOf([ab("zazozon zalazun zuol vowurol.")]);
    const got = await Promise.all([ab("zazozon zalazun zuol vowurol."), ab("zalazun zazozon zol vowurol."), ab("zazozon zalazun zol vowurol."), ab("zalazun vowurol.")].map(async (q) => (await follows(log, readText(q, tables)[0]!, { lexicon: tables })).verdict));
    assert.deepEqual(got, ["yes", "yes", "unknown", "unknown"]);
  });

  it("a sake word before an adjective is about that property (for-a-sake.md#attachment-sites)", async () => {
    await answers([ab("zedudal wodetham gohamul.")], { [ab("zedudal wodetham gohamul.")]: "yes", [ab("yel zedudal wodetham gohamul.")]: "yes", [ab("zedudal gohamul.")]: "yes", [ab("zedudal wodethum gohamul.")]: "unknown" });
    await answers([ab("zedudal gohamul.")], { [ab("zedudal wodetham gohamul.")]: "unknown" });
    await answers([ab("zazozon dedudal wodetham gohamul vayebel.")], { [ab("zazozon dedudal wodetham gohamul vayebel.")]: "yes", [ab("zazozon dedudal gohamul vayebel.")]: "yes" });
    assert.deepEqual(translate(logOf([ab("zedudal wodetham gohamul gul.")]), { lexicon: tables }).left.map((l) => l.key), ["slot:adj"]);
  });

  it("whose sake an adjective serves is part of what is asked (for-a-sake.md#whose-stake)", async () => {
    await answers([ab("zewal gawethal blalazun.")], { [ab("zewal gawethal blalazun.")]: "yes", [ab("zewal gawethal.")]: "unknown", [ab("zewal gawethal blazozon.")]: "unknown" });
    await answers([ab("zewal gawethal.")], { [ab("zewal gawethal.")]: "yes", [ab("zewal gawethal bluwen.")]: "yes", [ab("zewal gawethal blalazun.")]: "unknown" });
  });
});

describe("solve: a resumed word that brings its own words along, and a reply with *no*", () => {
  it(ab("a time hinge on `-r` has its time again (resume-sense.md#how-english-approximates-r)", "-r"), async () => {
    for (const [said, resumed] of [[ab("habam"), ab("habar")], [ab("halam"), ab("halar")], [ab("harum"), ab("harur")], [ab("thohem"), ab("thoher")]] as const)
      await answers([ab(`zalazun vowurol ${said} blerulal. zazozon vowurol ${resumed}.`)], { [ab(`zazozon vowurol ${said} blerulal.`)]: "yes" });
    await answers([ab("zalazun vowurol habam blarl zahelan vehohel. zazozon vowurol habar.")], { [ab("zazozon vowurol habam blarl zahelan vehohel.")]: "yes", [ab("zazozon vowurol halam blarl zahelan vehohel.")]: "unknown" });
  });

  it(ab("a time hinge on `-r` answers as the full one does in the same place, after a verb list's join too", "-r"), async () => {
    for (const hinge of [ab("habar"), ab("habam blerulal")])
      for (const denied of [ab(`zahelan vowurol vul ${hinge}.`), ab(`zahelan ${hinge} vowurol vul.`)])
        await answers([ab(`zazozon vowurol habam blerulal. ${denied}`)], { [ab("zahelan vowurol habam blerulal.")]: "no", [ab("zahelan vowurol.")]: "unknown", [ab("zazozon vowurol habam blerulal.")]: "yes" });
    await answers([ab("zazozon vowurol veruvol val habam blerulal. zahelan vowurol habar.")], { [ab("zahelan vowurol habam blerulal.")]: "yes", [ab("zahelan veruvol habam blerulal.")]: "unknown" });
  });

  it(ab("a relation word on `-r` has its noun again, on each letter that hosts one (resume-sense.md#how-english-approximates-r)", "-r"), async () => {
    for (const [said, resumed] of [[ab("hewem"), ab("hewer")], [ab("hanem"), ab("haner")], [ab("heham"), ab("hehar")], [ab("hohom"), ab("hohor")], [ab("hehugom"), ab("hehugor")]] as const)
      await answers([ab(`zazozon ${said} blalazun vowurol. zahelan vowurol ${resumed}.`)], { [ab(`zahelan ${said} blalazun vowurol.`)]: "yes", [ab(`zahelan ${said} blazozon vowurol.`)]: "unknown", [ab("zahelan vowurol.")]: "yes" });
    await answers([ab("zazozon gewem blalazun. zahelan gewer.")], { [ab("zahelan gewem blalazun.")]: "yes", [ab("zahelan gewem blazozon.")]: "unknown" });
    await answers([ab("zazozon wewem blalazun gelazem. zahelan wewer gelazem.")], { [ab("zahelan wewem blalazun gelazem.")]: "yes", [ab("zahelan gelazem.")]: "unknown" });
    await answers([ab("zazozon dodozel gulom blohahal vayebel. zahelan dodozel gulor vayebel.")], { [ab("zahelan dodozel gulom blohahal vayebel.")]: "yes", [ab("zahelan dodozel gulom bluzahal vayebel.")]: "unknown" });
  });

  it("the resume takes the latest such word, denied as the full one is, and leaves its degree word behind", async () => {
    await answers([ab("zazozon hewem blalazun vowurol. zazozon hewem blahelan veruvol. bahelan vehohel hewer.")], { [ab("bahelan vehohel hewem blahelan.")]: "yes", [ab("bahelan vehohel hewem blalazun.")]: "unknown" });
    await answers([ab("zazozon hewem blalazun vowurol. zahelan vowurol vul hewer.")], { [ab("zahelan hewem blalazun vowurol.")]: "no", [ab("zahelan vowurol.")]: "unknown" });
    await answers([ab("zazozon welazem hewem blalazun vowurol. zahelan vowurol hewer.")], { [ab("zahelan hewem blalazun vowurol.")]: "yes", [ab("zahelan welazem hewem blalazun vowurol.")]: "unknown" });
  });

  it("what a resumed name is said to be is said of the one it names", async () => {
    await answers([ab("zahelan vehohel. zahelar godozel om blazozon.")], { [ab("zahelan godozel.")]: "yes", [ab("zahelan godozel om blazozon.")]: "yes", [ab("zahelan godozel om blalazun.")]: "unknown" });
  });

  it(ab("a noun beside a lone `vul` is who does not (fill-ask-jobs.md#short-replies)"), async () => {
    await answers([ab("zazozon vowurol. zalazun vul.")], { [ab("zalazun vowurol.")]: "no", [ab("zazozon vowurol.")]: "yes" });
    await answers([ab("zazozon dodozel vayebel. dogozel vul.")], { [ab("zazozon dogozel vayebel.")]: "no", [ab("zazozon dodozel vayebel.")]: "yes" });
  });

  it("a name recast on `/v/` in a list of verbs is its action there too (resume-sense.md#resuming-in-a-different-role)", async () => {
    await answers([ab("zazozon vowurol. zalazun vazozor vul.")], { [ab("zalazun vowurol.")]: "no", [ab("zazozon vowurol.")]: "yes" });
    await answers([ab("zazozon vowurol. zalazun vazozor vahelar val.")], { [ab("zalazun vowurol.")]: "yes" });
    await answers([ab("zazozon vowurol. zalazun vazozor vezuvel val.")], { [ab("zalazun vowurol.")]: "yes", [ab("zalazun vezuvel.")]: "yes", [ab("zalazun vozuyel.")]: "no" });
    await answers([ab("zazozon vowurol. zalazun vazozor vezuvel vel.")], { [ab("zalazun vowurol.")]: "unknown", [ab("zalazun vowurol vezuvel vel.")]: "yes" });
  });
});

describe("solve: *not yet* (already-still-yet.md)", () => {
  it("brings in no new noun, as a plain denial does not", async () => {
    await answers([ab("zalazun thelom dodozel vayebel.")], { [ab("zodozel vuzuvem.")]: "unknown", [ab("zalazun dodozel vayebel.")]: "no" });
  });
});

describe("solve: someone who does it (role-parts.md#reach, *one act is enough for it*)", () => {
  it("whoever acts, or is acted on, is one of those the role word of reach `u` names", async () => {
    await answers([ab("zalazun vowurol.")], { [ab("zalazun gwuzowurol.")]: "yes", [ab("zalazun gwuzowurol gul.")]: "no", [ab("zahelan gwuzowurol.")]: "unknown", [ab("zalazun gwozowurol.")]: "unknown" });
    await answers([ab("zalazun gwuzowurol.")], { [ab("zalazun vowurol.")]: "yes" });
    await answers([ab("zalazun dahelan vayebel.")], { [ab("zahelan gwudayebel.")]: "yes", [ab("zalazun gwuzayebel.")]: "yes", [ab("zalazun gwudayebel.")]: "unknown" });
  });

  it("what a pile does together makes no single box one that does it (collectives.md#adjectives-g)", async () => {
    await answers([ab("zavonalx gwuzagebelx.")], { [ab("zavonal gwuzagebel.")]: "unknown", [ab("zavonalx vagebelx.")]: "yes" });
    await answers([ab("zavonalx vagebelx.")], { [ab("zavonal gwuzagebel.")]: "unknown", [ab("zavonalx gwuzagebelx.")]: "yes" });
  });

  it("an act that did not happen leaves it open, since another may do", async () => {
    await answers([ab("zalazun vowurol vul.")], { [ab("zalazun gwuzowurol.")]: "unknown" });
  });
});

describe("what a tag's share is (tag-pronouns.md#naming-with-a-tag)", () => {
  it("is what A did, and not A", async () => {
    const said = [ab("zazozon zwal dalazun vayebel. zahelan dwam vayebel.")];
    await answers(said, { [ab("zahelan dazozon vayebel.")]: "unknown" });
    await answers([ab("zazozon zwal dalazun vayebel. zahelan dwar vayebel.")], { [ab("zahelan dazozon vayebel.")]: "yes" });
    await answers([ab("zazozon zwal dalazun vayebel. zwam guzemel.")], { [ab("zazozon guzemel.")]: "unknown" });
  });

  it("of a pair is both parts in the latest event both took part in, and not the part of either (#tag-pairs)", async () => {
    const [pair, one, other] = [ab("zahelan dwaom vayebel."), ab("zahelan dwam vayebel."), ab("zahelan dwom vayebel.")];
    const neither = { [pair]: "yes", [one]: "unknown", [other]: "unknown", [ab("zahelan dazozon vayebel.")]: "unknown" } as const;
    for (const event of [
      ab("zazozon zwal balazun bwol vezuyol."),
      ab("zazozon zwal dalazun dwol vabuvul."),
      ab("zazozon zwal zalazun zwol zam vowurol."),
      ab("zeyel zwan beyel bwon vezuyol."),
      // A later event with one of them is not the pair's.
      ab("zazozon zwal balazun bwol vezuyol. zwar vowurol."),
    ]) await answers([`${event} ${pair}`], neither);
    const told = ab("zazozon zwal balazun bwol vezuyol.");
    await answers([`${told} ${ab("zahelan dwaom vayebel vul.")}`], { [pair]: "no", [one]: "unknown" });
    await answers([`${told} ${one}`], { [pair]: "unknown", [one]: "yes" });
    // What was seen was the first telling, and the pair now names the second.
    await answers([`${told} ${pair} ${ab("zwor bwar vezuyol.")}`], { [pair]: "unknown" });
  });

  it("is the same people's still when the tags change hands, and nobody else's who was there", async () => {
    const [pair, others] = [ab("zahelan dwaom vayebel."), ab("zahelan dwoem vayebel.")];
    await answers([`${ab("zazozon zwal balazun bwol vezuyol.")} ${pair} ${ab("zazozor zwol vowurol. zalazur zwal veruvol.")}`], { [pair]: "yes" });
    for (const event of [ab("zazozon zwal zodozel zwel zam balazun bwol vezuyol."), ab("zazozon zwal zalazun zwol zodozel zwel zam vowurol."), ab("zazozon zwal dodozel dwel balazun bwol vezuyol.")]) {
      await answers([`${event} ${pair}`], { [pair]: "yes", [others]: "unknown" });
      await answers([`${event} ${pair} ${ab("zodozer zwal veruvol.")}`], { [pair]: "unknown" });
    }
  });
});
