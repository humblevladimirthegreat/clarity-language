import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { BLOCK_END, BLOCK_START, renderBlocks, slotString, templateString, type Inventory } from "./render.js";
import type { GrammarFile } from "./types.js";

const inventory: Inventory = {
  "overlay.joinRelation": [
    { member: "an", form: "gan", english: "including", job: "include" },
    { member: "an", form: "han", english: "including", job: "include" },
    { member: "un", form: "gun", english: "against", job: "against" },
  ],
};

const file: GrammarFile = {
  page: "fixture.md",
  file: "src/grammar/fixture.ts",
  constructions: [
    {
      id: "token.fixture",
      shape: "word",
      slots: [{ letters: ["g", "h"], endings: ["n"], set: "overlay.joinRelation", root: "an" }],
      partner: { side: "after", need: "optional", adjacent: true, count: 1, slot: { letters: ["b"] } },
      reads: { class: "detail:relation", edge: "lexReading:joinRelation", job: "fromMember" },
      prefer: { preferSlot: "beforeVerb" },
      solve: { takes: ["lexReading:joinRelation"], rules: [], noRule: true },
      status: "allowed",
      cite: { anchor: "fixture.md#ends", quote: "q" },
      accept: ["zugedal gan bluwedal.", "zugedal gan."],
      reject: [{ text: "zugedal gal bluwedal.", rejection: "blNoHost" }],
    },
    {
      id: "placement.fixture",
      shape: "placement",
      placement: {
        scope: "list",
        positions: [
          { name: "host", slot: { letters: ["h", "th"] }, min: 1, max: 1 },
          { name: "members", slot: { letters: ["b"] }, min: 0 },
          { name: "join", slot: { letters: ["b"], set: "parser.JOIN_SERIES" }, min: 1, max: 1 },
          { name: "body", rest: true, min: 0 },
        ],
      },
      status: "allowed",
      cite: { anchor: "other.md#elsewhere", quote: "q" },
      accept: ["zazozon han blalazun bal vowurol."],
      reject: [],
    },
  ],
  pairExceptions: [{ over: "holder", under: "sake", rules: "noRow", cite: { anchor: "#ends" } }],
};

describe("grammar block render", () => {
  it("writes one block per anchor, on-page anchors first, in the stable format", () => {
    const blocks = renderBlocks(file, inventory);
    assert.deepEqual(
      blocks.map((b) => [b.anchor, b.onPage, b.rows]),
      [
        ["fixture.md#ends", true, 2],
        ["other.md#elsewhere", false, 1],
      ],
    );
    assert.deepEqual(blocks[0]!.lines, [
      BLOCK_START,
      "rows: 2 (src/grammar/fixture.ts)",
      "form gan / han = including | job include | set overlay.joinRelation",
      "row token.fixture | word | allowed",
      "  slot: g|h root an {overlay.joinRelation} -n",
      "  partner: after b [optional, adjacent, max 1]",
      "  reads: detail:relation | edge lexReading:joinRelation | job from the word's row",
      "  prefer: slot beforeVerb",
      "  solve: takes lexReading:joinRelation | no rule of its own",
      "  accept: zugedal gan bluwedal.",
      "  reject: zugedal gal bluwedal. (blNoHost)",
      "pair holder over sake: no solver row",
      BLOCK_END,
    ]);
    assert.deepEqual(blocks[1]!.lines, [
      BLOCK_START,
      "rows: 1 (src/grammar/fixture.ts)",
      "rests on: other.md#elsewhere",
      "row placement.fixture | placement | allowed",
      "  template: [list] host:h|th members:b* join:(b {parser.JOIN_SERIES}) body:…*",
      "  accept: zazozon han blalazun bal vowurol.",
      BLOCK_END,
    ]);
  });

  it("writes a slot and a template as one string each", () => {
    assert.equal(slotString({}), "*");
    assert.equal(slotString({ letters: ["th"], set: "parser.HOLDER_HOST_KINDS", endings: ["l", "m", "r"], seam: "x" }), "th {parser.HOLDER_HOST_KINDS} -l|m|r +x");
    assert.equal(templateString({ scope: "clause", positions: [{ name: "act", slot: { letters: ["y"] }, min: 0, max: 2 }] }), "[clause] act:y{0,2}");
  });
});
