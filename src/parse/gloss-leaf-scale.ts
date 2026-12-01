/** Leaf family: digitless scale words ([glosses.md § Round trip](../../docs/meta/glosses.md#round-trip)). */
import { leafEntry, ofCore } from "./gloss-leaf-entry.js";

/** The digitless scale word on each role letter that has one, by its scale label (morph-gloss.ts `SCALE_GLOSS`). */
const SCALE_POS: Record<string, string> = { amount: "g", "how-often": "h", later: "b" };

/**
 * A digitless `+` shared after a rank or tie join names its scale (comparative-arity.md#amount-scale): `g-amount` →
 * `gral`, `h-how-often` → `hral`, `b-later` → `bral`, and `.about` on **-m** (`gram`). The spelled writing, the
 * preferred one with no digit (number-markers.md#writing-style-numeric-vs-spelled).
 */
export function scaleCandidates(core: string): string[] {
  const scale = core.match(/^([ghb])-(amount|how-often|later)(\.about)?$/);
  if (!scale || SCALE_POS[scale[2]!] !== scale[1]) return [];
  return [`${scale[1]}ra${scale[3] ? "m" : "l"}`];
}

/** The family's leaf entry: tried at order 60 among the leaf families (gloss-leaf.ts). */
export const SCALE_LEAVES = leafEntry(60, ofCore(scaleCandidates));
