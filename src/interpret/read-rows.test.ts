/**
 * The reader's loaders of the class fields, on fixture rows: a class row's anchor (`classAnchor`, else the first cite),
 * each row's key by id (`reads.classKey`, else `idKey`), and each key's note (the rows' `classNote`, the forms' `note`).
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { expandRows } from "../grammar/expand.js";
import type { ConstructionRow, GrammarFile } from "../grammar/types.js";
import { classNotes, rowClasses, rowIdKeys, unnamedKeys, type ConstructionRowIn } from "./read-rows.js";

const file: GrammarFile = { file: "src/grammar/fixture.ts" };
const base: ConstructionRow = { id: "fixture", shape: "word", status: "allowed", cite: { anchor: "fixture.md#ends", quote: "q" }, accept: [], reject: [] };
const reads = { class: "structure", classKey: "unit:fixture" };
const rowsIn = (...rows: ConstructionRow[]): ConstructionRowIn[] => rows.map((row) => ({ row, file }));
const { cite: _cite, ...uncited } = base;

describe("read-rows class fields", () => {
  it("takes a class row's anchor from its first cite, else asks for a cite", () => {
    assert.deepEqual(rowClasses(rowsIn({ ...base, reads })).get("unit:fixture"), [{ cls: "structure", anchor: "fixture.md#ends" }]);
    assert.throws(() => rowClasses(rowsIn({ ...uncited, reads })), /needs a cite or a classAnchor/);
  });

  it("takes a classAnchor as written in place of the first cite, a page alone included, and needs no cite with it", () => {
    const at = (classAnchor: string, cite: ConstructionRow["cite"]) => rowClasses(rowsIn({ ...uncited, ...(cite !== undefined && { cite }), reads: { ...reads, classAnchor } })).get("unit:fixture");
    assert.deepEqual(at("other.md#there", base.cite), [{ cls: "structure", anchor: "other.md#there" }]);
    assert.deepEqual(at("other.md", base.cite), [{ cls: "structure", anchor: "other.md" }]);
    assert.deepEqual(at("other.md#there", undefined), [{ cls: "structure", anchor: "other.md#there" }]);
  });

  it("gives each row's key by id: its classKey, else its idKey, and a set row's members their filled idKey", () => {
    const set: ConstructionRow = { ...base, id: "hook", slots: [{ set: "closed.discourseHook" }], eachMember: true, idKey: "hookJob:{member}" };
    const keys = rowIdKeys(rowsIn({ ...base, reads }, { ...base, id: "plain", idKey: "unit:plain" }, { ...base, id: "none" }, ...expandRows([set])));
    assert.equal(keys.get("fixture"), "unit:fixture");
    assert.equal(keys.get("plain"), "unit:plain");
    assert.equal(keys.has("none"), false);
    assert.equal(keys.get("hook.al"), "hookJob:al");
  });

  it("gives each key's note from the rows and the forms, and fails on two notes for one key", () => {
    const noted = (id: string, classNote: string): ConstructionRow => ({ ...base, id, reads: { ...reads, classNote } });
    const notes = classNotes(rowsIn(noted("a", "The row's note"), { ...base, reads }), new Map([["edge:x", ["The form's note"]]]));
    assert.deepEqual([...notes], [
      ["edge:x", "The form's note"],
      ["unit:fixture", "The row's note"],
    ]);
    assert.equal(classNotes(rowsIn(noted("a", "Same"), noted("b", "Same")), new Map()).get("unit:fixture"), "Same");
    assert.throws(() => classNotes(rowsIn(noted("a", "One"), noted("b", "Two")), new Map()), /unit:fixture: the grammar rows give it two notes/);
    assert.throws(() => classNotes(rowsIn(noted("a", "One")), new Map([["unit:fixture", ["Two"]]])), /two notes/);
  });

  it("gives the keys whose rows say reads.named: false, and fails when two rows of one key disagree", () => {
    const unnamed: ConstructionRow = { ...base, id: "a", reads: { ...reads, named: false } };
    const plain: ConstructionRow = { ...base, id: "b", reads: { ...reads, classKey: "unit:plain" } };
    assert.deepEqual([...unnamedKeys(rowsIn(unnamed, { ...unnamed, id: "a2" }, plain))], ["unit:fixture"]);
    assert.throws(() => unnamedKeys(rowsIn(unnamed, { ...base, id: "c", reads })), /unit:fixture: its grammar rows disagree on reads.named/);
  });

  it("marks the join-relation keys of the grammar rows as naming nothing", () => {
    const keys = unnamedKeys();
    for (const key of ["lexReading:joinRelation", "overlay:join_relation:g", "overlay:join_relation:h"]) assert.ok(keys.has(key), key);
    assert.equal(keys.has("lexReading:ordinary"), false);
  });
});
