/** Leaf family: digitless number words ([glosses.md § Round trip](../../docs/meta/glosses.md#round-trip)). */
import type { GlossIndex } from "./gloss-inverse.js";
import { formOfJob } from "../forms/inventory.js";
import { spokenOfWritten } from "./number-marker.js";
import { leafEntry, ofCore } from "./gloss-leaf-entry.js";
import { spellCode, spellFront } from "./word-codes.js";

/**
 * A mid-word `x` compound (compounds.md): its parts' senses joined at `-x-` (`z-peanut-x-butter` → `zuwedaxubudal`).
 * Every root each sense names, on each ending; the re-gloss check keeps the one whose ending gives these senses.
 */
/** A digitless exponent's job in `form.numberWord` (number-markers.md): `e` is `exponentUp` (`wa`), `e-` `exponentDown` (`wu`). */
const EXPONENT_JOB: Record<string, string> = { e: "exponentUp", "e-": "exponentDown" };

/**
 * A number with no digits, as the glosser labels it (morph-gloss-labels.ts `numberLabel`): an unmeasured offset on
 * `/b/` or a hosted `bl-` (evidentiality.md#forecast: `bl-later` → `blral`, `bl-earlier` → `blrul`), or a sign
 * and a digitless exponent (`bl-+-e-` → `blrawul`); `.about` is **-m**. The spelled writing, the preferred one with no
 * digit (number-markers.md#writing-style-numeric-vs-spelled). The ending is its code, written as the index's inventory
 * spells it.
 */
export function digitlessCandidates(core: string, index: GlossIndex): string[] {
  const offset = core.match(/^(bl?)-(later|earlier)(\.about)?$/);
  if (offset) return [`${spellFront(offset[1]!, index.inventory)}${spokenOfWritten(offset[2] === "later" ? "+" : "-", index.inventory)}${spellCode("parser.WORD_ENDING_CONSTRUCTIONS", offset[3] ? "m" : "l", index.inventory)}`];
  const exp = core.match(/^((?:th|gl|bl|[zdbvgwhxy])-)?([+\-#])-(e-?)(\.about)?$/);
  if (!exp) return [];
  const pos = spellFront((exp[1] ?? "").replace(/-$/, ""), index.inventory);
  return [`${pos}${spokenOfWritten(exp[2]!, index.inventory)}${formOfJob(index.inventory, "form.numberWord", EXPONENT_JOB[exp[3]!]!)}${spellCode("parser.WORD_ENDING_CONSTRUCTIONS", exp[4] ? "m" : "l", index.inventory)}`];
}

/** The family's leaf entry: tried at order 70 among the leaf families (gloss-leaf.ts). */
export const DIGITLESS_LEAVES = leafEntry(70, ofCore(digitlessCandidates));
