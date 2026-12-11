/**
 * Stance words (frames-stance.ts): a resume of a stance word on -r is `←` and its root's concrete sense; a channel
 * covered by the subject goes after it, before the words it covers.
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { ClassifyTables } from "../parse/classify.js";
import { loadDefaultTables } from "../parse/index.js";
import { readTurn } from "../round-trip/corpus.js";
import type { MeaningFrame } from "./meaning.js";
import { project } from "./meaning.js";
import { realize } from "./realize.js";
import { stanceWordGloss } from "./frames-stance.js";

const tables = { published: new Map([["ohe", { concrete: "door" }]]) } as unknown as ClassifyTables;
const defaultTables = loadDefaultTables();

/** Each reading of a text realized: its spelling, or its gap's detail. */
function realized(text: string): string[] {
  return project(readTurn(text, defaultTables), defaultTables).map((view) => {
    const out = realize(view, defaultTables);
    return "ageben" in out ? out.ageben : out.gap.detail;
  });
}
const frame = (values: Record<string, string>): MeaningFrame => ({ family: "attitude", key: "slot:th", values }) as unknown as MeaningFrame;

describe("stance word resumes", () => {
  it("write a stance word on -r as its root's resume", () => {
    assert.equal(stanceWordGloss(frame({ root: "ohe", ending: "r" }), tables), "th-←door");
  });

  it("leave a root with no sense as a gap", () => {
    assert.throws(() => stanceWordGloss(frame({ root: "ihi", ending: "r" }), tables), /no sense/);
  });
});

describe("stance word places", () => {
  it("write a channel the subject covers before a stance number and the hook's new member it covers (clause.md#which-covers-which)", () => {
    const text = "zanal thebam blalazun throdol el blubogal.";
    assert.deepEqual(realized(text), [text]);
  });
});
