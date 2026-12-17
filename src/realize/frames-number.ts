/**
 * A number on `/th/` for the realizer (number-roles.md, special-values.md): a stance number, how sure the claim is
 * (`th+70`, *70 percent likely*), whose hand it is at (`throdol`, *second-hand*) or how near it is to exact (`thruwul`,
 * *virtually*), written from the number the meaning view keeps (`values.number`) and its ending.
 *
 * The frame is in the `stance` family, whose entry is `STANCE_FRAMES` (frames-stance.ts), so this file declares no
 * entry: the stance word's writer places it as any stance word (clause.md#stance-th: "place it anywhere") and calls
 * {@link numberStanceGloss} for its word.
 */
import type { MeaningFrame } from "./meaning.js";
import { Unrealized } from "./gaps.js";
import { ENDING_SUFFIX, numberOnRLeaf, numOfBody } from "./numbers.js";

const noRule = (detail: string): Unrealized => new Unrealized("noRule", detail);

/** A digitless stance number by its marker and exponent (number-roles.md, special-values.md), as the glosser labels it. */
const STANCE_DIGITLESS: Record<string, string> = {
  "+": "likely",
  "-": "unlikely",
  _: "per-a-source",
  "+e": "certain",
  "+0e": "no-chance",
  "+1e": "gazillion-percent-sure",
  "-e-": "virtually",
};

/** Digit ordinals (`1st`, `2nd`, `11th`), as the glosser writes a hand (`2nd-hand`). */
function ordinal(n: number): string {
  const mod100 = n % 100;
  const mod10 = n % 10;
  const suffix = mod100 >= 11 && mod100 <= 13 ? "th" : mod10 === 1 ? "st" : mod10 === 2 ? "nd" : mod10 === 3 ? "rd" : "th";
  return `${n}${suffix}`;
}

/**
 * A stance number's label: a digitless one by what it says (`virtually`, `certain`), a rank as the hand the claim is at
 * (`2nd-hand`), a count as a likelihood in percent (`70-percent-likely`), a code as its source (`per-source-3`).
 */
function stanceLabel(body: string | undefined): string {
  const num = numOfBody(body);
  if (!num.groups.length) {
    const label = STANCE_DIGITLESS[`${num.marker}${num.exp}`];
    if (label) return label;
    // A digitless `+-` / `_-` with an exponent has no reading on `/th/`; the glosser writes its marker and exponent (`+--0e`).
    if ((num.marker === "+-" || num.marker === "_-") && num.exp) return `${num.marker}-${num.exp}`;
    throw noRule(`a stance number ${body}`);
  }
  const [group, ...more] = num.groups;
  if (num.exp || !group) throw noRule(`a stance number ${body}`);
  if (num.marker === "_") return `per-source-${num.groups.join(",")}`;
  // A zero likelihood is a count too (special-values.md#special-number-as-stance: `thramol`, *0 percent likely*); a zero hand is no rank.
  if (num.marker === "+" && !more.length && group === "0") return "0-percent-likely";
  if (more.length || !/^[1-9]\d*$/.test(group)) throw noRule(`a stance number ${body}`);
  if (num.marker === "#") return `${ordinal(Number(group))}-hand`;
  if (num.marker === "+") return `${group}-percent-likely`;
  throw noRule(`a stance number ${body}`);
}

/** True when the frame is a number on `/th/` (`lexReading:number:th`). */
export const isStanceNumber = (frame: MeaningFrame): boolean => frame.key === "lexReading:number:th";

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
  const ending = frame.values["ending"];
  if (ending === "r" && !numOfBody(frame.values["number"]).groups.length) return numberOnRLeaf(frame.values["number"], "th", asked);
  const suffix = ENDING_SUFFIX[ending ?? ""];
  if (suffix === undefined) throw noRule(`a stance number on -${ending ?? "?"}`);
  return `th-${stanceLabel(frame.values["number"])}${suffix}`;
}
