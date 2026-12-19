import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { drillContext } from "../../../src/forms/drill.js";
import { membersByJob } from "../../../src/forms/inventory.js";
import { DEFAULT_INVENTORY, respellText } from "../../../src/forms/respell.js";
import { parseWithTables } from "../../../src/parse/parse-core.js";
import { buildCandidate, notBuildable, NotBuildableError, unbuildableLine } from "./build.js";

const ctx = drillContext([
  { kind: "doc", text: "yel zazozon vowurol.", page: "p.md", line: 1 },
  { kind: "doc", text: "yal zazozon vowurol.", page: "p.md", line: 2 },
]);
const swap = { name: "swap the statement and question words", trade: { "closed.turn": { statement: "yel", question: "yal" } } };

describe("a candidate built in one process", () => {
  it("builds a cell swap's tables and respeller in memory", () => {
    const built = buildCandidate(swap, ctx);
    assert.deepEqual([...built.moves.get("closed.turn")!], [["yal", "yel"], ["yel", "yal"]]);
    assert.equal(respellText("yel zazozon vowurol.", DEFAULT_INVENTORY, built.to), "yal zazozon vowurol.");
    assert.equal(membersByJob(built.tables.inventory, "closed.turn")["question"], "yal");
    assert.doesNotThrow(() => parseWithTables("yal zazozon vowurol.", built.tables));
    assert.equal(membersByJob(ctx.tables.inventory, "closed.turn")["question"], "yel", "the base tables stay as they were");
  });

  it("refuses a set the drill does not report as row-driven, or a member it holds back, with the set's name", () => {
    const verdicts = { "closed.turn": { verdict: "row-driven" }, "parser.JOIN_BY_POS": { verdict: "differs" } };
    const [first, second] = Object.entries(membersByJob(ctx.tables.inventory, "parser.JOIN_BY_POS")) as [string, string][];
    const differs = { name: "differs", trade: { "parser.JOIN_BY_POS": { [first![0]]: second![1], [second![0]]: first![1] } } };
    assert.deepEqual(notBuildable(differs, ctx, verdicts).map(unbuildableLine), ["parser.JOIN_BY_POS: not buildable (the drill reports it differs)"]);
    assert.throws(() => buildCandidate(differs, ctx, verdicts), NotBuildableError);
    const held = { ...ctx, held: [{ set: "closed.turn", member: "yel", row: "fixture.row", why: "a second job" }] };
    assert.deepEqual(notBuildable(swap, held, verdicts).map(unbuildableLine), ["closed.turn: not buildable (yel is held back from the drill's trade by fixture.row: a second job)"]);
    assert.deepEqual(notBuildable(swap, ctx, verdicts), []);
  });
});
