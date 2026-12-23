/** Leaf family: names ([glosses.md § Round trip](../../docs/meta/glosses.md#round-trip)). */
import { built, endingPart, frontPartsOf, part } from "../forms/built.js";
import { ENDING } from "../grammar/jobs.generated.js";
import { nameRoots } from "./gloss-labels.js";
import type { Leaf, LeafForms } from "./gloss-leaf.js";
import { leafEntry } from "./gloss-leaf-entry.js";
import { leafPattern, NAME_FRONTS } from "../forms/leaf-front.js";

/** A name on **-n**; `Azawan.instance` is **-ln**, one thing the name applies to (proper-names.md#name-instance--ln). */
export function nameLeaf({ core, suffix }: Leaf): LeafForms {
  const named = leafPattern(String.raw`([A-Z].*?)(\.instance)?`, NAME_FRONTS).exec(core);
  if (!named) return { forms: [] };
  const ending = endingPart(named[3] ? ENDING.nameInstance : ENDING.named);
  return {
    forms: nameRoots(named[2]!).map((root) => built(frontPartsOf(named[1]), part("root", root), ending, suffix)),
  };
}

/** The family's leaf entry: tried at order 150 among the leaf families (gloss-leaf.ts). */
export const NAME_LEAVES = leafEntry(150, nameLeaf);
