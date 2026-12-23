/**
 * How parts of a parsed word are written: the PoS prefix and the extra-noun hook. A leaf module, so the respeller and
 * the rewriters can share them without loading the example search.
 */
import type { MorphWord } from "./types.js";
import { memberText } from "../forms/set-jobs.js";
import { ENDING } from "../grammar/jobs.generated.js";

/** The PoS prefix as written: the letter, with its `l` on a `gl-` / `bl-` word. */
export function posPrefix(word: MorphWord): string {
  if (!word.pos) return "";
  return word.gl || word.bl ? `${memberText("form.roleLetter", word.pos)}l` : memberText("form.roleLetter", word.pos);
}

/**
 * A hook as written before an `x` seam: the seam stands for the concrete ending (**-l**), and any other ending is
 * written. `concrete` is how the inventory that spells `hook` spells that ending, the tree's when none is given.
 */
export function writtenHookForm(hook: string, concrete: string = memberText("parser.WORD_ENDING_CONSTRUCTIONS", ENDING.concrete)): string {
  return hook.endsWith(concrete) ? hook.slice(0, -concrete.length) : hook;
}
