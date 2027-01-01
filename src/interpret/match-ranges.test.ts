// A number said within something, or as an end of a range, does not answer for the bare number.
import assert from "node:assert/strict";
import { before, describe, it } from "node:test";

import { loadDefaultTables } from "../parse/default-tables.js";
import { buildLog } from "./log.js";
import { readText } from "./read.js";
import { follows } from "./solve-questions.js";
import { warmSolver } from "./solve-warm.js";
import { ab } from "../ageben-marks.js";

// The solver's start, once per shard: setup, not the first test's time (solve-warm.ts).
before(warmSolver);

const tables = loadDefaultTables();
const check = async (said: string, answers: Record<string, string>): Promise<void> => {
  const log = buildLog([{ speaker: "a", at: 0, text: said }], tables);
  for (const [asked, right] of Object.entries(answers)) assert.equal((await follows(log, readText(asked, tables)[0]!, { lexicon: tables })).verdict, right, `${said} ? ${asked}`);
};

describe("match: a number that says more than itself", () => {
  it("a rank among some is not the rank alone", async () => {
    await check(ab("zahelan vozuyel hrobal blomurol."), { [ab("zahelan vozuyel hrobal.")]: "unknown", [ab("zahelan vozuyel hrobal blomurol.")]: "yes", [ab("zahelan vozuyel.")]: "yes" });
    await check(ab("zahelan grodol bluzahal."), { [ab("zahelan grodol.")]: "unknown", [ab("zahelan grodol bluzahal.")]: "yes" });
  });

  it(ab("a range says the ends its hook keeps, and neither on `-r`, one member not named (ranges.md#ranges)", "-r"), async () => {
    await check(ab("zahelan vudurul h_9 oel h_17."), { [ab("zahelan vudurul h_9.")]: "yes", [ab("zahelan vudurul h_9 oel h_17.")]: "yes" });
    await check(ab("zahelan vudurul h_9 oer h_17."), { [ab("zahelan vudurul h_9.")]: "unknown", [ab("zahelan vudurul h_17.")]: "unknown", [ab("zahelan vudurul h_9 oer h_17.")]: "yes", [ab("zahelan vudurul.")]: "yes" });
    await check(ab("zahelan vudurul h_9 ual h_17."), { [ab("zahelan vudurul h_9.")]: "unknown", [ab("zahelan vudurul h_9 ual h_17.")]: "yes" });
    await check(ab("zazozon dogozelx gragel oel grazal vayebel."), { [ab("zazozon dogozelx gragel vayebel.")]: "unknown", [ab("zazozon dogozelx vayebel.")]: "yes" });
  });

  it("a range between two phrases says its claim of each end its hook keeps (ranges.md#ranges)", async () => {
    await check(ab("zazozon oel zahelan vowurol."), { [ab("zazozon vowurol.")]: "yes", [ab("zahelan vowurol.")]: "yes", [ab("zalazun vowurol.")]: "unknown" });
    await check(ab("zazozon uel zahelan vowurol."), { [ab("zazozon vowurol.")]: "yes", [ab("zahelan vowurol.")]: "unknown", [ab("zahelan uel zazozon vowurol.")]: "unknown" });
    for (const hook of [ab("uol"), ab("ual"), ab("oen"), ab("oer")]) await check(ab(`zazozon ${hook} zahelan vowurol.`), { [ab("zazozon vowurol.")]: "unknown", [ab("zahelan vowurol.")]: "unknown", [ab("zar vowurol.")]: "yes" });
    await check(ab("z+3 uel z+5 vezuvel."), { [ab("z+3 vezuvel.")]: "yes", [ab("z+4 vezuvel.")]: "yes", [ab("z+5 vezuvel.")]: "unknown", [ab("z+6 vezuvel.")]: "unknown" });
    await check(ab("z+3 uor z+5 vezuvel."), { [ab("z+4 vezuvel.")]: "unknown" });
  });

  it(ab("`oel`, `uol` and `ual` say the same from either end (ranges.md#ranges)"), async () => {
    for (const hook of [ab("oel"), ab("oem"), ab("uol"), ab("ual")]) await check(ab(`zazozon ${hook} zahelan vowurol.`), { [ab(`zahelan ${hook} zazozon vowurol.`)]: "yes" });
    await check(ab("zrazal oel zrawal vezuvel."), { [ab("zrawal oel zrazal vezuvel.")]: "yes" });
    await check(ab("zazozon al blurahal g_3 oel g_5 vowurol."), { [ab("zazozon al blurahal g_5 oel g_3 vowurol.")]: "yes" });
    await check(ab("zodozel gragel oel grazal vowurol."), { [ab("zodozel grazal oel gragel vowurol.")]: "yes" });
  });
});
