/**
 * The boundary table: the derived table equals the one written by hand, cell for cell; every cell is stated with an
 * anchor or `unstated` with today's behavior; each override is a cell the box rule does not give; and the cells the code
 * consults give today's behavior (interpreter.md#boundaries).
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  type BoundaryCell,
  type BoundaryColumn,
  type BoundaryRow,
  type BoundaryVia,
  BOUNDARIES,
  BOUNDARY_OVERRIDES,
  BOXES,
  boundaryCell,
  boundaryCells,
  boxRule,
  cellLabel,
  crosses,
  NESTED_KINDS,
  type NestedKind,
  TRAVELERS,
} from "./boundaries.js";
import { ab } from "../ageben-marks.js";

const CARRY = "evidentiality.md#carry-forward";
const HOLDER = "holder.md#what-the-holder-covers";
const UA = "joins.md#everything-ua";
const BOUND = "universals-domains.md#bound-tags";
const ISLANDS = "scope-islands.md#scope-islands";
const TONE = "tone-marks.md#showing-your-tone";
const QUOTE_TOPICS = "quote-contents.md#topic-quotes";
const ASIDES = "spans.md#asides-th";
const CLAUSE_JOINS = "joins.md#clause-joins";
const DEPENDENTS = "dependents.md#dependent-clauses";
const QUOTE_ACTS = "quote-contents.md#quote-acts";

const passes = (via: BoundaryVia, anchor: string): BoundaryCell => ({ verdict: "passes", via, anchor });
const blocks = (anchor: string): BoundaryCell => ({ verdict: "blocks", anchor });
const unstated = (today: "passes" | "blocks", via?: BoundaryVia): BoundaryCell =>
  today === "passes" ? { verdict: "unstated", anchor: "", today, via: via ?? "nesting" } : { verdict: "unstated", anchor: "", today };

/** The boundary table as it was written by hand, cell by cell: the derived table must equal it. */
const WRITTEN: readonly BoundaryRow[] = [
  {
    kind: "member",
    what: "a clause-join member",
    cells: {
      outerFrames: passes("nesting", CLAUSE_JOINS),
      holder: blocks(CLAUSE_JOINS),
      carryStart: blocks(CARRY),
      carryEnd: blocks(CARRY),
      carried: passes("nesting", CARRY),
      binder: passes("copy", UA),
      boundTag: passes("resolve", BOUND),
      tone: passes("copy", TONE),
    },
  },
  {
    kind: "standInDependent",
    what: "a dependent a stand-in names",
    cells: {
      outerFrames: blocks(DEPENDENTS),
      holder: passes("nesting", HOLDER),
      carryStart: blocks(CARRY),
      carryEnd: blocks(CARRY),
      carried: passes("nesting", CARRY),
      binder: passes("nesting", UA),
      boundTag: passes("resolve", BOUND),
      tone: passes("nesting", TONE),
    },
  },
  {
    kind: "slotDependent",
    what: "a dependent in a slot (an `/h/` stand-in or `Odo` slot)",
    cells: {
      outerFrames: blocks(DEPENDENTS),
      holder: passes("nesting", HOLDER),
      carryStart: blocks(CARRY),
      carryEnd: blocks(CARRY),
      carried: passes("nesting", CARRY),
      binder: passes("nesting", UA),
      boundTag: passes("resolve", BOUND),
      tone: passes("nesting", TONE),
    },
  },
  {
    kind: "grounds",
    what: ab("the `blarl` grounds: the next sentence, a frame's content"),
    cells: {
      outerFrames: unstated("blocks"),
      holder: passes("link", HOLDER),
      carryStart: unstated("passes", "sentence"),
      carryEnd: unstated("passes", "sentence"),
      carried: unstated("passes", "sentence"),
      binder: passes("link", UA),
      boundTag: passes("resolve", BOUND),
      tone: unstated("blocks"),
    },
  },
  {
    kind: "island",
    what: "a scope island or a verb-list item with words of its own",
    cells: {
      outerFrames: passes("nesting", ISLANDS),
      holder: passes("nesting", HOLDER),
      carryStart: blocks(ISLANDS),
      carryEnd: blocks(ISLANDS),
      carried: passes("nesting", CARRY),
      binder: passes("nesting", UA),
      boundTag: passes("resolve", BOUND),
      tone: passes("nesting", TONE),
    },
  },
  {
    kind: "quote",
    what: "a cite (`[…]`)",
    cells: {
      outerFrames: blocks(QUOTE_ACTS),
      holder: blocks(QUOTE_ACTS),
      carryStart: blocks(CARRY),
      carryEnd: blocks(CARRY),
      carried: blocks(CARRY),
      binder: blocks(QUOTE_ACTS),
      boundTag: blocks(QUOTE_TOPICS),
      tone: blocks(TONE),
    },
  },
  {
    kind: "aside",
    what: "an aside (`(…)`)",
    cells: {
      outerFrames: blocks(ASIDES),
      holder: blocks(ASIDES),
      carryStart: blocks(ASIDES),
      carryEnd: blocks(CARRY),
      carried: blocks(ASIDES),
      binder: blocks(ASIDES),
      boundTag: blocks(ASIDES),
      tone: blocks(ASIDES),
    },
  },
];


describe("boundary table", () => {
  it("is derived from the box and traveler traits, equal to the table written by hand, cell for cell", () => {
    assert.deepEqual(BOUNDARIES, WRITTEN);
  });

  it("keeps as an override only a cell the box rule does not give, or one no page states", () => {
    const redundant = Object.entries(BOUNDARY_OVERRIDES).flatMap(([kind, cells]) =>
      Object.entries(cells ?? {}).flatMap(([column, cell]) => {
        if (cell.verdict === "unstated" || cell.today !== undefined) return [];
        const rule = boxRule(BOXES[kind as NestedKind], TRAVELERS[column as BoundaryColumn]);
        const same = rule.verdict === cell.verdict && (rule.verdict === "blocks" || (cell.verdict === "passes" && rule.via === cell.via));
        return same ? [`${kind} ${column}`] : [];
      }),
    );
    assert.deepEqual(redundant, []);
  });

  it("derives a part box's cells from how far the traveler reaches past it", () => {
    // A clause of a join takes only what reaches past its clause: the turn's edge frames, onward and talk travelers.
    const member = BOXES.member;
    assert.deepEqual(boxRule(member, { reach: ["clause"] }), { verdict: "blocks" });
    assert.deepEqual(boxRule(member, { reach: ["clause", "sentence"] }), { verdict: "passes", via: "nesting" });
    assert.deepEqual(boxRule(member, { reach: ["onward"] }), { verdict: "passes", via: "copy" });
    // An island takes what reaches its clause; nothing inside a box reaches out.
    assert.deepEqual(boxRule(BOXES.island, { reach: ["clause"] }), { verdict: "passes", via: "nesting" });
    assert.deepEqual(boxRule(BOXES.island, { reach: ["talk"], inside: true }), { verdict: "blocks" });
    // An argument box keeps out a sentence-reach frame but lets in the holder's view.
    assert.deepEqual(boxRule(BOXES.grounds, { reach: ["sentence"] }), { verdict: "blocks" });
    assert.deepEqual(boxRule(BOXES.grounds, { reach: ["clause"], layer: "ground", owner: "view" }), { verdict: "passes", via: "link" });
  });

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
