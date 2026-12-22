/** Leaf family: stance words with a holder seam ([glosses.md § Round trip](../../docs/meta/glosses.md#round-trip)). */
import type { GlossIndex } from "./gloss-inverse.js";
import { codeCandidates } from "./gloss-leaf.js";
import { leafEntry, ofCore } from "./gloss-leaf-entry.js";
import { frontCode, frontLeaf, splitLeaf } from "./leaf-front.js";
import { ROLE } from "./role-jobs.js";

/** The endings a holder's host word takes, as codes (holder.md#naming-whose-view-a-sentence-gives). */
const HOST_ENDINGS = ["l", "m", "r"];

/**
 * A stance word with a holder seam (holder.md#naming-a-holder): the channel or MAY word keeps its own **-l**, **-m** or
 * **-r**, and the holder follows as the noun for that person would be written, without its role letter
 * (`th-CLUES-Azozon` → `theyom` + `azozon`, `th-CLUES-←Azozon` → `theyomazozor`, `th-CLUES-person` → `theyomeyel`).
 * In codes: the host is one of the index's forms and the holder one of the holder leaf's code candidates, read by
 * their letters as the default inventory writes them.
 */
export function holderCandidates(core: string, index: GlossIndex): string[] {
  if (splitLeaf(core).front !== ROLE.stance) return [];
  const [stance, noun] = [frontCode(ROLE.stance), frontCode(ROLE.subject)];
  const parts = core.split("-");
  const out: string[] = [];
  for (let k = 2; k < parts.length; k++) {
    const words = [...(index.forms.get(parts.slice(0, k).join("-")) ?? [])].filter((form) => form.startsWith(stance) && HOST_ENDINGS.some((one) => form.endsWith(one)));
    if (words.length === 0) continue;
    const holders = codeCandidates(frontLeaf(ROLE.subject, parts.slice(k).join("-")), index, false).filter((form) => form.startsWith(noun));
    for (const word of words) for (const holder of holders) out.push(word + holder.slice(noun.length));
  }
  return out;
}

/** The family's leaf entry: tried at order 110 among the leaf families (gloss-leaf.ts). */
export const HOLDER_LEAVES = leafEntry(110, ofCore(holderCandidates));
