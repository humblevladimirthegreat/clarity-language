/**
 * The loader that joins the grammar rows into the scope and reader tables: a `FROM_ROWS` place takes the rows' entry in
 * the table's order, and a place no row fills, or rows that disagree, fail at load.
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { grammar as holder } from "../grammar/knowing/holder.js";
import type { FamilyRow } from "../grammar/types.js";
import { CLASSES } from "../interpret/classes.js";
import { FRAME_KEYS, type FrameFamily } from "./scope.js";
import { PROFILES } from "./scope-profiles.js";
import { fillFromRows, fillProfiles, frameKeyNotes, frameKeyRows, FROM_ROWS, rowAnchor } from "./scope-rows.js";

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

  it("the speech moves' profiles come from the rows, first in the list", () => {
    assert.deepEqual(PROFILES.slice(0, 2).map((p) => p.family), ["force", "call"]);
    assert.deepEqual(PROFILES[1], { family: "call", seat: "edge", order: "commutes", orderAnchor: "speech-moves.md#vocative", self: true });
    const force = PROFILES[0];
    assert.deepEqual(
      force?.members?.map((m) => [m.id, m.member ?? null, m.keys ?? null, m.claims ?? null, m.anchor]),
      [
        ["repeat", "repeat", null, null, "more-turn-words.md#doubled-act"],
        ["greeting", null, ["reading:greeting"], false, "evidentiality.md#carry-forward"],
      ],
    );
    assert.deepEqual(FRAME_KEYS["ask:rhetorical"], { family: "force", reach: "clause", anchor: "more-turn-words.md#stacked-acts" });
    assert.deepEqual(FRAME_KEYS["edge:vocative"], { family: "call", reach: "clause", anchor: "speech-moves.md#vocative" });
    assert.deepEqual(FRAME_KEYS["overlay:clause_hinge:g"], { family: "hinge", reach: "noun", anchor: "causation.md#if" });
  });

  it("keeps a form's empty anchor as it is, still refuses one that names no page, and gives the forms' notes by key", () => {
    const family = holder.families.find((f) => f.family === "holder")!;
    const file = { file: "src/grammar/fixture.ts" };
    const withForms = (forms: FamilyRow["forms"]) => [{ row: { ...family, forms }, file }];
    const empty = withForms([{ key: "lexReading:fixture", reach: "nested", anchor: "", note: "A form's note" }, { key: "edge:fixture", reach: "clause", anchor: "fixture.md#ends" }]);
    assert.deepEqual(frameKeyRows(empty).get("lexReading:fixture"), [{ family: "holder", reach: "nested", anchor: "" }]);
    assert.deepEqual(frameKeyRows(empty).get("edge:fixture"), [{ family: "holder", reach: "clause", anchor: "fixture.md#ends" }]);
    assert.throws(() => frameKeyRows(withForms([{ key: "edge:fixture", reach: "clause", anchor: "ends" }])), /names no page/);
    assert.deepEqual([...frameKeyNotes(empty)], [["lexReading:fixture", ["A form's note"]]]);
  });
});
