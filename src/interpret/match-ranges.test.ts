// A number said within something, or as an end of a range, does not answer for the bare number.
import assert from "node:assert/strict";
import { before, describe, it } from "node:test";

import { loadDefaultTables } from "../parse/default-tables.js";
import { buildLog } from "./log.js";
import { readText } from "./read.js";
import { follows } from "./solve-questions.js";
import { warmSolver } from "./solve-warm.js";

// The solver's start, once per shard: setup, not the first test's time (solve-warm.ts).
before(warmSolver);

const tables = loadDefaultTables();
const check = async (said: string, answers: Record<string, string>): Promise<void> => {
  const log = buildLog([{ speaker: "a", at: 0, text: said }], tables);
  for (const [asked, right] of Object.entries(answers)) assert.equal((await follows(log, readText(asked, tables)[0]!, { lexicon: tables })).verdict, right, `${said} ? ${asked}`);
};

describe("match: a number that says more than itself", () => {
  it("a rank among some is not the rank alone", async () => {
    await check("zahelan vozuyel hrobal blomurol.", { "zahelan vozuyel hrobal.": "unknown", "zahelan vozuyel hrobal blomurol.": "yes", "zahelan vozuyel.": "yes" });
    await check("zahelan grodol bluzahal.", { "zahelan grodol.": "unknown", "zahelan grodol bluzahal.": "yes" });
  });

  it("a range says the ends its hook keeps, and neither on `-r`, one member not named (ranges.md#ranges)", async () => {
    await check("zahelan vudurul h_9 oel h_17.", { "zahelan vudurul h_9.": "yes", "zahelan vudurul h_9 oel h_17.": "yes" });
    await check("zahelan vudurul h_9 oer h_17.", { "zahelan vudurul h_9.": "unknown", "zahelan vudurul h_17.": "unknown", "zahelan vudurul h_9 oer h_17.": "yes", "zahelan vudurul.": "yes" });
    await check("zahelan vudurul h_9 ual h_17.", { "zahelan vudurul h_9.": "unknown", "zahelan vudurul h_9 ual h_17.": "yes" });
    await check("zazozon dogozelx gragel oel grazal vayebel.", { "zazozon dogozelx gragel vayebel.": "unknown", "zazozon dogozelx vayebel.": "yes" });
  });

  it("a range between two phrases says its claim of each end its hook keeps (ranges.md#ranges)", async () => {
    await check("zazozon oel zahelan vowurol.", { "zazozon vowurol.": "yes", "zahelan vowurol.": "yes", "zalazun vowurol.": "unknown" });
    await check("zazozon uel zahelan vowurol.", { "zazozon vowurol.": "yes", "zahelan vowurol.": "unknown", "zahelan uel zazozon vowurol.": "unknown" });
    for (const hook of ["uol", "ual", "oen", "oer"]) await check(`zazozon ${hook} zahelan vowurol.`, { "zazozon vowurol.": "unknown", "zahelan vowurol.": "unknown", "zar vowurol.": "yes" });
    await check("z+3 uel z+5 vezuvel.", { "z+3 vezuvel.": "yes", "z+4 vezuvel.": "yes", "z+5 vezuvel.": "unknown", "z+6 vezuvel.": "unknown" });
    await check("z+3 uor z+5 vezuvel.", { "z+4 vezuvel.": "unknown" });
  });

  it("`oel`, `uol` and `ual` say the same from either end (ranges.md#ranges)", async () => {
    for (const hook of ["oel", "oem", "uol", "ual"]) await check(`zazozon ${hook} zahelan vowurol.`, { [`zahelan ${hook} zazozon vowurol.`]: "yes" });
    await check("zrazal oel zrawal vezuvel.", { "zrawal oel zrazal vezuvel.": "yes" });
    await check("zazozon al blurahal g_3 oel g_5 vowurol.", { "zazozon al blurahal g_5 oel g_3 vowurol.": "yes" });
    await check("zodozel gragel oel grazal vowurol.", { "zodozel grazal oel gragel vowurol.": "yes" });
  });
});
