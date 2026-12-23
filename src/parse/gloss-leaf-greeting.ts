/** Leaf family: names with a greeting suffix ([glosses.md § Round trip](../../docs/meta/glosses.md#round-trip)). */
import { built, endingPart, frontPartsOf, part, X_SEAM, type BuiltWord } from "../forms/built.js";
import { ENDING } from "../grammar/jobs.generated.js";
import { nameRoot } from "./gloss-labels.js";
import { GREETING_STANCE } from "./morph-gloss-tables.js";
import { leafEntry, ofCore } from "./gloss-leaf-entry.js";
import type { GlossIndex } from "./gloss-inverse.js";
import { leafPattern, NAME_FRONTS } from "../forms/leaf-front.js";

/** Greeting stance label → its vowel (`minutes` → `o`), the glosser's table read backward. */
const VOWEL_BY_STANCE = new Map(Object.entries(GREETING_STANCE).map(([vowel, label]) => [label, vowel]));

/**
 * A name with a greeting suffix (conversation-length.md): the name's root, `x`, the stance vowel and **-n**, with any
 * role letter in front (`y-Azozon-minutes` → `yazozoxon`, `Alazun-ask` → `alazuxen`); in codes.
 */
export function greetingCandidates(core: string, index: GlossIndex): BuiltWord[] {
  const greeting = leafPattern(String.raw`([A-Z].*)-([a-z]+)`, NAME_FRONTS).exec(core);
  const root = greeting ? nameRoot(greeting[2]!) : undefined;
  const vowel = greeting ? VOWEL_BY_STANCE.get(greeting[3]!) : undefined;
  if (!greeting || !root || !vowel) return [];
  return [built(frontPartsOf(greeting[1]), part("root", root), X_SEAM, part("stance", vowel), endingPart(ENDING.named))];
}

/** The family's leaf entry: tried at order 160 among the leaf families (gloss-leaf.ts). */
export const GREETING_LEAVES = leafEntry(160, ofCore(greetingCandidates));
