/** Leaf family: fractions ([glosses.md § Round trip](../../docs/meta/glosses.md#round-trip)). */
import { digitSyllables } from "./gloss-numbers.js";
import type { GlossIndex } from "./gloss-inverse.js";
import { leafEntry, ofCore } from "./gloss-leaf-entry.js";
import { spokenOfWritten } from "./number-marker.js";
import { leafPattern } from "./leaf-front.js";
import { ROLE } from "./role-jobs.js";

const FRACTION_DIGITS: Record<string, string> = { half: "2", third: "3", quarter: "4" };

/**
 * A fraction, a minus number right after a plain noun or a count (measures-and-percent.md#fractions): `g-half-of` →
 * `grudol`, `g-one-12th-of` → `g-12`, in the preferred writing first (number-markers.md#writing-style-numeric-vs-spelled).
 * The word is built in codes, but for its marker, digits and number words, which no code table row trades
 * (code-table.ts), so the word step (`spellBuilt`) leaves them as written: they are spelled here by the index's inventory.
 */
export function fractionCandidates(core: string, index: GlossIndex): string[] {
  const fraction = leafPattern(String.raw`(?:(half|third|quarter)|one-(\d+)(?:st|nd|rd|th))-of`, [ROLE.adjective]).exec(core);
  if (!fraction?.[1]) return [];
  const front = fraction[1];
  const digits = fraction[2] ? FRACTION_DIGITS[fraction[2]]! : fraction[3]!;
  const spelled = `${front}${spokenOfWritten("-", index.inventory)}${[...digits].map((digit) => digitSyllables(index.inventory)[Number(digit)]).join("")}l`;
  return digits.length > 1 ? [`${front}-${digits}`, spelled] : [spelled, `${front}-${digits}`];
}

/** The family's leaf entry: tried at order 80 among the leaf families (gloss-leaf.ts). */
export const FRACTION_LEAVES = leafEntry(80, ofCore(fractionCandidates));
