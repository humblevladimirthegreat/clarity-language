import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, it } from "node:test";

import { GRAMMAR_FILES } from "../../src/grammar/index.js";
import type { GrammarFile } from "../../src/grammar/types.js";
import { CLASSES } from "../../src/interpret/classes.js";
import { classNotes } from "../../src/interpret/read-rows.js";
import { REPO_ROOT } from "../../src/repo-paths.js";
import { BY_HAND, classRows, formatRow, idsByKey, keySources, rowsFor, statedAt } from "./class-row.ts";

// Fixture rows: a family form states a frame key, a construction row a structure key and a frame key (the form wins).
const TEXT = `export const file: GrammarFile = {
  file: "src/grammar/fix.ts",
  constructions: [
    {
      id: "fix.np",
      reads: { class: "structure", classKey: "unit:np", classNote: "A role phrase" },
    },
    {
      id: "fix.ue",
      reads: { class: "frame:polarity", family: "polarity", classKey: "joinSeries:anythingBut", reach: "list" },
    },
  ],
  families: [
    {
      family: "polarity",
      forms: [
        { key: "joinSeries:anythingBut", reach: "list", anchor: "joins.md#negation-u" },
        { key: "overlay:clause_hinge:stance", reach: "clause", anchor: "causation.md#if", note: "a hinge" },
      ],
    },
  ],
};
`;
const FILE = {
  file: "src/grammar/fix.ts",
  constructions: [
    { id: "fix.np", reads: { class: "structure", classKey: "unit:np", classNote: "A role phrase" } },
    { id: "fix.ue", reads: { class: "frame:polarity", family: "polarity", classKey: "joinSeries:anythingBut", reach: "list" } },
  ],
  families: [
    {
      family: "polarity",
      forms: [
        { key: "joinSeries:anythingBut", reach: "list", anchor: "joins.md#negation-u" },
        { key: "overlay:clause_hinge:stance", reach: "clause", anchor: "causation.md#if", note: "a hinge" },
      ],
    },
  ],
} as unknown as GrammarFile;
const CLASS_TABLE = {
  "unit:np": { cls: "structure", anchor: "clause.md#who-acts" },
  "joinSeries:anythingBut": { cls: "frame:polarity", anchor: "joins.md#negation-u" },
  "joinSeries:not:kind": { cls: "frame:binder", anchor: "joins.md#kind" },
  "overlay:clause_hinge:stance": { cls: "frame:hinge", anchor: "causation.md#if" },
};
const NOTES = new Map([
  ["unit:np", "A role phrase"],
  ["joinSeries:not:kind", "No K"],
  ["overlay:clause_hinge:stance", "a hinge"],
]);

describe("class-row", () => {
  const sources = keySources([FILE], () => TEXT);
  const rows = classRows(CLASS_TABLE, sources, NOTES);

  it("finds the line of a form's key and of a row's classKey", () => {
    assert.equal(statedAt(TEXT, "joinSeries:anythingBut", true), 17);
    assert.equal(statedAt(TEXT, "joinSeries:anythingBut", false), 10);
    assert.equal(statedAt(TEXT, "unit:np", true), undefined);
    assert.equal(statedAt('{\n  id: "resolve.tag.bound",\n  anaphor: { kind: "tag", side: "bound" },\n', "anaphor:tag", false), 3);
    assert.throws(() => keySources([FILE], () => "nothing"), /no line holds it/);
  });

  it("reads each key with its source, class, anchor and note", () => {
    const fix = "src/grammar/fix.ts";
    assert.deepEqual(rows, [
      { file: fix, line: 6, key: "unit:np", cls: "structure", anchor: "clause.md#who-acts", note: "A role phrase" },
      // A frame key comes from its form.
      { file: fix, line: 17, key: "joinSeries:anythingBut", cls: "frame:polarity", anchor: "joins.md#negation-u", note: "" },
      { file: BY_HAND, key: "joinSeries:not:kind", cls: "frame:binder", anchor: "joins.md#kind", note: "No K" },
      { file: fix, line: 18, key: "overlay:clause_hinge:stance", cls: "frame:hinge", anchor: "causation.md#if", note: "a hinge" },
    ]);
    assert.equal(formatRow(rows[1]!), "src/grammar/fix.ts:17  joinSeries:anythingBut  frame:polarity  joins.md#negation-u  (no note)");
    assert.equal(formatRow(rows[0]!), "src/grammar/fix.ts:6  unit:np  structure  clause.md#who-acts  A role phrase");
    assert.equal(formatRow(rows[2]!), `${BY_HAND}  joinSeries:not:kind  frame:binder  joins.md#kind  No K`, "a key by hand");
  });

  it("finds an exact key, else every row under a type or partial key", () => {
    assert.deepEqual(rowsFor(rows, "joinSeries:not:kind"), [rows[2]]);
    assert.deepEqual(rowsFor(rows, "joinSeries"), [rows[1], rows[2]]);
    assert.deepEqual(rowsFor(rows, "edge:force"), []);
  });

  it("lists the construction ids of each key", () => {
    const keyOf = (id: string): string | undefined => ({ "join.anythingBut": "joinSeries:anythingBut", "force.and": "edge:force", "force.orExactlyOne": "edge:force" })[id];
    assert.deepEqual([...idsByKey(["force.and", "join.anythingBut", "x.y", "force.orExactlyOne"], keyOf)], [["edge:force", ["force.and", "force.orExactlyOne"]], ["joinSeries:anythingBut", ["join.anythingBut"]]]);
  });

  it("reads the real rows", () => {
    const real = classRows(CLASSES, keySources(GRAMMAR_FILES, (file) => readFileSync(join(REPO_ROOT, file), "utf8")), classNotes());
    assert.ok(real.length > 170, `read ${real.length} keys`);
    assert.equal(rowsFor(real, "joinSeries:anythingBut").length, 1);
  });
});
