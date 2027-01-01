// How two conditionals are matched (translate-facts.ts, R4e-2), and the general claim a definition gives (translate-conditions.ts).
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
const read = (said: string) => buildLog([{ speaker: "a", at: 0, text: said }], tables);
const check = async (said: string, answers: Record<string, string>): Promise<void> => {
  const log = read(said);
  for (const [asked, right] of Object.entries(answers)) assert.equal((await follows(log, readText(asked, tables)[0]!, { lexicon: tables, asker: { turn: 0 } })).verdict, right, `${said} ? ${asked}`);
};

describe("translate: a conditional answers the same one said the other way round (causation.md#only-if)", () => {
  it("*P if Q* is *Q only if P*, and neither is its converse", async () => {
    await check(ab("zazozon vowurol thohem blarl zalazun vozuyel."), {
      [ab("zalazun vozuyel thebem blarl zazozon vowurol.")]: "yes",
      [ab("zalazun vozuyel thohem blarl zazozon vowurol.")]: "unknown",
      [ab("zazozon vowurol thebem blarl zalazun vozuyel.")]: "unknown",
      [ab("zalazun vozuyel thewum blarl zazozon vowurol.")]: "unknown",
    });
    await check(ab("zazozon vowurol thebem blarl zalazun vozuyel."), {
      [ab("zalazun vozuyel thohem blarl zazozon vowurol.")]: "yes",
      [ab("zalazun vozuyel thebem blarl zazozon vowurol.")]: "unknown",
    });
    await check(ab("zazozon vowurol thewom thohem blarl zalazun vozuyel."), { [ab("zalazun vozuyel thebem blarl zazozon vowurol.")]: "yes" });
  });

  it("*if and only if* is the same with its sides swapped, and gives both", async () => {
    await check(ab("zazozon vowurol thewum blarl zalazun vozuyel."), {
      [ab("zalazun vozuyel thewum blarl zazozon vowurol.")]: "yes",
      [ab("zalazun vozuyel thohem blarl zazozon vowurol.")]: "yes",
      [ab("zalazun vozuyel thebem blarl zazozon vowurol.")]: "yes",
    });
  });

  it("a denied side is the step back: *P unless Q* is *Q unless P*, and not *P if Q*", async () => {
    await check(ab("zazozon vowurol thohem blurl zalazun vozuyel."), {
      [ab("zalazun vozuyel thohem blurl zazozon vowurol.")]: "yes",
      [ab("zazozon vowurol thohem blarl zalazun vozuyel.")]: "unknown",
    });
  });

  it("a hinge over a whole kind turns round too", async () => {
    await check(ab("zual geyel vowurol thohem blarl zeyer vozuyel."), {
      [ab("zual geyel vozuyel thebem blarl zeyer vowurol.")]: "yes",
      [ab("zual geyel vozuyel thohem blarl zeyer vowurol.")]: "unknown",
    });
  });
});

describe("translate: a definition gives the general claim (usually-vs-must.md#how-things-work)", () => {
  it("every member of the kind has the property, stated a person or not", async () => {
    await check(ab("zual geyel gebayol thewum blarl zeyer vozuyel. zazozon gebayol."), {
      [ab("zual gebayol vozuyel.")]: "yes",
      [ab("zazozon vozuyel.")]: "yes",
      [ab("zual gebayol vowurol.")]: "unknown",
      [ab("zual geyel vozuyel.")]: "unknown",
    });
  });

  it("*if* alone does not, nor a quality or a kind that others than the fence's may be", async () => {
    await check(ab("zual geyel gebayol thohem blarl zeyer vozuyel."), { [ab("zual gebayol vozuyel.")]: "unknown" });
    await check(ab("zual geyel guzemel thewum blarl zeyer vozuyel."), { [ab("zual guzemel vozuyel.")]: "unknown" });
    await check(ab("zual gogozel gebayol thewum blarl zogozer vozuyel."), { [ab("zual gebayol vozuyel.")]: "unknown" });
  });
});
