/**
 * Which of its root's two senses a word has (word-endings.md#abstract-m): the everyday one on `-l`, the abstract one on
 * `-m`, and on `-r` the one of the word it resumes (resume-sense.md#resume-sense). *Azozon struggles* is not *Azozon
 * fights*, though `vuvuvum` and `vuvuvul` have one root: "the ending picks the sense as always"
 * (predication.md#in-progress). So the solver names the abstract sense of a root `R` `R_m`, and the everyday one `R`.
 */
import { ENDING, ROLE } from "../grammar/jobs.generated.js";
import type { PublishedRow } from "../lexicon-search.js";
import type { LexWord, SenseEnding, XFamily } from "../parse/types.js";
import { resumedWord } from "./read-context.js";

/**
 * The words built with `x` whose ending is their root's, as on the plain word: a verb with *can* in it ends in "the word's
 * usual ending" (can-and-cant.md#ability). On the others it says how long a feeling lasts or whose view it is.
 */
const SENSED: ReadonlySet<XFamily> = new Set(["role", "hookPrefix", "scope", "ability", "numeric", "compound"]);

/** Whether a word's ending is its root's, so that it picks a sense. */
const endsAsRoot = ({ family }: LexWord): boolean => (family.kind === "x" ? SENSED.has(family.xFamily) : family.kind === "content");

/**
 * The sense a word has, or undefined for a name, a word whose ending says something else, and a resume that reaches no
 * word and pins no sense.
 */
export function senseOf(word: LexWord): SenseEnding | undefined {
  if (!endsAsRoot(word)) return undefined;
  const first = word.ending === ENDING.resume ? (resumedWord(word) ?? word) : word;
  const ending = first.ending === ENDING.resume ? first.resumeSense : first.ending;
  return ending === ENDING.concrete || ending === ENDING.abstract ? ending : undefined;
}

/** Whether two words of one root say one sense of it, as far as either says one. */
export function sameSense(a: LexWord, b: LexWord): boolean {
  const [one, other] = [senseOf(a), senseOf(b)];
  return !one || !other || one === other;
}

/**
 * A root of `word` (its own, or a head of its compound) as the solver names it. A verb names its sense, and so does a
 * word on `/ɡ/` whose root names an event in either sense, since the act it says is under way is a verb's.
 */
export function sensedRoot(word: LexWord, root: string, published: ReadonlyMap<string, PublishedRow> | undefined): string {
  if (senseOf(word) !== ENDING.abstract) return root;
  const event = word.pos === ROLE.adjective ? published?.get(root)?.event : undefined;
  return word.pos === ROLE.verb || (event && event !== "none") ? `${root}_m` : root;
}
