/**
 * How parts of a parsed word are written: the PoS prefix and the extra-noun hook. A leaf module, so the respeller and
 * the rewriters can share them without loading the example search.
 */
import type { MorphWord } from "./types.js";
import { roleText } from "./role-jobs.js";

/** The PoS prefix as written: the letter, with its `l` on a `gl-` / `bl-` word. */
export function posPrefix(word: MorphWord): string {
  if (!word.pos) return "";
  return word.gl || word.bl ? `${roleText(word.pos)}l` : roleText(word.pos);
}

/**
 * Written extra-noun hook: **-l** is the `x` seam; any other last letter is written (**-m**, **-r**, and under an
 * inventory that spells a hook so, any other letter).
 */
export function writtenHookForm(hook: string): string {
  return hook.endsWith("l") ? hook.slice(0, -1) : hook;
}
