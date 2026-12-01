/**
 * Point-back hooks for the realizer (in-clause-hooks.md#hook-resume): a point-back hook is its word, an extra noun
 * after the verb (the `resumes` body position, body-order.ts); reading it finds its landmark again.
 */
import { linkEntry } from "./entries.js";

/** A point-back link with its gloss, not on a frame, written among the extra nouns. */
export const HOOK_RESUME_LINKS = linkEntry(["hookResume"], (link, words) => {
  if (!link.values?.gloss || link.frame) return false;
  words.resumes.push(link.values.gloss);
  return true;
});
