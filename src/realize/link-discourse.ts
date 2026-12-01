/**
 * Discourse hooks for the realizer (hooks.md#discourse-hooks): a discourse hook is its word at the left edge, right
 * before the first act word (the `front` opening position, body-order.ts), which ties the sentence to prior talk again
 * when read; its link carries its gloss.
 */
import { linkEntry } from "./entries.js";

/** A discourse link with its gloss, not on a frame nor resumed, written at the left edge. */
export const DISCOURSE_LINKS = linkEntry(["discourse"], (link, words) => {
  if (!link.values?.gloss || link.frame || link.resumed) return false;
  words.front.push(link.values.gloss);
  return true;
});
