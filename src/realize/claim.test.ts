/**
 * The realizer on a verbless clause of one noun and its `/ɡ/` predicate (claim.ts): the noun and the predicate are one
 * package, as the parse gloss brackets them, whenever other words share the sentence or the clause is a dependent one
 * (predication.md#property-is-adj).
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { Preference } from "../grammar/types.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { readTurn } from "../round-trip/corpus.js";
import { project } from "./meaning.js";
import { realize } from "./realize.js";
import { preferRows, withPreferRows } from "./rows.js";

type PreferSlot = NonNullable<Preference["preferSlot"]>;

const tables = loadDefaultTables();

/** Each reading of a text realized: its spelling, or its gap's detail. */
function realized(text: string): string[] {
  return project(readTurn(text, tables), tables).map((view) => {
    const out = realize(view, tables);
    return "ageben" in out ? out.ageben : out.gap.detail;
  });
}

describe("realizer: a lone noun and its /ɡ/ predicate", () => {
  it("spells the bare clause and the package with words after it, as a dependent clause and as a universal's restriction", () => {
    const texts = [
      // The bare clause, after act words too, and a noun with its own /ɡ/ words (predication.md#property-is-adj).
      "zazozon guzemel.",
      "zodozel gonumul gelazem.",
      "yel zodozel gelazem.",
      // The package with words after it (predication.md#property-is-adj).
      "zazozon guzemel hwuzel.",
      "zodozel gonumul gelazem hwuzel.",
      "zazozon guzemel thahum blarl zalazun vowurol.",
      // The package as a dependent clause (dependents.md#dependent-clauses).
      "zalazun vowurol thahum blarl zazozon guzemel.",
      "zual gogozel vezuvel thewom thohem blarl zogozer guzemel.",
      // A universal's restriction package stays closed, the predicate after it (universals-domains.md).
      "zual gavulul gohamul.",
      "zuan gedozel gedozem.",
      "zual geyel gwozeduyol thewum blarl zeyer veduyol.",
      // A degree word that is the blank goes first, as a blank predicate (questions.md#fill-ask, digitless-exponents.md).
      "yel wrar gelazem zodozel.",
    ];
    for (const text of texts) assert.deepEqual(realized(text), [text], text);
  });
  it("writes a span hook on -n with no second end as one name over the whole clause (hooks.md#rather)", () => {
    // `NAME[[z-Azozon | g-tired] | taking-turns | g-sleepy]`; on -l the hook names nothing.
    for (const text of ["zazozon gadamul aon guzemel.", "zazozon gadamul aol guzemel."]) assert.deepEqual(realized(text), [text], text);
  });
  it("writes a tag after its noun's adjectives, in a role, a list and a hosted list (tag-pronouns.md#naming-with-a-tag)", () => {
    const texts = [
      "zodozel gelazem zwal vowurol.",
      "zodozel gelazem zwal zogozel zwol zal vowurol.",
      "zodozel zogozel zam zwal vowurol.",
      "zazozon hedam blurahal gelazem bwol blogozel bwel bal vowurol.",
      "zazozon hedam blurahal blwol bal vowurol.",
    ];
    for (const text of texts) assert.deepEqual(realized(text), [text], text);
  });
  it("writes a tag on an item of the list another word hosts: a /ɡ/ word, a hook on a noun, a likeness, a hinge, a stance word, and on the whole phrase it hosts (tag-pronouns.md#naming-with-a-tag)", () => {
    const texts = [
      "zohel gedam blurahal bwol blurahal bwel bal.",
      "zohel gedam blurahal blurahal bwel bal.",
      "zohel gedam blurahal bwol blurahal bwel bal vowurol.",
      "zodozel gorel blogozel bwol blohahal bal.",
      "zodozel om blahelan bwol blalazun bal vowurol.",
      "zazozon hewem blodozel bwol blogozel bal vowurol.",
      "zazozon vowurol thahum blodozel bwol blogozel bal.",
      // A lone landmark, and a whole hosted list.
      "zohel gorel blohahal bwol vowurol.",
      "zazozon gedam blodozel blogozel bal bwol vowurol.",
      "zazozon vowurol thahum blodozel bwol.",
      "zazozon vowurol hwuvum blalazun bwol.",
    ];
    for (const text of texts) assert.deepEqual(realized(text), [text], text);
  });
  it("writes a tag after its term's adjectives and before the hook pairs that describe the term (tag-pronouns.md#naming-with-a-tag)", () => {
    const texts = [
      "zazozon vezuyol bodozel bwol al blohahal.",
      "zazozon vezuyol bodozel gonumul bwol al blohahal.",
      "zazozon vowurol al blodozel bwal el blohahal.",
      "zazozon vezuyol bodozel bogozel bal bwal el blohahal.",
      "zazozon vowurol al blodozel blogozel bal bwal el blohahal.",
      // A tag after the pair names the pair's landmark.
      "zazozon vezuyol bodozel al blohahal bwol.",
      "zazozon vowurol al blodozel bwal el blohahal bwol.",
    ];
    for (const text of texts) assert.deepEqual(realized(text), [text], text);
  });
  it("writes a fraction predicate right after the subject, before a verb, and after a plain count predicate (measures-and-percent.md#fractions)", () => {
    const texts = ["zodozelx gragel oel grazal grugel vehohel.", "zodozelx gragel oel grazal grabal grugel.", "zodozel grabal grugel vehohel."];
    for (const text of texts) assert.deepEqual(realized(text), [text], text);
  });
});

/** The grammar's prefer rows with the `preferSlot` of each row in `slots` changed. */
function withSlots<T>(slots: Readonly<Record<string, PreferSlot>>, run: () => T): T {
  const rows = preferRows().map((row) => {
    const preferSlot = slots[row.id];
    return preferSlot !== undefined ? { ...row, prefer: { ...row.prefer, preferSlot } } : row;
  });
  return withPreferRows(rows, run);
}

describe("realizer: the body and opening positions its rows name (realizer.md#code)", () => {
  it("places the roles, the verb and the opening words where their rows put them", () => {
    assert.deepEqual(realized("zazozon vezuyol balazun."), ["zazozon vezuyol balazun."]);
    assert.deepEqual(withSlots({ "sentence.unit.vpCoord": "after", "sentence.unit.extraNounCoord": "verb" }, () => realized("zazozon vezuyol balazun.")), ["zazozon balazun vezuyol."]);
    // `forceFrame` (acts.ts) files the act word under the position `sentence.leftEdge.Force` names, and `toneMarked` places
    // each position's words where its row says, so swapping the two rows writes each word where it stood before.
    assert.deepEqual(withSlots({ "sentence.leftEdge.turnWord": "actWords", "sentence.leftEdge.reaction": "actWords", "sentence.leftEdge.Force": "opening" }, () => realized("yalazun yol vowurol.")), ["yalazun yol vowurol."]);
  });

  it("writes a sentence tone mark after the opening /y/ words, which read it as at the start (tone-marks.md#showing-your-tone)", () => {
    const texts = ["yel ? zazozon vowurol.", "? yel zazozon vowurol.", "yel yul ? zawan vudurul.", "yalazun ? zazozon vowurol.", "! zazozon vowurol."];
    assert.deepEqual(texts.map((text) => realized(text)), [["yel ? zazozon vowurol."], ["yel ? zazozon vowurol."], ["yel yul ? zawan vudurul."], ["yalazun ? zazozon vowurol."], ["! zazozon vowurol."]]);
  });

  it("writes a fill-ask's blank first whichever role it asks for, where the fill-ask row puts it (questions.md#fill-ask)", () => {
    const texts: [string, string][] = [
      // A blank in each role, from its statement place.
      ["yel zazozon dar vayebel.", "yel dar zazozon vayebel."],
      ["yel zazozon vezuyol bar.", "yel bar zazozon vezuyol."],
      // A blank joined to a noun comes first with it (fill-ask-roles.md#fill-ask-arity).
      ["yel zazozon vayebel dodozel dar.", "yel dodozel dar zazozon vayebel."],
      // Several blanks all come first, in role order (questions.md#fill-all).
      ["yel zar vezuyol bar.", "yel zar bar vezuyol."],
      // A blank verb comes first too, before a blank role (questions.md#fill-ask: `yel var zazozon.`).
      ["yel zazozon var.", "yel var zazozon."],
      ["yel zazozon dalazun var.", "yel var zazozon dalazun."],
      ["yel zar var.", "yel var zar."],
      // Outside a fill-ask, a join on -r is no blank and keeps its role's place.
      ["zazozon vayebel dodozel dar.", "zazozon dodozel dar vayebel."],
    ];
    for (const [text, written] of texts) assert.deepEqual(realized(text), [written], text);
    // The row's position is the one read: with another, the blank is written there.
    assert.deepEqual(withSlots({ "ask.fillAsk": "restrictors" }, () => realized("yel bar zazozon vezuyol.")), ["yel zazozon vezuyol bar."]);
  });

  it("writes an extra-noun hook before the roles when its landmark's new member covers a role's (clause.md#which-covers-which)", () => {
    for (const text of ["al bler zodozel vezuvel.", "al blor zodozel vezuvel.", "al blur zodozel vezuvel.", "al blar zodozel vezuvel."]) assert.deepEqual(realized(text), [text], text);
    // A hook whose member covers no role, or one a role's member covers, keeps its place after the verb.
    assert.deepEqual(realized("zodozel vezuvel al bler."), ["zodozel vezuvel al bler."]);
    assert.deepEqual(realized("zodozel al bler dar vayebel."), ["zodozel dar vayebel al bler."]);
  });

  it("writes an object the joined verbs share before the subject, and leaves a one-verb list's roles in their order (verb-and-stance-joins.md#vp-clause-forms)", () => {
    for (const text of ["dabedal zazozon vugudol vozedal val.", "zazozon danal heham blaral veham vul."]) assert.deepEqual(realized(text), [text], text);
  });

  it("throws when the rows of one piece name two positions, or two pieces one position", () => {
    assert.throws(() => withSlots({ "sentence.unit.subjectCoord": "after" }, () => realized("zazozon vezuyol balazun.")), /sentence\.unit\.subjectCoord, sentence\.unit\.objectCoord/);
    assert.throws(() => withSlots({ "sentence.unit.extraNounCoord": "verb" }, () => realized("zazozon vezuyol balazun.")), /sentence\.unit\.extraNounCoord place a piece in verb/);
  });
});
