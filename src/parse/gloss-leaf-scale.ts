/** Leaf family: digitless scale words ([glosses.md § Round trip](../../docs/meta/glosses.md#round-trip)). */
import type { GlossIndex } from "./gloss-inverse.js";
import { leafEntry, ofCore } from "./gloss-leaf-entry.js";
import { spokenOfWritten } from "./number-marker.js";
import { spellCode } from "./word-codes.js";

/** The digitless scale word on each role letter that has one, by its scale label (morph-gloss.ts `SCALE_GLOSS`). */
const SCALE_POS: Record<string, string> = { amount: "g", "how-often": "h", later: "b" };

/**
 * A digitless `+` shared after a rank or tie join names its scale (comparative-arity.md#amount-scale): `g-amount` →
 * `gral`, `h-how-often` → `hral`, `b-later` → `bral`, and `.about` on **-m** (`gram`). The spelled writing, the
 * preferred one with no digit (number-markers.md#writing-style-numeric-vs-spelled). The ending is its code, written as
 * the index's inventory spells it, as it spells the marker.
 */
export function scaleCandidates(core: string, index: GlossIndex): string[] {
  const scale = core.match(/^([ghb])-(amount|how-often|later)(\.about)?$/);
  if (!scale || SCALE_POS[scale[2]!] !== scale[1]) return [];
  return [`${scale[1]}${spokenOfWritten("+", index.inventory)}${spellCode("parser.WORD_ENDING_CONSTRUCTIONS", scale[3] ? "m" : "l", index.inventory)}`];
}

/** The family's leaf entry: tried at order 60 among the leaf families (gloss-leaf.ts). */
export const SCALE_LEAVES = leafEntry(60, ofCore(scaleCandidates));
