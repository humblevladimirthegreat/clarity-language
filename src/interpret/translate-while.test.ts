// The sentence after `herom blarl` beside a main clause that says more than one plain act (translate-while.ts).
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
/** Each question's answer after its sentence, all asked before any is checked. */
const answers = async (cases: [said: string, asked: string, verdict: string][]) => {
  const got = await Promise.all(cases.map(async ([said, asked]) => [said, asked, (await follows(buildLog([{ speaker: "a", at: 0, text: said }], tables), readText(asked, tables)[0]!, { lexicon: tables })).verdict]));
  assert.deepEqual(got, cases);
};

describe("translate: the sentence after *while* (dependents.md#time-hinges)", () => {
  it("is claimed beside *always*, a list, *everyone*, your own channel and a motive", async () => {
    await answers([
      ["zazozon vowurol hual herom blarl zalazun vozuyel.", "zalazun vozuyel.", "yes"],
      ["zazozon zam vowurol herom blarl zalazun vozuyel.", "zalazun vozuyel.", "yes"],
      ["zual vowurol herom blarl zazozon vozuyel.", "zazozon vozuyel.", "yes"],
      ["zazozon vowurol thebam herom blarl zalazun vozuyel.", "zalazun vozuyel.", "yes"],
      ["zazozon vowurol thawethom herom blarl zalazun vozuyel.", "zalazun vozuyel.", "yes"],
    ]);
  });

  it("is claimed as it is said: denied, with *almost*, about each member of a list", async () => {
    await answers([
      ["zazozon vowurol herom blarl zalazun vozuyel vul.", "zalazun vozuyel.", "no"],
      ["zazozon vowurol herom blarl zalazun vozuyel thul.", "zalazun vozuyel.", "yes"],
      ["zazozon vowurol herom blarl zalazun vozuyel hruwul.", "zalazun vozuyel.", "no"],
      ["zazozon vowurol herom blarl zalazun zal vozuyel.", "zalazun vozuyel.", "yes"],
      ["zazozon vowurol herom blarl zalazun zal vozuyel.", "zazozon vozuyel.", "no"],
      ["zazozon vowurol herom blarl zalazun zahelan zam vozuyel.", "zahelan vozuyel.", "yes"],
    ]);
  });

  it("stays open where the main clause does not say that its act happens", async () => {
    const mains = ["zazozon vowurol vul", "zazozon vowurol hal", "zazozon vowurol herulal hual", "zual gebayol vowurol", "zazozon vowurol theyomalazun", "zazozon vowurol thagom", "zazozon vowurol huvum"];
    await answers(mains.map((main) => [`${main} herom blarl zalazun vozuyel.`, "zalazun vozuyel.", "unknown"]));
  });
});
