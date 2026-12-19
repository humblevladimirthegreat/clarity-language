/** Leaf family: ability words ([glosses.md § Round trip](../../docs/meta/glosses.md#round-trip)). */
import type { GlossIndex } from "./gloss-inverse.js";
import { glossEndings } from "./gloss-inverse.js";
import { formOfJob } from "../forms/inventory.js";
import { ABIL_ABSTRACT, ABILITY_STANCE } from "./morph-gloss-tables.js";
import { leafEntry, ofCore } from "./gloss-leaf-entry.js";
import { spellCode, spellFront } from "./word-codes.js";

/** Ability stance label → its vowel after the `x` seam (can-and-cant.md#ability), reversed from `ABILITY_STANCE`. */
const ABILITY_VOWEL = new Map(Object.entries(ABILITY_STANCE).map(([vowel, label]) => [label, vowel]));

/** An ability label at the end of a gloss body: the body before it and the stance vowel (`sing-unable-temporary` → `sing`, `o`). */
export function abilityTail(body: string): { host: string; vowel: string } | undefined {
  for (const [label, vowel] of ABILITY_VOWEL) {
    if (body.endsWith(`-${label}`)) return { host: body.slice(0, -label.length - 1), vowel };
  }
  return undefined;
}

/**
 * An ability word (can-and-cant.md#ability): the host root, `x`, the stance vowel, and the ending the host's sense
 * names (`v-sing-able` → `vozuyexal`, `v-expression-able` → `vozuyexam`); `ABIL` is the hostless ability root
 * (`h-ABIL-unable-temporary` → `hodaxol`), its **-m** marked (`w-ABIL-able.abstract` → `wodaxam`), and a resumed host
 * is **-r** (`v-←walk-able` → `vowuroxar`).
 */
export function abilityCandidates(core: string, index: GlossIndex): string[] {
  const leaf = core.match(/^((?:th|gl|bl|[zdbvgwhxy])-)?(←)?(.+)$/);
  if (!leaf) return [];
  const abstract = leaf[3]!.endsWith(ABIL_ABSTRACT);
  const tail = abilityTail(abstract ? leaf[3]!.slice(0, -ABIL_ABSTRACT.length) : leaf[3]!);
  if (!tail || (abstract && (tail.host !== "ABIL" || leaf[2]))) return [];
  const front = spellFront((leaf[1] ?? "").replace(/-$/, ""), index.inventory);
  const roots = tail.host === "ABIL" ? (index.ability ? [index.ability] : []) : [...(index.roots.get(tail.host) ?? [])];
  const abstractEnding = formOfJob(index.inventory, "parser.ENDINGS", "abstract");
  const plain = tail.host === "ABIL" ? glossEndings(index.inventory).filter((ending) => ending !== abstractEnding) : glossEndings(index.inventory);
  const endings = leaf[2] ? [spellCode("parser.WORD_ENDING_CONSTRUCTIONS", "r", index.inventory)] : abstract ? [abstractEnding] : plain;
  return roots.flatMap((root) => endings.map((ending) => `${front}${root}x${tail.vowel}${ending}`));
}

/** The family's leaf entry: tried at order 130 among the leaf families (gloss-leaf.ts). */
export const ABILITY_LEAVES = leafEntry(130, ofCore(abilityCandidates));
