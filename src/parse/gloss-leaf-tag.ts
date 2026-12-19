/** Leaf family: tag pronouns ([glosses.md § Round trip](../../docs/meta/glosses.md#round-trip)). */
import type { Leaf, LeafForms } from "./gloss-leaf.js";
import { leafEntry } from "./gloss-leaf-entry.js";
import { spellCode } from "./word-codes.js";

/**
 * Tag pronoun: `tag.A` → `wa` + **-l**; `←tag.A` is **-r**, `←tag.A.part` is **-m**, `tag.A.name` (a pseudonym) is
 * **-n**; a pair `←tag.A+E` is `wae`. A tag leaf is the last family tried.
 */
export function tagLeaf({ core, suffix, index }: Leaf): LeafForms {
  const tag = core.match(/^((?:th|gl|bl|[zdbvgwhxy])-)?(←)?tag\.([AEOU](?:\+[AEOU])?)(\.part|\.name)?$/);
  if (!tag) return { forms: [] };
  const ending = tag[4] === ".name" ? "n" : !tag[2] ? "l" : tag[4] === ".part" ? "m" : "r";
  return {
    forms: [`${(tag[1] ?? "").replace(/-$/, "")}w${tag[3]!.replace("+", "").toLowerCase()}${spellCode("parser.WORD_ENDING_CONSTRUCTIONS", ending, index.inventory)}${suffix}`],
    last: true,
  };
}

/** The family's leaf entry: tried at order 30 among the leaf families (gloss-leaf.ts). */
export const TAG_LEAVES = leafEntry(30, tagLeaf);
