import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { addVerdicts } from "./add-verdicts.js";
import { ab } from "../ageben-marks.js";

const source = ab(`export const grammar = {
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
`, "zazozon vowurol", "zazozon");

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
    const rows = ab(`const rows = [{ id: "one", cite: { anchor: "a.md#x", quote: "First." } }, { id: "two", accept: ["zazozon."] }];\n`, "zazozon");
    const cites = new Map([
      ["one", [{ anchor: "a.md#x", quote: "First." }, { anchor: "a.md#x", quote: "Next." }]],
      ["two", [{ anchor: "a.md#y", quote: "New." }]],
    ]);
    const result = addVerdicts("fixture.ts", rows, cites);
    const want = ab(`const rows = [{ id: "one", cite: [{ anchor: "a.md#x", quote: "First." }, { anchor: "a.md#x", quote: "Next." }] }, { id: "two", cite: [{ anchor: "a.md#y", quote: "New." }], accept: ["zazozon."] }];\n`, "zazozon");
    assert.equal(result.source, want);
    assert.equal(result.cites, 2);
  });

  it("appends a cite to a folded group's member, found by the row's memberId", () => {
    const group = `const rows = [{ id: "overlay.phasal.adverb", memberId: "overlay.{member}.adverb", members: { alreadyForNow: { cite: [{ anchor: "a.md#x", quote: "q" }] } } }];\n`;
    const result = addVerdicts("fixture.ts", group, new Map([["overlay.alreadyForNow.adverb", [{ anchor: "a.md#y", quote: "r" }]]]));
    assert.equal(result.source, group.replace(`quote: "q" }]`, `quote: "q" }, { anchor: "a.md#y", quote: "r" }]`));
    assert.deepEqual([result.cites, result.unfound], [1, []]);
  });

  describe("on a file whose two rows share an id", () => {
    const shared = (first: string, second: string) =>
      `const rows = [\n  { id: "one", cite: [{ anchor: "${first}", quote: "First." }] },\n  { id: "one", cite: [{ anchor: "${second}", quote: "Second." }] },\n];\n`;
    const next = new Map([["one", [{ anchor: "a.md#y", quote: "Next." }]]]);

    it("writes a cite once, to the one row that already cites its anchor", () => {
      const text = shared("a.md#x", "a.md#y");
      const result = addVerdicts("fixture.ts", text, next);
      assert.equal(result.source, text.replace(`quote: "Second." }]`, `quote: "Second." }, { anchor: "a.md#y", quote: "Next." }]`));
      assert.deepEqual([result.cites, result.unfound], [1, []]);
      assert.equal(addVerdicts("fixture.ts", result.source, next).cites, 0, "a second run finds the cite held");
    });

    it("refuses a cite whose anchor neither row cites, naming both rows", () => {
      assert.throws(() => addVerdicts("fixture.ts", shared("a.md#x", "a.md#x"), next), /fixture\.ts: 2 rows have the id one \(line 2, line 3\), and none of them cite a\.md#y/);
    });

    it("refuses a cite whose anchor both rows cite", () => {
      assert.throws(() => addVerdicts("fixture.ts", shared("a.md#y", "a.md#y"), next), /\(line 2, line 3\), and 2 of them cite a\.md#y/);
    });
  });
});
