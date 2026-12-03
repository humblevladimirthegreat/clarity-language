import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { expandFiles } from "./expand.js";
import { GRAMMAR_FILES } from "./index.js";
import { decisionLink, entryLine, RESERVED_END, reservedBlocks, reservedEntries, stripBlocks, takenBy, writeBlocks } from "./render-reserved.js";
import type { GrammarFile } from "./types.js";

const file: GrammarFile = {
  page: "elsewhere.md",
  file: "src/grammar/fixture-family.ts",
  wordRules: [
    {
      id: "fixture.rule",
      feature: "f",
      status: "closed",
      decision: "D-58",
      noWord: true,
      exceptions: [{ id: "fixture.rule.x", status: "open", slot: { letters: ["z"], endings: ["l"] }, note: "No job yet" }],
      accept: [],
      reject: ["zolamalrawal vayebel."],
    },
    { id: "fixture.allowed", feature: "g", accept: [], reject: [{ text: "zragelxezuyel vayebel.", rejection: "joinPlural" }] },
  ],
  constructions: [
    {
      id: "reserved.fixture",
      shape: "word",
      status: "open",
      note: "No guess.",
      rejection: "hookDiscourseStack",
      accept: [],
      reject: ["aor zazozon vowurol.", { text: "uor zazozon vowurol.", rejection: "stackedHookResume" }],
    },
    { id: "reserved.shape", shape: "word", status: "open", note: "A shape.", noSpelling: true, accept: [], reject: [] },
    { id: "reserved.seam", shape: "word", status: "closed", decision: "design-decisions.md#pointers-in-a-seam", noWord: true, accept: [], reject: ["zalazun howuhethwuzer vudurul."] },
  ],
};

const placement = {
  "fixture-family|design-decisions.md#pointers-in-a-seam": "Role pointers",
  "fixture-family|*": "Joins",
};

const page = ["# Page", "", "## Joins", "", "Source: [joins.md](/joins)", "", "- **open:** by hand.", "", "## Role pointers {#role-pointers}", "", "- **closed:** by hand.", ""].join("\n");

describe("render-reserved", () => {
  it("lists the reservation rows by family, in file order, with exceptions after their rule", () => {
    const entries = reservedEntries([file]);
    assert.deepEqual(
      entries.map((e) => `${e.family} ${e.id} ${e.status} ${e.site}`),
      [
        "fixture-family fixture.rule closed design-decisions.md#D-58",
        "fixture-family fixture.rule.x open (no cite)",
        "fixture-family reserved.fixture open (no cite)",
        "fixture-family reserved.shape open (no cite)",
        "fixture-family reserved.seam closed design-decisions.md#pointers-in-a-seam",
      ],
    );
  });

  it("writes one bullet per row: status, decision link or note, spellings and the parser's outcome", () => {
    const [rule, exception, open, shape, seam] = reservedEntries([file]);
    assert.equal(entryLine(rule!), "- **closed ([D-58](design-decisions.md)):** Spellings: `zolamalrawal vayebel.`; parser: no word. Row `fixture.rule`.");
    assert.equal(entryLine(exception!), "- **open:** No job yet. Slot `z -l`. Parser: no word. Row `fixture.rule.x`.");
    assert.equal(
      entryLine(open!),
      "- **open:** No guess. Spellings: `aor zazozon vowurol.`, `uor zazozon vowurol.`; parser: `hookDiscourseStack`, `stackedHookResume`. Row `reserved.fixture`.",
    );
    assert.equal(entryLine(shape!), "- **open:** A shape. No spelling: the rule rejects a shape. Row `reserved.shape`.");
    assert.match(entryLine(seam!), /^- \*\*closed \(\[pointers in a seam\]\(design-decisions\.md#pointers-in-a-seam\)\):\*\* /);
    assert.equal(decisionLink("#hooked-joins"), "[hooked joins](design-decisions.md#hooked-joins)");
  });

  it("places groups by family and site, with the family's `*` key as the fallback, and names unplaced rows", () => {
    const { blocks, unplaced } = reservedBlocks([file], placement);
    assert.deepEqual(
      blocks.map((b) => `${b.heading}: ${b.entries.map((e) => e.id).join(", ")}`),
      ["Joins: fixture.rule, fixture.rule.x, reserved.fixture, reserved.shape", "Role pointers: reserved.seam"],
    );
    assert.equal(unplaced.length, 0);
    assert.equal(reservedBlocks([file], {}).unplaced.length, 5);
  });

  it("writes each block after the Source line (else the heading), and writing twice gives the same page", () => {
    const { blocks } = reservedBlocks([file], placement);
    const once = writeBlocks(page, blocks);
    const lines = once.split("\n");
    assert.equal(lines[6], "<!-- generated:unassigned-rows fixture-family -->");
    assert.equal(lines[11], RESERVED_END);
    assert.equal(lines[13], "- **open:** by hand.");
    const pointers = lines.indexOf("## Role pointers {#role-pointers}");
    assert.equal(lines[pointers + 2], "<!-- generated:unassigned-rows fixture-family -->");
    assert.equal(writeBlocks(once, blocks), once);
    assert.equal(stripBlocks(once), page);
    assert.throws(() => writeBlocks(page, [{ ...blocks[0]!, heading: "Nowhere" }]), /no heading/);
  });

  it("names the rows whose witnesses spell a form", () => {
    assert.deepEqual(
      takenBy([file], "zragelxezuyel").map((t) => `${t.id} ${t.status} ${t.parser}`),
      ["fixture.allowed (no status) joinPlural"],
    );
    assert.deepEqual(takenBy([file], "uor zazozon vowurol.").map((t) => t.parser), ["stackedHookResume"]);
    assert.deepEqual(takenBy([file], "zzz"), []);
  });

  it("places every reservation row of the grammar files", () => {
    const { blocks, unplaced } = reservedBlocks(expandFiles(GRAMMAR_FILES));
    assert.deepEqual(unplaced.map((e) => `${e.family}|${e.site} (${e.id})`), []);
    assert.ok(blocks.length > 0);
  });
});
