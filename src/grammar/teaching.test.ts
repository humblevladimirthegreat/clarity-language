import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { loadDefaultTables } from "../parse/default-tables.js";
import { pageSections } from "../lint/learning-order.js";
import { checkGrammarFiles } from "./check.js";
import { adoptableExamples, citedExamples, markableWitnesses, sectionExamples, standsIn, teachingGaps, teachingProblems, type SectionsOf } from "./teaching.js";
import type { ConstructionRow } from "./types.js";

const tables = loadDefaultTables();

const page = (example: string) =>
  ["# Fixture", "", "## Ends {#ends}", "", "A sentence *ends* in a period, as `zazozon` shows.", "", `> \`${example}\``, ">", '> "The cat sleeps."', "", "## Other", "", "Nothing here.", ""].join("\n");
const sectionsFrom = (markdown: string): SectionsOf => (name) => (name === "fixture.md" ? { ...pageSections(name, markdown), markdown } : undefined);

const row: ConstructionRow = {
  id: "sentenceEndMark",
  shape: "word",
  status: "allowed",
  cite: { anchor: "fixture.md#ends", quote: "A sentence *ends* in a period, as `zazozon` shows." },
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

  it("fails a quoting allowed row with no teaching witness in its section, unless a noTeaching reason names that anchor", () => {
    const check = (r: ConstructionRow) =>
      checkGrammarFiles([{ file: "src/grammar/fixture.ts", constructions: [r] }], { tables, readPage: (p) => (p === "fixture.md" ? page("zazozon vowurol.") : undefined), teachingPage: (p) => p === "fixture.md" }).findings;
    const plain: ConstructionRow = { ...row, accept: ["zazozon vowurol.", "zugedal gan."] };
    assert.deepEqual(check(plain).map((f) => [f.row, f.kind, /quotes fixture\.md#ends/.test(f.message)]), [["sentenceEndMark", "teach", true]]);
    assert.deepEqual(check({ ...plain, noTeaching: { "fixture.md#ends": "states only where the period goes" } }), []);
    const onNote = checkGrammarFiles([{ file: "src/grammar/fixture.ts", constructions: [plain] }], { tables, readPage: (p) => (p === "fixture.md" ? page("zazozon vowurol.") : undefined), });
    assert.deepEqual(onNote.findings, []);
  });

  it("stands as a bounded run of an example, or as a whole example without its final period", () => {
    assert.ok(standsIn("zazozon vowurol.", ["bla zazozon vowurol. zugedal."]));
    assert.ok(standsIn("zazozon  vowurol.", ["zazozon vowurol"]));
    assert.ok(!standsIn("zazozon vowurol.", ["zazozon vowurol vowurol."]));
    assert.ok(!standsIn("zazozon vowurol.", ["xzazozon vowurol."]));
  });

  it("collects a section's examples once per sectionsOf result, and anew for changed Markdown", () => {
    const once = (markdown: string): SectionsOf => {
      const sections = { ...pageSections("fixture.md", markdown), markdown };
      return (name) => (name === "fixture.md" ? sections : undefined);
    };
    const first = once(page("zazozon vowurol."));
    const [a] = citedExamples(row.cite, first);
    const [b] = citedExamples(row.cite, first);
    assert.deepEqual(a!.examples, ["zazozon vowurol.", "zazozon", "zazozon vowurol."]);
    assert.equal(b!.examples, a!.examples);
    assert.deepEqual(citedExamples(row.cite, once(page("zugedal gan.")))[0]!.examples, ["zugedal gan.", "zazozon", "zugedal gan."]);
  });

  it("marks the plain witnesses the cited section shows, and reports a quoted section with no teaching witness", () => {
    const shown = sectionsFrom(page("zugedal gan."));
    assert.deepEqual(markableWitnesses(row, shown), ["zugedal gan."]);
    assert.deepEqual(teachingGaps([row], shown), [{ row: "sentenceEndMark", anchor: "fixture.md#ends", page: "fixture.md", quote: "A sentence *ends* in a period, as `zazozon` shows." }]);
    assert.deepEqual(teachingGaps([row], sectionsFrom(page("zazozon vowurol."))), []);
  });

  it("skips a quoted cite with a noTeaching reason, and fails the reason on a row that is not allowed or for an anchor the row does not quote", () => {
    const reasoned = { ...row, noTeaching: { "fixture.md#ends": "states only where the period goes" } };
    assert.deepEqual(teachingGaps([reasoned], sectionsFrom(page("zugedal gan."))), []);
    assert.equal(teachingGaps([{ ...row, noTeaching: { "fixture.md#other": "elsewhere" } }], sectionsFrom(page("zugedal gan."))).length, 1);
    assert.match(teachingProblems({ ...reasoned, status: "unruled" }, sectionsFrom(page("zazozon vowurol.")))[0]!, /noTeaching/);
    assert.match(teachingProblems({ ...row, noTeaching: { "fixture.md#other": "elsewhere" } }, sectionsFrom(page("zazozon vowurol.")))[0]!, /fixture\.md#other, which no quoted cite/);
  });

  it("adopts the first example of more than one word whose parse uses the row, one per section with a gap", () => {
    const plain = { ...row, accept: ["zugedal gan."] };
    const uses = (text: string) => (text === "zazozon vowurol." ? ["sentenceEndMark"] : text === "zazozon" ? ["sentenceEndMark"] : ["other"]);
    assert.deepEqual(adoptableExamples(plain, [plain], sectionsFrom(page("zazozon vowurol.")), uses), ["zazozon vowurol."]);
    assert.deepEqual(adoptableExamples(plain, [plain], sectionsFrom(page("zodozel vowurol.")), uses), []);
  });
});

describe("a fragment tag", () => {
  it("leaves a section's examples as the untagged page's", () => {
    assert.deepEqual(sectionExamples("Say `zazozon`{data-form=a.b} now."), sectionExamples("Say `zazozon` now."));
  });
});
