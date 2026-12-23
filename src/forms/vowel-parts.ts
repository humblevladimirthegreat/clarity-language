/**
 * The vowels a member of the vowel series (`form.vowelSeries`) is made of, by job, in written order: one for a single
 * vowel, two for a stack (`openBack`, `ao`, is `open` then `back`). A reader that asks whether a stack holds a vowel, or
 * how many it holds, asks here, never of the letters an inventory spells it with. Uses no Node API, since the site
 * bundles the parser.
 */
import { invariant } from "../assert.js";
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

/** Whether `vowel` is one of the four single vowels, not a stack. */
export function isSingleVowel(vowel: VowelJob | undefined): vowel is SingleVowelJob {
  return vowel !== undefined && VOWEL_PARTS[vowel].length === 1;
}

/** The member of the series made of `parts`, in written order (a tag's vowels). */
export function vowelOfParts(parts: readonly SingleVowelJob[]): VowelJob {
  const key = parts.join();
  const found = (Object.keys(VOWEL_PARTS) as VowelJob[]).find((job) => VOWEL_PARTS[job].join() === key);
  invariant(found, () => `no member of form.vowelSeries is made of ${key}`);
  return found;
}

/** Whether `vowel` is `part`, or a stack that holds it. */
export function hasVowel(vowel: VowelJob, part: SingleVowelJob): boolean {
  return VOWEL_PARTS[vowel].includes(part);
}
