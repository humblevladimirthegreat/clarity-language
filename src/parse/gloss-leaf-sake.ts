/** Leaf family: sake words ([glosses.md § Round trip](../../docs/meta/glosses.md#round-trip)). */
import { built, frontParts, part, TH_SEAM, type BuiltWord, codePart, endingPart } from "../forms/built.js";
import type { GlossIndex } from "./gloss-inverse.js";
import { EMOTION_DURATION, EMOTION_URGE, SAKE_GRAIN, SAKE_STANCE } from "./morph-gloss-tables.js";
import { leafEntry, ofCore } from "./gloss-leaf-entry.js";
import { splitLeaf } from "../forms/leaf-front.js";
import { ROLE } from "../grammar/jobs.generated.js";
import { memberCode } from "../forms/set-jobs.js";
import type { Ending } from "./types.js";

/** Label → its letters, from a letters → label table. */
function byLabel(table: Record<string, string>): Map<string, string> {
  return new Map(Object.entries(table).map(([letters, label]) => [label, letters]));
}

/** Label → its ending, from a table keyed by ending. */
function byLabelOfEnding(table: Partial<Record<Ending, string>>): Map<string, Ending> {
  return new Map(Object.entries(table).map(([ending, label]) => [label!, ending as Ending]));
}

const STANCE = byLabel(SAKE_STANCE);
const URGE = byLabel(EMOTION_URGE);
const DURATION = byLabelOfEnding(EMOTION_DURATION);

/**
 * A sake word (sakes.md#word-shape): role letter (`th`, `w` or `g`, sakes.md#sake-inventory), sake root, `th`, the
 * stance vowel, and the ending its grain names (`g-competence-met-for-a-while` → `guwatham`, `th-relatedness-ought-unasked` → `thawethem`). A feeling tail
 * (how-you-feel.md#feeling-word) turns the grain ending mid-word and adds the urge vowels and the duration ending
 * (`w-relatedness-unmet-modifiable-AIMED-LINGERING` → `wawethumem`).
 */
export function sakeCandidates(core: string, index: GlossIndex): BuiltWord[] {
  const { front, label } = splitLeaf(core);
  if (front !== ROLE.stance && front !== ROLE.nextDescriber && front !== ROLE.adjective) return [];
  const parts = label.split("-");
  const out: BuiltWord[] = [];
  for (let k = 1; k < parts.length; k++) {
    const vowel = STANCE.get(parts[k]!);
    const root = index.sakes?.get(parts.slice(0, k).join("-"));
    if (!vowel || !root) continue;
    const grains = Object.entries(SAKE_GRAIN[vowel] ?? {});
    const rest = parts.slice(k + 1);
    for (const [ending, grain] of grains) {
      const width = grain!.split("-").length;
      if (rest.slice(0, width).join("-") !== grain) continue;
      const stem = built(frontParts(front), part("root", root), TH_SEAM, part("stance", vowel));
      const grainEnding = ending as Ending;
      const tail = rest.slice(width);
      if (tail.length === 0) out.push([...stem, endingPart(grainEnding)]);
      if (tail.length !== 2) continue;
      const urge = URGE.get(tail[0]!);
      const duration = DURATION.get(tail[1]!);
      if (urge && duration) out.push([...stem, codePart("horizon", memberCode("parser.WORD_ENDING_CONSTRUCTIONS", grainEnding)), part("locus", urge), endingPart(duration)]);
    }
  }
  return out;
}

/** The family's leaf entry: tried at order 120 among the leaf families (gloss-leaf.ts). */
export const SAKE_LEAVES = leafEntry(120, ofCore(sakeCandidates));
