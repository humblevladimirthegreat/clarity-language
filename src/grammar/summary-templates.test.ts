/** Tests for src/grammar/summary-templates.ts: the sentence each template writes from a row's fields, and the field it names as missing where it has no words for the row. */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { stripFormTags } from "../forms/form-tag.js";
import { onEnding } from "../forms/word-endings.js";
import { ENDING } from "./jobs.generated.js";
import { renderedSummaries, summaryTextProblems } from "./summary-text.js";
import { templateProblem, templateSay, templateText } from "./summary-templates.js";
import type { ConstructionRow, GrammarFile, Slot } from "./types.js";
import type { FamilyRow } from "./solver-types.js";
import { ab } from "../ageben-marks.js";

const row = (over: Partial<ConstructionRow>): ConstructionRow => ({ id: "surprise", shape: "word", status: "allowed", accept: [], reject: [], ...over });
const inventory = { "overlay.mirative": [{ member: ab("emel"), form: ab("themel"), english: "wow" }, { member: ab("emem"), form: ab("themem"), english: "it turns out" }] };
const slots: ConstructionRow["slots"] = [{ roles: ["stance"], set: "overlay.mirative" }];
const families = [{ family: "stance", forms: [{ key: "k", reach: "clause", anchor: "" }, { key: "one", reach: "adjective", anchor: "" }], traits: { reach: "clause", order: "text", layer: "claim", owner: "view" } }] as unknown as FamilyRow[];
const write = (kind: Parameters<typeof templateText>[0], over: Partial<ConstructionRow>) => stripFormTags(templateText(kind, { row: row(over), file: {}, families, inventory }));

describe("each template", () => {
  it("says what may follow in /b/, and names every kind the word refuses", () => {
    assert.equal(write("hosted", { slots, hosted: [] }), ab("Nothing goes in `/b/` right after `themel` or `themem`: a noun, a name, an offset from now or a date there = not a sentence."));
    assert.equal(write("hosted", { slots, hosted: ["date"] }), ab("Only a date goes in `/b/` right after `themel` or `themem`: a noun, a name or an offset from now there = not a sentence."));
    assert.equal(write("hosted", { slots: [{ roles: ["stance"], family: ["number"] }], hosted: ["source", "offset", "date"] }), "Only a source, an offset from now or a date goes in `/b/` right after a `/th/` number.");
  });

  it("turns a rejected list round, for endings and for letters", () => {
    assert.equal(templateText("endings", { row: row({ endings: ["concrete", "abstract"] }), file: {}, families, inventory }), `Ends in \`${onEnding("-", ENDING.concrete)}\`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} or \`${onEnding("-", ENDING.abstract)}\`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}.`);
    assert.equal(write("endings", { slots: [{ endings: ["named"] }], slotsList: "rejected" }), ab("Never ends in `-n`.", "-n"));
    assert.equal(write("endings", { slots: [{ endings: ["named", "nameInstance", "standInLocked", "standInOpen", "standInNamed", "standInBack"] }], slotsList: "rejected" }), ab("Ends only in `-l`, `-m` or `-r`.", "-l", "-m", "-r"));
    assert.equal(write("letters", { seats: ["adjective", "object"] }), "Goes under `/ɡ/` or `/d/`.");
    assert.equal(write("letters", { seats: ["adjective", "object"], message: "no" }), "Goes only under `/ɡ/` or `/d/`.", "a row that raises a rejection refuses every other letter");
    assert.equal(write("endings", { endings: ["concrete"], message: "no" }), ab("Ends only in `-l`.", "-l"));
    assert.equal(write("letters", { slots: [{ roles: ["verb"] }], slotsList: "rejected" }), "Never goes under `/v/`.");
  });

  it("gives each word its English", () => {
    assert.equal(write("members", { slots }), ab("`themel` = *wow*; `themem` = *it turns out*."));
  });

  it("names the words a list refuses, the ones that differ in their join vowel together", () => {
    const join = (root: string): Slot => ({ set: "parser.JOIN_SERIES", root, roles: ["verb"], endings: ["resume"] });
    assert.equal(write("slots", { slots: [join("everythingBut"), join("equalRank")], slotsList: "rejected" }), ab("There is no `/v/` join word with the vowel `ua` or `oe` in `-r`.", "-r"));
    assert.equal(write("slots", { slots: [{ endings: ["abstract"], tagVowels: 2, plural: true }], slotsList: "rejected" }), ab("A tag pair in `-m` never takes `-x`.", "-m"));
  });

  it("says what a word needs or refuses beside it, or in its scope", () => {
    const call: Slot = { roles: ["act"], endings: ["named"] };
    const degree: Slot[] = [{ roles: ["nextDescriber"] }];
    const partner = { side: "after", adjacent: true, slot: call } as const;
    assert.equal(write("partner", { message: "no", slots: degree, partner: { ...partner, need: "forbidden" } }), ab("A `/y/` word in `-n` never goes right after a `/w/` word.", "-n"));
    assert.equal(write("partner", { message: "no", slots: degree, partner: { ...partner, need: "required" } }), ab("A `/w/` word needs a `/y/` word in `-n` right after it.", "-n"));
    assert.equal(write("partner", { slots: degree, partner: { ...partner, need: "required" } }), ab("A `/w/` word may have a `/y/` word in `-n` right after it.", "-n"), "a row that rejects nothing only allows the pair");
    assert.equal(write("partner", { message: "no", slots, partner: { side: "both", adjacent: false, scope: "clause", need: "forbidden", slot: { set: "parser.LIVE_CHANNELS" } } }), ab("`themel` or `themem` never shares a clause with a LIVE channel."));
    assert.equal(write("partner", { message: "no", at: ["afterListJoin"], slots: [{ roles: ["adjective"], plural: true }], partner: { side: "before", adjacent: true, need: "forbidden", slot: { set: "parser.KIND_SERIES" } } }), "A join word with the vowel `ua` or `ue` never goes right before a `/ɡ/` word with `-x`.");
  });

  it("says where a word stands, how many a scope holds, and how far it reaches", () => {
    const hook: Slot[] = [{ kind: "hook", job: ["clause"], notEndings: ["resume"] }];
    assert.equal(write("at", { message: "no", slots: hook, at: ["beforeJoin", "clauseEnd"] }), ab("An in-clause hook in any ending but `-r` never stands right before a clause join or last in a clause.", "-r"));
    assert.equal(write("at", { message: "no", slots: [{ kind: "hook", job: ["discourse"], endings: ["named"] }], at: ["leftEdge", "afterLinker"] }), ab("A discourse hook in `-n` never stands at the front of a sentence or right after a linker.", "-n"), "the front of a sentence with no act word too");
    assert.equal(write("count", { count: { slot: { roles: ["object"] }, max: 1, scope: "clause" } }), "A clause holds at most one `/d/` word.");
    assert.equal(write("count", { count: { slot: {}, max: 1, key: "perWordRole", scope: "island" } }), "An island holds at most one word for each role letter.");
    assert.equal(write("count", { count: { slot: {}, min: 1, key: "distinctRoles", scope: "island" } }), "An island fills at least one role.");
    const reads = { class: "frame:stance", family: "stance" } as const;
    assert.equal(write("reach", { reads: { ...reads, classKey: "k" } }), "Covers its whole clause; next to another word that covers as much, the earlier covers the later.");
    assert.equal(write("reach", { reads: { ...reads, classKey: "one" } }), "Covers only the phrase it goes with.");
  });
});

describe("a row a template cannot carry", () => {
  const lacks = (kind: Parameters<typeof templateText>[0], over: Partial<ConstructionRow>, what: RegExp) => assert.match(templateProblem(kind, row(over)) ?? "nothing", what);

  it("names the field the row lacks, or the one with no words", () => {
    lacks("hosted", { slots }, /^`hosted`$/);
    lacks("members", { slots: [{ ...slots[0]!, endings: ["abstract"] }] }, /the slot field `endings`/);
    lacks("slots", { slots: [{ set: "parser.JOIN_SERIES", horizon: true }], slotsList: "rejected" }, /the slot field `horizon`/);
    lacks("partner", { message: "no", slots, partner: { side: "after", adjacent: true, need: "required", slot: {} } }, /says which word it is/);
    lacks("at", { slots, at: ["hosted"] }, /the position `hosted`/);
    lacks("count", { predicate: "isSomething", count: { slot: {}, max: 1, scope: "clause" } }, /the check `predicate` runs/);
    assert.throws(() => write("endings", {}), /the `endings` template needs `endings`/);
  });

  it("says nothing false of a rule whose word or direction no field gives", () => {
    lacks("letters", { slots: [{ roles: ["verb"] }] }, /`slotsList`/);
    lacks("letters", { slots: [{ roles: ["adverb"] }], slotsList: "rejected", rejection: "pluralOnPos" }, /one case of `pluralOnPos`/);
    lacks("slots", { slots: [{ roles: ["act"], endings: ["abstract"], plural: true }], slotsList: "rejected" }, /no field says which/);
  });

  it("does not order a remark or a ground, which commute with each other", () => {
    const remark = families.map((f) => ({ ...f, traits: { ...f.traits, layer: "remark" as const } }));
    assert.throws(() => templateText("reach", { row: row({ reads: { class: "frame:stance", family: "stance", classKey: "k" } }), file: {}, families: remark, inventory }), /the order of a `remark`/);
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
