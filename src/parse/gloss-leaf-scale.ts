/** Leaf family: digitless scale words ([glosses.md § Round trip](../../docs/meta/glosses.md#round-trip)). */
import type { GlossIndex } from "./gloss-inverse.js";
import { leafEntry, ofCore } from "./gloss-leaf-entry.js";
import { spokenOfWritten } from "./number-marker.js";
import { splitLeaf } from "./leaf-front.js";
import { SCALE_GLOSS } from "./morph-gloss-tables.js";
import { isRole, roleCode } from "./role-jobs.js";

/**
 * A digitless `+` shared after a rank or tie join names its scale (comparative-arity.md#amount-scale): `g-amount` →
 * `gral`, `h-how-often` → `hral`, `b-later` → `bral`, and `.about` on **-m** (`gram`). The spelled writing, the
 * preferred one with no digit (number-markers.md#writing-style-numeric-vs-spelled).
 * The word is built in codes, but for its marker, digits and number words, which no code table row trades
 * (code-table.ts), so the word step (`spellBuilt`) leaves them as written: they are spelled here by the index's inventory.
 */
export function scaleCandidates(core: string, index: GlossIndex): string[] {
  const { front, label } = splitLeaf(core);
  const [, scale, about] = /^(.*?)(\.about)?$/.exec(label)!;
  if (!isRole(front) || SCALE_GLOSS[front] !== scale) return [];
  return [`${roleCode(front)}${spokenOfWritten("+", index.inventory)}${about ? "m" : "l"}`];
}

/** The family's leaf entry: tried at order 60 among the leaf families (gloss-leaf.ts). */
export const SCALE_LEAVES = leafEntry(60, ofCore(scaleCandidates));
