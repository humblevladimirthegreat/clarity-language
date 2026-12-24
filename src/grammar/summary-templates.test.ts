/** Tests for src/grammar/summary-templates.ts: the sentence each template writes from a row's fields, and the field it names as missing where it has no words for the row. */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { renderedSummaries, summaryTextProblems } from "./summary-text.js";
import { templateProblem, templateSay, templateText } from "./summary-templates.js";
import type { ConstructionRow, GrammarFile } from "./types.js";

const row = (over: Partial<ConstructionRow>): ConstructionRow => ({ id: "surprise", shape: "word", status: "allowed", accept: [], reject: [], ...over });
const inventory = { "overlay.mirative": [{ member: "emel", form: "themel", english: "wow" }, { member: "emem", form: "themem", english: "it turns out" }] };
const slots: ConstructionRow["slots"] = [{ roles: ["stance"], set: "overlay.mirative" }];
const write = (kind: Parameters<typeof templateText>[0], over: Partial<ConstructionRow>) => templateText(kind, { row: row(over), file: {}, inventory });

describe("each template", () => {
  it("says what may follow in /b/, and names every kind the word refuses", () => {
    assert.equal(write("hosted", { slots, hosted: [] }), "Nothing goes in `/b/` right after `themel` or `themem`: a noun, a name, an offset from now or a date there = not a sentence.");
    assert.equal(write("hosted", { slots, hosted: ["date"] }), "Only a date goes in `/b/` right after `themel` or `themem`: a noun, a name or an offset from now there = not a sentence.");
    assert.equal(write("hosted", { slots, hosted: ["source", "offset", "date"] }), "Only a source, an offset from now or a date goes in `/b/` right after `themel` or `themem`.");
  });

  it("turns a rejected list round, for endings and for letters", () => {
    assert.equal(write("endings", { endings: ["concrete", "abstract"] }), "Ends in `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} or `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}.");
    assert.match(write("endings", { slots: [{ endings: ["named"] }], slotsList: "rejected" }), /^Never ends in `-n`/);
    assert.equal(write("letters", { seats: ["subject", "object"] }), "Goes under `/z/` or `/d/`.");
    assert.equal(write("letters", { slots: [{ roles: ["verb"] }], slotsList: "rejected" }), "Never goes under `/v/`.");
  });

  it("gives each word its English, and counts the words of a letter", () => {
    assert.equal(write("members", { slots }), "`themel` = *wow*; `themem` = *it turns out*.");
    assert.equal(write("count", { count: { slot: { roles: ["object"] }, max: 1, scope: "clause" } }), "At most one `/d/` word in a clause.");
  });
});

describe("a row a template cannot carry", () => {
  it("names the missing field, so no condition goes unsaid", () => {
    assert.equal(templateProblem("hosted", row({ slots })), "`hosted`");
    assert.equal(templateProblem("hosted", row({ slots: [{ ...slots[0]!, endings: ["abstract"] }], hosted: [] })), "words for the slot field `endings`");
    assert.match(templateProblem("count", row({ count: { slot: { roles: ["object"] }, max: 1, key: "perLetter", scope: "clause" } }))!, /no key/);
    assert.throws(() => write("endings", {}), /the `endings` template needs/);
  });
});

describe("a section with a template's sentence", () => {
  const AT = "fixture.md#ends";
  const files: GrammarFile[] = [{ file: "src/grammar/a.ts", constructions: [row({ slots, hosted: [], agentText: [{ anchor: AT, template: "hosted" }] })], summaries: { texts: [], order: [{ anchor: AT, order: ["surprise"] }] } }];
  const stage = new Set(["fixture.md"]);

  it("renders it under the row's name, and the check fails one whose field is missing", () => {
    assert.deepEqual(summaryTextProblems(files, templateProblem, stage), []);
    assert.match(renderedSummaries("fixture.md", files, templateSay(files, inventory), stage)!.get("ends")!, /^<!-- Agent summary: Nothing goes in/);
    const bare = [{ ...files[0]!, constructions: [row({ slots, agentText: [{ anchor: AT, template: "hosted" }] })] }];
    assert.deepEqual(summaryTextProblems(bare, templateProblem, stage).map((p) => p.message), [`${AT}: the \`hosted\` template needs \`hosted\``]);
  });
});
