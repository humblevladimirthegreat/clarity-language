/** Leaf family: digitless scale words ([glosses.md § Round trip](../../docs/meta/glosses.md#round-trip)). */
import { built, endingPart, frontParts, type BuiltWord } from "../forms/built.js";
import type { GlossIndex } from "./gloss-inverse.js";
import { leafEntry, ofCore } from "./gloss-leaf-entry.js";
import { plainSpokenPart } from "../forms/spoken-number.js";
import { splitLeaf } from "../forms/leaf-front.js";
import { SCALE_GLOSS } from "./morph-gloss-tables.js";
import { isMemberJob } from "../forms/set-jobs.js";
import { ENDING } from "../grammar/jobs.generated.js";

/**
 * A digitless `+` shared after a rank or tie join names its scale (comparative-arity.md#amount-scale): `g-amount` →
 * `gral`, `h-how-often` → `hral`, `b-later` → `bral`, and `.about` on **-m** (`gram`). The spelled writing, the
 * preferred one with no digit (number-markers.md#writing-style-numeric-vs-spelled).
 * Its marker, digits and number words are no code table row's, so `spoken-number.ts` spells them by the index's inventory.
 */
export function scaleCandidates(core: string, index: GlossIndex): BuiltWord[] {
  const { front, label } = splitLeaf(core);
  const [, scale, about] = /^(.*?)(\.about)?$/.exec(label)!;
  if (!isMemberJob("form.roleLetter", front) || SCALE_GLOSS[front] !== scale) return [];
  return [built(frontParts(front), plainSpokenPart("+", "", index.inventory), endingPart(about ? ENDING.abstract : ENDING.concrete))];
}

/** The family's leaf entry: tried at order 60 among the leaf families (gloss-leaf.ts). */
export const SCALE_LEAVES = leafEntry(60, ofCore(scaleCandidates));
