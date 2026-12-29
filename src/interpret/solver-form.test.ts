// A count of zero, which the solver reads as *no K* (solver-form.ts).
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
