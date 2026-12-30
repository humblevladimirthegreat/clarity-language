// A count of zero, which the solver reads as *no K*, and a list inside a list (solver-form.ts).
import assert from "node:assert/strict";
import { before, describe, it } from "node:test";

import { loadDefaultTables } from "../parse/default-tables.js";
import { sameReadings } from "./equal.js";
import { buildLog } from "./log.js";
import { readText } from "./read.js";
import { follows } from "./solve-questions.js";
import { warmSolver } from "./solve-warm.js";
import { translate } from "./translate.js";

// The solver's start, once per shard: setup, not the first test's time (solve-warm.ts).
before(warmSolver);

const tables = loadDefaultTables();
const read = (said: string) => buildLog([{ speaker: "a", at: 0, text: said }], tables);
const check = async (said: string, answers: Record<string, string>): Promise<void> => {
  const log = read(said);
  for (const [asked, right] of Object.entries(answers)) assert.equal((await follows(log, readText(asked, tables)[0]!, { lexicon: tables })).verdict, right, `${said} ? ${asked}`);
};
const left = (said: string): string[] => translate(read(said), { lexicon: tables }).left.map((l) => `${l.reason} ${l.key}`);

describe("solver form: a count of zero", () => {
  it("zero cats and absolutely no cats are no cat (special-values.md#zero-exponent)", async () => {
    for (const none of ["gramol", "gramowal", "gramowul"]) {
      await check(`zogozelx ${none} vuzuvem.`, { "zogozelx vuzuvem.": "no", "zogozel vuzuvem.": "no", "zul gogozel vuzuvem.": "yes", "zogozelx gramol vuzuvem.": "yes" });
      await check(`zazozon dogozelx ${none} vayebel.`, { "zazozon vayebel dogozel.": "no", "zalazun vayebel dogozel.": "unknown" });
    }
    await check("zogozelx gramol vowurol. zazozon gogozel.", { "zazozon vowurol.": "no" });
    await check("zogozel vuzuvem.", { "zogozelx gramol vuzuvem.": "no" });
    // A residue is something left.
    await check("zogozelx grumowal vuzuvem.", { "zogozelx vuzuvem.": "yes" });
  });

  it("a count that may be zero brings nothing in unasked", async () => {
    for (const count of ["gruwal oel grazal", "gramol oel gragel"]) await check(`zogozelx ${count} vuzuvem.`, { "zogozelx vuzuvem.": "unknown", [`zogozelx ${count} vuzuvem.`]: "yes" });
    await check("zogozelx gragel oel grazal vuzuvem.", { "zogozelx vuzuvem.": "yes" });
  });

  it("a list with a count of zero in it has no row", () => {
    assert.deepEqual(left("zazozon zogozelx gramol zal vowurol."), ["noRow lexReading:number"]);
  });
});

it("absolutely no cats is not one sentence with no cat for equal, since the page sets them apart", () => {
  assert.equal(sameReadings("zogozelx gramowal vuzuvem.", "zul gogozel vuzuvem.", tables).verdict, "different");
});

describe("solver form: a list inside a list", () => {
  it("an island in a verb list is an item of it, and only the outer join closes the list (scope-islands.md#scope-islands)", async () => {
    const both = { "zazozon vowurol.": "yes", "zazozon vehohel.": "yes" };
    for (const list of ["vowurol { vehohel val }", "{ vehohel val } vowurol", "vehohel val vowurol"]) {
      await check(`zazozon ${list} vam.`, { ...both, "zazozon veruvol.": "unknown" });
      await check(`zazozon ${list} val.`, { ...both, "zazozon veruvol.": "no" });
      assert.deepEqual(left(`zazozon ${list} vam.`), [], list);
    }
    await check("zazozon vowurol { vehohel veruvol val } vam.", { ...both, "zazozon veruvol.": "yes", "zazozon vezuvel.": "unknown" });
    await check("zazozon vowurol { vehohel vul } vam.", { "zazozon vowurol.": "yes", "zazozon vehohel.": "no", "zazozon veruvol.": "unknown" });
    await check("zazozon vowurol vul { vehohel val } val.", { "zazozon vowurol.": "no", "zazozon vehohel.": "yes", "zazozon veruvol.": "no" });
    await check("zazozon zalazun zal vowurol { vehohel val } vam hadurom.", { "zalazun hadurom vehohel.": "yes", "zahelan hadurom vowurol.": "no" });
    await check("zazozon { zalazun zal } zam vowurol.", { "zazozon vowurol.": "yes", "zalazun vowurol.": "yes", "zahelan vowurol.": "unknown" });
    // An open join around the closed group alone has no row.
    for (const said of ["zazozon zal zam vowurol.", "{ zazozon zal } zam vowurol."]) assert.deepEqual(left(said), ["dropped joinSeries:and"], said);
  });

  it("an *or* inside the island or around it says no verb by itself", async () => {
    await check("zazozon vowurol { vehohel veruvol vel } val.", { "zazozon vowurol.": "yes", "zazozon vehohel.": "unknown", "zazozon veruvol.": "unknown", "zazozon vezuvel.": "no" });
    const either = "zazozon vowurol { vehohel veruvol val } vel.";
    await check(either, { "zazozon vowurol.": "unknown", "zazozon vehohel.": "unknown", "zazozon veruvol.": "unknown" });
    await check(`${either} zazozon vowurol vul.`, { "zazozon vehohel.": "yes", "zazozon veruvol.": "yes" });
    // *Just sits* as one of the options has no row yet.
    assert.deepEqual(left("zazozon vowurol { vehohel val } vel."), ["noRow joinSeries:orExactlyOne"]);
  });

  it("a question with the island in it asks each verb", async () => {
    await check("zazozon vowurol. zazozon vehohel.", { "zazozon vowurol { vehohel val } vam.": "yes", "zazozon vowurol { vehohel val } val.": "unknown" });
    await check("zazozon vowurol. zazozon vehohel vul.", { "zazozon vowurol { vehohel val } vam.": "no", "zazozon vowurol { vehohel vul } vam.": "yes" });
    await check("zazozon vowurol.", { "zazozon vowurol { vehohel val } vam.": "unknown" });
  });

  it("someone told a verb list with an island is told each verb, and a told list alone is no island", async () => {
    const told = (what: string) => `zazozon vezuyol balazun darl zalazun ${what}.`;
    await check(told("vowurol { vehohel val } vam"), { [told("vowurol")]: "yes", [told("vehohel")]: "yes", [told("veruvol")]: "unknown" });
    await check(told("vowurol { hogugem vehohel } vam"), { [told("vowurol")]: "yes", [told("vehohel")]: "unknown" });
    await check("zazozon vezuyol balazun darl zalazun zal.", { "zazozon vezuyol balazun darl zalazun zal.": "yes" });
  });

  it("a verb that *possibly* covers in the list only may be so (scope-islands.md#scope-islands)", async () => {
    for (const said of ["zazozon vowurol { hogugem vehohel } val.", "zazozon vowurol hogugem vehohel val."]) await check(said, { "zazozon vowurol.": "yes", "zazozon vehohel.": "unknown", "zazozon veruvol.": "no", [said]: "yes" });
    await check("zazozon vowurol { hogugem vehohel veruvol val } val.", { "zazozon vehohel.": "unknown", "zazozon veruvol.": "yes" });
    await check("zazozon vowurol. zazozon vehohel.", { "zazozon vowurol { hogugem vehohel } vam.": "unknown" });
    // Beside a list of names no row holds one verb so.
    await check("zazozon zalazun zal vowurol { hogugem vehohel } vam.", { "zalazun vehohel.": "unknown" });
  });
});
