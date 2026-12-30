/**
 * Span frames for the realizer (spans.md#writing): a cite's `quote` frame, written by the cite in its role or verb slot
 * (terms-quote.ts), which it hands its marks and editorial close; a loan word on `/h/` (spans.md#pos), its payload right
 * before the verb, where a native adverb goes. Any other span is a gap.
 */
import type { MeaningFrame } from "./meaning.js";
import type { FrameSlots } from "./frames.js";
import { Unrealized } from "./gaps.js";
import { frameEntry } from "./entries.js";
import { placedTerms } from "./frames-binder.js";
import { markCite } from "./terms-quote.js";
import { payloadGloss } from "./terms-literal.js";
import { wordsAt } from "./frames-occasion.js";
import { preferOf } from "./rows.js";
import { ROLE } from "../grammar/jobs.generated.js";

const missing = (detail: string): Unrealized => new Unrealized("missingValue", detail);

/**
 * The `quote` family's frame realizer (frames.ts): a cite in a role of the claim, its verb, a landmark or a list of
 * these is written by its term (terms-quote.ts), which it hands the span's marks; a loan word on `/h/` (spans.md#pos) is its payload; any other
 * span whose words the view does not hold is a gap.
 */
export function quoteFrame(frame: MeaningFrame, _index: number, slots: FrameSlots): boolean {
  const hosted = frame.hosted;
  if (!hosted) {
    // A loan word on `/h/` (spans.md#pos: `h<allegro>`) hosts no words; its payload is written in the position its row
    // names (`spanSlot.cite`'s `preferSlot`: right before the verb, with the claim's adverbs).
    if (frame.values["pos"] !== ROLE.adverb || frame.values["payload"] === undefined || frame.party || frame.inner?.length || frame.details?.length) throw missing("a span whose words the view does not hold");
    wordsAt(slots, preferOf("spanSlot.cite").preferSlot).push(payloadGloss(ROLE.adverb, frame.values));
    return true;
  }
  if (hosted.kind !== "quote" || frame.party || frame.inner?.length || frame.details?.length) return false;
  // A cite in the verb slot (spans.md#pos: `v[vezohul]`) is written by the verb word (terms.ts `verbWord`); one a hook or
  // relation hosts as its `bl-` word (`hewem bl[zalazun vezuvel]`) by its detail (details-likeness.ts); one that is a
  // list's item (joins.md#right-close: `d[azozon] d[alazun] dal`) by its list (lists.ts), in any of these places.
  if (!placedTerms(slots.view).cites.has(hosted)) return false;
  markCite(hosted, frame.values);
  return true;
}

/** A cite's `quote` frame, written by the cite in its role. */
export const SPAN_FRAMES = frameEntry(["quote"], quoteFrame);
