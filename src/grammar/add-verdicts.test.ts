import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { addVerdicts, type Verdicts } from "./add-verdicts.js";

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
  prose: {
    judged: ["a.md"],
    noise: [],
    pending: [],
  },
};
`;

const none: Verdicts = { cites: new Map(), judged: [], noise: [], pending: [] };

describe("addVerdicts", () => {
  it("appends a cite on a line of its own or inline, as the array is written, leaves a held one, and reports a missing row", () => {
    const cites = new Map([
      ["one", [{ anchor: "a.md#x", quote: "First." }, { anchor: "a.md#x", quote: "A `-x` rule." }]],
      ["two", [{ anchor: "a.md#y", quote: "Say \"so\"." }]],
      ["three", [{ anchor: "a.md#z", quote: "Gone." }]],
    ]);
    const result = addVerdicts("fixture.ts", source, { ...none, cites });
    const want = source
      .replace(`{ anchor: "a.md#x", quote: "First." },`, `{ anchor: "a.md#x", quote: "First." },\n        { anchor: "a.md#x", quote: "A \`-x\` rule." },`)
      .replace(`quote: "Second." }]`, `quote: "Second." }, { anchor: "a.md#y", quote: "Say \\"so\\"." }]`);
    assert.equal(result.source, want);
    assert.deepEqual([result.cites, result.entries, result.unfound], [2, 0, ["three"]]);
  });

  it("wraps a cite written as one object in an array, and gives a row with no cite one", () => {
    const rows = `const rows = [{ id: "one", cite: { anchor: "a.md#x", quote: "First." } }, { id: "two", accept: ["zazozon."] }];\n`;
    const cites = new Map([
      ["one", [{ anchor: "a.md#x", quote: "First." }, { anchor: "a.md#x", quote: "Next." }]],
      ["two", [{ anchor: "a.md#y", quote: "New." }]],
    ]);
    const result = addVerdicts("fixture.ts", rows, { ...none, cites });
    const want = `const rows = [{ id: "one", cite: [{ anchor: "a.md#x", quote: "First." }, { anchor: "a.md#x", quote: "Next." }] }, { id: "two", cite: [{ anchor: "a.md#y", quote: "New." }], accept: ["zazozon."] }];\n`;
    assert.equal(result.source, want);
    assert.equal(result.cites, 2);
  });

  it("appends a cite to a folded group's member, found by the row's memberId", () => {
    const group = `const rows = [{ id: "overlay.phasal.adverb", memberId: "overlay.{member}.adverb", members: { alreadyForNow: { cite: [{ anchor: "a.md#x", quote: "q" }] } } }];\n`;
    const result = addVerdicts("fixture.ts", group, { ...none, cites: new Map([["overlay.alreadyForNow.adverb", [{ anchor: "a.md#y", quote: "r" }]]]) });
    assert.equal(result.source, group.replace(`quote: "q" }]`, `quote: "q" }, { anchor: "a.md#y", quote: "r" }]`));
    assert.deepEqual([result.cites, result.unfound], [1, []]);
  });

  it("writes a summaries object after prose, with each page and entry once", () => {
    const entry = { anchor: "a.md#x", quote: "Cue: a pointer.", why: "a memory aid; it states no rule" };
    const result = addVerdicts("fixture.ts", source, { ...none, judged: ["a.md", "a.md"], noise: [entry, entry], pending: [] });
    const want = source.replace(
      "    pending: [],\n  },\n",
      `    pending: [],\n  },\n  summaries: {\n    judged: ["a.md"],\n    noise: [\n      { anchor: "a.md#x", quote: "Cue: a pointer.", why: "a memory aid; it states no rule" },\n    ],\n    pending: [],\n  },\n`,
    );
    assert.equal(result.source, want);
    assert.deepEqual([result.cites, result.entries], [0, 2]);
  });

  it("appends to a summaries object it finds, leaving a held page and entry", () => {
    const first = addVerdicts("fixture.ts", source, { ...none, judged: ["a.md"], noise: [{ anchor: "a.md#x", quote: "Q1.", why: "w1" }] }).source;
    const result = addVerdicts("fixture.ts", first, {
      ...none,
      judged: ["a.md", "b.md"],
      noise: [{ anchor: "a.md#x", quote: "Q1.", why: "w1" }, { anchor: "a.md#x", quote: "Q2.", why: "w2" }],
      pending: [{ anchor: "b.md#z", quote: "Q3.", why: "the engine accepts `x`" }],
    });
    assert.match(result.source, /judged: \["a\.md", "b\.md"\],\n {4}noise: \[\n {6}\{ anchor: "a\.md#x", quote: "Q1\.", why: "w1" \},\n {6}\{ anchor: "a\.md#x", quote: "Q2\.", why: "w2" \},\n {4}\],\n {4}pending: \[\n {6}\{ anchor: "b\.md#z", quote: "Q3\.", why: "the engine accepts `x`" \},\n {4}\],/);
    assert.deepEqual([result.cites, result.entries], [0, 3]);
  });

  it("throws on a file with no prose object to write summaries beside", () => {
    assert.throws(() => addVerdicts("fixture.ts", `export const grammar = { constructions: [] };\n`, { ...none, judged: ["a.md"] }), /no `prose` object/);
  });
});
