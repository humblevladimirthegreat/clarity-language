/** Tests for scripts/lib/grammar-rows-own-text.ts. */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { ConstructionRow, GrammarFile } from "../../src/grammar/types.js";
import { templateSay } from "../../src/grammar/summary-templates.js";
import { homePairs } from "./grammar-rows-own-text.ts";
import { ab } from "../../src/ageben-marks.js";

const row = (id: string, anchor: string, quote: string, over: Partial<ConstructionRow> = {}): ConstructionRow => ({ id, shape: "word", status: "allowed", accept: [], reject: [], cite: [{ anchor: `fixture.md#${anchor}`, quote }], ...over });

describe("grammar-rows --homes", () => {
  it("lays each owned sentence beside what its home gives, with the forms the home leaves out", () => {
    const noise = { kind: "noise", why: "advice" } as const;
    const files: GrammarFile[] = [
      {
        file: "f.ts",
        constructions: [row("a", "ends", "Put it", { choose: [{ anchor: "ends.md#ends", picks: [{ form: ab("`gan`"), when: "a mark" }] }] })],
        summaries: {
          texts: [
            { ...noise, anchor: "ends.md#ends", says: ab("A mark takes `gan`, not `zohel`."), name: "mark", about: "advice", home: "choose a" },
            { ...noise, anchor: "ends.md#ends", says: "See the table.", name: "table", about: "pointer", home: "drop" },
            { ...noise, anchor: "ends.md#ends", says: "A remark.", name: "rest", about: "remark" },
          ],
          order: [{ anchor: "ends.md#ends", order: ["noise#mark", "noise#table", "noise#rest"] }],
        },
      },
    ];
    const at = { anchor: "ends.md#ends" };
    assert.deepEqual(homePairs(files, templateSay(files, {})), [
      { ...at, about: "advice", home: "choose a", says: ab("A mark takes `gan`, not `zohel`."), gives: ab("A mark → `gan`."), leavesOut: [ab("zohel")] },
      { ...at, about: "pointer", home: "drop", says: "See the table.", leavesOut: [] },
    ]);
  });
});
