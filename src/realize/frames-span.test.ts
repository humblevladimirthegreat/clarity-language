/** Span frames (frames-span.ts): a cite's frame is written by its term, with its marks; words the view lacks are a gap. */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { MeaningFrame, MeaningReading, MeaningTerm } from "./meaning.js";
import type { FrameSlots } from "./frames.js";
import { ENDING } from "../grammar/jobs.generated.js";
import { quoteFrame } from "./frames-span.js";
import { Unrealized } from "./gaps.js";

const QUOTE: MeaningTerm = { kind: "quote", readings: [] };
const slots = (roles: MeaningReading["claim"]["roles"], details: MeaningReading["claim"]["details"] = []): FrameSlots =>
  ({ view: { id: "t", frames: [], order: [], unordered: [], claim: { roles, predicate: [], details }, links: [] } }) as unknown as FrameSlots;
const LIKE = { kind: "likeness", key: "overlay:likeness:adverb", values: {}, hosted: QUOTE } as MeaningReading["claim"]["details"][number];
const frame = (ending: string, hosted?: MeaningTerm): MeaningFrame => ({ family: "quote", key: "unit:writingSpan", values: { ending }, hosted });

describe("quoteFrame", () => {
  it("leaves an exact or approximate cite in a role or a detail's landmark to its term, and has no rule for one outside the claim", () => {
    const cases: [boolean, ...Parameters<typeof quoteFrame>][] = [
      [true, frame(ENDING.concrete, QUOTE), 0, slots({ object: QUOTE })],
      // The term writes the approximate cite's mark.
      [true, frame(ENDING.abstract, QUOTE), 0, slots({ object: QUOTE })],
      // A cite as a relation's `bl-` word is written by its detail.
      [true, frame(ENDING.concrete, QUOTE), 0, slots({}, [LIKE])],
      [false, frame(ENDING.concrete, QUOTE), 0, slots({})],
    ];
    assert.deepEqual(cases.map(([, ...args]) => quoteFrame(...args)), cases.map(([out]) => out));
  });
  it("is a missingValue gap for a span with no words in the view", () => {
    assert.throws(() => quoteFrame(frame(ENDING.concrete), 0, slots({})), (e) => e instanceof Unrealized && e.kind === "missingValue");
  });
});
