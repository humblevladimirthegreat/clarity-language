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
import { ab } from "../ageben-marks.js";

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
  it(ab("write a stance word on -r as its root's resume", "-r"), () => {
    assert.equal(stanceWordGloss(frame({ root: "ohe", ending: "resume" }), tables, writers), "th-←door");
  });

  it("leave a root with no sense as a gap", () => {
    assert.throws(() => stanceWordGloss(frame({ root: "ihi", ending: "resume" }), tables, writers), /no sense/);
  });
});

describe("a degree word before a frame word (frame-degrees.ts)", () => {
  it("is written back right before the word, whichever frame it is, a hedge like a plain degree (very-and-slightly.md#grading-a-quality)", () => {
    const lines = [
      ab("zazozon wuhuram thebam vowurol."),
      ab("zazozon welazem thomam vowurol."),
      ab("zazozon welazem theguyom vowurol."),
      ab("zazozon wadowem thelom vowurol."),
      ab("zahelan vudurul waburom thahum blerulal."),
      ab("zazozon waburom thebam vowurol."),
      ab("zazozon wruwul thebam vowurol."),
      ab("zazozon vowurol wruwul hual."),
      // Its `bl-` word stays right after the word: a source, a feeling's landmark.
      ab("zazozon wuhuram thebam blalazun vowurol."),
      ab("zazozon wamezem thawethumem blalazun vowurol."),
      // Before a holder's channel, one word on its two frames.
      ab("zazozon wuhuram thebamahelan vowurol."),
    ];
    for (const line of lines) assert.deepEqual(realized(line), [line]);
  });
});

describe("stance word places", () => {
  it("write a channel the subject covers before what it covers, and a verb-first reply's /w/ answer bare", () => {
    // A channel the subject covers goes before a stance number and the hook's new member it covers
    // (clause.md#which-covers-which).
    assert.deepEqual(realized(ab("zanal thebam blalazun throdol el blubogal.")), [ab("zanal thebam blalazun throdol el blubogal.")]);
    // `stancePlace` counts only `lexReading:restrictor` under a stance word in verb-first order: a `/w/` answer
    // (`lexReading:restrictor:nextDescriber`) stands alone in its reply, since `huvum wal.` and `wal huvum.` do not read, so no stance
    // word can cover one (fill-ask-jobs.md#short-replies).
    assert.deepEqual(realized(ab("yel war guzemel zazozon. yel wal.")), [ab("yel zazozon war guzemel."), ab("yel wal.")]);
  });

  it(ab("write a standalone join on -r under a fill-ask question as the member asked for", "-r"), () => {
    // `thur` under a fill-ask question is `th-why-else`, not `th-something-else` (joins.md#unspecified-member-r-phrase).
    assert.deepEqual(realized(ab("yel thur zazozon vowurol.")), [ab("yel zazozon vowurol thur.")]);
  });

  it("write a w(…) aside on a stance word right before it, as on an /h/ word (spans.md#asides-th)", () => {
    assert.deepEqual(realized(ab("zazozon vowurol w(zalazun vezuyol) thomam.")), [ab("zazozon w(zalazun vezuyol) thomam vowurol.")]);
  });
});

describe("hosted content in a stance word", () => {
  it("writes the grounds of a channel a zone holds as its stand-in word, and a told person before a speech-act verb in a question", () => {
    // contrary-to.md#channel-zone: the zone's channel writes its `blarl` with the slots' writers.
    assert.deepEqual(realized(ab("zazozon vowurol uom theyom blarl zalazun vezuvel.")), [ab("zazozon vowurol uom theyom blarl zalazun vezuvel.")]);
    // Every other hosted word of the zone's stance too: a say word's party, a channel's source, offset or date, and a date
    // on PLAN, which the claim leaves out (dated-channel.md#counting-from-now).
    for (const text of [ab("zazozon vowurol uom hwuvum blalazun."), ab("zazozon vowurol uom thebam blalazun."), ab("zazozon vowurol uom thebam blugorum grugel."), ab("zazozon vowurol uom thevum bl_#22,7.", "zazozon vowurol uom thevum"), ab("zazozon vowurol uom thagom bl_#22,7.", "zazozon vowurol uom thagom")]) {
      assert.deepEqual(realized(text), [text]);
    }
    // stand-in-roles.md#speech-act-verbs: the sentence starts right after the verb in the verb-first order too.
    assert.deepEqual(realized(ab("yel zazozon balazun varn zalazun vehohel.")), [ab("yel zazozon balazun varn zalazun vehohel.")]);
    // A cite as a relation's `bl-` word is written by its detail, as an opaque span is.
    assert.deepEqual(realized(ab("zazozon vowurol hewem bl[zalazun vezuvel].")), [ab("zazozon hewem bl[zalazun vezuvel] vowurol.")]);
  });
});
