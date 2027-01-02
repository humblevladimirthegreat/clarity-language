// How many a word speaks of (`groups` of match()), and whether they act as one (`joint` in the claim's term).
import assert from "node:assert/strict";
import { before, describe, it } from "node:test";

import { loadDefaultTables } from "../parse/default-tables.js";
import { buildLog, readQuestion } from "./log.js";
import { readText } from "./read.js";
import { clashes, fill } from "./solve.js";
import { follows } from "./solve-questions.js";
import { warmSolver } from "./solve-warm.js";
import { ab } from "../ageben-marks.js";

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
    await check(ab("zogozel vehohel."), { [ab("zogozelx vehohel.")]: "unknown", [ab("zogozel vehohel.")]: "yes" });
    await check(ab("zogozelx vehohel."), { [ab("zogozelx vehohel.")]: "yes", [ab("zogozel vehohel.")]: "yes" });
    await check(ab("zogozel dodozelx vayebel."), { [ab("zogozel dodozelx vayebel.")]: "yes", [ab("zogozelx dodozel vayebel.")]: "unknown" });
    await check(ab("zogozelx vehohel. zodozel vehohel."), { [ab("zogozelx zodozel zam vehohel.")]: "yes", [ab("zogozel zodozelx zam vehohel.")]: "unknown" });
    await check(ab("zanal gerulol."), { [ab("zanalx gerulol.")]: "unknown" });
    await check(ab("zalazun dazozoln vayebel."), { [ab("zalazun dazozolnx vayebel.")]: "unknown" });
    assert.deepEqual(await fillers(ab("zogozel dalazun vayebel."), ab("yel zogozelx dar vayebel.")), []);
    assert.deepEqual(await fillers(ab("zogozelx dalazun vayebel."), ab("yel zogozel dar vayebel.")), [ab("dalazun")]);
  });

  it("a count of more than one says some, and a count asked for decides alone (collectives.md#where-x-sits)", async () => {
    await check(ab("zogozel gragel vehohel."), { [ab("zogozelx vehohel.")]: "yes", [ab("zogozelx gragel vehohel.")]: "yes" });
    await check(ab("zogozel gral vehohel."), { [ab("zogozelx vehohel.")]: "yes" });
  });

  it(ab("a plain resume is the earlier one, and `-rx` it and the ones around it or the earlier group", "-rx"), async () => {
    await check(ab("zogozel vehohel. zogozer vowurol."), { [ab("zogozer vowurol.")]: "yes", [ab("zogozerx vowurol.")]: "unknown" });
    await check(ab("zogozel vehohel. zogozerx vowurol."), { [ab("zogozerx vowurol.")]: "yes", [ab("zogozelx vowurol.")]: "unknown", [ab("zogozel vowurol.")]: "yes" });
    await check(ab("zogozelx vehohel. zogozerx vowurol."), { [ab("zogozelx vowurol.")]: "yes" });
    await check(ab("zogozelx vehohel. zwuzerx vowurol."), { [ab("zogozelx vowurol.")]: "yes" });
  });

  it("no cats sit leaves no cat sitting", async () => {
    await check(ab("zogozelx vehohel vul."), { [ab("zogozel vehohel.")]: "no", [ab("zogozelx vehohel.")]: "no" });
    assert.equal(await clashed(ab("zogozelx vehohel vul. zogozel vehohel.")), true);
  });
});

describe("a verb's `-x` is one shared act (collectives.md#verbs-v)", () => {
  it("an act never says it was shared, and a shared act says it was done", async () => {
    await check(ab("zazozon vozuyel."), { [ab("zazozon vozuyelx.")]: "unknown" });
    await check(ab("zazozon vozuyelx."), { [ab("zazozon vozuyelx.")]: "yes", [ab("zazozon vozuyel.")]: "yes" });
    await check(ab("zuvayal vowurol."), { [ab("zuvayal vowurolx.")]: "unknown" });
    await check(ab("zazozon zalazun zal vozuyel."), { [ab("zazozon zalazun zal vozuyelx.")]: "unknown" });
    await check(ab("zazozon vozuyelx. zalazun vozuyer."), { [ab("zalazun vozuyelx.")]: "unknown", [ab("zalazun vozuyel.")]: "yes" });
    await check(ab("zazozon vozuyelx. zalazun vozuyerx."), { [ab("zalazun vozuyelx.")]: "yes" });
  });

  it("the join of two verbs shares each of them", async () => {
    await check(ab("zazozon vezuvel vowurol val."), { [ab("zazozon vezuvel vowurol valx.")]: "unknown" });
    await check(ab("zazozon vezuvel vowurol valx."), { [ab("zazozon vezuvel vowurol valx.")]: "yes", [ab("zazozon vowurolx.")]: "yes", [ab("zazozon vowurol.")]: "yes" });
  });

  it("denying the shared act leaves a solo open, and denying the act denies both", async () => {
    await check(ab("zazozon vozuyelx vul."), { [ab("zazozon vozuyel.")]: "unknown", [ab("zazozon vozuyelx.")]: "no" });
    await check(ab("zazozon vozuyel vul."), { [ab("zazozon vozuyelx.")]: "no" });
    assert.equal(await clashed(ab("zazozon vozuyelx vul. zazozon vozuyel.")), false);
    assert.equal(await clashed(ab("zazozon vozuyel vul. zazozon vozuyelx.")), true);
  });
});

describe("a closed list of describing words leaves other qualities open (joins.md#join-endings)", () => {
  it("*big and sleepy* rules out neither a kind nor a quality", async () => {
    await check(ab("zazozon gelazem guzemel gal."), { [ab("zazozon guzemel.")]: "yes", [ab("zazozon godozel.")]: "unknown", [ab("zazozon gerulol.")]: "unknown" });
  });
});

describe(ab("a pointer on `-l` is a new one of the kind, with none of the words that described the first (pronouns.md#a-new-one)", "-l"), () => {
  it("after *a red dog*, another dog need not be red", async () => {
    await check(ab("zazozon dodozel gerulol vayebel. zalazun dwudel vayebel."), { [ab("zalazun dodozel vayebel.")]: "yes", [ab("zalazun dodozel gerulol vayebel.")]: "unknown", [ab("zazozon dodozel gerulol vayebel.")]: "yes" });
    await check(ab("zodozel gubulel vowurol. zwozel veruvol."), { [ab("zodozel veruvol.")]: "yes", [ab("zodozel gubulel veruvol.")]: "unknown" });
  });

  it("how many it is, its own word says, not the first one's", async () => {
    const [dog, dogs] = [ab("zalazun dogozel vayebel."), ab("zalazun dogozelx vayebel.")];
    await check(ab("zazozon dogozelx vayebel. zalazun dwudel vayebel."), { [dogs]: "unknown", [dog]: "yes", [ab("zazozon dogozelx vayebel.")]: "yes" });
    await check(ab("zazozon dogozel vayebel. zalazun dwudelx vayebel."), { [dogs]: "yes", [dog]: "yes", [ab("zazozon dogozelx vayebel.")]: "unknown" });
    await check(ab("zazozon dogozelx vayebel. zalazun dwudel vayebel vul."), { [dogs]: "no", [dog]: "no" });
    await check(dog, { [dogs]: "unknown" });
  });
});

describe("plural *you* is the people called, and not their people (plurality.md#person-role-x)", () => {
  it("after a call by name, it says nothing of that one's associates", async () => {
    await check(ab("yazozon. zawanx vehohel."), { [ab("zazozonx vehohel.")]: "unknown", [ab("zazozon vehohel.")]: "yes" });
    await check(ab("yazozon. zawanx vowurol. zwuzerx vehohel."), { [ab("zazozonx vehohel.")]: "unknown" });
    await check(ab("zawan vehohel."), { [ab("zawanx vehohel.")]: "unknown" });
  });

  it("someone called with their people is there with them", async () => {
    await check(ab("yazozonx. zawanx vehohel."), { [ab("zazozonx vehohel.")]: "yes", [ab("zazozon vehohel.")]: "yes" });
    await check(ab("yazozonx. yawanx. zawanx vehohel."), { [ab("zazozonx vehohel.")]: "yes" });
  });

  it("a pointer on `-x` back to one *you* is that person with their people", async () => {
    await check(ab("yazozon. zawan vowurol. zwuzerx vehohel."), { [ab("zazozonx vehohel.")]: "yes" });
  });
});

describe("a describing word on `-x` holds of the group as one unit (collectives.md#adjectives-g)", () => {
  it("a heavy pile makes none of its boxes heavy, and no heavy box is needed for one", async () => {
    await check(ab("zavonalx garolemx."), { [ab("zul gavonal garolem.")]: "unknown", [ab("zavonalx garolemx.")]: "yes" });
    await check(ab("zavonalx garolem."), { [ab("zul gavonal garolem.")]: "no" });
    await check(ab("zul gavonal garolem."), { [ab("zavonalx garolemx.")]: "unknown" });
    assert.equal(await clashed(ab("zul gavonal garolem. zavonalx garolemx.")), false);
  });
});

describe("*nothing together* denies only the shared act (join-limits.md#allowed-joins-by-pos)", () => {
  it("each of the two may do it alone, or with someone else", async () => {
    await check(ab("zazozon zalazun zal valx."), { [ab("zazozon vozuyel.")]: "unknown", [ab("zazozon vozuyelx.")]: "unknown", [ab("zazozon zalazun zal vozuyelx.")]: "no", [ab("zazozon zalazun zal valx.")]: "yes" });
    await check(ab("zazozon zalazun zal val."), { [ab("zazozon vozuyel.")]: "no", [ab("zazozon zalazun zal valx.")]: "unknown" });
    await check(ab("zazozon valx."), { [ab("zazozon vozuyel.")]: "unknown", [ab("zazozon vozuyelx.")]: "no" });
    assert.equal(await clashed(ab("zazozon zalazun zal valx. zazozon vozuyel.")), false);
    assert.equal(await clashed(ab("zazozon zalazun zal valx. zazozon zalazun zal vozuyelx.")), true);
  });

  it("a closed list of verbs on `-x` leaves another act done alone open", async () => {
    await check(ab("zazozon vezuvel vowurol valx."), { [ab("zazozon vozuyel.")]: "unknown", [ab("zazozon vozuyelx.")]: "no" });
  });
});
