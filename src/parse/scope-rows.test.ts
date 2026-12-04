/**
 * The loader that joins the grammar rows into the scope and reader tables: a `FROM_ROWS` place takes the rows' entry in
 * the table's order, and a place no row fills, or rows that disagree, fail at load.
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { CLASSES } from "../interpret/classes.js";
import { FRAME_KEYS, type FrameFamily } from "./scope.js";
import { PROFILES } from "./scope-profiles.js";
import { fillFromRows, fillProfiles, FROM_ROWS, rowAnchor } from "./scope-rows.js";

describe("scope-rows", () => {
  it("fills a place in the table's order", () => {
    const rows = new Map([["b", [2, 2]]]);
    assert.deepEqual(Object.entries(fillFromRows({ a: 1, b: FROM_ROWS, c: 3 }, rows, "t")), [
      ["a", 1],
      ["b", 2],
      ["c", 3],
    ]);
  });

  it("fails on a place no row fills, and on rows that disagree", () => {
    assert.throws(() => fillFromRows({ a: FROM_ROWS }, new Map(), "t"), /no grammar row states it/);
    assert.throws(() => fillFromRows({ a: FROM_ROWS }, new Map([["a", [1, 2]]]), "t"), /the grammar rows disagree/);
    // A family no grammar row states (not a real family, so later batches never fill it).
    assert.throws(() => fillProfiles([{ fromRows: "noRowsFamily" as FrameFamily }]), /0 grammar family rows/);
  });

  it("keeps a cite's anchor, which names its page, and refuses one that names none", () => {
    const file = { file: "src/grammar/joins/relations.ts" };
    assert.equal(rowAnchor("holder.md#naming-a-holder", file), "holder.md#naming-a-holder");
    assert.throws(() => rowAnchor("join-relations", file), /names no page; write page\.md#join-relations/);
    assert.throws(() => rowAnchor("#discourse", file), /names no page; write page\.md#discourse/);
  });

  it("the moved entries come from the rows", () => {
    assert.deepEqual(FRAME_KEYS["xFamily:holder"], { family: "holder", reach: "clause", anchor: "holder.md#naming-a-holder" });
    const holder = PROFILES.find((p) => p.family === "holder");
    assert.deepEqual(holder, { family: "holder", seat: "body", order: "covers", orderAnchor: "holder.md#what-the-holder-covers", underForce: "holder.md#what-the-holder-covers" });
    assert.equal(PROFILES[PROFILES.findIndex((p) => p.family === "say") + 1], holder);
    assert.deepEqual(CLASSES["overlay:join_relation:h"], { cls: "detail:relation", anchor: "join-relations.md#join-relations" });
  });

  it("the joins family's moved entries come from the rows, in the tables' order", () => {
    assert.deepEqual(FRAME_KEYS["joinSeries:ue"], { family: "polarity", reach: "list", anchor: "rank-joins.md#invert-u-stacks" });
    const polarity = PROFILES[PROFILES.findIndex((p) => p.family === "hinge") + 1];
    assert.equal(polarity?.family, "polarity");
    assert.deepEqual(polarity?.text?.[0], { anchors: ["verb-and-stance-joins.md#standalone-stance-joins"], except: ["binder"] });
    assert.deepEqual(CLASSES["joinSeries:o"], { cls: "structure", anchor: "joins.md#rank-o" });
    assert.deepEqual(CLASSES["overlay:list_verb:v"], { cls: "structure", anchor: "list-verbs.md#list-verbs" });
  });
});
