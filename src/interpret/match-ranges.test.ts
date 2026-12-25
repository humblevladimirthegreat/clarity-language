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
});
