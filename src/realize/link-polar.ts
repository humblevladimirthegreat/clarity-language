/**
 * Polar words for the realizer (questions.md#polar-particle): a polar word stands after the act words and before the
 * body (the `polar` opening position, body-order.ts); its link is the word. One that fails leaves a placeholder.
 */
import { polarGloss } from "./acts.js";
import { linkEntry } from "./entries.js";
import { attempt, PLACEHOLDER } from "./gaps.js";

/** A polar link, written as its word. */
export const POLAR_LINKS = linkEntry(["polar"], (link, words, tables) => {
  words.polar.push(attempt(link.key, () => polarGloss(link, tables), PLACEHOLDER));
  return true;
});
