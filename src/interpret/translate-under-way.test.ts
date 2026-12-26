import assert from "node:assert/strict";
import { before, describe, it } from "node:test";

import { buildLog } from "./log.js";
import { readText } from "./read.js";
import { clashes } from "./solve.js";
import { follows } from "./solve-questions.js";
import { translate } from "./translate.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { warmSolver } from "./solve-warm.js";

// The solver's start, once per shard: setup, not the first test's time (solve-warm.ts).
before(warmSolver);

const tables = loadDefaultTables();
const logOf = (...texts: string[]) => buildLog(texts.map((text, at) => ({ speaker: "a", at, text })), tables);
const ask = async (texts: string[], question: string) => (await follows(logOf(...texts), readText(question, tables)[0]!, { lexicon: tables })).verdict;
const clashed = async (...texts: string[]) => (await clashes(logOf(...texts), { lexicon: tables })).clashes.map((c) => c.readings);
const answers = async (cases: readonly (readonly [string[], string, string])[]) => {
  const got = [];
  for (const [texts, question] of cases) got.push([texts, question, await ask(texts, question)]);
  assert.deepEqual(got, cases);
};

describe("translate: an event under way (row 102, predication.md#in-progress)", () => {
  it("is walking gives walks, and walks doesn't give is walking", async () => {
    await answers([
      [["zazozon gowurol."], "zazozon vowurol.", "yes"],
      [["zazozon vowurol."], "zazozon gowurol.", "unknown"],
      [["zazozon vowurol vul."], "zazozon gowurol.", "no"],
      // A thing root on `/ɡ/` stays a kind.
      [["zazozon godozel."], "zazozon vodozel.", "unknown"],
    ]);
  });

  it("is walking clashes with doesn't walk, unless the two are of two times", async () => {
    assert.deepEqual(await clashed("zazozon gowurol. zazozon vowurol vul."), [["t:0.0", "t:0.1"]]);
    assert.deepEqual(await clashed("zazozon thevum gowurol. zazozon thugem vowurol vul."), []);
  });

  it("the ending picks the sense, and each has its own mark", async () => {
    await answers([
      [["zazozon guvuvum."], "zazozon vuvuvum.", "yes"],
      // *Run* is an event and has no abstract sense; *dash* is one, and its abstract sense, *haste*, is not.
      [["zazozon gadurol."], "zazozon vadurol.", "yes"],
      [["zazozon gadurom."], "zazozon vadurom.", "unknown"],
      // A resume takes the sense before it, so each sense of its root must be an event.
      [["zazozon gowurol. zalazun gowuror."], "zalazun vowurol.", "yes"],
      [["zazozon gadurom. zalazun gaduror."], "zalazun vadurom.", "unknown"],
    ]);
  });

  it("the act has the doer and the details of the claim, for each member of a list", async () => {
    await answers([
      [["zazozon gowurol hedal blohahal."], "zazozon vowurol hedal blohahal.", "yes"],
      [["zazozon gowurol hedal blohahal."], "zazozon vowurol.", "yes"],
      [["zazozon zalazun zal gowurol."], "zalazun vowurol.", "yes"],
      [["zazozon zalazun zal gowurol."], "zahelan vowurol.", "unknown"],
    ]);
  });

  it("nothing follows from a claim denied, held by someone, said, only possible, or not yet or no longer so", async () => {
    await answers([
      [["zazozon gowurol gul."], "zazozon vowurol.", "unknown"],
      [["zazozon theyomalazun gowurol."], "zazozon vowurol.", "unknown"],
      [["zalazun vezuyol balazun darl zazozon gowurol."], "zazozon vowurol.", "unknown"],
      [["zazozon thomam gowurol."], "zazozon vowurol.", "unknown"],
      [["zazozon gowuroxal."], "zazozon vowurol.", "unknown"],
      [["zazozon thelom gowurol."], "zazozon vowurol.", "unknown"],
      [["zazozon gowurol.", "zazozon huvum gowurol."], "zazozon vowurol.", "unknown"],
    ]);
  });

  it("a program has a fact per claim under way, and none without the lexicon", () => {
    const facts = (lexicon?: typeof tables) => [...translate(logOf("zazozon gowurol. zazozon godozel."), { lexicon }).program.matchAll(/^underway\(.*$/gm)].map(String);
    assert.deepEqual(facts(tables), ["underway(isa(azozo,owuro),owuro(z(azozo)))."]);
    assert.deepEqual(facts(), []);
  });
});
