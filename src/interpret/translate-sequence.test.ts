// The time of a denied step of a sequence (translate-sequence.ts): *he sang, and then he didn't*.
import assert from "node:assert/strict";
import { before, describe, it } from "node:test";

import { loadDefaultTables } from "../parse/default-tables.js";
import { buildLog } from "./log.js";
import { readText } from "./read.js";
import { follows } from "./solve-questions.js";
import { warmSolver } from "./solve-warm.js";
import { clashes } from "./solve.js";

// The solver's start, once per shard: setup, not the first test's time (solve-warm.ts).
before(warmSolver);

const tables = loadDefaultTables();
const read = (text: string) => buildLog([{ speaker: "a", at: 0, text }], tables);
const check = async (said: string, answers: Record<string, string>): Promise<void> => {
  const log = read(said);
  for (const [asked, right] of Object.entries(answers)) assert.equal((await follows(log, readText(asked, tables)[0]!, { lexicon: tables })).verdict, right, `${said} ? ${asked}`);
};
const clashed = async (said: string): Promise<boolean> => (await clashes(read(said), { lexicon: tables })).clashes.length > 0;

describe("translate: a denied step of a sequence denies its act at a time of its own (clause-sequence.md#clause-sequence)", () => {
  it("so the step that claims the act stands, in one sentence or two, before or after", async () => {
    for (const said of [
      "zazozon vozuyel. xan zazozor vozuyel vul.",
      "zazozon vozuyel. xun zazozor vozuyel.",
      "zazozon vozuyel xan zazozor vozuyel vul.",
      "zazozon vozuyel xun zazozor vozuyel.",
      "zazozon vozuyel. xan zazozor vehohel. xan zazozon vozuyel vul.",
      "zazozon vozuyel vul. xan zazozor vozuyel.",
      "zazozon vozuyel vul xan zazozor vozuyel.",
      "zazozon vozuyel vul. xuon zazozor vozuyel.",
      "zazozon vozuyel. xan hal zazozor vozuyel.",
    ]) {
      await check(said, { "zazozon vozuyel.": "yes", "zazozon vozuyel vul.": "no" });
      assert.equal(await clashed(said), false, said);
    }
  });

  it("and so does a step that says it of a list or of everyone, or says more of it", async () => {
    await check("zazozon zalazun zal vozuyel. xan zazozon vozuyel vul.", { "zazozon vozuyel.": "yes", "zalazun vozuyel.": "yes" });
    await check("zual vozuyel. xan zazozon vozuyel vul.", { "zazozon vozuyel.": "yes", "zalazun vozuyel.": "yes" });
    await check("zazozon vozuyel hanurul. xan zazozor vozuyel vul.", { "zazozon vozuyel.": "yes" });
  });

  it("a denial of an act no other step claims stays plain", async () => {
    await check("zazozon vehohel. xan zazozor vowurol vul.", { "zazozon vowurol.": "no" });
    await check("zazozon vozuyel. xun zalazun vozuyel.", { "zazozon vozuyel.": "yes", "zalazun vozuyel.": "no" });
  });

  it("outside a sequence, a claim and its denial clash as before, and an exception is no step in time", async () => {
    for (const said of ["zazozon vozuyel. zazozon vozuyel vul.", "zazozon vozuyel xam zazozor vozuyel vul.", "zazozon vozuyel. xahom zazozor vozuyel vul."]) assert.equal(await clashed(said), true, said);
    await check("zazozon zalazun zal vozuyel xan ul zalazun vozuyel vul.", { "zazozon vozuyel.": "yes", "zalazun vozuyel.": "no" });
  });
});
