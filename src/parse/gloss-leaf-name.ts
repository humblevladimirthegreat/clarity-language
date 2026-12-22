/** Leaf family: names ([glosses.md § Round trip](../../docs/meta/glosses.md#round-trip)). */
import { ENDING, endingCode } from "./ending-jobs.js";
import { nameRoots } from "./gloss-labels.js";
import type { Leaf, LeafForms } from "./gloss-leaf.js";
import { leafEntry } from "./gloss-leaf-entry.js";

/** A name on **-n**; `Azawan.instance` is **-ln**, one thing the name applies to (proper-names.md#name-instance--ln). In codes. */
export function nameLeaf({ core, suffix }: Leaf): LeafForms {
  const named = core.match(/^((?:th|gl|[zdbvgwhxy])-)?([A-Z].*?)(\.instance)?$/);
  if (!named) return { forms: [] };
  const ending = endingCode(named[3] ? ENDING.nameInstance : ENDING.named);
  return {
    forms: nameRoots(named[2]!).map((root) => `${(named[1] ?? "").replace(/-$/, "")}${root}${ending}${suffix}`),
  };
}

/** The family's leaf entry: tried at order 150 among the leaf families (gloss-leaf.ts). */
export const NAME_LEAVES = leafEntry(150, nameLeaf);
