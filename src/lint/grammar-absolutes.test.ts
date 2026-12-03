/** Tests for src/lint/grammar-absolutes.ts on a fixture page and fixture rows. */

import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { ConstructionRow, GrammarFile } from "../grammar/types.ts";
import { grammarAbsolutes, rowCites } from "./grammar-absolutes.ts";

const PAGE = [
  "---",
  "band: intermediate",
  "---",
  "",
  "# Fixture {#fixture}",
  "",
  "### Ends {#ends}",
  "<!-- Agent summary: a sentence never ends in a comma. -->",
  "A sentence always ends in a period. It never ends in `x. no` a comma.",
  "Every clause has a verb.",
  "",
  "> `zalazun vezuvel.` is always fine.",
  "",
  "| never | in a table |",
  "",
  "```",
  "never in a fence",
  "```",
  "",
  "### Uncited {#uncited}",
  "",
  "A word is never empty.",
].join("\n");

const row = (over: Partial<ConstructionRow>): ConstructionRow => ({ id: "r", shape: "word", status: "allowed", accept: [], reject: [], ...over });

const FILES: GrammarFile[] = [
  {
    file: "src/grammar/fixture.ts",
    constructions: [
      row({ id: "ends", accept: ["zalazun vezuvel."], cite: { anchor: "fixture.md#ends", quote: "always ends in a period" } }),
      row({ id: "bare", cite: { anchor: "fixture.md#ends", quote: "It never ends in" } }),
    ],
  },
];

describe("grammar-absolutes", () => {
  const found = grammarAbsolutes("fixture.md", PAGE, rowCites(FILES));

  it("reads prose sentences only, in cited sections only", () => {
    assert.deepEqual(
      found.map((f) => f.sentence),
      ["A sentence always ends in a period.", "It never ends in `x. no` a comma.", "Every clause has a verb."],
    );
  });

  it("finds absolutes outside inline code", () => {
    assert.deepEqual(found.map((f) => f.words), [["always"], ["never"], ["every"]]);
  });

  it("tells a backed sentence from one only a row with nothing to run quotes, and an unquoted one", () => {
    assert.deepEqual(found.map((f) => f.verdict), ["backed", "quotedOnly", "unquoted"]);
    assert.deepEqual(found[0]!.rows, ["ends (witness)"]);
    assert.equal(found[0]!.line, 9);
  });

  it("gives a rejection row and a closed row their backing", () => {
    const cites = rowCites([{ file: "f.ts", constructions: [row({ id: "no", rejection: "holderTwice", status: "closed", decision: "x", cite: { anchor: "fixture.md#ends" } } as Partial<ConstructionRow>)] }]);
    assert.deepEqual(cites[0]!.backing, ["rejection", "closed"]);
  });
});
