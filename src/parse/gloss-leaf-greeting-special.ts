/**
 * Leaf family: a discourse special with a greeting suffix ([glosses.md § Round trip](../../docs/meta/glosses.md#round-trip);
 * conversation-length.md: `uwexun.`, `speaker-passing`).
 */
import { built, endingPart, part, X_SEAM, type BuiltWord } from "../forms/built.js";
import { GREETING_STANCE, specialPronoun } from "./morph-gloss-tables.js";
import { ENDING } from "../grammar/jobs.generated.js";
import { leafEntry, ofCore } from "./gloss-leaf-entry.js";
import type { GlossIndex } from "./gloss-inverse.js";

/** Greeting stance label → its vowel (`minutes` → `o`), the glosser's table read backward. */
const VOWEL_BY_STANCE = new Map(Object.entries(GREETING_STANCE).map(([vowel, label]) => [label, vowel]));

/**
 * A special's greeting (conversation-length.md): the special's root, `x`, the stance vowel and **-n**, read off the
 * glosser's tables backward (`speaker-passing` → `uwexun`); in codes.
 */
export function specialGreetingCandidates(core: string, index: GlossIndex): BuiltWord[] {
  const greeting = core.match(/^([a-z]+)-([a-z]+)$/);
  const vowel = greeting ? VOWEL_BY_STANCE.get(greeting[2]!) : undefined;
  if (!greeting || !vowel) return [];
  return Object.entries(specialPronoun())
    .filter(([, label]) => label === greeting[1])
    .map(([root]) => built(part("root", root), X_SEAM, part("stance", vowel), endingPart(ENDING.named)));
}

/** The family's leaf entry: tried at order 165, after names with a greeting suffix (gloss-leaf-greeting.ts). */
export const SPECIAL_GREETING_LEAVES = leafEntry(165, ofCore(specialGreetingCandidates));
