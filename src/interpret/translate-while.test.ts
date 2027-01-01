// The sentence after `herom blarl` beside a main clause that says more than one plain act (translate-while.ts).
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
/** Each question's answer after its sentence, all asked before any is checked. */
const answers = async (cases: [said: string, asked: string, verdict: string][]) => {
  const got = await Promise.all(cases.map(async ([said, asked]) => [said, asked, (await follows(buildLog([{ speaker: "a", at: 0, text: said }], tables), readText(asked, tables)[0]!, { lexicon: tables })).verdict]));
  assert.deepEqual(got, cases);
};

describe("translate: the sentence after *while* (dependents.md#time-hinges)", () => {
  it("is claimed beside *always*, a list, *everyone*, your own channel and a motive", async () => {
    await answers([
      [ab("zazozon vowurol hual herom blarl zalazun vozuyel."), ab("zalazun vozuyel."), "yes"],
      [ab("zazozon zam vowurol herom blarl zalazun vozuyel."), ab("zalazun vozuyel."), "yes"],
      [ab("zual vowurol herom blarl zazozon vozuyel."), ab("zazozon vozuyel."), "yes"],
      [ab("zazozon vowurol thebam herom blarl zalazun vozuyel."), ab("zalazun vozuyel."), "yes"],
      [ab("zazozon vowurol thawethom herom blarl zalazun vozuyel."), ab("zalazun vozuyel."), "yes"],
    ]);
  });

  it("is claimed as it is said: denied, with *almost*, about each member of a list", async () => {
    await answers([
      [ab("zazozon vowurol herom blarl zalazun vozuyel vul."), ab("zalazun vozuyel."), "no"],
      [ab("zazozon vowurol herom blarl zalazun vozuyel thul."), ab("zalazun vozuyel."), "yes"],
      [ab("zazozon vowurol herom blarl zalazun vozuyel hruwul."), ab("zalazun vozuyel."), "no"],
      [ab("zazozon vowurol herom blarl zalazun zal vozuyel."), ab("zalazun vozuyel."), "yes"],
      [ab("zazozon vowurol herom blarl zalazun zal vozuyel."), ab("zazozon vozuyel."), "no"],
      [ab("zazozon vowurol herom blarl zalazun zahelan zam vozuyel."), ab("zahelan vozuyel."), "yes"],
    ]);
  });

  it("stays open where the main clause does not say that its act happens", async () => {
    const mains = [ab("zazozon vowurol vul"), ab("zazozon vowurol hal"), ab("zazozon vowurol herulal hual"), ab("zual gebayol vowurol"), ab("zazozon vowurol theyomalazun"), ab("zazozon vowurol thagom"), ab("zazozon vowurol huvum")];
    await answers(mains.map((main) => [ab(`${main} herom blarl zalazun vozuyel.`), ab("zalazun vozuyel."), "unknown"]));
  });
});
