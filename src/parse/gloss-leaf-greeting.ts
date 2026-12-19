/** Leaf family: names with a greeting suffix ([glosses.md § Round trip](../../docs/meta/glosses.md#round-trip)). */
import { nameRoot } from "./gloss-labels.js";
import { GREETING_STANCE } from "./morph-gloss-tables.js";
import { leafEntry, ofCore } from "./gloss-leaf-entry.js";
import type { GlossIndex } from "./gloss-inverse.js";
import { spellCode } from "./word-codes.js";

/** Greeting stance label → its vowel (`minutes` → `o`), the glosser's table read backward. */
const VOWEL_BY_STANCE = new Map(Object.entries(GREETING_STANCE).map(([vowel, label]) => [label, vowel]));

/**
 * A name with a greeting suffix (conversation-length.md): the name's root, `x`, the stance vowel and **-n**, with any
 * role letter in front (`y-Azozon-minutes` → `yazozoxon`, `Alazun-ask` → `alazuxen`); the ending as the inventory spells it.
 */
export function greetingCandidates(core: string, index: GlossIndex): string[] {
  const greeting = core.match(/^((?:th|gl|[zdbvgwhxy])-)?([A-Z].*)-([a-z]+)$/);
  const root = greeting ? nameRoot(greeting[2]!) : undefined;
  const vowel = greeting ? VOWEL_BY_STANCE.get(greeting[3]!) : undefined;
  if (!greeting || !root || !vowel) return [];
  return [`${(greeting[1] ?? "").replace(/-$/, "")}${root}x${vowel}${spellCode("parser.WORD_ENDING_CONSTRUCTIONS", "n", index.inventory)}`];
}

/** The family's leaf entry: tried at order 160 among the leaf families (gloss-leaf.ts). */
export const GREETING_LEAVES = leafEntry(160, ofCore(greetingCandidates));
