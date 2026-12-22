/** Leaf family: viewpoint laterals ([glosses.md § Round trip](../../docs/meta/glosses.md#round-trip)). */
import { glossEndings, type GlossIndex } from "./gloss-inverse.js";
import { codeInventory } from "./word-codes.js";
import { codeCandidates } from "./gloss-leaf.js";
import { leafEntry, ofCore } from "./gloss-leaf-entry.js";
import { frontCode, frontLeaf, HOSTED, leafPattern, LEFT_BOUND, type LeafFront } from "./leaf-front.js";
import { ROLE } from "./role-jobs.js";

/** The fronts a lateral takes (viewpoint.md#a-side-of-a-facing-person): every role but a stance, a joiner and an act, and the bound two. */
const LATERAL_FRONTS: readonly LeafFront[] = [ROLE.subject, ROLE.object, ROLE.extraNoun, ROLE.verb, ROLE.adjective, ROLE.nextDescriber, ROLE.adverb, LEFT_BOUND, HOSTED];

/**
 * A viewpoint lateral (viewpoint.md#a-side-of-a-facing-person): the direction root, `th`, then the anchor as its noun would be
 * written without the role letter (`h-west-th-Ahelan` → `hewuho` + `th` + `ahelan`, `h-west-th-←Alazun` →
 * `hewuhothalazur`, `h-west-th-listener` → `hewuhothawan`); a landmark anchor is `e` and the word's ending
 * (`g-south-th-landmark` → `gazuhothel`). In codes, the anchor from the anchor leaf's code candidates.
 */
export function lateralCandidates(core: string, index: GlossIndex): string[] {
  const leaf = leafPattern(String.raw`([a-z]+)-th-(.+)`, LATERAL_FRONTS).exec(core);
  if (!leaf) return [];
  const front = leaf[1] ?? "";
  const noun = frontCode(ROLE.subject);
  const anchors =
    leaf[3] === "landmark"
      ? glossEndings(codeInventory()).map((ending) => `e${ending}`)
      : codeCandidates(frontLeaf(ROLE.subject, leaf[3]!), index, false).flatMap((form) => (form.startsWith(noun) ? [form.slice(noun.length)] : []));
  return [...(index.roots.get(leaf[2]!) ?? [])].flatMap((root) => anchors.map((anchor) => `${front}${root}th${anchor}`));
}

/** The family's leaf entry: tried at order 140 among the leaf families (gloss-leaf.ts). */
export const LATERAL_LEAVES = leafEntry(140, ofCore(lateralCandidates));
