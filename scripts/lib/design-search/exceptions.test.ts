import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { membersByJob } from "../../../src/forms/inventory.js";
import { applyCandidate, designCost, treeDesign } from "./cost.js";
import { fixtureDesign } from "./fixture-design.js";
import { familyDimensions, inferFromJobs } from "./dimensions.js";
import { countedExceptions, exceptionsPass, predictedSpelling } from "./exceptions.js";
import { treeRates } from "./frequency.js";
import { ab } from "../../../src/ageben-marks.js";

const tree = treeDesign();
const dims = familyDimensions(tree);
const table = treeRates();

describe("the exceptions pass", () => {
  it("counts each exception the whole language's cost counts, once", () => {
    const counted = countedExceptions(tree, dims);
    assert.equal(counted.length, designCost(tree, table).whole.terms.exceptions);
    assert.equal(new Set(counted.map((e) => e.key)).size, counted.length);
  });

  it("spells the cell a paradigm predicts, a dimension over two exponents included", () => {
    const byJob = new Map([["after", ab("alam")], ["afterResume", ab("alar")], ["until", ab("arum")], ["untilResume", ab("arur")], ["before", ab("abam")], ["beforeResume", ab("alor")]]);
    const [p] = inferFromJobs("fixture", "overlay.fixture", byJob).filter((x) => x.dimensions.length === 2);
    const design = fixtureDesign([], { "overlay.fixture": Object.fromEntries(byJob) });
    assert.equal(predictedSpelling(p!, design, "beforeResume", ab("alor")), ab("abar"));
    assert.equal(predictedSpelling(p!, design, "after", ab("alam")), undefined);
  });

  it("keeps a closed row's exception by its decision, and allows every other listed one", async () => {
    const r = await exceptionsPass(tree, dims, { table, check: async () => [] });
    assert.ok(r.kept.length > 0 && r.kept.every((k) => k.closed?.decision));
    // A pair with a decision is kept by it, and a solver pair is no exception at all.
    const pairs = countedExceptions(tree, dims).filter((e) => e.key.startsWith("pair:"));
    assert.ok(pairs.length > 0 && pairs.every((e) => e.what.includes("(right before it)")));
    assert.ok(r.kept.some((k) => k.key.startsWith("pair:")));
    assert.ok(!countedExceptions(tree, dims).some((e) => e.key.startsWith("solverPair:")));
    const kept = new Set(r.kept.map((k) => k.key));
    assert.ok(r.changes.every((c) => !kept.has(c.exception.key) && c.after.exceptions < c.before.exceptions));
    assert.ok(r.changes.some((c) => c.exception.kind === "listed" && c.change === "allow"));
  });

  it("moves a departing cell back to the one its paradigm predicts, blocked when a closed cell refuses it", async () => {
    const polar = membersByJob(tree.inventory, "closed.polar");
    const swapped = applyCandidate(tree, { name: "swapped", trade: { "closed.polar": { accept: polar["no"]!, no: polar["accept"]! } } });
    const check = async () => [{ kind: "blocked" as const, set: "closed.polar", job: "no", detail: "D-1" }];
    const r = await exceptionsPass(swapped, dims, { table, base: tree, families: ["hooks"], check });
    const move = r.changes.find((c) => c.exception.key.endsWith("closed.polar.accept") && c.change === "move")!;
    assert.deepEqual(move.candidate?.trade, { "closed.polar": { accept: polar["accept"], no: polar["no"] } });
    assert.deepEqual(move.blocked, ["closed.polar.no: blocked by D-1"]);
    const refused = await exceptionsPass(swapped, dims, { table, base: tree, families: ["hooks"], check: async () => [{ kind: "taken" as const, set: "closed.polar", job: "no", detail: "a root" }] });
    assert.ok(!refused.changes.some((c) => c.change === "move") && refused.refused.length > 0);
  });
});
