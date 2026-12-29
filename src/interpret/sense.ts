/**
 * Which of its root's two senses a word has (word-endings.md#abstract-m): the everyday one on `-l`, the abstract one on
 * `-m`, and on `-r` the one of the word it resumes (resume-sense.md#resume-sense). A catastrophe is not a bomb, though
 * `abowum` and `abowul` have one root, nor is *Azozon struggles* *Azozon fights*: "the ending picks the sense as always"
 * (predication.md#in-progress). So the solver names the abstract sense of a root `R` `R_m`, and the everyday one `R`. A
 * word on `-r` with nothing before it to resume says one of the two and not which, so it is `R_r`, which neither is.
 */
import { ENDING } from "../grammar/jobs.generated.js";
import type { LexWord, SenseEnding, XFamily } from "../parse/types.js";
import { resumedWord } from "./read-context.js";

/**
 * The words built with `x` whose ending is their root's, as on the plain word: a verb with *can* in it ends in "the word's
 * usual ending" (can-and-cant.md#ability). On the others it says how long a feeling lasts or whose view it is.
 */
const SENSED: ReadonlySet<XFamily> = new Set(["role", "hookPrefix", "scope", "ability", "numeric", "compound"]);

/** Whether a word's ending is its root's, so that it picks a sense. */
export const endsAsRoot = ({ family }: LexWord): boolean => (family.kind === "x" ? SENSED.has(family.xFamily) : family.kind === "content");

/** The sense of a resume that reaches no word and pins no sense: one of its root's two, and nobody said which. */
const EITHER = ENDING.resume;

/**
 * The sense a word has (`EITHER` where it could be either), or undefined for a name and a word whose ending says
 * something else. A verb fused with a hook keeps the sense its left word is cited in, whatever the hook's own ending
 * (`vezuyolul` and `vezuyomul`, hook-compounds.md#hook-compounds).
 */
export function senseOf(word: LexWord): SenseEnding | typeof EITHER | undefined {
  const { family } = word;
  const fused = word.hookCompound ?? (family.kind === "hookCompound" ? family : family.kind === "x" ? family.stemHook : undefined);
  if (fused) return fused.leftEnding;
  if (!endsAsRoot(word)) return undefined;
  const first = word.ending === ENDING.resume ? (resumedWord(word) ?? word) : word;
  const ending = first.ending === ENDING.resume ? first.resumeSense : first.ending;
  return ending === ENDING.concrete || ending === ENDING.abstract ? ending : first.ending === ENDING.resume ? EITHER : undefined;
}

/** Whether two words of one root say one sense of it, as far as each has one. */
export function sameSense(a: LexWord, b: LexWord): boolean {
  const [one, other] = [senseOf(a), senseOf(b)];
  return !one || !other || one === other;
}

/** A root of `word` (its own, or a head of its compound) as the solver names it, in the sense the word's ending picks. */
export function sensedRoot(word: LexWord, root: string): string {
  const sense = senseOf(word);
  return sense === ENDING.abstract ? `${root}_m` : sense === EITHER ? `${root}_r` : root;
}
