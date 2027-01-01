// The time of a denied step of a sequence (translate-sequence.ts): *he sang, and then he didn't*.
import assert from "node:assert/strict";
import { before, describe, it } from "node:test";

import { loadDefaultTables } from "../parse/default-tables.js";
import { buildLog } from "./log.js";
import { readText } from "./read.js";
import { follows } from "./solve-questions.js";
import { warmSolver } from "./solve-warm.js";
import { clashes } from "./solve.js";
import { ab } from "../ageben-marks.js";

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
      ab("zazozon vozuyel. xan zazozor vozuyel vul."),
      ab("zazozon vozuyel. xun zazozor vozuyel."),
      ab("zazozon vozuyel xan zazozor vozuyel vul."),
      ab("zazozon vozuyel xun zazozor vozuyel."),
      ab("zazozon vozuyel. xan zazozor vehohel. xan zazozon vozuyel vul."),
      ab("zazozon vozuyel vul. xan zazozor vozuyel."),
      ab("zazozon vozuyel vul xan zazozor vozuyel."),
      ab("zazozon vozuyel vul. xuon zazozor vozuyel."),
      ab("zazozon vozuyel. xan hal zazozor vozuyel."),
    ]) {
      await check(said, { [ab("zazozon vozuyel.")]: "yes", [ab("zazozon vozuyel vul.")]: "no" });
      assert.equal(await clashed(said), false, said);
    }
  });

  it("and so does a step that says it of a list or of everyone, or says more of it", async () => {
    await check(ab("zazozon zalazun zal vozuyel. xan zazozon vozuyel vul."), { [ab("zazozon vozuyel.")]: "yes", [ab("zalazun vozuyel.")]: "yes" });
    await check(ab("zual vozuyel. xan zazozon vozuyel vul."), { [ab("zazozon vozuyel.")]: "yes", [ab("zalazun vozuyel.")]: "yes" });
    await check(ab("zazozon vozuyel hanurul. xan zazozor vozuyel vul."), { [ab("zazozon vozuyel.")]: "yes" });
  });

  it("a denial of an act no other step claims stays plain", async () => {
    await check(ab("zazozon vehohel. xan zazozor vowurol vul."), { [ab("zazozon vowurol.")]: "no" });
    await check(ab("zazozon vozuyel. xun zalazun vozuyel."), { [ab("zazozon vozuyel.")]: "yes", [ab("zalazun vozuyel.")]: "no" });
  });

  it("outside a sequence, a claim and its denial clash as before, and an exception is no step in time", async () => {
    for (const said of [ab("zazozon vozuyel. zazozon vozuyel vul."), ab("zazozon vozuyel xam zazozor vozuyel vul."), ab("zazozon vozuyel. xahom zazozor vozuyel vul.")]) assert.equal(await clashed(said), true, said);
    await check(ab("zazozon zalazun zal vozuyel xan ul zalazun vozuyel vul."), { [ab("zazozon vozuyel.")]: "yes", [ab("zalazun vozuyel.")]: "no" });
  });
});
