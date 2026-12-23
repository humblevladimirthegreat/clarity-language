/** Leaf family: viewpoint laterals ([glosses.md § Round trip](../../docs/meta/glosses.md#round-trip)). */
import { built, frontPartsOf, part, TH_SEAM, type BuiltWord, endingPart, vowelPart } from "../forms/built.js";
import { type GlossIndex } from "./gloss-inverse.js";
import { codeCandidates } from "./gloss-leaf.js";
import { onRole } from "./gloss-leaf-holder.js";
import { leafEntry, ofCore } from "./gloss-leaf-entry.js";
import { frontLeaf, HOSTED, leafPattern, LEFT_BOUND, type LeafFront } from "../forms/leaf-front.js";
import { ROLE, VOWEL } from "../grammar/jobs.generated.js";
import { membersIn } from "../forms/set-jobs.js";

/** The fronts a lateral takes (viewpoint.md#a-side-of-a-facing-person): every role but a stance, a joiner and an act, and the bound two. */
const LATERAL_FRONTS: readonly LeafFront[] = [ROLE.subject, ROLE.object, ROLE.extraNoun, ROLE.verb, ROLE.adjective, ROLE.nextDescriber, ROLE.adverb, LEFT_BOUND, HOSTED];

/**
 * A viewpoint lateral (viewpoint.md#a-side-of-a-facing-person): the direction root, `th`, then the anchor as its noun would be
 * written without the role letter (`h-west-th-Ahelan` → `hewuho` + `th` + `ahelan`, `h-west-th-←Alazun` →
 * `hewuhothalazur`, `h-west-th-listener` → `hewuhothawan`); a landmark anchor is `e` and the word's ending
 * (`g-south-th-landmark` → `gazuhothel`). The anchor is one of the anchor leaf's candidates less its role letter.
 */
export function lateralCandidates(core: string, index: GlossIndex): BuiltWord[] {
  const leaf = leafPattern(String.raw`([a-z]+)-th-(.+)`, LATERAL_FRONTS).exec(core);
  if (!leaf) return [];
  const front = frontPartsOf(leaf[1]);
  const anchors =
    leaf[3] === "landmark"
      ? membersIn("parser.ENDINGS", "parser.WORD_ENDING_CONSTRUCTIONS").map((ending): BuiltWord => [vowelPart("reach", VOWEL.front), endingPart(ending)])
      : onRole(codeCandidates(frontLeaf(ROLE.subject, leaf[3]!), index, false), ROLE.subject).map((form) => form.slice(1));
  return [...(index.roots.get(leaf[2]!) ?? [])].flatMap((root) => anchors.map((anchor) => built(front, part("root", root), TH_SEAM, anchor)));
}

/** The family's leaf entry: tried at order 140 among the leaf families (gloss-leaf.ts). */
export const LATERAL_LEAVES = leafEntry(140, ofCore(lateralCandidates));
