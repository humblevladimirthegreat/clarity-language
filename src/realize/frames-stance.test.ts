/**
 * Stance words (frames-stance.ts): a resume of a stance word on -r is `←` and its root's concrete sense; a channel
 * covered by the subject goes after it, before the words it covers; hosted content is written by the slots' writers.
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { ClassifyTables } from "../parse/classify.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { readTurn } from "../round-trip/corpus.js";
import type { MeaningFrame } from "./meaning.js";
import { project } from "./meaning.js";
import { realize } from "./realize.js";
import { stanceWordGloss } from "./frames-stance.js";
import { hostedWriters } from "./frames.js";

const tables = { published: new Map([["ohe", { concrete: "door" }]]) } as unknown as ClassifyTables;
const defaultTables = loadDefaultTables();

/** Each reading of a text realized: its spelling, or its gap's detail. */
function realized(text: string): string[] {
  return project(readTurn(text, defaultTables), defaultTables).map((view) => {
    const out = realize(view, defaultTables);
    return "ageben" in out ? out.ageben : out.gap.detail;
  });
}
const writers = hostedWriters(() => undefined, tables);
const frame = (values: Record<string, string>): MeaningFrame => ({ family: "attitude", key: "slot:stance", values }) as unknown as MeaningFrame;

describe("stance word resumes", () => {
  it("write a stance word on -r as its root's resume", () => {
    assert.equal(stanceWordGloss(frame({ root: "ohe", ending: "resume" }), tables, writers), "th-←door");
  });

  it("leave a root with no sense as a gap", () => {
    assert.throws(() => stanceWordGloss(frame({ root: "ihi", ending: "resume" }), tables, writers), /no sense/);
  });
});

describe("a degree word before a frame word (frame-degrees.ts)", () => {
  it("is written back right before the word, whichever frame it is, a hedge like a plain degree (very-and-slightly.md#grading-a-quality)", () => {
    const lines = [
      "zazozon wuhuram thebam vowurol.",
      "zazozon welazem thomam vowurol.",
      "zazozon welazem theguyom vowurol.",
      "zazozon wadowem thelom vowurol.",
      "zahelan vudurul waburom thahum blerulal.",
      "zazozon waburom thebam vowurol.",
      "zazozon wruwul thebam vowurol.",
      "zazozon vowurol wruwul hual.",
      // Its `bl-` word stays right after the word: a source, a feeling's landmark.
      "zazozon wuhuram thebam blalazun vowurol.",
      "zazozon wamezem thawethumem blalazun vowurol.",
      // Before a holder's channel, one word on its two frames.
      "zazozon wuhuram thebamahelan vowurol.",
    ];
    for (const line of lines) assert.deepEqual(realized(line), [line]);
  });
});

describe("stance word places", () => {
  it("write a channel the subject covers before what it covers, and a verb-first reply's /w/ answer bare", () => {
    // A channel the subject covers goes before a stance number and the hook's new member it covers
    // (clause.md#which-covers-which).
    assert.deepEqual(realized("zanal thebam blalazun throdol el blubogal."), ["zanal thebam blalazun throdol el blubogal."]);
    // `stancePlace` counts only `lexReading:restrictor` under a stance word in verb-first order: a `/w/` answer
    // (`lexReading:restrictor:nextDescriber`) stands alone in its reply, since `huvum wal.` and `wal huvum.` do not read, so no stance
    // word can cover one (fill-ask-jobs.md#short-replies).
    assert.deepEqual(realized("yel war guzemel zazozon. yel wal."), ["yel zazozon war guzemel.", "yel wal."]);
  });

  it("write a standalone join on -r under a fill-ask question as the member asked for", () => {
    // `thur` under a fill-ask question is `th-why-else`, not `th-something-else` (joins.md#unspecified-member-r-phrase).
    assert.deepEqual(realized("yel thur zazozon vowurol."), ["yel zazozon vowurol thur."]);
  });

  it("write a w(…) aside on a stance word right before it, as on an /h/ word (spans.md#asides-th)", () => {
    assert.deepEqual(realized("zazozon vowurol w(zalazun vezuyol) thomam."), ["zazozon w(zalazun vezuyol) thomam vowurol."]);
  });
});

describe("hosted content in a stance word", () => {
  it("writes the grounds of a channel a zone holds as its stand-in word, and a told person before a speech-act verb in a question", () => {
    // contrary-to.md#channel-zone: the zone's channel writes its `blarl` with the slots' writers.
    assert.deepEqual(realized("zazozon vowurol uom theyom blarl zalazun vezuvel."), ["zazozon vowurol uom theyom blarl zalazun vezuvel."]);
    // Every other hosted word of the zone's stance too: a say word's party, a channel's source, offset or date, and a date
    // on PLAN, which the claim leaves out (dated-channel.md#counting-from-now).
    for (const text of ["zazozon vowurol uom hwuvum blalazun.", "zazozon vowurol uom thebam blalazun.", "zazozon vowurol uom thebam blugorum grugel.", "zazozon vowurol uom thevum bl_#22,7.", "zazozon vowurol uom thagom bl_#22,7."]) {
      assert.deepEqual(realized(text), [text]);
    }
    // stand-in-roles.md#speech-act-verbs: the sentence starts right after the verb in the verb-first order too.
    assert.deepEqual(realized("yel zazozon balazun varn zalazun vehohel."), ["yel zazozon balazun varn zalazun vehohel."]);
    // A cite as a relation's `bl-` word is written by its detail, as an opaque span is.
    assert.deepEqual(realized("zazozon vowurol hewem bl[zalazun vezuvel]."), ["zazozon hewem bl[zalazun vezuvel] vowurol."]);
  });
});
