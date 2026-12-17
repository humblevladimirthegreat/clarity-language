import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { loadDefaultTables } from "../parse/default-tables.js";
import { pageSections } from "../lint/learning-order.js";
import { checkGrammarFiles } from "./check.js";
import { markableWitnesses, standsIn, teachingGaps, type SectionsOf } from "./teaching.js";
import type { ConstructionRow } from "./types.js";

const tables = loadDefaultTables();

const page = (example: string) =>
  ["# Fixture", "", "## Ends {#ends}", "", "A sentence *ends* in a period, as `zazozon` shows.", "", `> \`${example}\``, ">", '> "The cat sleeps."', "", "## Other", "", "Nothing here.", ""].join("\n");
const sectionsFrom = (markdown: string): SectionsOf => (name) => (name === "fixture.md" ? { ...pageSections(name, markdown), markdown } : undefined);

const row: ConstructionRow = {
  id: "sentenceEndMark",
  shape: "word",
  status: "allowed",
  cite: { anchor: "fixture.md#ends", quote: "A sentence ends in a period" },
  accept: [{ text: "zazozon vowurol.", teach: true }, "zugedal gan."],
  reject: ["zazozon vowurol?"],
};

describe("teaching witnesses", () => {
  it("fails the row whose teaching witness a page edit takes out of its cited section", () => {
    const check = (markdown: string) =>
      checkGrammarFiles([{ file: "src/grammar/fixture.ts", constructions: [row] }], { tables, readPage: (p) => (p === "fixture.md" ? markdown : undefined) }).findings;
    assert.deepEqual(check(page("zazozon vowurol.")), []);
    assert.deepEqual(
      check(page("zugedal gan.")).map((f) => [f.row, f.kind]),
      [["sentenceEndMark", "teach"]],
    );
  });

  it("stands as a bounded run of an example, or as a whole example without its final period", () => {
    assert.ok(standsIn("zazozon vowurol.", ["bla zazozon vowurol. zugedal."]));
    assert.ok(standsIn("zazozon  vowurol.", ["zazozon vowurol"]));
    assert.ok(!standsIn("zazozon vowurol.", ["zazozon vowurol vowurol."]));
    assert.ok(!standsIn("zazozon vowurol.", ["xzazozon vowurol."]));
  });

  it("marks the plain witnesses the cited section shows, and reports a quoted section with no teaching witness", () => {
    const shown = sectionsFrom(page("zugedal gan."));
    assert.deepEqual(markableWitnesses(row, shown), ["zugedal gan."]);
    assert.deepEqual(teachingGaps([row], shown), [{ row: "sentenceEndMark", anchor: "fixture.md#ends", page: "fixture.md", quote: "A sentence ends in a period" }]);
    assert.deepEqual(teachingGaps([row], sectionsFrom(page("zazozon vowurol."))), []);
  });
});
