/** Number words and mid-word `x` compounds spelled from their glosses ([glosses.md § Round trip](../../docs/meta/glosses.md#round-trip)). */
import { membersByJob, perInventory } from "../forms/inventory.js";
import { spokenOfWritten } from "./number-marker.js";
import type { GlossIndex } from "./gloss-inverse.js";
import { cardinalEnglish } from "./morph-gloss-tables.js";
import { ENDING, endingCode } from "./ending-jobs.js";
import { leafPattern, ROLE_FRONTS } from "./leaf-front.js";

/** Digit → its spoken syllable in the given inventory (`form.digit`, numbers.md#counts). */
export const digitSyllables = perInventory((inventory): readonly string[] => Object.values(membersByJob(inventory, "form.digit")));

/** Number form suffix → the ending it marks, spoken and as its written mark (glosses.md *Form suffixes*). */
export const NUMBER_ENDING: Record<string, { ending: string; mark: string }> = {
  "": { ending: endingCode(ENDING.concrete), mark: "" },
  ".about": { ending: endingCode(ENDING.abstract), mark: "~" },
  ".named": { ending: endingCode(ENDING.named), mark: "@" },
  ".again": { ending: endingCode(ENDING.resume), mark: "=" },
};

const CARDINAL_DIGITS = new Map(Array.from({ length: 13 }, (_, n) => [cardinalEnglish(n), String(n)]));

/** A number label's marker and digits: `three`, `20` (count), `2nd` (rank), `minus-three`, `divided-by-three`. */
export function numberOfLabel(label: string): { marker: string; digits: string } | undefined {
  const digitsOf = (text: string): string | undefined => CARDINAL_DIGITS.get(text) ?? (/^\d+$/.test(text) ? text : undefined);
  const rank = label.match(/^(\d+)(?:st|nd|rd|th)$/);
  if (rank) return { marker: "#", digits: rank[1]! };
  const signed = label.match(/^(?:minus|divided-by)-(.+)$/);
  const digits = digitsOf(signed ? signed[1]! : label);
  return digits === undefined ? undefined : { marker: signed ? "-" : "+", digits };
}

/**
 * The forms a number-word leaf can be (glosses.md#round-trip: one gloss, one word): `g-three` → `gragel`, `g+3`;
 * `z-twelve.about` → `zrabadom`, `z~+12`; `d-←three` (a resume) → `drager`, `d=+3`. Both writings are candidates; the
 * re-gloss check keeps the one the surface suffix (`.spelled`, `.short`, or none for the preferred writing) names.
 * The word is built in codes, but for its marker, digits and number words, which no code table row trades
 * (code-table.ts), so the word step (`spellBuilt`) leaves them as written: they are spelled here by the index's inventory.
 */
export function numberCandidates(core: string, index: GlossIndex): string[] {
  const leaf = leafPattern(String.raw`(←)?(.+?)(\.about|\.named|\.again)?(?:\.spelled|\.short)?`).exec(core);
  if (!leaf) return [];
  const number = numberOfLabel(leaf[3]!);
  if (!number || (leaf[2] && leaf[4])) return [];
  const pos = leaf[1] ?? "";
  const { ending, mark } = leaf[2] ? NUMBER_ENDING[".again"]! : NUMBER_ENDING[leaf[4] ?? ""]!;
  const syllables = [...number.digits].map((digit) => digitSyllables(index.inventory)[Number(digit)]).join("");
  return [`${pos}${spokenOfWritten(number.marker, index.inventory)}${syllables}${ending}`, `${pos}${mark}${number.marker}${number.digits}`];
}

/** The forms a `-x-` sense chain leaf can be (`d-dog-x-walk`): each stem the chain names, on **-l** and **-m**, behind the leaf's role letter, in codes. */
export function compoundCandidates(core: string, index: GlossIndex): string[] {
  const leaf = leafPattern(String.raw`([a-z][a-z.-]*-x-[a-z.-]*[a-z])`, ROLE_FRONTS).exec(core);
  if (!leaf) return [];
  const pos = leaf[1] ?? "";
  return chainStems(leaf[2]!, index).flatMap((stem) => [ENDING.concrete, ENDING.abstract].map(endingCode).map((ending) => `${pos}${stem}${ending}`));
}

/** The stems (no role letter, no ending) a sense chain names: each sense's roots, joined by `x` (`dog-x-walk` → `odozexowuro`). */
export function chainStems(chain: string, index: GlossIndex): string[] {
  let stems = [""];
  for (const sense of chain.split("-x-")) {
    const roots = [...(index.roots.get(sense) ?? [])];
    if (roots.length === 0) return [];
    stems = stems.flatMap((stem) => roots.map((root) => (stem ? `${stem}x${root}` : root)));
    if (stems.length > 16) return [];
  }
  return stems;
}
