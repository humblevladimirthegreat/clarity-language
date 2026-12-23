import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { addVerdicts } from "./add-verdicts.js";

const source = `export const grammar = {
  constructions: [
    {
      id: "one",
      cite: [
        { anchor: "a.md#x", quote: "First." },
      ],
      accept: ["zazozon vowurol."],
    },
    { id: "two", cite: [{ anchor: "a.md#y", quote: "Second." }], accept: ["zazozon."] },
  ],
};
`;

describe("addVerdicts", () => {
  it("appends a cite on a line of its own or inline, as the array is written, leaves a held one, and reports a missing row", () => {
    const cites = new Map([
      ["one", [{ anchor: "a.md#x", quote: "First." }, { anchor: "a.md#x", quote: "A `-x` rule." }]],
      ["two", [{ anchor: "a.md#y", quote: "Say \"so\"." }]],
      ["three", [{ anchor: "a.md#z", quote: "Gone." }]],
    ]);
    const result = addVerdicts("fixture.ts", source, cites);
    const want = source
      .replace(`{ anchor: "a.md#x", quote: "First." },`, `{ anchor: "a.md#x", quote: "First." },\n        { anchor: "a.md#x", quote: "A \`-x\` rule." },`)
      .replace(`quote: "Second." }]`, `quote: "Second." }, { anchor: "a.md#y", quote: "Say \\"so\\"." }]`);
    assert.equal(result.source, want);
    assert.deepEqual([result.cites, result.unfound], [2, ["three"]]);
  });

  it("wraps a cite written as one object in an array, and gives a row with no cite one", () => {
    const rows = `const rows = [{ id: "one", cite: { anchor: "a.md#x", quote: "First." } }, { id: "two", accept: ["zazozon."] }];\n`;
    const cites = new Map([
      ["one", [{ anchor: "a.md#x", quote: "First." }, { anchor: "a.md#x", quote: "Next." }]],
      ["two", [{ anchor: "a.md#y", quote: "New." }]],
    ]);
    const result = addVerdicts("fixture.ts", rows, cites);
    const want = `const rows = [{ id: "one", cite: [{ anchor: "a.md#x", quote: "First." }, { anchor: "a.md#x", quote: "Next." }] }, { id: "two", cite: [{ anchor: "a.md#y", quote: "New." }], accept: ["zazozon."] }];\n`;
    assert.equal(result.source, want);
    assert.equal(result.cites, 2);
  });

  it("appends a cite to a folded group's member, found by the row's memberId", () => {
    const group = `const rows = [{ id: "overlay.phasal.adverb", memberId: "overlay.{member}.adverb", members: { alreadyForNow: { cite: [{ anchor: "a.md#x", quote: "q" }] } } }];\n`;
    const result = addVerdicts("fixture.ts", group, new Map([["overlay.alreadyForNow.adverb", [{ anchor: "a.md#y", quote: "r" }]]]));
    assert.equal(result.source, group.replace(`quote: "q" }]`, `quote: "q" }, { anchor: "a.md#y", quote: "r" }]`));
    assert.deepEqual([result.cites, result.unfound], [1, []]);
  });
});
