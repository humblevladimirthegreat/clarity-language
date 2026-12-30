// How many a word speaks of (`groups` of match()), and whether they act as one (`joint` in the claim's term).
import assert from "node:assert/strict";
import { before, describe, it } from "node:test";

import { loadDefaultTables } from "../parse/default-tables.js";
import { buildLog, readQuestion } from "./log.js";
import { readText } from "./read.js";
import { clashes, fill } from "./solve.js";
import { follows } from "./solve-questions.js";
import { warmSolver } from "./solve-warm.js";

// The solver's start, once per shard: setup, not the first test's time (solve-warm.ts).
before(warmSolver);

const tables = loadDefaultTables();
const read = (said: string) => buildLog([{ speaker: "a", at: 0, text: said }], tables);
const check = async (said: string, answers: Record<string, string>): Promise<void> => {
  const log = read(said);
  for (const [asked, right] of Object.entries(answers)) assert.equal((await follows(log, readQuestion(log, asked, tables)[0]!, { lexicon: tables })).verdict, right, `${said} ? ${asked}`);
};
const clashed = async (said: string): Promise<boolean> => (await clashes(read(said), { lexicon: tables })).clashes.length > 0;
const fillers = async (said: string, asked: string): Promise<string[]> => (await fill(read(said), readText(asked, tables)[0]!, { lexicon: tables, asker: { turn: 0 } })).fillers.map((f) => f.term.join(" "));

describe("a kind's `-x` is some of the kind (plurality.md#associative)", () => {
  it("one of them never says some of them, and some of them say one", async () => {
    await check("zogozel vehohel.", { "zogozelx vehohel.": "unknown", "zogozel vehohel.": "yes" });
    await check("zogozelx vehohel.", { "zogozelx vehohel.": "yes", "zogozel vehohel.": "yes" });
    await check("zogozel dodozelx vayebel.", { "zogozel dodozelx vayebel.": "yes", "zogozelx dodozel vayebel.": "unknown" });
    await check("zogozelx vehohel. zodozel vehohel.", { "zogozelx zodozel zam vehohel.": "yes", "zogozel zodozelx zam vehohel.": "unknown" });
    await check("zanal gerulol.", { "zanalx gerulol.": "unknown" });
    await check("zalazun dazozoln vayebel.", { "zalazun dazozolnx vayebel.": "unknown" });
    assert.deepEqual(await fillers("zogozel dalazun vayebel.", "yel zogozelx dar vayebel."), []);
    assert.deepEqual(await fillers("zogozelx dalazun vayebel.", "yel zogozel dar vayebel."), ["dalazun"]);
  });

  it("a count of more than one says some, and a count asked for decides alone (collectives.md#where-x-sits)", async () => {
    await check("zogozel gragel vehohel.", { "zogozelx vehohel.": "yes", "zogozelx gragel vehohel.": "yes" });
    await check("zogozel gral vehohel.", { "zogozelx vehohel.": "yes" });
  });

  it("a plain resume is the earlier one, and `-rx` it and the ones around it or the earlier group", async () => {
    await check("zogozel vehohel. zogozer vowurol.", { "zogozer vowurol.": "yes", "zogozerx vowurol.": "unknown" });
    await check("zogozel vehohel. zogozerx vowurol.", { "zogozerx vowurol.": "yes", "zogozelx vowurol.": "unknown", "zogozel vowurol.": "yes" });
    await check("zogozelx vehohel. zogozerx vowurol.", { "zogozelx vowurol.": "yes" });
    await check("zogozelx vehohel. zwuzerx vowurol.", { "zogozelx vowurol.": "yes" });
  });

  it("no cats sit leaves no cat sitting", async () => {
    await check("zogozelx vehohel vul.", { "zogozel vehohel.": "no", "zogozelx vehohel.": "no" });
    assert.equal(await clashed("zogozelx vehohel vul. zogozel vehohel."), true);
  });
});

describe("a verb's `-x` is one shared act (collectives.md#verbs-v)", () => {
  it("an act never says it was shared, and a shared act says it was done", async () => {
    await check("zazozon vozuyel.", { "zazozon vozuyelx.": "unknown" });
    await check("zazozon vozuyelx.", { "zazozon vozuyelx.": "yes", "zazozon vozuyel.": "yes" });
    await check("zuvayal vowurol.", { "zuvayal vowurolx.": "unknown" });
    await check("zazozon zalazun zal vozuyel.", { "zazozon zalazun zal vozuyelx.": "unknown" });
    await check("zazozon vozuyelx. zalazun vozuyer.", { "zalazun vozuyelx.": "unknown", "zalazun vozuyel.": "yes" });
    await check("zazozon vozuyelx. zalazun vozuyerx.", { "zalazun vozuyelx.": "yes" });
  });

  it("the join of two verbs shares each of them", async () => {
    await check("zazozon vezuvel vowurol val.", { "zazozon vezuvel vowurol valx.": "unknown" });
    await check("zazozon vezuvel vowurol valx.", { "zazozon vezuvel vowurol valx.": "yes", "zazozon vowurolx.": "yes", "zazozon vowurol.": "yes" });
  });

  it("denying the shared act leaves a solo open, and denying the act denies both", async () => {
    await check("zazozon vozuyelx vul.", { "zazozon vozuyel.": "unknown", "zazozon vozuyelx.": "no" });
    await check("zazozon vozuyel vul.", { "zazozon vozuyelx.": "no" });
    assert.equal(await clashed("zazozon vozuyelx vul. zazozon vozuyel."), false);
    assert.equal(await clashed("zazozon vozuyel vul. zazozon vozuyelx."), true);
  });
});

describe("a closed list of describing words leaves other qualities open (joins.md#join-endings)", () => {
  it("*big and sleepy* rules out neither a kind nor a quality", async () => {
    await check("zazozon gelazem guzemel gal.", { "zazozon guzemel.": "yes", "zazozon godozel.": "unknown", "zazozon gerulol.": "unknown" });
  });
});

describe("a pointer on `-l` is a new one of the kind, with none of the words that described the first (pronouns.md#a-new-one)", () => {
  it("after *a red dog*, another dog need not be red", async () => {
    await check("zazozon dodozel gerulol vayebel. zalazun dwudel vayebel.", { "zalazun dodozel vayebel.": "yes", "zalazun dodozel gerulol vayebel.": "unknown", "zazozon dodozel gerulol vayebel.": "yes" });
    await check("zodozel gubulel vowurol. zwozel veruvol.", { "zodozel veruvol.": "yes", "zodozel gubulel veruvol.": "unknown" });
  });
});
