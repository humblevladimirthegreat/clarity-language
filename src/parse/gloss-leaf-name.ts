/** Leaf family: names ([glosses.md § Round trip](../../docs/meta/glosses.md#round-trip)). */
import { nameRoots } from "./gloss-labels.js";
import type { Leaf, LeafForms } from "./gloss-leaf.js";
import { leafEntry } from "./gloss-leaf-entry.js";
import { spellCode } from "./word-codes.js";

/** A name on **-n**; `Azawan.instance` is **-ln**, one thing the name applies to (proper-names.md#name-instance--ln). */
export function nameLeaf({ core, suffix, index }: Leaf): LeafForms {
  const named = core.match(/^((?:th|gl|[zdbvgwhxy])-)?([A-Z].*?)(\.instance)?$/);
  if (!named) return { forms: [] };
  return {
    forms: nameRoots(named[2]!).map((root) => `${(named[1] ?? "").replace(/-$/, "")}${root}${spellCode("parser.WORD_ENDING_CONSTRUCTIONS", named[3] ? "ln" : "n", index.inventory)}${suffix}`),
  };
}

/** The family's leaf entry: tried at order 150 among the leaf families (gloss-leaf.ts). */
export const NAME_LEAVES = leafEntry(150, nameLeaf);
