/** Solver tests from sentences a page teaches: each case is a log, then the questions a reader of the page could answer from it. */
import assert from "node:assert/strict";
import { before, describe, it } from "node:test";

import { loadDefaultTables } from "../parse/default-tables.js";
import { buildLog } from "./log.js";
import { readText } from "./read.js";
import type { SolveVerdict } from "./solve-browser.js";
import { follows } from "./solve-questions.js";
import { warmSolver } from "./solve-warm.js";
import { translate } from "./translate.js";

// The solver's start, once per shard: setup, not the first test's time (solve-warm.ts).
before(warmSolver);

const tables = loadDefaultTables();
const logOf = (texts: readonly string[]) => buildLog(texts.map((text, at) => ({ speaker: "a", at, text })), tables);

/** Holds a log to be read whole, and each question about it to its answer. */
async function answers(texts: readonly string[], questions: Readonly<Record<string, SolveVerdict>>): Promise<void> {
  const log = logOf(texts);
  assert.deepEqual(translate(log, { lexicon: tables }).left, [], texts.join(" "));
  const got = await Promise.all(Object.keys(questions).map(async (q) => [q, (await follows(log, readText(q, tables)[0]!, { lexicon: tables })).verdict]));
  assert.deepEqual(Object.fromEntries(got), questions, texts.join(" "));
}

describe("solve: what a list word reaches (list-structure.md#a-word-for-the-whole-list)", () => {
  it("an adjective after the join is each name's, and leaves what the list does", async () => {
    await answers(["zazozon zalazun zal gelazem vowurol."], { "zalazun vowurol.": "yes", "zalazun gelazem.": "yes", "zazozon gelazem vowurol.": "yes", "zahelan gelazem.": "unknown" });
    await answers(["zazozon zodozel zal gelazem vowurol."], { "zazozon gelazem.": "yes", "zodozel gelazem vowurol.": "yes" });
    await answers(["zazozon zalazun zal vowurol."], { "zazozon zalazun zal gelazem vowurol.": "unknown" });
  });

  it("an adjective on *one of these* says it of no one member", () => {
    assert.deepEqual(translate(logOf(["zazozon zalazun zar gelazem vowurol."]), { lexicon: tables }).left.map((l) => l.key), ["shared:distribute"]);
  });

  it("a hook after the last item is that item's alone", async () => {
    await answers(["zazozon zodozel om blalazun zal vowurol."], { "zodozel om blalazun vowurol.": "yes", "zodozel vowurol.": "yes", "zazozon om blalazun vowurol.": "unknown", "zodozel om blahelan vowurol.": "unknown" });
    await answers(["zazozon zodozel om blohahal zal vowurol."], { "zodozel om blohahal vowurol.": "yes" });
  });

  it("an `om` after a rank's scale is each item's, and the scale still ranks them", async () => {
    await answers(["zodozel zogozel zol garolem om blahelan."], { "zodozel zogozel zol garolem om blahelan.": "yes", "zodozel zogozel zol garolem.": "yes", "zogozel zodozel zol garolem om blahelan.": "no" });
    await answers(["zodozel zogozel zol garolem."], { "zodozel zogozel zol garolem om blahelan.": "unknown" });
    // After an equative's factor too.
    await answers(["zazozon zalazun zoel gelazem hradol om blahelan."], { "zazozon zalazun zoel gelazem hradol om blahelan.": "yes", "zazozon zalazun zoel gelazem hradol om blazozon.": "unknown" });
  });

  it("an `om` on what joined verbs share is on each item of it, for each verb", async () => {
    await answers(["zazozon vowurol vayebel val dodozel dogozel dal om blahelan."], { "zazozon vayebel dogozel om blahelan.": "yes", "zazozon vayebel dodozel om blahelan.": "yes", "zazozon vayebel dogozel om blalazun.": "unknown", "zazozon vowurol.": "yes" });
    await answers(["zazozon vowurol vayebel val dodozel om blahelan."], { "zazozon vayebel dodozel om blahelan.": "yes" });
  });

  it("an `/h/` word after the join is each verb's, a time with its noun and a denied verb's too (verb-and-stance-joins.md#vp-clause-forms)", async () => {
    await answers(["zahelan vowurol veruvol val habam blerulal."], { "zahelan vowurol habam blerulal.": "yes", "zahelan veruvol.": "yes", "zahelan veruvol habam blanurul.": "unknown" });
    await answers(["zahelan vowurol veruvol vul habam blerulal."], { "zahelan veruvol habam blerulal.": "no", "zahelan veruvol.": "unknown", "zahelan veruvol habam blanurul.": "unknown" });
    await answers(["zahelan vowurol veruvol val vul habam blerulal."], { "zahelan vowurol veruvol val habam blerulal.": "no", "zahelan vowurol habam blerulal.": "unknown" });
    await answers(["zahelan vowurol vul hahunom."], { "zahelan vowurol hahunom.": "no", "zahelan vowurol.": "unknown" });
    // A word over the whole clause, and a time whose sentence is claimed too, are no detail of a verb: left out, not dropped.
    for (const text of ["zazozon vowurol vul havem.", "zazozon vowurol val hual.", "zazozon vowurol vozuyel val herom blarl zalazun vezuvel."])
      assert.equal(translate(logOf([text]), { lexicon: tables }).left.length, 1, text);
  });
});

describe("solve: sets and their exceptions (joins.md#everything-ua, hooks.md#except-ul)", () => {
  it("an exception inside the phrase leaves out whom an item before the join does", async () => {
    await answers(["zual ul zazozon vowurol."], { "zazozon vowurol.": "unknown", "zalazun vowurol.": "yes", "zazozon zual vowurol.": "yes", "zual vowurol.": "unknown" });
    await answers(["zazozon zual vowurol."], { "zual ul zazozon vowurol.": "yes" });
    await answers(["zual ul zazozon zalazun zal vowurol."], { "zalazun vowurol.": "unknown", "zahelan vowurol.": "yes" });
  });

  it("an exception after the set's kind leaves them out too", async () => {
    await answers(["zual godozel ul zazozon vowurol. zalazun godozel. zazozon godozel."], { "zalazun vowurol.": "yes", "zazozon vowurol.": "unknown", "zazozon zual godozel vowurol.": "yes" });
    await answers(["zual godozel ul zazozon zalazun zal vowurol. zahelan godozel. zalazun godozel."], { "zahelan vowurol.": "yes", "zalazun vowurol.": "unknown" });
    await answers(["zahelan dual godozel ul dazozon vayebel. zalazun godozel."], { "zahelan dalazun vayebel.": "yes", "zahelan dazozon vayebel.": "unknown" });
  });

  it("a hook right after a topic word is on the topic, as its adjectives are (topic.md#topic)", async () => {
    await answers(["xodozel om blazozon zalen vezuvel."], { "zodozel om blazozon vezuvel.": "yes", "zodozel vezuvel.": "yes", "zodozel om blahelan vezuvel.": "unknown" });
    await answers(["xodozel gadamul om blazozon zalen vezuvel. zalen vowurol."], { "zodozel gadamul om blazozon vowurol.": "yes", "zodozel gadamul vezuvel.": "yes" });
    await answers(["xodozel el blohahal zalen vezuvel."], { "zodozel el blohahal vezuvel.": "yes" });
  });

  it("an open exception inside the phrase has no row, since others may be excepted too", () => {
    assert.deepEqual(translate(logOf(["zual um zazozon vowurol."]), { lexicon: tables }).left.map((l) => l.key), ["joinSeries:everythingBut"]);
  });
});

describe("solve: words that name no order, and whom a pointer means", () => {
  it("listed occasions are the same times in any order (more-occasions.md)", async () => {
    await answers(["zazozon vowurol herulal hanurul hal."], { "zazozon vowurol hanurul herulal hal.": "yes", "zazozon vowurol herulal hal.": "unknown" });
    await answers(["zazozon vowurol herulal hanurul hual."], { "zazozon vowurol hanurul herulal hual.": "yes" });
  });

  it("*exists* beside another verb is the new noun itself (predication.md#existence)", async () => {
    const log = logOf(["zodozel vuzuvem. xodozer zalen vehohel."]);
    const got = await Promise.all(["zodozel vuzuvem vehohel vam.", "zogozel vuzuvem vehohel vam."].map(async (q) => (await follows(log, readText(q, tables)[0]!, { lexicon: tables })).verdict));
    assert.deepEqual(got, ["yes", "unknown"]);
    await answers(["zodozel vuzuvem vehohel vam."], { "zodozel vuzuvem.": "yes", "zodozel vehohel.": "yes", "zogozel vuzuvem.": "unknown" });
  });

  it("a pointer means the one *instead* put in the role, not the one it replaced (hooks.md#instead-el)", async () => {
    await answers(["zazozon el zalazun vowurol.", "zwezer vozuyel."], { "zalazun vozuyel.": "yes", "zazozon vozuyel.": "unknown" });
    await answers(["zahelan dazozon el dalazun vayebel.", "zwuder vozuyel."], { "zalazun vozuyel.": "yes", "zazozon vozuyel.": "unknown" });
    await answers(["zazozon al zalazun vowurol.", "zwezer vozuyel."], { "zazozon vozuyel.": "yes", "zalazun vozuyel.": "unknown" });
  });
});

describe("solve: rows for a member in a *because*, for `uo` and for a sake word on an adjective", () => {
  it("the kind resumed in the condition of *because* is each member in turn (universals-domains.md#not-every)", async () => {
    await answers(["zual gogozel vezuvel thahum blarl zogozer guzemel.", "zahelan gogozel."], {
      "zual gogozel vezuvel thahum blarl zogozer guzemel.": "yes",
      "zual gogozel guzemel.": "yes",
      "zahelan guzemel.": "yes",
      "zahelan vezuvel thahum blarl zahelar guzemel.": "yes",
      "zazozon guzemel.": "unknown",
    });
    await answers(["zual gogozel vezuvel thahum thul blarl zogozer guzemel.", "zahelan gogozel."], { "zahelan vezuvel.": "yes", "zahelan guzemel.": "unknown" });
    assert.deepEqual(translate(logOf(["zual gogozel vezuvel thahum blarl zogozer zazozon zam vowurol."]), { lexicon: tables }).left.map((l) => l.key), ["overlay:clause_hinge:stance"]);
  });

  it("`uo` is the rank of the same names turned round (rank-joins.md#invert-u-stacks)", async () => {
    await answers(["zazozon zalazun zuol garolem."], { "zazozon zalazun zuol garolem.": "yes", "zalazun zazozon zol garolem.": "yes", "zazozon zalazun zol garolem.": "no", "zalazun zazozon zuol garolem.": "no" });
    await answers(["zazozon zalazun zahelan zuol gamahum."], { "zahelan zazozon zol gamahum.": "yes", "zalazun zahelan zuol gamahum.": "yes" });
    await answers(["zazozon zuol gamahum."], { "zazozon zuol gamahum.": "yes", "zazozon zol gamahum.": "unknown" });
    // With no scale the list is ranked by what matters, and nothing says that any one of them walks.
    const log = logOf(["zazozon zalazun zuol vowurol."]);
    const got = await Promise.all(["zazozon zalazun zuol vowurol.", "zalazun zazozon zol vowurol.", "zazozon zalazun zol vowurol.", "zalazun vowurol."].map(async (q) => (await follows(log, readText(q, tables)[0]!, { lexicon: tables })).verdict));
    assert.deepEqual(got, ["yes", "yes", "unknown", "unknown"]);
  });

  it("a sake word before an adjective is about that property (for-a-sake.md#attachment-sites)", async () => {
    await answers(["zedudal wodetham gohamul."], { "zedudal wodetham gohamul.": "yes", "yel zedudal wodetham gohamul.": "yes", "zedudal gohamul.": "yes", "zedudal wodethum gohamul.": "unknown" });
    await answers(["zedudal gohamul."], { "zedudal wodetham gohamul.": "unknown" });
    await answers(["zazozon dedudal wodetham gohamul vayebel."], { "zazozon dedudal wodetham gohamul vayebel.": "yes", "zazozon dedudal gohamul vayebel.": "yes" });
    assert.deepEqual(translate(logOf(["zedudal wodetham gohamul gul."]), { lexicon: tables }).left.map((l) => l.key), ["slot:adj"]);
  });

  it("whose sake an adjective serves is part of what is asked (for-a-sake.md#whose-stake)", async () => {
    await answers(["zewal gawethal blalazun."], { "zewal gawethal blalazun.": "yes", "zewal gawethal.": "unknown", "zewal gawethal blazozon.": "unknown" });
    await answers(["zewal gawethal."], { "zewal gawethal.": "yes", "zewal gawethal bluwen.": "yes", "zewal gawethal blalazun.": "unknown" });
  });
});

describe("solve: a resumed word that brings its own words along, and a reply with *no*", () => {
  it("a time hinge on `-r` has its time again (resume-sense.md#how-english-approximates-r)", async () => {
    for (const [said, resumed] of [["habam", "habar"], ["halam", "halar"], ["harum", "harur"], ["thohem", "thoher"]] as const)
      await answers([`zalazun vowurol ${said} blerulal. zazozon vowurol ${resumed}.`], { [`zazozon vowurol ${said} blerulal.`]: "yes" });
    await answers(["zalazun vowurol habam blarl zahelan vehohel. zazozon vowurol habar."], { "zazozon vowurol habam blarl zahelan vehohel.": "yes", "zazozon vowurol halam blarl zahelan vehohel.": "unknown" });
  });

  it("a time hinge on `-r` answers as the full one does in the same place, after a verb list's join too", async () => {
    for (const hinge of ["habar", "habam blerulal"])
      for (const denied of [`zahelan vowurol vul ${hinge}.`, `zahelan ${hinge} vowurol vul.`])
        await answers([`zazozon vowurol habam blerulal. ${denied}`], { "zahelan vowurol habam blerulal.": "no", "zahelan vowurol.": "unknown", "zazozon vowurol habam blerulal.": "yes" });
    await answers(["zazozon vowurol veruvol val habam blerulal. zahelan vowurol habar."], { "zahelan vowurol habam blerulal.": "yes", "zahelan veruvol habam blerulal.": "unknown" });
  });

  it("a relation word on `-r` has its noun again, on each letter that hosts one (resume-sense.md#how-english-approximates-r)", async () => {
    for (const [said, resumed] of [["hewem", "hewer"], ["hanem", "haner"], ["heham", "hehar"], ["hohom", "hohor"], ["hehugom", "hehugor"]] as const)
      await answers([`zazozon ${said} blalazun vowurol. zahelan vowurol ${resumed}.`], { [`zahelan ${said} blalazun vowurol.`]: "yes", [`zahelan ${said} blazozon vowurol.`]: "unknown", "zahelan vowurol.": "yes" });
    await answers(["zazozon gewem blalazun. zahelan gewer."], { "zahelan gewem blalazun.": "yes", "zahelan gewem blazozon.": "unknown" });
    await answers(["zazozon wewem blalazun gelazem. zahelan wewer gelazem."], { "zahelan wewem blalazun gelazem.": "yes", "zahelan gelazem.": "unknown" });
    await answers(["zazozon dodozel gulom blohahal vayebel. zahelan dodozel gulor vayebel."], { "zahelan dodozel gulom blohahal vayebel.": "yes", "zahelan dodozel gulom bluzahal vayebel.": "unknown" });
  });

  it("the resume takes the latest such word, denied as the full one is, and leaves its degree word behind", async () => {
    await answers(["zazozon hewem blalazun vowurol. zazozon hewem blahelan veruvol. bahelan vehohel hewer."], { "bahelan vehohel hewem blahelan.": "yes", "bahelan vehohel hewem blalazun.": "unknown" });
    await answers(["zazozon hewem blalazun vowurol. zahelan vowurol vul hewer."], { "zahelan hewem blalazun vowurol.": "no", "zahelan vowurol.": "unknown" });
    await answers(["zazozon welazem hewem blalazun vowurol. zahelan vowurol hewer."], { "zahelan hewem blalazun vowurol.": "yes", "zahelan welazem hewem blalazun vowurol.": "unknown" });
  });

  it("what a resumed name is said to be is said of the one it names", async () => {
    await answers(["zahelan vehohel. zahelar godozel om blazozon."], { "zahelan godozel.": "yes", "zahelan godozel om blazozon.": "yes", "zahelan godozel om blalazun.": "unknown" });
  });

  it("a noun beside a lone `vul` is who does not (fill-ask-jobs.md#short-replies)", async () => {
    await answers(["zazozon vowurol. zalazun vul."], { "zalazun vowurol.": "no", "zazozon vowurol.": "yes" });
    await answers(["zazozon dodozel vayebel. dogozel vul."], { "zazozon dogozel vayebel.": "no", "zazozon dodozel vayebel.": "yes" });
  });

  it("a name recast on `/v/` in a list of verbs is its action there too (resume-sense.md#resuming-in-a-different-role)", async () => {
    await answers(["zazozon vowurol. zalazun vazozor vul."], { "zalazun vowurol.": "no", "zazozon vowurol.": "yes" });
    await answers(["zazozon vowurol. zalazun vazozor vahelar val."], { "zalazun vowurol.": "yes" });
    await answers(["zazozon vowurol. zalazun vazozor vezuvel val."], { "zalazun vowurol.": "yes", "zalazun vezuvel.": "yes", "zalazun vozuyel.": "no" });
    await answers(["zazozon vowurol. zalazun vazozor vezuvel vel."], { "zalazun vowurol.": "unknown", "zalazun vowurol vezuvel vel.": "yes" });
  });
});

describe("solve: *not yet* (already-still-yet.md)", () => {
  it("brings in no new noun, as a plain denial does not", async () => {
    await answers(["zalazun thelom dodozel vayebel."], { "zodozel vuzuvem.": "unknown", "zalazun dodozel vayebel.": "no" });
  });
});

describe("solve: someone who does it (role-parts.md#reach, *one act is enough for it*)", () => {
  it("whoever acts, or is acted on, is one of those the role word of reach `u` names", async () => {
    await answers(["zalazun vowurol."], { "zalazun gwuzowurol.": "yes", "zalazun gwuzowurol gul.": "no", "zahelan gwuzowurol.": "unknown", "zalazun gwozowurol.": "unknown" });
    await answers(["zalazun gwuzowurol."], { "zalazun vowurol.": "yes" });
    await answers(["zalazun dahelan vayebel."], { "zahelan gwudayebel.": "yes", "zalazun gwuzayebel.": "yes", "zalazun gwudayebel.": "unknown" });
  });

  it("what a pile does together makes no single box one that does it (collectives.md#adjectives-g)", async () => {
    await answers(["zavonalx gwuzagebelx."], { "zavonal gwuzagebel.": "unknown", "zavonalx vagebelx.": "yes" });
    await answers(["zavonalx vagebelx."], { "zavonal gwuzagebel.": "unknown", "zavonalx gwuzagebelx.": "yes" });
  });

  it("an act that did not happen leaves it open, since another may do", async () => {
    await answers(["zalazun vowurol vul."], { "zalazun gwuzowurol.": "unknown" });
  });
});
