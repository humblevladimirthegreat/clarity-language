// The one told is the subject an instruction leaves out (stand-in-vowels.md#stand-in): where the reader names them, and where it leaves the subject unsaid.
import assert from "node:assert/strict";
import { before, describe, it } from "node:test";

import { loadDefaultTables } from "../parse/default-tables.js";
import { sameReadings } from "./equal.js";
import { buildLog } from "./log.js";
import { normalize } from "./normalize.js";
import { allReadings, readText } from "./read.js";
import { follows } from "./solve-questions.js";
import { warmSolver } from "./solve-warm.js";
import type { Term } from "./types.js";
import { ab } from "../ageben-marks.js";

// The solver's start, once per shard: setup, not the first test's time (solve-warm.ts).
before(warmSolver);

const tables = loadDefaultTables();

/** The words of a term: a noun's, or a list's members'. */
const words = (term: Term): string => (term.kind === "list" ? term.members.map(words).join(" ") : term.kind === "thing" ? term.head.raw : "word" in term ? term.word.raw : term.kind);

/** Who each claim of a text is told to, by the reading's id. */
function told(text: string): Record<string, string> {
  const out: Record<string, string> = {};
  for (const { id, claim } of allReadings(readText(text, tables))) {
    if (claim.told) out[id] = `${claim.told.kind === "pronoun" ? claim.told.word.raw : ""} ${claim.told.kind === "pronoun" && claim.told.antecedent ? words(claim.told.antecedent) : "?"}`;
  }
  return out;
}

const answers = async (said: string, asked: Record<string, string>): Promise<void> => {
  const log = buildLog([{ speaker: "a", at: 0, text: said }], tables);
  for (const [question, right] of Object.entries(asked)) assert.equal((await follows(log, readText(question, tables)[0]!, { lexicon: tables, asker: { turn: 0 } })).verdict, right, `${said} ? ${question}`);
};

describe("the one told is who an instruction leaves out", () => {
  it(ab("names the outer `/b/` after `dorl` / `dorm` and `durl` / `durm`, with no `/z/` inside"), () => {
    for (const word of [ab("dorl"), ab("dorm"), ab("durl"), ab("durm")]) assert.deepEqual(told(ab(`zazozon vezuyol balazun ${word} vehohel.`)), { "t:0.0/d": ab(`${word} balazun`) });
    // Each claim of a clause join that names no one, and a next sentence as the content.
    assert.deepEqual(told(ab("zazozon vezuyol balazun dorl vehohel xal zahelan vowurol.")), { "t:0.0/d/m0": ab("dorl balazun") });
    assert.deepEqual(told(ab("zazozon vezuyol balazun dorl. vehohel.")), { "t:0.1": ab("dorl balazun") });
    // Several told are the ones to do it, and a denial of the telling is not one of the doing.
    assert.deepEqual(told(ab("zazozon vezuyol balazun bahelan bam dorl vehohel.")), { "t:0.0/d": ab("dorl balazun bahelan") });
    assert.deepEqual(told(ab("zazozon vezuyol balazun bul dorl vehohel.")), { "t:0.0/d": ab("dorl balazun") });
  });

  it("leaves the subject unsaid everywhere else", () => {
    for (const text of [
      ab("zazozon vezuyol balazun dorl zahelan vehohel."),
      ab("zazozon vezuyol balazun darl vehohel."),
      ab("zazozon vezuyol balazun derl vehohel."),
      ab("zazozon valom dorl vehohel."),
      ab("zazozon valom durl vehohel."),
      ab("zazozon vezuyol el blalazun dorl vehohel."),
      ab("zazozon vowurol thahum blarl dalazun vayebel."),
      ab("zazozon vowurol balazun thovam blurl vehohel."),
    ]) assert.deepEqual(told(text), {}, text);
  });

  it("the normal pass makes the one told the subject, and the reading as written keeps it aside", () => {
    const text = ab("zazozon vezuyol balazun dorl vehohel.");
    const content = (readings: ReturnType<typeof readText>) => allReadings(readings).find((r) => r.id === "t:0.0/d")!.claim;
    assert.equal(content(readText(text, tables)).roles.subject, undefined);
    const outer = normalize(readText(text, tables));
    const claim = content(outer);
    assert.equal(claim.told, undefined);
    assert.equal(claim.roles.subject?.kind === "pronoun" ? claim.roles.subject.antecedent : undefined, outer[0]!.claim.roles.extraNoun);
    assert.equal(sameReadings(text, ab("zazozon vezuyol balazun dorl zalazur vehohel."), tables).verdict, "same");
    assert.equal(sameReadings(text, ab("zazozon vezuyol balazun dorl zazozor vehohel."), tables).verdict, "different");
  });

  it("the solver answers with the one told as the one to do it", async () => {
    await answers(ab("zazozon vezuyol balazun dorl vehohel."), {
      [ab("zazozon vezuyol balazun dorl zalazun vehohel.")]: "yes",
      [ab("zazozon vezuyol balazun dorl zahelan vehohel.")]: "unknown",
      [ab("zazozon vezuyol balazun dorl zazozon vehohel.")]: "unknown",
      [ab("zalazun vehohel.")]: "unknown",
    });
    await answers(ab("zazozon vezuyol balazun durl vehohel."), { [ab("zazozon vezuyol balazun durl zalazun vehohel.")]: "yes" });
    await answers(ab("zazozon vezuyol balazun dorl. vehohel."), { [ab("zazozon vezuyol balazun dorl zalazun vehohel.")]: "yes" });
    await answers(ab("zazozon valom dorl vehohel."), { [ab("zazozon valom dorl zazozon vehohel.")]: "unknown" });
  });

  it("each of several told is told to do it themselves", async () => {
    await answers(ab("zazozon vezuyol balazun bahelan bam dorl vehohel."), {
      [ab("zazozon vezuyol balazun dorl vehohel.")]: "yes",
      [ab("zazozon vezuyol balazun dorl zalazun vehohel.")]: "yes",
      [ab("zazozon vezuyol balazun dorl zahelan vehohel.")]: "unknown",
    });
    // A pointer to them in what they are told reads the same way.
    await answers(ab("zazozon vezuyol balazun bahelan bam darl zwuber vehohel."), { [ab("zazozon vezuyol balazun darl zalazun vehohel.")]: "yes" });
  });

  it("whoever is told an *and* list is told each item of it (row 104)", async () => {
    await answers(ab("zazozon vezuyol balazun bahelan bam darl zalazun zahelan zam vehohel."), {
      [ab("zazozon vezuyol balazun darl zalazun vehohel.")]: "yes",
      [ab("zazozon vezuyol bahelan darl zahelan vehohel.")]: "yes",
      [ab("zazozon vezuyol balazun darl zazozor vehohel.")]: "unknown",
      [ab("zalazun vehohel.")]: "unknown",
    });
    await answers(ab("zazozon vezuyol balazun bahelan bam dorl vehohel vowurol vam."), { [ab("zazozon vezuyol bahelan dorl vowurol.")]: "yes", [ab("zazozon vezuyol balazun dorl zahelan vowurol.")]: "unknown" });
    // A clause join, with one told, with several told themselves, and with a list in one of its clauses.
    await answers(ab("zazozon vezuyol balazun darl zalazun vehohel xal zahelan vowurol."), { [ab("zazozon vezuyol balazun darl zahelan vowurol.")]: "yes", [ab("zazozon vezuyol balazun darl zahelan vehohel.")]: "unknown", [ab("zahelan vowurol.")]: "unknown" });
    for (const word of [ab("dorl"), ab("durl")]) await answers(ab(`zazozon vezuyol balazun bahelan bam ${word} vehohel xal vowurol.`), { [ab(`zazozon vezuyol balazun ${word} vehohel.`)]: "yes", [ab(`zazozon vezuyol bahelan ${word} vowurol.`)]: "yes", [ab(`zazozon vezuyol balazun ${word} zahelan vowurol.`)]: "unknown" });
    await answers(ab("zazozon vezuyol balazun darl zalazun zahelan zam vehohel xal zahelan vowurol."), { [ab("zazozon vezuyol balazun darl zalazun vehohel.")]: "yes", [ab("zazozon vezuyol balazun darl zahelan vowurol.")]: "yes", [ab("zazozon vezuyol balazun darl zalazun vowurol.")]: "unknown" });
  });

  it("a group in a told verb list, or in a told list, is told as it stands", async () => {
    const told = (what: string) => ab(`zazozon vezuyol balazun darl ${what}.`);
    const [walks, sits, notSits] = [told(ab("zalazun vowurol")), told(ab("zalazun vehohel")), told(ab("zalazun vehohel vul"))];
    for (const verbs of [ab("vowurol { vehohel vul } vam"), ab("vehohel vul vowurol vam"), ab("{ vehohel vul vowurol vam } veruvol vam")])
      await answers(told(ab(`zalazun ${verbs}`)), { [walks]: "yes", [notSits]: "yes", [sits]: "unknown", [ab("zalazun vowurol.")]: "unknown" });
    // Of an *or* group none is told alone, and a list that *or* closes is no *and* list.
    await answers(told(ab("zalazun vowurol { vehohel veruvol vel } vam")), { [walks]: "yes", [sits]: "unknown", [notSits]: "unknown" });
    await answers(told(ab("zalazun vehohel vul vowurol vel")), { [walks]: "unknown", [notSits]: "unknown" });
    await answers(told(ab("zahelan zul zalazun zam vowurol")), { [walks]: "yes", [told(ab("zahelan vowurol"))]: "unknown" });
    // Each of several told is told it of themselves, a denial too.
    const several = (word: string, what: string) => ab(`zazozon vezuyol balazun bahelan bam ${word} ${what}.`);
    await answers(several(ab("dorl"), ab("vowurol { vehohel vul } vam")), { [ab("zazozon vezuyol bahelan dorl vowurol.")]: "yes", [ab("zazozon vezuyol bahelan dorl vehohel vul.")]: "yes", [ab("zazozon vezuyol bahelan dorl zalazun vowurol.")]: "unknown" });
    await answers(several(ab("darl"), ab("zwuber vehohel vul")), { [ab("zazozon vezuyol bahelan darl zahelan vehohel vul.")]: "yes", [ab("zazozon vezuyol bahelan darl zahelan vehohel.")]: "unknown" });
    await answers(ab("zazozon vezuyol vul balazun darl zalazun vowurol { vehohel vul } vam."), { [walks]: "unknown", [notSits]: "unknown" });
  });

  it("a telling inside what is told tells each item of its own *and* list", async () => {
    const inner = (what: string, by: string = ab("zahelan vezuyol bazozon darl")) => ab(`zazozon vezuyol balazun darl ${by} ${what}.`);
    const walks = ab("zalazun vowurol");
    await answers(inner(ab("zalazun vowurol vehohel vam")), { [inner(walks)]: "yes", [inner(ab("zalazun vehohel"))]: "yes", [inner(ab("zahelan vowurol"))]: "unknown", [ab("zahelan vezuyol bazozon darl zalazun vowurol.")]: "unknown", [ab("zazozon vezuyol balazun darl zalazun vowurol.")]: "unknown" });
    await answers(inner(ab("zalazun vehohel xal zahelan vowurol")), { [inner(ab("zahelan vowurol"))]: "yes", [inner(ab("zahelan vehohel"))]: "unknown" });
    await answers(inner(ab("zalazun vowurol { vehohel vul } vam")), { [inner(walks)]: "yes", [inner(ab("zalazun vehohel vul"))]: "yes", [inner(ab("zalazun vehohel"))]: "unknown" });
    await answers(ab("zazozon vezuyol balazun dorl vezuyol bahelan dorl vowurol vehohel vam."), { [ab("zazozon vezuyol balazun dorl zalazun vezuyol bahelan dorl zahelan vehohel.")]: "yes", [ab("zazozon vezuyol balazun dorl zalazun vezuyol bahelan dorl zalazun vehohel.")]: "unknown" });
    // A denied telling, a question, a choice, and a wish, which tells nobody.
    for (const by of [ab("zahelan vezuyol vul bazozon darl"), ab("zahelan vezuyol bazozon derl"), ab("zahelan valom darl")]) await answers(inner(ab("zalazun vowurol vehohel vam"), by), { [inner(walks, by)]: "unknown", [inner(walks)]: "unknown" });
    await answers(inner(ab("zalazun vowurol vehohel vel")), { [inner(walks)]: "unknown" });
  });

  it("a told sequence tells each step, and the order of them, to each one told and of each member of a step's list", async () => {
    const told = (what: string, to: string = ab("balazun dorl")) => ab(`zazozon vezuyol ${to} ${what}.`);
    const several = (what: string) => told(what, ab("balazun bahelan bam dorl"));
    const [sitsWalks, walksSits] = [ab("vehohel xan vowurol"), ab("vowurol xan vehohel")];
    await answers(several(sitsWalks), {
      [told(ab("vehohel"))]: "yes", [told(ab("vowurol"), ab("bahelan dorl"))]: "yes", [told(sitsWalks)]: "yes", [several(sitsWalks)]: "yes",
      [told(walksSits)]: "unknown", [several(walksSits)]: "unknown", [told(ab("vehohel xal vowurol"))]: "unknown",
      [told(ab("zalazun vehohel xan zahelan vowurol"))]: "unknown", [told(ab("zahelan vehohel"))]: "unknown", [ab("zalazun vehohel.")]: "unknown",
    });
    await answers(several(ab("vehohel xun vowurol")), { [told(ab("vehohel xun vowurol"))]: "yes", [told(ab("vowurol vul"))]: "yes", [told(ab("vowurol"))]: "unknown" });
    await answers(several(ab("vehohel xan vowurol xan veruvol")), { [told(ab("vehohel xan vowurol xan veruvol"))]: "yes", [told(ab("veruvol xan vowurol xan vehohel"))]: "unknown" });
    // A list in a step, of people and of verbs, and one in each step.
    const that = (what: string) => told(what, ab("balazun darl"));
    await answers(that(ab("zalazun zahelan zam vehohel xan zazozon vowurol")), { [that(ab("zahelan vehohel xan zazozon vowurol"))]: "yes", [that(ab("zahelan vehohel"))]: "yes", [that(ab("zazozon vowurol xan zahelan vehohel"))]: "unknown", [that(ab("zahelan vowurol"))]: "unknown" });
    await answers(that(ab("zalazun vehohel veruvol vam xan zahelan vowurol")), { [that(ab("zalazun veruvol xan zahelan vowurol"))]: "yes", [that(ab("zahelan vowurol xan zalazun veruvol"))]: "unknown" });
    await answers(that(ab("zalazun zahelan zam vehohel xan zazozon zahelan zam vowurol")), { [that(ab("zalazun vehohel xan zazozon vowurol"))]: "yes", [that(ab("zazozon vehohel xan zalazun vowurol"))]: "unknown" });
    // Inside another telling; and not with an *or* list, a denied telling, or nobody told.
    const inner = (what: string, to: string) => ab(`zazozon vezuyol balazun darl zahelan vezuyol ${to} dorl ${what}.`);
    await answers(inner(sitsWalks, ab("bazozon balazun bam")), { [inner(sitsWalks, ab("bazozon"))]: "yes", [inner(walksSits, ab("bazozon"))]: "unknown" });
    await answers(several(ab("vehohel xel vowurol")), { [told(ab("vehohel"))]: "unknown" });
    // Neither of two is told the whole (joins.md#negation-u), and a part of it may still be told.
    await answers(ab("zazozon vezuyol vul balazun bahelan bam dorl vehohel xan vowurol."), { [told(ab("vehohel"))]: "unknown", [told(sitsWalks)]: "no" });
    await answers(ab("zazozon valom darl zalazun zahelan zam vehohel xan zazozon vowurol."), { [ab("zazozon valom darl zalazun vehohel.")]: "unknown" });
  });

  it("a word that leaves what is told unclaimed, or adds to it, is asked for", async () => {
    const told = (what: string, by: string = ab("zazozon vezuyol balazun")) => ab(`${by} darl ${what}.`);
    const [sits, may] = [ab("zalazun vehohel"), ab("zalazun hogugem vehohel")];
    await answers(told(may), { [told(sits)]: "unknown", [told(may)]: "yes", [told(ab("zalazun vehohel vul"))]: "unknown", [told(ab("zahelan hogugem vehohel"))]: "unknown", [ab("zalazun hogugem vehohel.")]: "unknown" });
    await answers(told(sits), { [told(may)]: "unknown", [told(sits)]: "yes" });
    // As of a day nobody claims, and as of a real one.
    await answers(ab("zazozon vezuyol balazun darl zalazun hunom bl_#22,7 vehohel."), { [told(sits)]: "unknown", [ab("zazozon vezuyol balazun darl zalazun hunom bl_#22,7 vehohel.")]: "yes", [told(may)]: "unknown" });
    await answers(ab("zazozon vezuyol balazun darl zalazun henam bl_#22,7 vehohel."), { [told(sits)]: "yes" });
    await answers(told(ab("zalazun huvam vehohel")), { [told(sits)]: "yes", [told(ab("zalazun huvam vehohel"))]: "yes" });
    // In a list, a join, an instruction, a wish, a telling inside the telling, and what was said before.
    await answers(told(ab("zalazun zahelan zam hogugem vehohel")), { [told(sits)]: "unknown", [told(may)]: "yes" });
    await answers(told(ab("zalazun hogugem vehohel xal zahelan vowurol")), { [told(sits)]: "unknown", [told(may)]: "yes", [told(ab("zahelan vowurol"))]: "yes" });
    await answers(ab("zazozon vezuyol balazun dorl hogugem vehohel."), { [ab("zazozon vezuyol balazun dorl vehohel.")]: "unknown" });
    await answers(told(may, ab("zazozon valom")), { [told(sits, ab("zazozon valom"))]: "unknown", [told(may, ab("zazozon valom"))]: "yes" });
    const inner = (what: string, word = "") => told(ab(`zahelan ${word}vezuyol bazozon darl ${what}`));
    await answers(inner(may), { [inner(sits)]: "unknown", [inner(may)]: "yes" });
    await answers(inner(sits, ab("hogugem ")), { [inner(sits)]: "unknown", [inner(sits, ab("hogugem "))]: "yes" });
    await answers(ab("zalazun hogugem vehohel. zazozon vezuyol balazun darth."), { [told(sits)]: "unknown", [told(may)]: "yes" });
    // A sake word before the adjective, which no term holds.
    const [hot, pleasant] = [ab("zedudal gohamul"), ab("zedudal wodetham gohamul")];
    await answers(told(hot), { [told(pleasant)]: "unknown" });
    await answers(told(pleasant), { [told(hot)]: "yes", [told(pleasant)]: "yes", [told(ab("zedudal wodethum gohamul"))]: "unknown" });
  });

  it("says nothing of one item of a denied telling, a question, a denial or a choice", async () => {
    await answers(ab("zazozon vezuyol vul balazun darl zalazun zahelan zam vehohel."), { [ab("zazozon vezuyol balazun darl zalazun vehohel.")]: "unknown" });
    await answers(ab("zazozon vezuyol balazun derl zalazun zahelan zam vehohel."), { [ab("zazozon vezuyol balazun derl zalazun vehohel.")]: "unknown", [ab("zazozon vezuyol balazun darl zalazun vehohel.")]: "unknown" });
    await answers(ab("zazozon vezuyol balazun darl zalazun zahelan zam vehohel vul."), { [ab("zazozon vezuyol balazun darl zalazun vehohel.")]: "unknown" });
    await answers(ab("zazozon vezuyol balazun bahelan bam darl zalazun vehohel xel zahelan vowurol."), { [ab("zazozon vezuyol balazun darl zalazun vehohel.")]: "unknown" });
  });
});
