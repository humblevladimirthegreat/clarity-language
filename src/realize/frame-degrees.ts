/**
 * The words that grade a frame word, for the realizer (very-and-slightly.md#grading-a-quality: a degree word "grades the
 * word right after it"): the reader keeps each `/w/` word before a frame word on that frame, whichever frame it is
 * (read-units.ts `frameDetails`), and this file alone writes them back, right before the frame's word and inside its
 * pair with a `bl-` word (`[[w-very | th-because] | bl-rain]`).
 */
import { ROLE } from "../grammar/jobs.generated.js";
import type { ClassifyTables } from "../parse/classify.js";
import type { MeaningDetail, MeaningFrame } from "./meaning.js";
import { degreeLeaf, unit } from "./terms.js";

/** A `w(…)` aside before the word (spans.md#asides-th: on "the next `/ɡ/`, `/h/`, or `/th/` word"). */
function isWordAside(detail: MeaningDetail): boolean {
  return detail.key === "unit:writingSpan" && detail.values["pos"] === ROLE.nextDescriber && detail.values["side"] === undefined && detail.kind === "aside";
}

const grades = (detail: MeaningDetail): boolean => detail.kind === "degree" || isWordAside(detail);

/** The words before a frame's word, in their order: its degree words, and a `w(…)` aside. */
export function frameDegrees(frame: MeaningFrame, tables: ClassifyTables): string[] {
  return (frame.details ?? []).filter(grades).map((d) => degreeLeaf(d, frame.key, tables));
}

/** The frame as its word reads with nothing before it: the details {@link frameDegrees} writes left out. */
export function ungraded(frame: MeaningFrame): MeaningFrame {
  if (!frame.details?.some(grades)) return frame;
  const { details, ...rest } = frame;
  const own = details.filter((d) => !grades(d));
  return own.length ? { ...rest, details: own } : rest;
}

/** A frame's word with the words that grade it right before it. */
export function gradedWord(frame: MeaningFrame, word: string, tables: ClassifyTables): string {
  return unit([...frameDegrees(frame, tables), word]);
}
