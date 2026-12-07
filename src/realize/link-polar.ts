/**
 * Polar words for the realizer (questions.md#polar-particle): a polar word stands after the act words and before the
 * body (the `polar` opening position, body-order.ts); its link is the word. One that fails leaves a placeholder.
 */
import { polarGloss } from "./acts.js";
import { linkEntry } from "./entries.js";
import { attempt, PLACEHOLDER } from "./gaps.js";
import { linkWordsAt } from "./link-linker.js";

/** A polar link, written as its word in the position its row places it (`sentence.leftEdge.Polar`). */
export const POLAR_LINKS = linkEntry(["polar"], (link, words, tables) => {
  words[linkWordsAt("sentence.leftEdge.Polar")].push(attempt(link.key, () => polarGloss(link, tables), PLACEHOLDER));
  return true;
});
