/**
 * Discourse hooks for the realizer (hooks.md#discourse-hooks): a discourse hook is its word at the left edge, right
 * before the first act word (the `front` opening position, body-order.ts), which ties the sentence to prior talk again
 * when read; its link carries its job (the hook's row in closed-words.csv), or, for a hook with no row, its gloss.
 */
import { hookLabel } from "../parse/morph-gloss-labels.js";
import { hookJobForm } from "../interpret/inventory-jobs.js";
import { linkEntry } from "./entries.js";

/** A discourse hook's gloss: its job's row's form, glossed as the hook it is (`add` → `al` → `additionally`). */
function hookGloss(values: Record<string, string> | undefined): string | undefined {
  const form = values?.job ? hookJobForm(values.job) : undefined;
  return form ? hookLabel(form, { hookJob: "discourse" }) : values?.gloss;
}

/** A discourse link with its job or gloss, not on a frame nor resumed, written at the left edge. */
export const DISCOURSE_LINKS = linkEntry(["discourse"], (link, words) => {
  const gloss = hookGloss(link.values);
  if (!gloss || link.frame || link.resumed) return false;
  words.front.push(gloss);
  return true;
});
