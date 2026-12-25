import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { adoptTeaching, markTeaching } from "./mark-teaching.js";

const MARKED = "zazozon gexohahal.";
const TAUGHT = "zugedal gan.";

const source = `export const grammar = {
  constructions: [
    { id: "one", accept: ['${MARKED}', "zazozon guoxuvuvul."], reject: ["zazozon."] },
    { id: "two", accept: ["${MARKED}"] },
  ],
} as const;
`;

describe("markTeaching", () => {
  it("marks the named witness of one row, keeps its quoting, and leaves the other row as written", () => {
    const result = markTeaching("fixture.ts", source, new Map([["one", new Set([MARKED])]]));
    assert.equal(result.source, source.replace(`['${MARKED}',`, `[{ text: '${MARKED}', teach: true },`));
    assert.deepEqual([result.marked, result.unfound], [1, []]);
  });

  it("returns a row with no accept array literal, and a witness with no literal, as unfound", () => {
    const marks = new Map([["none", new Set(["x."])], ["two", new Set(["zazozon guoxuvuvul."])]]);
    const result = markTeaching("fixture.ts", source, marks);
    assert.deepEqual(result, { source, marked: 0, unfound: ["none", 'two: "zazozon guoxuvuvul."'] });
  });

  it("adopts: marks a plain witness, appends a new one, skips one already teaching, and writes a reason before accept", () => {
    const multi = `const rows = [
  {
    id: "one",
    accept: [
      "zazozon vowurol.",
      { text: "${TAUGHT}", teach: true },
    ],
  },
  { id: "two", accept: ["zazozon gexohahal."] },
];
`;
    const adoptions = new Map([
      ["one", { witnesses: ["zazozon vowurol.", TAUGHT, "zalazun vowurol."], reasons: new Map([["a.md#x", "a rule"]]) }],
      ["two", { witnesses: ["zodozel vowurol."] }],
      ["none", { witnesses: ["x."] }],
    ]);
    const result = adoptTeaching("fixture.ts", multi, adoptions);
    assert.equal(
      result.source,
      multi
        .replace(`    accept: [\n      "zazozon vowurol.",`, `    noTeaching: {\n      "a.md#x": "a rule",\n    },\n    accept: [\n      { text: "zazozon vowurol.", teach: true },`)
        .replace(`{ text: "${TAUGHT}", teach: true },`, `{ text: "${TAUGHT}", teach: true },\n      { text: "zalazun vowurol.", teach: true },`)
        .replace(`["zazozon gexohahal."]`, `["zazozon gexohahal.", { text: "zodozel vowurol.", teach: true }]`),
    );
    assert.deepEqual([result.added, result.reasons, result.unfound], [3, 1, ["none"]]);
  });

  it("adds a reason to a row's noTeaching object under a new anchor, and leaves an anchor it holds", () => {
    const held = `const rows = [{ id: "one", noTeaching: { "a.md#x": "kept" }, accept: ["zazozon vowurol."] }];\n`;
    const result = adoptTeaching("fixture.ts", held, new Map([["one", { witnesses: [], reasons: new Map([["a.md#x", "new"], ["b.md#y", "more"]]) }]]));
    assert.equal(result.source, held.replace(`"a.md#x": "kept" }`, `"a.md#x": "kept", "b.md#y": "more" }`));
    assert.equal(result.reasons, 1);
  });

  it("finds a folded group's member by the row's memberId, and no other entry of an object", () => {
    const group = `const rows = [{ id: "overlay.phasal.adverb", memberId: "overlay.{member}.adverb", members: { alreadyForNow: { accept: ["zazozon haver."] } }, values: { alreadyForNow: { accept: ["x."] } }, accept: [] }];\n`;
    const result = markTeaching("fixture.ts", group, new Map([["overlay.alreadyForNow.adverb", new Set(["zazozon haver."])], ["x", new Set(["x."])]]));
    assert.equal(result.source, group.replace(`["zazozon haver."]`, `[{ text: "zazozon haver.", teach: true }]`));
    assert.deepEqual(result.unfound, ["x"]);
  });
});
