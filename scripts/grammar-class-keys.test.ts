import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { GrammarFile } from "../src/grammar/types.js";
import { applyMove, insertFormNote, insertIdKey, insertReadsField, NotPlaced, parseClassTable, parseIdTable, planMove } from "./grammar-class-keys.ts";

const ROWS = `export const grammar = {
  file: "src/grammar/fixture.ts",
  constructions: [
    {
      id: "sentence.a.B",
      shape: "placement",
      // a comment with { a brace
      reads: { class: "structure", classKey: "unit:np" },
      status: "allowed",
      cite: { anchor: "joins.md#x", quote: "a \\"quoted\\" } brace" },
    },
    {
      id: "sentence.a.C",
      reads: {
        class: "link",
        classKey: "edge:hook",
      },
    },
    {
      id: "sentence.a.D",
      status: "allowed",
    },
    { id: "sentence.a.E", status: "allowed" },
  ],
  families: [
    {
      id: "family.x",
      forms: [
        { key: "unit:writingSpan", reach: "role", anchor: "spans.md#writing" },
        { key: "lexReading:unknown", reach: "clause", anchor: "" },
      ],
    },
  ],
};
`;

describe("the text a row gains", () => {
  it("puts idKey under the id line, at its indent", () => {
    const out = insertIdKey(ROWS, "sentence.a.D", "body:sentence");
    assert.match(out, /\n {6}id: "sentence\.a\.D",\n {6}idKey: "body:sentence",\n {6}status: "allowed",/);
  });

  it("adds to a one-line reads inline while it fits, else one entry per line", () => {
    const short = insertReadsField(ROWS, "sentence.a.B", "classAnchor", "clause.md#who");
    assert.match(short, /\n {6}reads: \{ class: "structure", classKey: "unit:np", classAnchor: "clause\.md#who" \},\n {6}status/);
    const long = insertReadsField(ROWS, "sentence.a.B", "classNote", "A note with `code` and a \"quote\"", 40);
    assert.ok(
      long.includes(`      reads: {\n        class: "structure",\n        classKey: "unit:np",\n        classNote: "A note with \`code\` and a \\"quote\\"",\n      },\n      status`),
      long,
    );
  });

  it("adds a line before the close of a reads written over several lines", () => {
    const out = insertReadsField(ROWS, "sentence.a.C", "classNote", "Ties it");
    assert.match(out, /\n {8}classKey: "edge:hook",\n {8}classNote: "Ties it",\n {6}\},/);
  });

  it("finds the reads of its own row past strings and comments that hold braces", () => {
    const out = insertReadsField(insertReadsField(ROWS, "sentence.a.C", "classAnchor", "hooks.md#a"), "sentence.a.B", "classAnchor", "b.md#b");
    assert.match(out, /classKey: "unit:np", classAnchor: "b\.md#b" \}/);
    assert.match(out, /classKey: "edge:hook",\n {8}classAnchor: "hooks\.md#a",/);
  });

  it("puts a note on the family form, which stays on one line", () => {
    const out = insertFormNote(ROWS, "unit:writingSpan", "A cite fills one role");
    assert.ok(out.includes(`{ key: "unit:writingSpan", reach: "role", anchor: "spans.md#writing", note: "A cite fills one role" },`));
    assert.ok(insertFormNote(ROWS, "lexReading:unknown", "Also").includes(`anchor: "", note: "Also" }`));
  });

  it("does not place a row on one line, a row with no reads, or a form it cannot find once", () => {
    assert.throws(() => insertIdKey(ROWS, "sentence.a.E", "k"), (e: unknown) => e instanceof NotPlaced && /on one line/.test(e.message));
    assert.throws(() => insertReadsField(ROWS, "sentence.a.D", "classNote", "n"), NotPlaced);
    assert.throws(() => insertIdKey(ROWS, "sentence.gone", "k"), NotPlaced);
    assert.throws(() => insertFormNote(ROWS, "unit:gone", "n"), NotPlaced);
  });
});

describe("the move on fixture rows", () => {
  const file: GrammarFile = {
    file: "fixture.ts",
    constructions: [
      { id: "sentence.a.B", reads: { class: "structure", classKey: "unit:np" }, status: "allowed", cite: { anchor: "joins.md#x", quote: "q" } },
      { id: "sentence.a.D", status: "allowed" },
      { id: "reserved.r", status: "allowed" },
      { id: "sentence.a.C", reads: { class: "structure", classKey: "unit:np" }, status: "allowed", cite: { anchor: "clause.md#who", quote: "q" } },
    ],
    families: [{ family: "quote", id: "family.x", forms: [{ key: "unit:writingSpan", reach: "role", anchor: "spans.md#writing" }] }],
  } as unknown as GrammarFile;
  const table = [
    { key: "unit:np", cls: "structure", anchor: "clause.md#who", note: "A role phrase" },
    { key: "unit:writingSpan", cls: "frame:quote", anchor: "spans.md#writing", note: "A cite" },
    { key: "body:fragment", cls: "structure", anchor: "spans.md#asides", note: "" },
  ];
  const move = planMove([file], table, new Set(["sentence.a.B", "sentence.a.C", "sentence.a.D"]), () => "body:sentence");

  it("plans idKey on construction ids only, classAnchor where the first cite differs, the note on the first row stating the key", () => {
    assert.deepEqual(
      move.gains.map((g) => `${g.id} ${g.field} ${g.value}`),
      ["sentence.a.D idKey body:sentence", "sentence.a.B classAnchor clause.md#who", "sentence.a.B classNote A role phrase", "unit:writingSpan note A cite"],
    );
    assert.deepEqual(move.notPlaced, ["body:fragment: no row states the key"]);
  });

  it("writes the gains into the text, and lists one it cannot place", () => {
    const text = ROWS.replace('{ id: "sentence.a.E"', '{ id: "sentence.a.F"');
    const { texts, notPlaced } = applyMove(new Map([["fixture.ts", text]]), {
      gains: [...move.gains, { file: "fixture.ts", id: "sentence.a.F", field: "idKey", value: "k" }],
      notPlaced: [],
    });
    const out = texts.get("fixture.ts")!;
    assert.match(out, /idKey: "body:sentence"/);
    assert.match(out, /classAnchor: "clause\.md#who"/);
    assert.match(out, /note: "A cite" \}/);
    assert.deepEqual(notPlaced, ["sentence.a.F: idKey: row sentence.a.F is on one line"]);
  });
});

describe("the tables of interpreter.md", () => {
  const page = [
    "# Interpreter",
    "## Classification table",
    "",
    "| Key type | Key | Class | Anchor | Note |",
    "|----------|-----|-------|--------|------|",
    "| unit | `np` | structure | `clause.md#who` | A role phrase |",
    "| lexReading | `unknown` | frame:unknown | | Also an `unread` entry |",
    "",
    "## Links",
    "## Construction ids",
    "",
    "| Key | Construction ids |",
    "|-----|------------------|",
    "| `unit:np` | `sentence.a.B`, `sentence.a.C` |",
    "",
  ].join("\n");

  it("takes an empty anchor cell, and each key's ids", () => {
    assert.deepEqual(parseClassTable(page), [
      { key: "unit:np", cls: "structure", anchor: "clause.md#who", note: "A role phrase" },
      { key: "lexReading:unknown", cls: "frame:unknown", anchor: "", note: "Also an `unread` entry" },
    ]);
    assert.deepEqual([...parseIdTable(page)], [["unit:np", ["sentence.a.B", "sentence.a.C"]]]);
  });
});
