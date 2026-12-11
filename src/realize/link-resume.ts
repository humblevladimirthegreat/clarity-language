/**
 * Point-back hooks for the realizer (in-clause-hooks.md#hook-resume): a point-back hook is its word, an extra noun
 * after the verb (the `resumes` body position, body-order.ts); reading it finds its landmark again.
 */
import { linkEntry } from "./entries.js";
import { linkWordsAt } from "./link-linker.js";

/** A point-back link with its gloss, not on a frame, written in the position its row places it (`hookJob.resume`). */
export const HOOK_RESUME_LINKS = linkEntry(["hookResume"], (link, words) => {
  if (!link.values?.["gloss"] || link.frame) return false;
  words[linkWordsAt("hookJob.resume")].push(link.values["gloss"]);
  return true;
});
