/** Leaf family: stance words with a holder seam ([glosses.md § Round trip](../../docs/meta/glosses.md#round-trip)). */
import type { GlossIndex } from "./gloss-inverse.js";
import { leafCandidates } from "./gloss-leaf.js";
import { leafEntry, ofCore } from "./gloss-leaf-entry.js";

/**
 * A stance word with a holder seam (holder.md#naming-a-holder): the channel or MAY word keeps its own **-l**, **-m** or
 * **-r**, and the holder follows as the noun for that person would be written, without its role letter
 * (`th-CLUES-Azozon` → `theyom` + `azozon`, `th-CLUES-←Azozon` → `theyomazozor`, `th-CLUES-person` → `theyomeyel`).
 */
export function holderCandidates(core: string, index: GlossIndex): string[] {
  if (!core.startsWith("th-")) return [];
  const parts = core.split("-");
  const out: string[] = [];
  for (let k = 2; k < parts.length; k++) {
    const words = [...(index.forms.get(parts.slice(0, k).join("-")) ?? [])].filter((form) => /^th.*[lmr]$/.test(form));
    if (words.length === 0) continue;
    const holders = leafCandidates(`z-${parts.slice(k).join("-")}`, index, false).filter((form) => form.startsWith("z"));
    for (const word of words) for (const holder of holders) out.push(word + holder.slice(1));
  }
  return out;
}

/** The family's leaf entry: tried at order 110 among the leaf families (gloss-leaf.ts). */
export const HOLDER_LEAVES = leafEntry(110, ofCore(holderCandidates));
