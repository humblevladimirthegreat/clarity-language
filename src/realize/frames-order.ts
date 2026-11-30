/**
 * Frame order for the realizer (clause.md#which-covers-which: the earlier word covers the later): which whole-clause
 * frames go first in the body because they cover a frame whose own place is later, and the order they go in there.
 */
import type { MeaningReading } from "./meaning.js";
import { Unrealized } from "./gaps.js";

/** A frame first in the body, with the pieces that write it. */
export type EarlyFrame = { index: number; pieces: string[] };

/** The families whose words the realizer orders among themselves in their own slot (frames-say.ts, frames-hinge.ts). */
const OWN_ORDER = new Set(["say", "hinge"]);

/** The families written outside the body, on the turn's left edge (speech-moves.md#speech-act-statement-question-command). */
const EDGE = new Set(["force", "call"]);

/**
 * True when the frame covers a body frame it must stand before in the text: an order pair fixed by a rule over a frame
 * in the body, not an act word on the edge, nor a word of its own family that its slot already orders. A pair fixed by
 * word shape (holder.md#what-the-holder-covers) holds wherever either word sits.
 */
export function coversLater(view: MeaningReading, index: number): boolean {
  const family = view.frames[index]?.family;
  return view.order.some((pair) => {
    if (pair.over !== index || pair.kind === "wordShape") return false;
    const under = view.frames[pair.under]?.family;
    return under !== undefined && !EDGE.has(under) && !(family !== undefined && OWN_ORDER.has(family) && under === family);
  });
}

/**
 * The pieces of the frames first in the body, in the order they cover each other (clause.md#which-covers-which); frames
 * no pair orders keep the order they were placed in. A framed noun is written after them, so one that covers a frame
 * placed first is a gap.
 */
export function earlyPieces(view: MeaningReading, early: readonly EarlyFrame[], framed: ReadonlySet<number>): string[] {
  const own = new Set(early.map((frame) => frame.index));
  if (view.order.some((pair) => own.has(pair.under) && framed.has(pair.over))) {
    throw new Unrealized("noRule", "a frame first in the body that a framed noun covers");
  }
  const pairs = view.order.filter((pair) => own.has(pair.over) && own.has(pair.under));
  const depth = (index: number, seen: ReadonlySet<number> = new Set()): number =>
    Math.max(0, ...pairs.filter((pair) => pair.under === index && !seen.has(pair.over)).map((pair) => depth(pair.over, new Set([...seen, index])) + 1));
  return [...early].sort((a, b) => depth(a.index) - depth(b.index)).flatMap((frame) => frame.pieces);
}
