import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { drillContext } from "../../../src/forms/drill.js";
import { membersByJob } from "../../../src/forms/inventory.js";
import { DEFAULT_INVENTORY, respellText } from "../../../src/forms/respell.js";
import { parseWithTables } from "../../../src/parse/parse-core.js";
import { buildCandidate, notBuildable, NotBuildableError, unbuildableLine } from "./build.js";
import { ab } from "../../../src/ageben-marks.js";

const ctx = drillContext([
  { kind: "doc", text: ab("yel zazozon vowurol."), page: "p.md", line: 1 },
  { kind: "doc", text: ab("yal zazozon vowurol."), page: "p.md", line: 2 },
]);
const swap = { name: "swap the statement and question words", trade: { "closed.turn": { statement: ab("yel"), question: ab("yal") } } };

describe("a candidate built in one process", () => {
  it("builds a cell swap's tables and respeller in memory", () => {
    const built = buildCandidate(swap, ctx);
    assert.deepEqual([...built.moves.get("closed.turn")!], [[ab("yal"), ab("yel")], [ab("yel"), ab("yal")]]);
    assert.equal(respellText(ab("yel zazozon vowurol."), DEFAULT_INVENTORY, built.to), ab("yal zazozon vowurol."));
    assert.equal(membersByJob(built.tables.inventory, "closed.turn")["question"], ab("yal"));
    assert.doesNotThrow(() => parseWithTables(ab("yal zazozon vowurol."), built.tables));
    assert.equal(membersByJob(ctx.tables.inventory, "closed.turn")["question"], ab("yel"), "the base tables stay as they were");
  });

  it("refuses a set the drill does not report as row-driven, or a member it holds back, with the set's name", () => {
    const verdicts = { "closed.turn": { verdict: "row-driven" }, "form.roleLetter": { verdict: "differs" } };
    const [first, second] = Object.entries(membersByJob(ctx.tables.inventory, "form.roleLetter")) as [string, string][];
    const differs = { name: "differs", trade: { "form.roleLetter": { [first![0]]: second![1], [second![0]]: first![1] } } };
    assert.deepEqual(notBuildable(differs, ctx, verdicts).map(unbuildableLine), ["form.roleLetter: not buildable (the drill reports it differs)"]);
    assert.throws(() => buildCandidate(differs, ctx, verdicts), NotBuildableError);
    const held = { ...ctx, held: [{ set: "closed.turn", member: ab("yel"), row: "fixture.row", why: "a second job" }] };
    assert.deepEqual(notBuildable(swap, held, verdicts).map(unbuildableLine), [ab("closed.turn: not buildable (yel is held back from the drill's trade by fixture.row: a second job)", "yel")]);
    assert.deepEqual(notBuildable(swap, ctx, verdicts), []);
  });
});
