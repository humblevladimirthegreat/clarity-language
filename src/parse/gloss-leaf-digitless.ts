/** Leaf family: digitless number words ([glosses.md § Round trip](../../docs/meta/glosses.md#round-trip)). */
import { built, endingPart, frontPartsOf, type BuiltWord } from "../forms/built.js";
import type { GlossIndex } from "./gloss-inverse.js";
import { plainSpokenPart } from "../forms/spoken-number.js";
import { leafEntry, ofCore } from "./gloss-leaf-entry.js";
import { HOSTED, leafPattern } from "./leaf-front.js";
import { ENDING } from "./ending-jobs.js";
import { ROLE } from "./role-jobs.js";

/**
 * A number with no digits, as the glosser labels it (morph-gloss-labels.ts `numberLabel`): an unmeasured offset on
 * `/b/` or a hosted `bl-` (evidentiality.md#forecast: `bl-later` → `blral`, `bl-earlier` → `blrul`), or a sign
 * and a digitless exponent (`bl-+-e-` → `blrawul`); `.about` is **-m**. The spelled writing, the preferred one with no
 * digit (number-markers.md#writing-style-numeric-vs-spelled).
 * Its marker, digits and number words are no code table row's, so `spoken-number.ts` spells them by the index's inventory.
 */
export function digitlessCandidates(core: string, index: GlossIndex): BuiltWord[] {
  const offset = leafPattern(String.raw`(later|earlier)(\.about)?`, [ROLE.extraNoun, HOSTED]).exec(core);
  if (offset?.[1]) return [built(frontPartsOf(offset[1]), plainSpokenPart(offset[2] === "later" ? "+" : "-", "", index.inventory), endingPart(offset[3] ? ENDING.abstract : ENDING.concrete))];
  const exp = leafPattern(String.raw`([+\-#])-(e-?)(\.about)?`).exec(core);
  if (!exp) return [];
  return [built(frontPartsOf(exp[1]), plainSpokenPart(exp[2]!, exp[3]!, index.inventory), endingPart(exp[4] ? ENDING.abstract : ENDING.concrete))];
}

/** The family's leaf entry: tried at order 70 among the leaf families (gloss-leaf.ts). */
export const DIGITLESS_LEAVES = leafEntry(70, ofCore(digitlessCandidates));
