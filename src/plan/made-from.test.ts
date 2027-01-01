/** What a plan was made from, and what has changed since (docs/meta/plan-executor.md#made-from). The command's refusals are in scripts/plan.test.ts. */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { manifest } from "../game/test-goals.js";
import { readActions, type ActionRecord } from "../interpret/actions.js";
import { methodRecords } from "../knowledge/methods.js";
import { readHashes, readPack } from "../knowledge/read-pack.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { changedSince, madeForLine, madeFrom, madeFromLines, readMadeFor, readMadeFrom, type MadeFrom } from "./made-from.js";
import { ab } from "../ageben-marks.js";

const tables = loadDefaultTables();
const stored = readHashes();
const methods = methodRecords(readPack("methods", tables).entries, tables);
const now = { tools: manifest.functions, methods, stored, tables };
const [bring, over] = ["bring.how", "look-over.how"].map((label) => methods.flatMap((m) => m.hows).find((h) => h.entry.label === label)!.entry);
type Plan = Parameters<typeof madeFrom>[0];
/** A plan that carries twice and gives, by one method inside another. */
const PLAN = {
  steps: ["carry", "carry", "give"].map((name) => ({ step: { tool: manifest.functions.find((f) => f.name === name)! } })),
  followed: [{ track: { method: { entry: over, gives: [{ entry: bring }, { entry: over }] } } }],
} as unknown as Plan;

describe("what a plan was made from", () => {
  it("is each tool and each method once, one inside another too, with the hash that the store has for it", async () => {
    const of = await madeFrom(PLAN, tables);
    assert.deepEqual(of, [
      ...["carry", "give"].map((name): MadeFrom => ({ kind: "tool", name, hash: stored.tools["wizard"]![name]![0] })),
      ...["look-over.how", "bring.how"].map((name): MadeFrom => ({ kind: "method", name, hash: stored.packs["methods"]![name]![0] })),
    ]);
    const file = [madeForLine(ab("zuwen danal vohurol.")), "# made formerly", ...madeFromLines(of), ab("yol danal velobal.")].join("\n");
    assert.deepEqual([readMadeFrom(file), readMadeFor(file)], [{ of, unread: [] }, [ab("zuwen danal vohurol.")]]);
    // A line that names no goal is one all the same, for the command to refuse.
    assert.deepEqual(readMadeFor("# made for\n"), [""]);
    assert.deepEqual(await changedSince(of, now), []);
  });

  it("names what says something else now, and what is gone", async () => {
    const of = await madeFrom(PLAN, tables);
    const reworded = (record: Pick<ActionRecord, "hows">): Pick<ActionRecord, "hows">[] => (record.hows.some((h) => h.entry === bring) ? readActions(`@ bring.how\n${over!.text}\n`, tables) : record.hows.some((h) => h.entry === over) ? [] : [record]);
    const carry = manifest.functions.find((f) => f.name === "carry")!;
    const tools = manifest.functions.map((f) => (f === carry ? { ...f, record: { ...f.record, needs: f.record.needs.slice(1) } } : f));
    assert.deepEqual(await changedSince(of, { ...now, tools, methods: methods.flatMap(reworded) }), [
      "the tool carry has changed since the plan was made from it",
      "there is no method look-over.how now, and the plan was made from it",
      "the method bring.how has changed since the plan was made from it",
    ]);
  });

  it("follows a hash of an earlier version, since the tool still says the same", async () => {
    const [first] = await madeFrom(PLAN, tables);
    const old = [{ ...first!, hash: "1.abc" }];
    assert.deepEqual(await changedSince(old, { ...now, stored: { version: stored.version, moved: { "1.abc": first!.hash } } }), []);
    assert.equal((await changedSince(old, now)).length, 1);
  });
});
