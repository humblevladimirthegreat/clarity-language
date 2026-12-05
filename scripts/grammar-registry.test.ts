/** Tests for scripts/grammar-registry.ts: where the move places each field, the text it writes, and the comparison. */

import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { GrammarFile } from "../src/grammar/types.ts";
import { compareRegistries, insertFields, literal, planMove, type RowEdit } from "./grammar-registry.ts";

const FIXTURE = [
  "export const grammar = {",
  '  file: "src/grammar/fixture.ts",',
  "  wordRules: [",
  "    {",
  '      id: "twice",',
  '      feature: "f",',
  '      status: "open",',
  '      note: "n",',
  '      cite: { anchor: "a.md#x", quote: "q" },',
  "      accept: [],",
  "      reject: [],",
  "    },",
  "  ],",
  "  constructions: [",
  "    {",
  '      id: "twice",',
  '      shape: "word",',
  "      slots: [",
  '        { letters: ["z"] },',
  "      ],",
  '      status: "open",',
  "      // a comment over the next field",
  '      advice: "say it so",',
  '      cite: { anchor: "a.md#x", quote: "q" },',
  "    },",
  "    {",
  '      id: "twice",',
  '      status: "allowed",',
  "    },",
  '    { id: "oneLine", shape: "word", status: "allowed" },',
  "  ],",
  "};",
].join("\n");

describe("grammar-registry", () => {
  it("writes the head fields after shape and the tail after the status fields, at the row's indent", () => {
    const edits: RowEdit[] = [
      { section: "constructions", id: "twice", occurrence: 0, head: [["summary", "s `x`"], ["taughtAt", "b.md#y"]], tail: [["message", "m"]] },
      { section: "constructions", id: "twice", occurrence: 1, head: [["memberEntries", { a: { summary: "and" }, "^@": { summary: "mark" } }]], tail: [] },
      { section: "wordRules", id: "twice", occurrence: 0, head: [], tail: [["message", "w"], ["messageAt", "c.md#z"]] },
    ];
    const { text, unplaced } = insertFields(FIXTURE, edits);
    assert.deepEqual(unplaced, []);
    const lines = text.split("\n");
    const at = (line: string): number => lines.indexOf(line);
    // The word rule: after its last status field (`note`), before `cite`.
    assert.equal(at('      message: "w",'), at('      note: "n",') + 1);
    assert.equal(at('      messageAt: "c.md#z",'), at('      note: "n",') + 2);
    // The construction row: the head right after `shape`, the tail after `advice` (the comment stays over it).
    const shape = lines.indexOf('      shape: "word",');
    assert.deepEqual(lines.slice(shape + 1, shape + 3), ['      summary: "s `x`",', '      taughtAt: "b.md#y",']);
    assert.equal(at('      message: "m",'), at('      advice: "say it so",') + 1);
    assert.equal(at("      // a comment over the next field"), lines.lastIndexOf('      status: "open",') + 1);
    // No shape: the head goes under the id line; a key that is no identifier is quoted.
    const second = lines.lastIndexOf('      id: "twice",');
    assert.equal(lines[second + 1], '      memberEntries: { a: { summary: "and" }, "^@": { summary: "mark" } },');
    assert.equal(lines.length, FIXTURE.split("\n").length + 6);
  });

  it("lists a row whose id shares its line, or an occurrence the file does not have, and writes nothing for it", () => {
    const edits: RowEdit[] = [
      { section: "constructions", id: "oneLine", occurrence: 0, head: [["summary", "s"]], tail: [] },
      { section: "constructions", id: "twice", occurrence: 2, head: [["summary", "s"]], tail: [] },
    ];
    const { text, unplaced } = insertFields(FIXTURE, edits);
    assert.equal(text, FIXTURE);
    assert.deepEqual(unplaced, ["constructions oneLine: no line of its own for its id", "constructions twice: no line of its own for its id"]);
  });

  it("writes literals as one line, JSON strings with bare identifier keys", () => {
    assert.equal(literal('a "b" `c`'), '"a \\"b\\" `c`"');
    assert.equal(literal({ o: { summary: "rank", taughtAt: "j.md#o", reader: "r" } }), '{ o: { summary: "rank", taughtAt: "j.md#o", reader: "r" } }');
  });

  const files = [
    {
      file: "src/grammar/one.ts",
      wordRules: [{ id: "rule", feature: "f", rejection: "shared", status: "open", note: "n", cite: { anchor: "p.md#other", quote: "q" }, accept: [], reject: [] }],
      constructions: [
        // R3's kind of row: a `taughtAt` already written, no `summary`.
        { id: "word.ending.l", shape: "word", taughtAt: "phonology.md#word-edges", cite: { anchor: "word-endings.md#concrete-l", quote: "q" }, status: "allowed", accept: [], reject: [] },
        { id: "written", shape: "word", summary: "kept", cite: { anchor: "p.md#x", quote: "q" }, status: "allowed", accept: [], reject: [] },
        { id: "plain", shape: "word", cite: { anchor: "p.md#x", quote: "q" }, status: "allowed", accept: [], reject: [] },
        { id: "reserved.shared", shape: "word", rejection: "shared", cite: { anchor: "p.md#shared", quote: "q" }, status: "open", note: "n", accept: [], reject: [] },
        { id: "reserved.loose", shape: "word", rejection: "loose", status: "open", note: "n", site: "p.md#site", accept: [], reject: [] },
        { id: "overlay.ovam.th", shape: "word", cite: { anchor: "o.md#o", quote: "q" }, status: "allowed", accept: [], reject: [] },
      ],
    },
    {
      file: "src/grammar/two.ts",
      constructions: [
        { id: "own", shape: "word", cite: { anchor: "p.md#y", quote: "q" }, status: "open", note: "n", accept: [], reject: [] },
        { id: "reserved.own", shape: "word", rejection: "own", cite: { anchor: "p.md#own", quote: "q" }, status: "open", note: "n", accept: [], reject: [] },
      ],
    },
  ] as unknown as GrammarFile[];

  it("places each entry on its row, skipping a field the row holds, and picks a rejection's owner", () => {
    const { edits, unplaced } = planMove(files, {
      constructions: new Map([
        ["word.ending.l", { anchor: "phonology.md#word-edges", summary: "concrete" }],
        ["written", { anchor: "p.md#x", summary: "kept" }],
        ["plain", { anchor: "q.md#z", summary: "plain one", reader: "read so" }],
        ["missing", { anchor: "p.md#x", summary: "m" }],
      ]),
      overlayReaders: new Map([["overlay.ovam.th", "purpose"]]),
      rejections: {
        shared: { anchor: "p.md#shared", summary: "the first cite wins" },
        own: { anchor: "p.md#own", summary: "the own id wins" },
        loose: { anchor: "p.md#site", summary: "sits there" },
        nowhere: { anchor: "p.md#n", summary: "no carrier" },
      },
    });
    const one = edits.get("src/grammar/one.ts")!;
    const of = (id: string): RowEdit | undefined => [...one, ...(edits.get("src/grammar/two.ts") ?? [])].find((e) => e.id === id);
    assert.deepEqual(of("word.ending.l")?.head, [["summary", "concrete"]]);
    assert.equal(of("written"), undefined);
    assert.deepEqual(of("plain")?.head, [
      ["summary", "plain one"],
      ["reader", "read so"],
      ["taughtAt", "q.md#z"],
    ]);
    assert.deepEqual(of("overlay.ovam.th")?.head, [["reader", "purpose"]]);
    assert.deepEqual(of("reserved.shared")?.tail, [["message", "the first cite wins"]]);
    assert.equal(of("rule"), undefined);
    assert.deepEqual(of("own")?.tail, [
      ["message", "the own id wins"],
      ["messageAt", "p.md#own"],
    ]);
    assert.deepEqual(of("reserved.loose")?.tail, [["message", "sits there"]]);
    assert.deepEqual(unplaced, ["missing: no row and no set row has it as a member", "nowhere: no row carries this rejection id"]);
  });

  it("puts a member's entry into memberEntries on its set row, taughtAt only off the set row's site", () => {
    const set = [
      {
        file: "src/grammar/set.ts",
        constructions: [
          { id: "join.series", shape: "word", slots: [{ set: "parser.JOIN_SERIES" }], eachMember: true, cite: { anchor: "j.md#a", quote: "q" }, status: "allowed", accept: [], reject: [] },
        ],
      },
    ] as unknown as GrammarFile[];
    const { edits, unplaced } = planMove(set, {
      constructions: new Map([
        ["join.series.a", { anchor: "j.md#a", summary: "and" }],
        ["join.series.o", { anchor: "j.md#o", summary: "rank", reader: "r" }],
      ]),
      overlayReaders: new Map(),
      rejections: {},
    });
    assert.deepEqual(unplaced, []);
    assert.deepEqual(edits.get("src/grammar/set.ts")![0]!.head, [["memberEntries", { a: { summary: "and" }, o: { summary: "rank", taughtAt: "j.md#o", reader: "r" } }]]);
  });

  it("counts the entries the rows carry and names each difference", () => {
    const result = compareRegistries(
      { constructions: new Map([["a", { anchor: "p.md#a", summary: "s" }], ["b", { anchor: "p.md#b", summary: "t" }]]), rejections: { r: { anchor: "p.md#r", summary: "m" } } },
      { constructions: new Map([["a", { anchor: "p.md#a", summary: "s", reader: "x" }], ["c", { anchor: "p.md#c", summary: "u" }]]), rejections: { r: { anchor: "p.md#r", summary: "m" } } },
    );
    assert.equal(result.total, 3);
    assert.equal(result.carried, 2);
    assert.deepEqual(result.differences, [
      'construction a reader: file undefined, rows "x"',
      "construction b: no row carries it",
      "construction c: the rows carry it, the file does not",
    ]);
  });
});
