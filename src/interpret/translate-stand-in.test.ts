// What a stand-in's vowel and ending say (stand-in-vowels.md#stand-in): the kind of content, on the clause term, and that the sentence is all of it, a mark.
import assert from "node:assert/strict";
import { before, describe, it } from "node:test";

import { loadDefaultTables } from "../parse/default-tables.js";
import { buildLog } from "./log.js";
import { readText } from "./read.js";
import { clashes } from "./solve.js";
import { follows } from "./solve-questions.js";
import { warmSolver } from "./solve-warm.js";

// The solver's start, once per shard: setup, not the first test's time (solve-warm.ts).
before(warmSolver);

const tables = loadDefaultTables();
const read = (said: string) => buildLog([{ speaker: "a", at: 0, text: said }], tables);
const check = async (said: string, answers: Record<string, string>): Promise<void> => {
  const log = read(said);
  for (const [asked, right] of Object.entries(answers)) assert.equal((await follows(log, readText(asked, tables)[0]!, { lexicon: tables, asker: { turn: 0 } })).verdict, right, `${said} ? ${asked}`);
};
const clashed = async (said: string): Promise<boolean> => (await clashes(read(said), { lexicon: tables })).clashes.length > 0;

describe("translate: a stand-in's vowel is the kind of content", () => {
  it("a statement, an instruction, a question and a warning answer only for themselves", async () => {
    const said = (word: string): string => `zazozon vezuyol ${word} zalazun vehohel.`;
    for (const word of ["darl", "dorl", "derl", "durl"]) await check(said(word), Object.fromEntries(["darl", "dorl", "derl", "durl"].map((w) => [said(w), w === word ? "yes" : "unknown"])));
    await check("gagugom zerl zalazun vezuyol.", { "gagugom zarl zalazun vezuyol.": "unknown", "gagugom zerl zalazun vezuyol.": "yes" });
    // A period after the stand-in, and one that points back, say no other kind.
    await check("zazozon vezuyol derl. zalazun vehohel.", { [said("darl")]: "unknown", [said("derl")]: "yes" });
    await check("zalazun vehohel. zazozon vezuyol darth.", { [said("darl")]: "yes", [said("derl")]: "unknown" });
  });

  it("a denial of one kind denies no other", async () => {
    await check("zazozon vezuyol vul darl zalazun vehohel.", { "zazozon vezuyol darl zalazun vehohel.": "no", "zazozon vezuyol derl zalazun vehohel.": "unknown" });
    assert.equal(await clashed("zazozon vezuyol derl zalazun vehohel. zazozon vezuyol vul darl zalazun vehohel."), false);
    assert.equal(await clashed("zazozon vezuyol darl zalazun vehohel. zazozon vezuyol vul darl zalazun vehohel."), true);
  });

  it("`blurl` is *so that … not*, *unless* and *even if … not*", async () => {
    await check("zazozon vowurol thovam blarl zalazun vehohel.", { "zazozon vowurol thovam blurl zalazun vehohel.": "unknown", "zazozon vowurol thovam blarl zalazun vehohel.": "yes" });
    await check("zazozon vowurol thovam blurl zalazun vehohel.", { "zazozon vowurol thovam blarl zalazun vehohel.": "unknown", "zazozon vowurol thovam blurl zalazun vehohel.": "yes", "zazozon vowurol.": "yes" });
    await check("zazozon vowurol thohem blurl zalazun vehohel. zalazun vehohel vul.", { "zazozon vowurol.": "yes" });
    await check("zazozon vowurol thezem thohem blarl zalazun vezuvel.", { "zazozon vowurol thezem thohem blurl zalazun vezuvel.": "unknown", "zazozon vowurol.": "yes" });
  });
});

describe("translate: a stand-in that points back, in a clause with a list (stand-in-vowels.md#stand-in-back)", () => {
  it("each of the list may say what it points back at, and one of them does", async () => {
    for (const join of ["zel", "zael", "zaem"]) {
      const said = `zazozon vowurol. zalazun zahelan ${join} vezuyol darth.`;
      assert.equal(await clashed(said), false, said);
      const say = (who: string): string => `${who} vezuyol darl zazozon vowurol.`;
      await check(said, { "zazozon vowurol.": "yes", [say("zalazun")]: "unknown" });
      await check(`${said} zalazun vezuyol vul darl zazozon vowurol.`, { [say("zahelan")]: "yes" });
    }
  });
});

describe("translate: a stand-in on `-rl` says the sentence is the whole content", () => {
  it("the gist answers no question about the whole, and the whole answers one about the gist", async () => {
    await check("zazozon vezuyol darm zalazun vehohel.", { "zazozon vezuyol darl zalazun vehohel.": "unknown", "zazozon vezuyol darm zalazun vehohel.": "yes" });
    await check("zazozon vezuyol darl zalazun vehohel.", { "zazozon vezuyol darm zalazun vehohel.": "yes", "zazozon vezuyol dar.": "yes" });
    await check("zazozon vowurol thahum blarm zalazun vehohel.", { "zazozon vowurol thahum blarl zalazun vehohel.": "unknown", "zalazun vehohel.": "yes" });
    // A link said in a sentence of its own is the whole of it.
    await check("zalazun vehohel. xahom zazozon vowurol.", { "zazozon vowurol thahum blarl zalazun vehohel.": "yes", "zazozon vowurol thahum blarm zalazun vehohel.": "yes" });
  });

  it("each stand-in of a nested sentence closes its own content", async () => {
    await check("zazozon vezuyol darl zalazun vayebel darm zahelan vehohel.", { "zazozon vezuyol darl zalazun vayebel darl zahelan vehohel.": "unknown", "zazozon vezuyol darm zalazun vayebel darm zahelan vehohel.": "yes" });
    // What `darth` points back at was said whole, the stand-ins inside it included.
    await check("zalazun vayebel darl zahelan vehohel. zazozon vezuyol darth.", { "zazozon vezuyol darl zalazun vayebel darl zahelan vehohel.": "yes" });
  });

  it("a denial takes in the whole sentence, so it denies the gist too", async () => {
    await check("zazozon vezuyol vul darl zalazun vehohel.", { "zazozon vezuyol darm zalazun vehohel.": "no" });
  });
});
