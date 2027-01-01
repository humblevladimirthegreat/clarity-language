import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { loadDefaultTables } from "../parse/default-tables.js";
import { checkGrammarFiles } from "./check.js";
import { CONSTRUCTIONS, constructionRegistry, constructionRegistryOf, registryOf } from "./registry.js";
import type { ConstructionRow, GrammarFile, WordRule } from "./types.js";
import { ab } from "../ageben-marks.js";

const tables = loadDefaultTables();

const PAGE = ["# Fixture", "", "## Ends {#ends}", "", "A sentence ends in a period.", "", "## Taught {#taught}", "", "Taught here.", ""].join("\n");
const readPage = (page: string) => (page === "fixture.md" ? PAGE : undefined);

const row = (fields: Partial<ConstructionRow> = {}): ConstructionRow => ({
  id: "fixture.row",
  shape: "word",
  status: "allowed",
  cite: { anchor: "fixture.md#ends", quote: "A sentence ends in a period." },
  accept: [],
  reject: [],
  ...fields,
});
const rule = (fields: Partial<WordRule> = {}): WordRule => ({ id: "fixture.rule", feature: "fixture", rejection: "sentenceEndMark", cite: { anchor: "fixture.md#ends", quote: "A sentence ends in a period." }, accept: [], reject: [], ...fields });
const setRow = (fields: Partial<ConstructionRow> = {}): ConstructionRow => row({ id: "fixture.turn", slots: [{ roles: ["act"], set: "closed.turn" }], eachMember: true, ...fields });

const file = (constructions: ConstructionRow[], wordRules: WordRule[] = [], name = "src/grammar/fixture.ts"): GrammarFile => ({ file: name, constructions, wordRules });
const findings = (...files: GrammarFile[]) => checkGrammarFiles(files, { tables, readPage }).findings.map((f) => `${f.row} [${f.kind}] ${f.message}`);

describe("registry fields", () => {
  it("summary: a row with one is a construction id at its first cite's anchor; a row without is none", () => {
    const { constructions } = registryOf([file([row({ summary: "a fixture line" }), row({ id: "fixture.bare" })])]);
    assert.deepEqual([...constructions], [["fixture.row", { anchor: "fixture.md#ends", summary: "a fixture line" }]]);
  });

  it("taughtAt: the entry's anchor in place of the first cite's", () => {
    const { constructions } = registryOf([file([row({ summary: "a fixture line", taughtAt: "fixture.md#taught" })])]);
    assert.deepEqual(constructions.get("fixture.row"), { anchor: "fixture.md#taught", summary: "a fixture line" });
  });

  it("reader: the entry's reader note", () => {
    const { constructions } = registryOf([file([row({ summary: "a fixture line", reader: "`z-X` reads so." })])]);
    assert.deepEqual(constructions.get("fixture.row"), { anchor: "fixture.md#ends", summary: "a fixture line", reader: "`z-X` reads so." });
  });

  it("message: the entry of the rejection id the row carries, its rejection else its id", () => {
    const { rejections } = registryOf([file([row({ rejection: "polarOrder", message: "one polar word" }), row({ id: "toneStack", message: "a stack" })])]);
    assert.deepEqual(rejections, { polarOrder: { anchor: "fixture.md#ends", summary: "one polar word" }, toneStack: { anchor: "fixture.md#ends", summary: "a stack" } });
  });

  it("messageAt: the rejection's anchor in place of the first cite's", () => {
    const { rejections } = registryOf([file([row({ rejection: "polarOrder", message: "one polar word", messageAt: "fixture.md#taught" })])]);
    assert.deepEqual(rejections, { polarOrder: { anchor: "fixture.md#taught", summary: "one polar word" } });
  });

  it("message and messageAt on a word rule", () => {
    const { rejections } = registryOf([file([], [rule({ message: "ends in a period", messageAt: "fixture.md#taught" })])]);
    assert.deepEqual(rejections, { sentenceEndMark: { anchor: "fixture.md#taught", summary: "ends in a period" } });
  });

  it("unruledMessages: the entry of a rejection id no row carries, at its messageAt", () => {
    const { rejections } = registryOf([{ file: "src/grammar/fixture.ts", unruledMessages: [{ id: "pointerOtherState", message: "no other vowel", messageAt: "fixture.md#taught" }] }]);
    assert.deepEqual(rejections, { pointerOtherState: { anchor: "fixture.md#taught", summary: "no other vowel" } });
  });

  it("memberEntries: an entry per member row, under its id (a memberId template too), with taughtAt and reader", () => {
    const entries = { statement: { summary: "the statement word" }, command: { summary: "the command word", taughtAt: "fixture.md#taught", reader: "`y-COMMAND`." } };
    const plain = registryOf([file([setRow({ memberEntries: entries })])]).constructions;
    assert.deepEqual([...plain], [
      ["fixture.turn.statement", { anchor: "fixture.md#ends", summary: "the statement word" }],
      ["fixture.turn.command", { anchor: "fixture.md#taught", summary: "the command word", reader: "`y-COMMAND`." }],
    ]);
    const templated = registryOf([file([setRow({ memberId: "turn.{member}.y", memberEntries: entries })])]).constructions;
    assert.deepEqual([...templated.keys()], ["turn.statement.y", "turn.command.y"]);
  });

  it("an overlay row's reader goes on its overlay entry, which takes its anchor and summary from the inventory row", () => {
    const files = [file([row({ id: "overlay.soThat.stance", reader: "the speaker's aim" })])];
    assert.equal(registryOf(files).constructions.size, 0);
    const overlays = [{ job: "soThat", senseForm: ab("ovam"), role: "stance", anchor: "dependents.md#hinges", kind: "clause_hinge", gloss: "so-that" }];
    assert.deepEqual(constructionRegistryOf(files, overlays).get("overlay.soThat.stance"), { anchor: "dependents.md#hinges", summary: "clause_hinge overlay so-that", reader: "the speaker's aim" });
  });

  it("the registry of the grammar files holds the rows' entries and one per overlay", () => {
    const registry = constructionRegistry([{ job: "soThat", senseForm: ab("ovam"), role: "adjective", anchor: "more-hinges.md#time-hinge-on-noun", kind: "clause_hinge", gloss: "so-that" }]);
    assert.equal(registry.size, CONSTRUCTIONS.size + 1);
  });
});

describe("registry field check", () => {
  it("passes every field where it holds", () => {
    const rows = [
      row({ summary: "a fixture line", taughtAt: "fixture.md#taught", reader: "a note", rejection: "polarOrder", message: "one polar word", messageAt: "fixture.md#taught" }),
      setRow({ memberEntries: { statement: { summary: "the statement word", taughtAt: "fixture.md#taught", reader: "a note" } } }),
      row({ id: "overlay.soThat.stance", reader: "the speaker's aim" }),
    ];
    assert.deepEqual(findings(file(rows, [rule({ message: "ends in a period", messageAt: "fixture.md#taught" })])), []);
  });

  it("fails two rows that carry a message for one rejection id, across files", () => {
    const a = file([row({ rejection: "polarOrder", message: "one" })], [], "src/grammar/a.ts");
    const b = file([], [rule({ rejection: "polarOrder", message: "two" })], "src/grammar/b.ts");
    assert.deepEqual(findings(a, b), ["fixture.rule [registry] the message of rejection id polarOrder is given twice: src/grammar/a.ts fixture.row gives it first"]);
  });

  it("passes an unruledMessages entry no row carries, and fails one a row carries or whose messageAt names no section", () => {
    const at = (id: string, messageAt = "fixture.md#taught"): GrammarFile => ({ file: "src/grammar/u.ts", unruledMessages: [{ id, message: "a line", messageAt }] });
    assert.deepEqual(findings(file([row()]), at("pointerOtherState")), []);
    assert.deepEqual(findings(file([row({ rejection: "pointerOtherState" })]), at("pointerOtherState")), [
      "pointerOtherState [registry] src/grammar/fixture.ts fixture.row carries rejection id pointerOtherState: its message goes on that row, not in unruledMessages",
    ]);
    assert.deepEqual(findings(at("pointerOtherState", "fixture.md#nowhere")), ["pointerOtherState [registry] messageAt fixture.md#nowhere: no such anchor on fixture.md"]);
  });

  it("fails two rows that give one construction id a summary", () => {
    const rows = [setRow({ memberEntries: { statement: { summary: "one" } } }), row({ id: "fixture.turn.statement", summary: "two" })];
    assert.deepEqual(findings(file(rows)), ["fixture.turn.statement [registry] the summary of construction id fixture.turn.statement is given twice: src/grammar/fixture.ts fixture.turn.statement gives it first"]);
  });

  it("fails a reader or a taughtAt with no summary", () => {
    assert.deepEqual(findings(file([row({ reader: "a note" })])), ["fixture.row [registry] reader goes with a summary"]);
    assert.deepEqual(findings(file([row({ taughtAt: "fixture.md#taught" })])), ["fixture.row [registry] taughtAt goes with a summary"]);
  });

  it("fails a summary on an overlay row", () => {
    assert.deepEqual(findings(file([row({ id: "overlay.soThat.stance", summary: "a line" })])), ["overlay.soThat.stance [registry] an overlay row takes no summary: its summary is its inventory row's"]);
  });

  it("fails a messageAt with no message, on a construction row and a word rule", () => {
    assert.deepEqual(findings(file([row({ messageAt: "fixture.md#taught" })], [rule({ messageAt: "fixture.md#taught" })])), [
      "fixture.rule [registry] messageAt goes with a message",
      "fixture.row [registry] messageAt goes with a message",
    ]);
  });

  it("fails a memberEntries key that is no member of the row's set, or on a row with no set", () => {
    assert.deepEqual(findings(file([setRow({ memberEntries: { yam: { summary: "x" } } })])), ["fixture.turn [registry] memberEntries yam is no member of the row's set closed.turn"]);
    assert.deepEqual(findings(file([row({ memberEntries: { [ab("yal")]: { summary: "x" } } })])), [ab("fixture.row [registry] memberEntries yal is no member of the row's set (it has no eachMember set)", "yal")]);
  });

  it("fails a taughtAt or a messageAt that names no section", () => {
    const rows = [
      row({ summary: "a line", taughtAt: "fixture.md#gone" }),
      row({ id: "fixture.two", rejection: "polarOrder", message: "one", messageAt: "nowhere.md#gone" }),
      setRow({ memberEntries: { statement: { summary: "x", taughtAt: "fixture.md#gone" } } }),
    ];
    assert.deepEqual(findings(file(rows)), [
      "fixture.two [registry] messageAt nowhere.md#gone: no page nowhere.md",
      "fixture.row [registry] taughtAt fixture.md#gone: no such anchor on fixture.md",
      "fixture.turn [registry] memberEntries statement taughtAt fixture.md#gone: no such anchor on fixture.md",
    ]);
  });

  it("fails an entry with no anchor: no taughtAt or messageAt, and a row that sits nowhere", () => {
    const open = row({ status: "open", note: "no reading yet", rejection: "polarOrder", noSpelling: true, summary: "a line", message: "one" });
    delete open.cite;
    assert.deepEqual(findings(file([open])), [
      "fixture.row [registry] a message needs messageAt where the row has no cite",
      "fixture.row [registry] a summary needs taughtAt where the row has no cite",
    ]);
  });
});
