/** Resume words in a retie: how the old spellings read a word, and the stem roots a later **-r** respells with. */

import { type ClassifyTables, classifiedShape } from "../parse/classify.js";
import { ENDING } from "../grammar/jobs.generated.js";
import type { Ending, MorphWord, MorphWordFamily } from "../parse/types.js";
import { retieCore } from "./rebuild.js";
import type { CoreRewrite } from "./tokens.js";

/**
 * How the old spellings read a word. A content **-r** spells its antecedent's whole stem
 * ([pronouns.md](../../docs/grammar/pronouns.md#resume-r)), so it respells exactly like its root.
 */
export type ResumeScope = {
  /** The shape the classifier reads under the old spellings (a lateral the word grammar saw as a sake). */
  reshape?: ((word: MorphWord) => MorphWord) | undefined;
};

type StemWord = {
  ending?: Ending;
  family: MorphWordFamily;
};

/** Roots a later `-r` can point back to (skip resume words themselves). */
export function antecedentStemRoots(word: StemWord): string[] {
  if (word.ending === ENDING.resume) {
    return [];
  }
  return contentStemRoots(word);
}

/** The roots of a word's stem: a content word's roots, both sides of a compound, a numeric `x` word's right roots; else none. */
export function contentStemRoots(word: StemWord): string[] {
  const family = word.family;
  if (family.kind === "content") return family.roots;
  if (family.kind === "x" && family.xFamily === "compound") {
    return [...family.leftRoots, ...(family.rightRoots ?? [])];
  }
  if (family.kind === "x" && family.xFamily === "numeric") return family.rightRoots ?? [];
  return [];
}

/** Retie each word as the old spellings read it (`tables` should know the old roots, see `bridgeTables`). */
export function resumeRewrite(map: ReadonlyMap<string, string>, tables?: ClassifyTables): CoreRewrite {
  const reshape = tables ? (word: MorphWord) => classifiedShape(word, tables) : undefined;
  return (core) => retieCore(core, map, { reshape });
}
