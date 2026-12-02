/** Span frames (frames-span.ts): an exact cite's frame is written by its term; a mark or words the view lacks is a gap. */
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
  it("is a missingValue gap for a cite's mark or a span with no words in the view", () => {
    assert.throws(() => quoteFrame(frame("m", QUOTE), 0, slots({ d: QUOTE })), (e) => e instanceof Unrealized && e.kind === "missingValue");
    assert.throws(() => quoteFrame(frame("l"), 0, slots({})), (e) => e instanceof Unrealized && e.kind === "missingValue");
  });
  it("has no rule for a cite outside the claim's roles", () => {
    assert.equal(quoteFrame(frame("l", QUOTE), 0, slots({})), false);
  });
});
