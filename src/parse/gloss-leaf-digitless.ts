/** Leaf family: digitless number words ([glosses.md § Round trip](../../docs/meta/glosses.md#round-trip)). */
import type { GlossIndex } from "./gloss-inverse.js";
import { MARKER_VOWEL } from "./gloss-numbers.js";
import { leafEntry, ofCore } from "./gloss-leaf-entry.js";
import { spellCode } from "./word-codes.js";

/**
 * A mid-word `x` compound (compounds.md): its parts' senses joined at `-x-` (`z-peanut-x-butter` → `zuwedaxubudal`).
 * Every root each sense names, on each ending; the re-gloss check keeps the one whose ending gives these senses.
 */
/** A digitless exponent's spoken syllable (number-markers.md): `e` → `wa`, `e-` → `wu`. */
const EXPONENT_SYLLABLE: Record<string, string> = { e: "wa", "e-": "wu" };

/**
 * A number with no digits, as the glosser labels it (morph-gloss-labels.ts `numberLabel`): an unmeasured offset on
 * `/b/` or a hosted `bl-` (evidentiality.md#forecast: `bl-later` → `blral`, `bl-earlier` → `blrul`), or a sign
 * and a digitless exponent (`bl-+-e-` → `blrawul`); `.about` is **-m**. The spelled writing, the preferred one with no
 * digit (number-markers.md#writing-style-numeric-vs-spelled). The ending is its code, written as the index's inventory
 * spells it.
 */
export function digitlessCandidates(core: string, index: GlossIndex): string[] {
  const offset = core.match(/^(bl?)-(later|earlier)(\.about)?$/);
  if (offset) return [`${offset[1]}r${offset[2] === "later" ? "a" : "u"}${spellCode("parser.WORD_ENDING_CONSTRUCTIONS", offset[3] ? "m" : "l", index.inventory)}`];
  const exp = core.match(/^((?:th|gl|bl|[zdbvgwhxy])-)?([+\-#])-(e-?)(\.about)?$/);
  if (!exp) return [];
  const pos = (exp[1] ?? "").replace(/-$/, "");
  return [`${pos}r${MARKER_VOWEL[exp[2]!]}${EXPONENT_SYLLABLE[exp[3]!]}${spellCode("parser.WORD_ENDING_CONSTRUCTIONS", exp[4] ? "m" : "l", index.inventory)}`];
}

/** The family's leaf entry: tried at order 70 among the leaf families (gloss-leaf.ts). */
export const DIGITLESS_LEAVES = leafEntry(70, ofCore(digitlessCandidates));
