/** Leaf family: ability words ([glosses.md § Round trip](../../docs/meta/glosses.md#round-trip)). */
import { built, frontPartsOf, part, X_SEAM, type BuiltWord, endingPart, vowelPart } from "../forms/built.js";
import type { GlossIndex } from "./gloss-inverse.js";
import { ABIL_ABSTRACT, ABILITY_STANCE, jobsByLabel } from "./morph-gloss-tables.js";
import { leafEntry, ofCore } from "./gloss-leaf-entry.js";
import { membersIn } from "../forms/set-jobs.js";
import { ENDING } from "../grammar/jobs.generated.js";
import { leafPattern } from "../forms/leaf-front.js";
import type { SingleVowelJob } from "../forms/vowel-parts.js";

/** Ability stance label → its vowel after the `x` seam (can-and-cant.md#ability), reversed from `ABILITY_STANCE`. */
const ABILITY_VOWEL = jobsByLabel(ABILITY_STANCE);

/** An ability label at the end of a gloss body: the body before it and the stance vowel (`sing-unable-temporary` → `sing`, `back`). */
export function abilityTail(body: string): { host: string; vowel: SingleVowelJob } | undefined {
  for (const [label, vowel] of ABILITY_VOWEL) {
    if (body.endsWith(`-${label}`)) return { host: body.slice(0, -label.length - 1), vowel };
  }
  return undefined;
}

/**
 * An ability word (can-and-cant.md#ability): the host root, `x`, the stance vowel, and the ending the host's sense
 * names (`v-sing-able` → `vozuyexal`, `v-expression-able` → `vozuyexam`); `ABIL` is the hostless ability root
 * (`h-ABIL-unable-temporary` → `hodaxol`), its **-m** marked (`w-ABIL-able.abstract` → `wodaxam`), and a resumed host
 * is **-r** (`v-←walk-able` → `vowuroxar`). In codes.
 */
export function abilityCandidates(core: string, index: GlossIndex): BuiltWord[] {
  const leaf = leafPattern(String.raw`(←)?(.+)`).exec(core);
  if (!leaf) return [];
  const abstract = leaf[3]!.endsWith(ABIL_ABSTRACT);
  const tail = abilityTail(abstract ? leaf[3]!.slice(0, -ABIL_ABSTRACT.length) : leaf[3]!);
  if (!tail || (abstract && (tail.host !== "ABIL" || leaf[2]))) return [];
  const front = frontPartsOf(leaf[1]);
  const roots = tail.host === "ABIL" ? (index.ability ? [index.ability] : []) : [...(index.roots.get(tail.host) ?? [])];
  const plain = tail.host === "ABIL" ? membersIn("parser.ENDINGS", "parser.WORD_ENDING_CONSTRUCTIONS").filter((ending) => ending !== ENDING.abstract) : membersIn("parser.ENDINGS", "parser.WORD_ENDING_CONSTRUCTIONS");
  const endings = leaf[2] ? [ENDING.resume] : abstract ? [ENDING.abstract] : plain;
  return roots.flatMap((root) => endings.map((ending) => built(front, part("root", root), X_SEAM, vowelPart("stance", tail.vowel), endingPart(ending))));
}

/** The family's leaf entry: tried at order 130 among the leaf families (gloss-leaf.ts). */
export const ABILITY_LEAVES = leafEntry(130, ofCore(abilityCandidates));
