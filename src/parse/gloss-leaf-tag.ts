/** Leaf family: tag pronouns ([glosses.md § Round trip](../../docs/meta/glosses.md#round-trip)). */
import { built, endingPart, frontPartsOf, part, W_SEAM } from "../forms/built.js";
import { ENDING } from "../grammar/jobs.generated.js";
import type { Leaf, LeafForms } from "./gloss-leaf.js";
import { leafEntry } from "./gloss-leaf-entry.js";
import { leafPattern } from "../forms/leaf-front.js";

/**
 * Tag pronoun: `tag.A` → `wa` + **-l**; `←tag.A` is **-r**, `←tag.A.part` is **-m**, `tag.A.name` (a pseudonym) is
 * **-n**; a pair `←tag.A+E` is `wae`. A tag leaf is the last family tried.
 */
export function tagLeaf({ core, suffix }: Leaf): LeafForms {
  const tag = leafPattern(String.raw`(←)?tag\.([AEOU](?:\+[AEOU])?)(\.part|\.name)?`).exec(core);
  if (!tag) return { forms: [] };
  const ending = endingPart(tag[4] === ".name" ? ENDING.named : !tag[2] ? ENDING.concrete : tag[4] === ".part" ? ENDING.abstract : ENDING.resume);
  return {
    forms: [built(frontPartsOf(tag[1]), W_SEAM, part("tag", tag[3]!.replace("+", "").toLowerCase()), ending, suffix)],
    last: true,
  };
}

/** The family's leaf entry: tried at order 30 among the leaf families (gloss-leaf.ts). */
export const TAG_LEAVES = leafEntry(30, tagLeaf);
