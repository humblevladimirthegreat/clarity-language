// How two conditionals are matched (translate-facts.ts, R4e-2), and the general claim a definition gives (translate-conditions.ts).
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
const read = (said: string) => buildLog([{ speaker: "a", at: 0, text: said }], tables);
const check = async (said: string, answers: Record<string, string>): Promise<void> => {
  const log = read(said);
  for (const [asked, right] of Object.entries(answers)) assert.equal((await follows(log, readText(asked, tables)[0]!, { lexicon: tables, asker: { turn: 0 } })).verdict, right, `${said} ? ${asked}`);
};

describe("translate: a conditional answers the same one said the other way round (causation.md#only-if)", () => {
  it("*P if Q* is *Q only if P*, and neither is its converse", async () => {
    await check("zazozon vowurol thohem blarl zalazun vozuyel.", {
      "zalazun vozuyel thebem blarl zazozon vowurol.": "yes",
      "zalazun vozuyel thohem blarl zazozon vowurol.": "unknown",
      "zazozon vowurol thebem blarl zalazun vozuyel.": "unknown",
      "zalazun vozuyel thewum blarl zazozon vowurol.": "unknown",
    });
    await check("zazozon vowurol thebem blarl zalazun vozuyel.", {
      "zalazun vozuyel thohem blarl zazozon vowurol.": "yes",
      "zalazun vozuyel thebem blarl zazozon vowurol.": "unknown",
    });
    await check("zazozon vowurol thewom thohem blarl zalazun vozuyel.", { "zalazun vozuyel thebem blarl zazozon vowurol.": "yes" });
  });

  it("*if and only if* is the same with its sides swapped, and gives both", async () => {
    await check("zazozon vowurol thewum blarl zalazun vozuyel.", {
      "zalazun vozuyel thewum blarl zazozon vowurol.": "yes",
      "zalazun vozuyel thohem blarl zazozon vowurol.": "yes",
      "zalazun vozuyel thebem blarl zazozon vowurol.": "yes",
    });
  });

  it("a denied side is the step back: *P unless Q* is *Q unless P*, and not *P if Q*", async () => {
    await check("zazozon vowurol thohem blurl zalazun vozuyel.", {
      "zalazun vozuyel thohem blurl zazozon vowurol.": "yes",
      "zazozon vowurol thohem blarl zalazun vozuyel.": "unknown",
    });
  });

  it("a hinge over a whole kind turns round too", async () => {
    await check("zual geyel vowurol thohem blarl zeyer vozuyel.", {
      "zual geyel vozuyel thebem blarl zeyer vowurol.": "yes",
      "zual geyel vozuyel thohem blarl zeyer vowurol.": "unknown",
    });
  });
});

describe("translate: a definition gives the general claim (usually-vs-must.md#how-things-work)", () => {
  it("every member of the kind has the property, stated a person or not", async () => {
    await check("zual geyel gebayol thewum blarl zeyer vozuyel. zazozon gebayol.", {
      "zual gebayol vozuyel.": "yes",
      "zazozon vozuyel.": "yes",
      "zual gebayol vowurol.": "unknown",
      "zual geyel vozuyel.": "unknown",
    });
  });

  it("*if* alone does not, nor a quality or a kind that others than the fence's may be", async () => {
    await check("zual geyel gebayol thohem blarl zeyer vozuyel.", { "zual gebayol vozuyel.": "unknown" });
    await check("zual geyel guzemel thewum blarl zeyer vozuyel.", { "zual guzemel vozuyel.": "unknown" });
    await check("zual gogozel gebayol thewum blarl zogozer vozuyel.", { "zual gebayol vozuyel.": "unknown" });
  });
});
