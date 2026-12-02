/** Span frames (frames-span.ts): a cite's frame is written by its term, with its marks; words the view lacks are a gap. */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { MeaningFrame, MeaningReading, MeaningTerm } from "./meaning.js";
import type { FrameSlots } from "./frames.js";
import { quoteFrame } from "./frames-span.js";
import { Unrealized } from "./gaps.js";

const QUOTE: MeaningTerm = { kind: "quote", readings: [] };
const slots = (roles: MeaningReading["claim"]["roles"]): FrameSlots =>
  ({ view: { id: "t", frames: [], order: [], unordered: [], claim: { roles, predicate: [], details: [] }, links: [] } }) as unknown as FrameSlots;
const frame = (ending: string, hosted?: MeaningTerm): MeaningFrame => ({ family: "quote", key: "unit:writingSpan", values: { ending }, hosted });

describe("quoteFrame", () => {
  it("leaves an exact cite in a role to its term", () => {
    assert.equal(quoteFrame(frame("l", QUOTE), 0, slots({ d: QUOTE })), true);
  });
  it("leaves an approximate cite in a role to its term, which writes its mark", () => {
    assert.equal(quoteFrame(frame("m", QUOTE), 0, slots({ d: QUOTE })), true);
  });
  it("is a missingValue gap for a span with no words in the view", () => {
    assert.throws(() => quoteFrame(frame("l"), 0, slots({})), (e) => e instanceof Unrealized && e.kind === "missingValue");
  });
  it("has no rule for a cite outside the claim's roles", () => {
    assert.equal(quoteFrame(frame("l", QUOTE), 0, slots({})), false);
  });
});
