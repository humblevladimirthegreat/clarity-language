/** Stance words (frames-stance.ts): a resume of a stance word on -r is `←` and its root's concrete sense. */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { ClassifyTables } from "../parse/classify.js";
import type { MeaningFrame } from "./meaning.js";
import { stanceWordGloss } from "./frames-stance.js";

const tables = { published: new Map([["ohe", { concrete: "door" }]]) } as unknown as ClassifyTables;
const frame = (values: Record<string, string>): MeaningFrame => ({ family: "attitude", key: "slot:th", values }) as unknown as MeaningFrame;

describe("stance word resumes", () => {
  it("write a stance word on -r as its root's resume", () => {
    assert.equal(stanceWordGloss(frame({ root: "ohe", ending: "r" }), tables), "th-←door");
  });

  it("leave a root with no sense as a gap", () => {
    assert.throws(() => stanceWordGloss(frame({ root: "ihi", ending: "r" }), tables), /no sense/);
  });
});
