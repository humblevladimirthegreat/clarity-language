/**
 * The boundary table: every cell is stated with an anchor or `unstated` with today's behavior, and the cells the code
 * consults give today's behavior (interpreter.md#boundaries).
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { type BoundaryColumn, type BoundaryVia, BOUNDARIES, boundaryCell, boundaryCells, cellLabel, crosses, NESTED_KINDS, type NestedKind } from "./boundaries.js";

describe("boundary table", () => {
  it("has one row per nested kind", () => {
    assert.deepEqual(
      BOUNDARIES.map((row) => row.kind),
      NESTED_KINDS,
    );
  });

  it("cites a section for every stated cell, and none for an unstated one", () => {
    const wrong = boundaryCells().filter(({ cell }) => (cell.verdict === "unstated" ? cell.anchor !== "" : !/^[a-z-]+\.md#[a-z0-9-]+$/.test(cell.anchor)));
    assert.deepEqual(
      wrong.map(({ kind, column }) => `${kind} ${column}`),
      [],
    );
  });

  it("keeps today's behavior where the code consults it", () => {
    const consulted: [NestedKind, BoundaryColumn, BoundaryVia, boolean][] = [
      // Scope records: a clause-join member holds the rest-of-sentence tones, and the turn's edge frames stay on the sentence
      // (its act frame is the sentence's, joins.md#clause-joins); a dependent holds neither.
      ["member", "outerFrames", "copy", false],
      ["member", "outerFrames", "nesting", true],
      ["member", "tone", "copy", true],
      ["standInDependent", "outerFrames", "copy", false],
      ["standInDependent", "tone", "copy", false],
      ["slotDependent", "outerFrames", "copy", false],
      ["slotDependent", "tone", "copy", false],
      // A binder reaches the `blarl` grounds by link and a later clause-join member by copy (joins.md#everything-ua).
      ["member", "binder", "copy", true],
      ["grounds", "binder", "link", true],
      // A bound tag's reach runs on into the sentence a final stand-in points to (universals-domains.md#bound-tags).
      ["grounds", "boundTag", "resolve", true],
      // An aside's words see the tags as they are once the reach ends (spans.md#asides-th).
      ["aside", "boundTag", "resolve", false],
    ];
    assert.deepEqual(
      consulted.map(([kind, column, via]) => crosses(kind, column, via)),
      consulted.map((row) => row[3]),
    );
    // Carried frames: only the main clause starts or ends one, and no nested reading takes a link of its own.
    const carry = ["carryStart", "carryEnd", "carried"] as const;
    assert.deepEqual(
      NESTED_KINDS.flatMap((kind) => carry.filter((column) => crosses(kind, column, "link")).map((column) => `${kind} ${column}`)),
      [],
    );
    assert.deepEqual(
      (["member", "standInDependent", "slotDependent"] as const).map((kind) => [cellLabel(boundaryCell(kind, "carryStart")), cellLabel(boundaryCell(kind, "carryEnd"))]),
      [
        ["blocks", "blocks"],
        ["blocks", "blocks"],
        ["blocks", "blocks"],
      ],
    );
  });

  it("lists the unstated cells and the stated cells the code does not follow yet", () => {
    const open = boundaryCells()
      .filter(({ cell }) => cell.verdict === "unstated" || cell.today !== undefined)
      .map(({ kind, column, cell }) => `${kind} ${column}: ${cellLabel(cell)}`);
    assert.deepEqual(open, [
      "grounds outerFrames: unstated (today: blocks)",
      "grounds carryStart: unstated (today: passes)",
      "grounds carryEnd: unstated (today: passes)",
      "grounds carried: unstated (today: passes)",
      "grounds tone: unstated (today: blocks)",
    ]);
  });
});
