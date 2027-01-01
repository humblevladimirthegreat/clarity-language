import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { expandFiles } from "./expand.js";
import { GRAMMAR_FILES } from "./index.js";
import { decisionLink, entryLine, headingOf, keyOf, PLACEMENT, RESERVED_END, reservedBlocks, reservedEntries, stripBlocks, takenBy, writeBlocks } from "./render-reserved.js";
import type { GrammarFile } from "./types.js";
import { ab } from "../ageben-marks.js";

const file: GrammarFile = {
  file: "src/grammar/fixture-family.ts",
  wordRules: [
    {
      id: "fixture.rule",
      feature: "f",
      status: "closed",
      decision: "D-58",
      noWord: true,
      exceptions: [{ id: "fixture.rule.x", status: "open", slot: { roles: ["subject"], endings: ["concrete"] }, note: "No job yet" }],
      accept: [],
      reject: [ab("zolamalrawal vayebel.")],
    },
    { id: "fixture.allowed", feature: "g", accept: [], reject: [{ text: ab("zragelxezuyel vayebel."), rejection: "joinPlural" }] },
  ],
  constructions: [
    {
      id: "reserved.fixture",
      shape: "word",
      status: "open",
      note: "No guess.",
      rejection: "hookDiscourseStack",
      accept: [],
      reject: [ab("aor zazozon vowurol."), { text: ab("ur blazozon zalazun vezuvel."), rejection: "hookResumeNoun" }],
    },
    { id: "reserved.shape", shape: "word", status: "open", note: "A shape.", noSpelling: true, accept: [], reject: [] },
    { id: "reserved.seam", shape: "word", status: "closed", decision: "design-decisions.md#pointers-in-a-seam", noWord: true, accept: [], reject: [ab("zalazun howuhethwuzer vudurul.")] },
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
    assert.deepEqual(reservedEntries([file]).map(entryLine), [
      ab("- **closed ([D-58](design-decisions.md)):** Spellings: `zolamalrawal vayebel.`; parser: no word. Row `fixture.rule`."),
      ab("- **open:** No job yet. Slot `z -l`. Parser: no word. Row `fixture.rule.x`.", "z -l"),
      ab("- **open:** No guess. Spellings: `aor zazozon vowurol.`, `ur blazozon zalazun vezuvel.`; parser: `hookDiscourseStack`, `hookResumeNoun`. Row `reserved.fixture`."),
      "- **open:** A shape. No spelling: the row rejects a shape or reserves a reading, not a form, so it has no witness. Row `reserved.shape`.",
      ab("- **closed ([pointers in a seam](design-decisions.md#pointers-in-a-seam)):** Spellings: `zalazun howuhethwuzer vudurul.`; parser: no word. Row `reserved.seam`."),
    ]);
    assert.equal(decisionLink("#hooked-joins"), "[hooked joins](design-decisions.md#hooked-joins)");
  });

  it("places groups by family and site, with the family's `*` key as the fallback, and names unplaced rows", () => {
    const { blocks, unplaced } = reservedBlocks([file], placement);
    assert.deepEqual(
      { blocks: blocks.map((b) => `${b.heading}: ${b.entries.map((e) => e.id).join(", ")}`), unplaced },
      { blocks: ["Joins: fixture.rule, fixture.rule.x, reserved.fixture, reserved.shape", "Role pointers: reserved.seam"], unplaced: [] },
    );
    assert.deepEqual(
      reservedBlocks([file], {}).unplaced.map((e) => e.id),
      ["fixture.rule", "fixture.rule.x", "reserved.fixture", "reserved.shape", "reserved.seam"],
    );
  });

  it("places a group by its section's key, else its page's, else the family's", () => {
    const keys = { "hooks|ranges.md": "Page", "hooks|ranges.md#spans": "Section", "hooks|*": "Family" };
    const at = (site: string) => headingOf({ family: "hooks", id: "x", kind: "construction", status: "open", site, spellings: [], parser: [] }, keys);
    assert.deepEqual(["ranges.md#spans", "ranges.md#number-ranges", "hooks.md#since", "(no cite)"].map(at), ["Section", "Page", "Family", "Family"]);
  });

  it("writes each block after the Source line (else the heading), and writing twice gives the same page", () => {
    const { blocks } = reservedBlocks([file], placement);
    const once = writeBlocks(page, blocks);
    const bullets = reservedEntries([file]).map(entryLine);
    const opener = "<!-- generated:unassigned-rows fixture-family -->";
    assert.deepEqual(once.split("\n"), [
      "# Page", "", "## Joins", "", "Source: [joins.md](/joins)", "", opener, ...bullets.slice(0, 4), RESERVED_END, "", "- **open:** by hand.", "",
      "## Role pointers {#role-pointers}", "", opener, bullets[4], RESERVED_END, "", "- **closed:** by hand.", "",
    ]);
    assert.equal(writeBlocks(once, blocks), once);
    assert.equal(stripBlocks(once), page);
    assert.throws(() => writeBlocks(page, [{ ...blocks[0]!, heading: "Nowhere" }]), /no heading/);
  });

  it("names the rows whose witnesses spell a form", () => {
    assert.deepEqual(
      takenBy([file], ab("zragelxezuyel")).map((t) => `${t.id} ${t.status} ${t.parser}`),
      ["fixture.allowed (no status) joinPlural"],
    );
    assert.deepEqual(takenBy([file], ab("ur blazozon zalazun vezuvel.")).map((t) => t.parser), ["hookResumeNoun"]);
    assert.deepEqual(takenBy([file], "zzz"), []);
  });

  it("names a file in a family folder by the folder, sits a row at its site, and shows advice after the note or the decision link", () => {
    const folder: GrammarFile = {
      file: "src/grammar/hooks/ranges.ts",
      constructions: [
        {
          id: "reserved.advised",
          shape: "word",
          status: "open",
          note: "No guess",
          advice: "Write the plain hook",
          site: "ranges.md#spans",
          rejection: "hookDiscourseStack",
          accept: [],
          reject: [ab("aor zazozon vowurol.")],
        },
        { id: "reserved.ruled", shape: "word", status: "closed", decision: "D-58", advice: "Write the root last.", noWord: true, accept: [], reject: [ab("zolamalrawal vayebel.")] },
      ],
    };
    assert.deepEqual(reservedEntries([folder]).map(entryLine), [
      ab("- **open:** No guess. Write the plain hook. Spellings: `aor zazozon vowurol.`; parser: `hookDiscourseStack`. Row `reserved.advised`."),
      ab("- **closed ([D-58](design-decisions.md)):** Write the root last. Spellings: `zolamalrawal vayebel.`; parser: no word. Row `reserved.ruled`."),
    ]);
    assert.deepEqual(reservedBlocks([folder], { "hooks|ranges.md#spans": "Ranges", "hooks|*": "Hooks" }).blocks.map((b) => `${b.heading}: ${b.family}`), ["Ranges: hooks", "Hooks: hooks"]);
  });

  it("places every reservation row of the grammar files", () => {
    const { blocks, unplaced } = reservedBlocks(expandFiles(GRAMMAR_FILES));
    assert.deepEqual(unplaced.map((e) => `${e.family}|${e.site} (${e.id})`), []);
    assert.ok(blocks.length > 0);
  });

  it("places at least one row by every PLACEMENT key", () => {
    const used = new Set(reservedEntries(expandFiles(GRAMMAR_FILES)).map((e) => keyOf(e)));
    assert.deepEqual(Object.keys(PLACEMENT).filter((key) => !used.has(key)), [], "drop these keys: no row is under them");
  });
});
