/**
 * The vowels a member of the vowel series (`form.vowelSeries`) is made of, by job, in written order: one for a single
 * vowel, two for a stack (`openBack`, `ao`, is `open` then `back`). A reader that asks whether a stack holds a vowel, or
 * how many it holds, asks here, never of the letters an inventory spells it with. Uses no Node API, since the site
 * bundles the parser.
 */
import type { MemberJob } from "./set-jobs.js";

/** A member of the vowel series, by its job. */
export type VowelJob = MemberJob<"form.vowelSeries">;

/** A single vowel of the series: a pointer's, an ability word's, a tag's and a say word's answer. */
export type SingleVowelJob = Extract<VowelJob, "open" | "front" | "back" | "close">;

/** Each member's vowels, in written order. */
export const VOWEL_PARTS: Readonly<Record<VowelJob, readonly SingleVowelJob[]>> = {
  open: ["open"],
  front: ["front"],
  back: ["back"],
  close: ["close"],
  openBack: ["open", "back"],
  openFront: ["open", "front"],
  backFront: ["back", "front"],
  closeOpen: ["close", "open"],
  closeFront: ["close", "front"],
  closeBack: ["close", "back"],
};

/** Whether `vowel` is `part`, or a stack that holds it. */
export function hasVowel(vowel: VowelJob, part: SingleVowelJob): boolean {
  return VOWEL_PARTS[vowel].includes(part);
}
