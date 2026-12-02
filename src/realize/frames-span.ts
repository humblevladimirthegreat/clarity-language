/**
 * Span frames for the realizer (spans.md#writing): a cite's `quote` frame, written by the cite in its role or verb slot
 * (terms-quote.ts), which it hands its marks and editorial close; a loan word on `/h/` (spans.md#pos), its payload after
 * the verb. Any other span is a gap.
 */
import type { MeaningFrame } from "./meaning.js";
import type { FrameSlots } from "./frames.js";
import { Unrealized } from "./gaps.js";
import { frameEntry } from "./entries.js";
import { markCite } from "./terms-quote.js";
import { payloadGloss } from "./terms-literal.js";

const missing = (detail: string): Unrealized => new Unrealized("missingValue", detail);

/**
 * The `quote` family's frame realizer (frames.ts): a cite in a role of the claim is written by its term
 * (terms-quote.ts), which it hands the span's marks; a loan word on `/h/` (spans.md#pos) is its payload; any other
 * span whose words the view does not hold is a gap.
 */
export function quoteFrame(frame: MeaningFrame, _index: number, slots: FrameSlots): boolean {
  const hosted = frame.hosted;
  if (!hosted) {
    // A loan word on `/h/` (spans.md#pos: `h<allegro>`) hosts no words; its payload is written after the verb, the
    // `/h/` place a restrictor also takes (body-order.ts `restrictors`).
    if (frame.values.pos !== "h" || frame.values.payload === undefined || frame.party || frame.inner?.length || frame.details?.length) throw missing("a span whose words the view does not hold");
    slots.restrictors.push(payloadGloss("h", frame.values));
    return true;
  }
  if (hosted.kind !== "quote" || frame.party || frame.inner?.length || frame.details?.length) return false;
  // A cite in the verb slot (spans.md#pos: `v[vezohul]`) is written by the verb word (terms.ts `verbWord`).
  if (slots.view.claim.verb !== hosted && !Object.values(slots.view.claim.roles).includes(hosted)) return false;
  markCite(hosted, frame.values);
  return true;
}

/** A cite's `quote` frame, written by the cite in its role. */
export const SPAN_FRAMES = frameEntry(["quote"], quoteFrame);
