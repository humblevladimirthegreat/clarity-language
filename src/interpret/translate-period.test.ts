// A claim over each of a kind of time: a restrictor with a time after it (row 103), and a divider with a unit of time.
import assert from "node:assert/strict";
import { before, describe, it } from "node:test";

import { loadDefaultTables } from "../parse/default-tables.js";
import { buildLog } from "./log.js";
import { readText } from "./read.js";
import { clashes } from "./solve.js";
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

describe("translate: a time after a restrictor (row 103, restrictors.md#time-after-restrictor)", () => {
  it("*every day* says nothing of now, and clashes with *never*", async () => {
    assert.equal(await clashed("zazozon vowurol hual blazurom. zazozon vowurol vul."), false);
    assert.equal(await clashed("zazozon vowurol hual blazurom. zazozon vowurol hal."), true);
    await check("zazozon vowurol hual blazurom.", { "zazozon vowurol.": "unknown", "zazozon vowurol hual.": "unknown", "zazozon vowurol hual blazurom.": "yes", "zazozon vowurol hual blogorom.": "unknown", "zazozon vowurol hal blazurom.": "no" });
  });

  it("bare *always* still covers every moment, and so every day", async () => {
    assert.equal(await clashed("zazozon vowurol hual. zazozon vowurol vul."), true);
    await check("zazozon vowurol hual.", { "zazozon vowurol.": "yes", "zazozon vowurol hual blazurom.": "yes", "zazozon vowurol herulal hual blazurom.": "yes", "zazozon vowurol hal blolerom grobal.": "no" });
  });

  it("*never on a Monday* leaves the other days open", async () => {
    assert.equal(await clashed("zazozon vowurol hal blolerom grobal. zazozon vowurol."), false);
    assert.equal(await clashed("zazozon vowurol hal blolerom grobal. zazozon vowurol hual."), true);
    assert.equal(await clashed("zazozon vowurol hal blolerom grobal. zazozon vowurol hual blolerom grobal."), true);
    await check("zazozon vowurol hal blolerom grobal.", { "zazozon vowurol.": "unknown", "zazozon vowurol hal.": "unknown" });
  });

  it("every moment is in some day, so *on no day* is *never*", async () => {
    assert.equal(await clashed("zazozon vowurol hal blazurom. zazozon vowurol."), true);
    assert.equal(await clashed("zazozon vowurol hal blanurul. zazozon vowurol."), false);
  });

  it("*every day as a rule* clashes with neither the claim nor its denial", async () => {
    assert.equal(await clashed("zazozon vowurol huam blazurom. zazozon vowurol."), false);
    assert.equal(await clashed("zazozon vowurol huam blazurom. zazozon vowurol vul."), false);
    await check("zazozon vowurol huam blazurom.", { "zazozon vowurol.": "unknown", "zazozon vowurol huam blazurom.": "yes", "zazozon vowurol hual blazurom.": "unknown" });
  });

  it("an *and* list is each of its times, and occasions before `hual` are exceptions", async () => {
    await check("zazozon vowurol hual blahelom blavelum blal.", { "zazozon vowurol hual blahelom.": "yes", "zazozon vowurol hual blerulal.": "unknown" });
    await check("zazozon vowurol herulal hual blazurom.", { "zazozon vowurol hual blazurom.": "unknown", "zazozon vowurol.": "unknown", "zazozon vowurol hal.": "no" });
  });

  it("a past habit keeps its time (residue-and-former.md#former-climate)", async () => {
    await check("zazozon hual blazurom vezuyol helam.", { "zazozon hual blazurom vezuyol helam.": "yes", "zazozon hual blazurom vezuyol.": "unknown", "zazozon vezuyol.": "unknown" });
  });

  it("a name is no time, and `har` has no row, as alone", () => {
    assert.deepEqual(left("zazozon vowurol hual blazozon."), ["noRow lexReading:restrictor"]);
    assert.deepEqual(left("zazozon vowurol har blazurom."), ["noRow lexReading:restrictor"]);
  });

  it("*on which day?* asks for a day (fill-ask-jobs.md#when)", () => {
    const [asked] = readText("yel har blazurom zahelan vowurol.", tables);
    assert.deepEqual(asked!.unread, []);
    const blank = asked!.claim.details[0]!.hosted;
    assert.equal(blank?.kind, "blank");
    const day = blank?.kind === "blank" ? blank.details?.[0]?.hosted : undefined;
    assert.equal(day?.kind === "thing" && day.root, "azuro");
  });
});

describe("translate: a divider with a unit of time (number-roles.md#number-as-adverb-by-marker)", () => {
  it("*once a day*, *every other day* and *three times a day* say nothing of now, and clash with *never*", async () => {
    for (const often of ["hrubal blazurom", "hrudol blazurom", "hragel hrubal blazurom"]) {
      assert.equal(await clashed(`zazozon vowurol ${often}. zazozon vowurol vul.`), false, often);
      assert.equal(await clashed(`zazozon vowurol ${often}. zazozon vowurol hal.`), true, often);
    }
    await check("zazozon vowurol hrubal blazurom. zazozon vowurol vul.", { "zazozon vowurol hrubal blazurom.": "yes" });
    await check("zazozon vowurol hal.", { "zazozon vowurol hrubal blazurom.": "no" });
  });

  it("the count is per unit, and *per person* is as it was", async () => {
    await check("zazozon vowurol hradol hrugel blazurom.", { "zazozon vowurol hradol.": "unknown", "zazozon vowurol hradol hrugel blazurom.": "yes" });
    assert.equal(await clashed("zazozon vowurol hrubal bleyel. zazozon vowurol vul."), true);
    await check("zazozon vowurol hragel hrubal bleyel.", { "zazozon vowurol hragel.": "yes" });
  });

  it("a count left out is one", async () => {
    await check("zazozon vowurol hrubal blazurom.", { "zazozon vowurol hrabal hrubal blazurom.": "yes", "zazozon vowurol hrabam hrubal blazurom.": "unknown" });
    await check("zazozon vowurol hrabal hrubal blazurom.", { "zazozon vowurol hrubal blazurom.": "yes" });
    await check("zazozon vowurol hragel hrubal blazurom.", { "zazozon vowurol hrubal blazurom.": "unknown" });
    await check("zazozon hrabal hrubal blazurom vowurol vul.", { "zazozon vowurol hrubal blazurom.": "no" });
  });

  it("an average is not a promise about each day", async () => {
    await check("zazozon vowurol hrubal blazurom.", { "zazozon vowurol hual blazurom.": "unknown" });
    await check("zazozon vowurol hual blazurom grodol.", { "zazozon vowurol hrudol blazurom.": "unknown", "zazozon vowurol hual blazurom.": "unknown" });
  });
});
