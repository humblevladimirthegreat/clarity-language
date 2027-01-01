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

describe("translate: a time after a restrictor (row 103, restrictors.md#time-after-restrictor)", () => {
  it("*every day* says nothing of now, and clashes with *never*", async () => {
    assert.equal(await clashed(ab("zazozon vowurol hual blazurom. zazozon vowurol vul.")), false);
    assert.equal(await clashed(ab("zazozon vowurol hual blazurom. zazozon vowurol hal.")), true);
    await check(ab("zazozon vowurol hual blazurom."), { [ab("zazozon vowurol.")]: "unknown", [ab("zazozon vowurol hual.")]: "unknown", [ab("zazozon vowurol hual blazurom.")]: "yes", [ab("zazozon vowurol hual blogorom.")]: "unknown", [ab("zazozon vowurol hal blazurom.")]: "no" });
  });

  it("bare *always* still covers every moment, and so every day", async () => {
    assert.equal(await clashed(ab("zazozon vowurol hual. zazozon vowurol vul.")), true);
    await check(ab("zazozon vowurol hual."), { [ab("zazozon vowurol.")]: "yes", [ab("zazozon vowurol hual blazurom.")]: "yes", [ab("zazozon vowurol herulal hual blazurom.")]: "yes", [ab("zazozon vowurol hal blolerom grobal.")]: "no" });
  });

  it("*never on a Monday* leaves the other days open", async () => {
    assert.equal(await clashed(ab("zazozon vowurol hal blolerom grobal. zazozon vowurol.")), false);
    assert.equal(await clashed(ab("zazozon vowurol hal blolerom grobal. zazozon vowurol hual.")), true);
    assert.equal(await clashed(ab("zazozon vowurol hal blolerom grobal. zazozon vowurol hual blolerom grobal.")), true);
    await check(ab("zazozon vowurol hal blolerom grobal."), { [ab("zazozon vowurol.")]: "unknown", [ab("zazozon vowurol hal.")]: "unknown" });
  });

  it("every moment is in some day, so *on no day* is *never*", async () => {
    assert.equal(await clashed(ab("zazozon vowurol hal blazurom. zazozon vowurol.")), true);
    assert.equal(await clashed(ab("zazozon vowurol hal blanurul. zazozon vowurol.")), false);
  });

  it("*every day as a rule* clashes with neither the claim nor its denial", async () => {
    assert.equal(await clashed(ab("zazozon vowurol huam blazurom. zazozon vowurol.")), false);
    assert.equal(await clashed(ab("zazozon vowurol huam blazurom. zazozon vowurol vul.")), false);
    await check(ab("zazozon vowurol huam blazurom."), { [ab("zazozon vowurol.")]: "unknown", [ab("zazozon vowurol huam blazurom.")]: "yes", [ab("zazozon vowurol hual blazurom.")]: "unknown" });
  });

  it(ab("an *and* list is each of its times, and occasions before `hual` are exceptions"), async () => {
    await check(ab("zazozon vowurol hual blahelom blavelum blal."), { [ab("zazozon vowurol hual blahelom.")]: "yes", [ab("zazozon vowurol hual blerulal.")]: "unknown" });
    await check(ab("zazozon vowurol herulal hual blazurom."), { [ab("zazozon vowurol hual blazurom.")]: "unknown", [ab("zazozon vowurol.")]: "unknown", [ab("zazozon vowurol hal.")]: "no" });
  });

  it("a past habit keeps its time (residue-and-former.md#former-climate)", async () => {
    await check(ab("zazozon hual blazurom vezuyol helam."), { [ab("zazozon hual blazurom vezuyol helam.")]: "yes", [ab("zazozon hual blazurom vezuyol.")]: "unknown", [ab("zazozon vezuyol.")]: "unknown" });
  });

  it(ab("a name is no time, and `har` has no row, as alone"), () => {
    assert.deepEqual(left(ab("zazozon vowurol hual blazozon.")), ["noRow lexReading:restrictor"]);
    assert.deepEqual(left(ab("zazozon vowurol har blazurom.")), ["noRow lexReading:restrictor"]);
  });

  it("*on which day?* asks for a day (fill-ask-jobs.md#when)", () => {
    const [asked] = readText(ab("yel har blazurom zahelan vowurol."), tables);
    assert.deepEqual(asked!.unread, []);
    const blank = asked!.claim.details[0]!.hosted;
    assert.equal(blank?.kind, "blank");
    const day = blank?.kind === "blank" ? blank.details?.[0]?.hosted : undefined;
    assert.equal(day?.kind === "thing" && day.root, "azuro");
  });
});

describe("translate: a divider with a unit of time (number-roles.md#number-as-adverb-by-marker)", () => {
  it("*once a day*, *every other day* and *three times a day* say nothing of now, and clash with *never*", async () => {
    for (const often of [ab("hrubal blazurom"), ab("hrudol blazurom"), ab("hragel hrubal blazurom")]) {
      assert.equal(await clashed(ab(`zazozon vowurol ${often}. zazozon vowurol vul.`)), false, often);
      assert.equal(await clashed(ab(`zazozon vowurol ${often}. zazozon vowurol hal.`)), true, often);
    }
    await check(ab("zazozon vowurol hrubal blazurom. zazozon vowurol vul."), { [ab("zazozon vowurol hrubal blazurom.")]: "yes" });
    await check(ab("zazozon vowurol hal."), { [ab("zazozon vowurol hrubal blazurom.")]: "no" });
  });

  it("the count is per unit, and *per person* is as it was", async () => {
    await check(ab("zazozon vowurol hradol hrugel blazurom."), { [ab("zazozon vowurol hradol.")]: "unknown", [ab("zazozon vowurol hradol hrugel blazurom.")]: "yes" });
    assert.equal(await clashed(ab("zazozon vowurol hrubal bleyel. zazozon vowurol vul.")), true);
    await check(ab("zazozon vowurol hragel hrubal bleyel."), { [ab("zazozon vowurol hragel.")]: "yes" });
  });

  it("a count left out is one", async () => {
    await check(ab("zazozon vowurol hrubal blazurom."), { [ab("zazozon vowurol hrabal hrubal blazurom.")]: "yes", [ab("zazozon vowurol hrabam hrubal blazurom.")]: "unknown" });
    await check(ab("zazozon vowurol hrabal hrubal blazurom."), { [ab("zazozon vowurol hrubal blazurom.")]: "yes" });
    await check(ab("zazozon vowurol hragel hrubal blazurom."), { [ab("zazozon vowurol hrubal blazurom.")]: "unknown" });
    await check(ab("zazozon hrabal hrubal blazurom vowurol vul."), { [ab("zazozon vowurol hrubal blazurom.")]: "no" });
  });

  it("an average is not a promise about each day", async () => {
    await check(ab("zazozon vowurol hrubal blazurom."), { [ab("zazozon vowurol hual blazurom.")]: "unknown" });
    await check(ab("zazozon vowurol hual blazurom grodol."), { [ab("zazozon vowurol hrudol blazurom.")]: "unknown", [ab("zazozon vowurol hual blazurom.")]: "unknown" });
  });
});
