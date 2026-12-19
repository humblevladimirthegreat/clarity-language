/** Leaf family: viewpoint laterals ([glosses.md § Round trip](../../docs/meta/glosses.md#round-trip)). */
import { glossEndings, type GlossIndex } from "./gloss-inverse.js";
import { codeInventory } from "./word-codes.js";
import { codeCandidates } from "./gloss-leaf.js";
import { leafEntry, ofCore } from "./gloss-leaf-entry.js";

/**
 * A viewpoint lateral (viewpoint.md#a-side-of-a-facing-person): the direction root, `th`, then the anchor as its noun would be
 * written without the role letter (`h-west-th-Ahelan` → `hewuho` + `th` + `ahelan`, `h-west-th-←Alazun` →
 * `hewuhothalazur`, `h-west-th-listener` → `hewuhothawan`); a landmark anchor is `e` and the word's ending
 * (`g-south-th-landmark` → `gazuhothel`). In codes, the anchor from the anchor leaf's code candidates.
 */
export function lateralCandidates(core: string, index: GlossIndex): string[] {
  const leaf = core.match(/^((?:bl|gl|[zdbvgwh])-)?([a-z]+)-th-(.+)$/);
  if (!leaf) return [];
  const front = (leaf[1] ?? "").replace(/-$/, "");
  const anchors =
    leaf[3] === "landmark"
      ? glossEndings(codeInventory()).map((ending) => `e${ending}`)
      : codeCandidates(`z-${leaf[3]}`, index, false).flatMap((form) => (form.startsWith("z") ? [form.slice(1)] : []));
  return [...(index.roots.get(leaf[2]!) ?? [])].flatMap((root) => anchors.map((anchor) => `${front}${root}th${anchor}`));
}

/** The family's leaf entry: tried at order 140 among the leaf families (gloss-leaf.ts). */
export const LATERAL_LEAVES = leafEntry(140, ofCore(lateralCandidates));
