/**
 * The link entries (link-*.ts): each claims its kinds, writes its word where it has one, and declines a link it has
 * no rule for.
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { ClassifyTables } from "../parse/classify.js";
import type { LinkRealizer } from "./body-order.js";
import type { MeaningLink } from "./meaning.js";
import { ANSWER_LINKS } from "./link-answer.js";
import { CARRIED_FRAME_LINKS } from "./link-carried.js";
import { DISCOURSE_LINKS } from "./link-discourse.js";
import { POLAR_LINKS } from "./link-polar.js";
import { REMADE_LINKS } from "./link-remade.js";
import { HOOK_RESUME_LINKS } from "./link-resume.js";
import { STAND_IN_LINKS } from "./link-stand-in.js";

const tables = {} as ClassifyTables;
const link = (fields: object): MeaningLink => ({ key: "link:1", ...fields }) as unknown as MeaningLink;

/** The realizer's verdict and the words it wrote. */
function run(realize: LinkRealizer, fields: object): { done: boolean; front: string[]; resumes: string[]; polar: string[] } {
  const words = { front: [] as string[], resumes: [] as string[], polar: [] as string[] };
  const done = realize(link(fields), { ...words, linkers: [], topics: [] }, tables);
  return { done, ...words };
}

describe("link entries", () => {
  it("claim their kinds", () => {
    assert.deepEqual(DISCOURSE_LINKS.keys, ["discourse"]);
    assert.deepEqual(HOOK_RESUME_LINKS.keys, ["hookResume"]);
    assert.deepEqual(POLAR_LINKS.keys, ["polar"]);
    assert.deepEqual(CARRIED_FRAME_LINKS.keys, ["carriedFrame"]);
    assert.deepEqual(STAND_IN_LINKS.keys, ["standIn"]);
    assert.deepEqual(REMADE_LINKS.keys, ["anaphor", "shared", "pairing", "listener", "addressees", "covarying"]);
    assert.deepEqual(ANSWER_LINKS.keys, ["answer"]);
    for (const entry of [DISCOURSE_LINKS, HOOK_RESUME_LINKS, POLAR_LINKS, CARRIED_FRAME_LINKS, STAND_IN_LINKS, REMADE_LINKS, ANSWER_LINKS]) assert.equal(entry.entry, "link");
  });

  it("write a discourse hook at the front, unless it sits on a frame or is resumed", () => {
    assert.deepEqual(run(DISCOURSE_LINKS.value, { kind: "discourse", values: { gloss: "so" } }), { done: true, front: ["so"], resumes: [], polar: [] });
    assert.equal(run(DISCOURSE_LINKS.value, { kind: "discourse", values: { gloss: "so" }, frame: {} }).done, false);
    assert.equal(run(DISCOURSE_LINKS.value, { kind: "discourse", values: { gloss: "so" }, resumed: {} }).done, false);
    assert.equal(run(DISCOURSE_LINKS.value, { kind: "discourse" }).done, false);
  });

  it("write a point-back hook among the resumes, unless it sits on a frame", () => {
    assert.deepEqual(run(HOOK_RESUME_LINKS.value, { kind: "hookResume", values: { gloss: "b-that" } }), { done: true, front: [], resumes: ["b-that"], polar: [] });
    assert.equal(run(HOOK_RESUME_LINKS.value, { kind: "hookResume", values: { gloss: "b-that" }, frame: {} }).done, false);
  });

  it("keep a carried frame, with or without an attitude over it", () => {
    for (const key of ["carry:channel", "carry:notional", "carry:holder"]) {
      assert.equal(run(CARRIED_FRAME_LINKS.value, { kind: "carriedFrame", key }).done, true);
      assert.equal(run(CARRIED_FRAME_LINKS.value, { kind: "carriedFrame", key, coveredBy: [{}] }).done, true);
    }
  });

  it("write a carried frame whose row implies no carried member", () => {
    assert.equal(run(CARRIED_FRAME_LINKS.value, { kind: "carriedFrame", key: "carry:other" }).done, false);
  });

  it("leave a stand-in to its word whenever it names one, with or without a clause in its sentence", () => {
    assert.equal(run(STAND_IN_LINKS.value, { kind: "standIn", to: "r2", values: { gloss: "that" } }).done, true);
    // A clause in the next sentence (`thahum blarl. zogozer guzemel.`): the pronoun writes its stand-in word (terms-stand-in.ts).
    assert.equal(run(STAND_IN_LINKS.value, { kind: "standIn", values: { gloss: "that" } }).done, true);
    assert.equal(run(STAND_IN_LINKS.value, { kind: "standIn", to: "r2" }).done, false);
  });

  it("write no word for the links the realized words make again", () => {
    assert.deepEqual(run(REMADE_LINKS.value, { kind: "anaphor" }), { done: true, front: [], resumes: [], polar: [] });
    assert.deepEqual(run(ANSWER_LINKS.value, { kind: "answer" }), { done: true, front: [], resumes: [], polar: [] });
  });
});
