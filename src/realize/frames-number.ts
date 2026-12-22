/**
 * A number on `/th/` for the realizer (number-roles.md, special-values.md): a stance number, how sure the claim is
 * (`th+70`, *70 percent likely*), whose hand it is at (`throdol`, *second-hand*) or how near it is to exact (`thruwul`,
 * *virtually*), written from the number the meaning view keeps (`values.number`, `values.marker`) and its ending. The
 * label is the glosser's (`numberLabel` on `/th/`), through the number leaf of numbers.ts.
 *
 * The frame is in the `stance` family, whose entry is `STANCE_FRAMES` (frames-stance.ts), so this file declares no
 * entry: the stance word's writer places it as any stance word (clause.md#stance-th: "place it anywhere") and calls
 * {@link numberStanceGloss} for its word.
 */
import type { MeaningFrame } from "./meaning.js";
import { Unrealized } from "./gaps.js";
import { stanceNumberLeaf } from "./numbers.js";

const noRule = (detail: string): Unrealized => new Unrealized("noRule", detail);

/** True when the frame is a number on `/th/` (`lexReading:number:stance`). */
export const isStanceNumber = (frame: MeaningFrame): boolean => frame.key === "lexReading:number:stance";

/**
 * A number on `/th/`: `th-` and its stance label on its ending's suffix (`th-virtually`, `th-virtually.about`). One
 * with anything on it, or with no number in the view, is a gap. A digitless one on **-r** is the blank when `asked`, in
 * a fill-ask question (evidentiality.md#hand-depth: `yel zalazun thebam thror vudurul`, *how many hands?*), else the
 * unnamed value, as on any other letter (digitless-exponents.md#how-many).
 */
export function numberStanceGloss(frame: MeaningFrame, asked = false): string {
  if (frame.party || frame.content || frame.hosted || frame.inner?.length || frame.details?.length || frame.holderHost) {
    throw noRule("a stance number with a word on it");
  }
  if (frame.values["number"] === undefined) throw new Unrealized("missingValue", "a stance number with no number in the view");
  return stanceNumberLeaf(frame.values, asked);
}
