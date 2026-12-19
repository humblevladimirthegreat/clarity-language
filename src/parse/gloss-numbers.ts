/** Number words and mid-word `x` compounds spelled from their glosses ([glosses.md § Round trip](../../docs/meta/glosses.md#round-trip)). */
import { membersByJob, perInventory } from "../forms/inventory.js";
import type { GlossIndex } from "./gloss-inverse.js";
import { cardinalEnglish } from "./morph-gloss-tables.js";
import { spellCode } from "./word-codes.js";

/** Digit → its spoken syllable in the given inventory (`form.digit`, numbers.md#counts). */
export const digitSyllables = perInventory((inventory): readonly string[] => Object.values(membersByJob(inventory, "form.digit")));

/** Marker symbol → its spoken vowel after `r` (number-markers.md#writing-preferred-shorthand). */
export const MARKER_VOWEL: Record<string, string> = { "+": "a", "-": "u", "#": "o" };

/** Number form suffix → the ending it marks, spoken and as its written mark (glosses.md *Form suffixes*). */
export const NUMBER_ENDING: Record<string, { ending: string; mark: string }> = {
  "": { ending: "l", mark: "" },
  ".about": { ending: "m", mark: "~" },
  ".named": { ending: "n", mark: "@" },
  ".again": { ending: "r", mark: "=" },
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
 */
export function numberCandidates(core: string, index: GlossIndex): string[] {
  const leaf = core.match(/^((?:th|bl|gl|[zdbvgwhxy])-)?(←)?(.+?)(\.about|\.named|\.again)?(?:\.spelled|\.short)?$/);
  if (!leaf) return [];
  const number = numberOfLabel(leaf[3]!);
  const vowel = number && MARKER_VOWEL[number.marker];
  if (!number || !vowel || (leaf[2] && leaf[4])) return [];
  const pos = (leaf[1] ?? "").replace(/-$/, "");
  const { ending, mark } = leaf[2] ? NUMBER_ENDING[".again"]! : NUMBER_ENDING[leaf[4] ?? ""]!;
  const syllables = [...number.digits].map((digit) => digitSyllables(index.inventory)[Number(digit)]).join("");
  return [`${pos}r${vowel}${syllables}${spellCode("parser.WORD_ENDING_CONSTRUCTIONS", ending, index.inventory)}`, `${pos}${mark}${number.marker}${number.digits}`];
}

/** The forms a `-x-` sense chain leaf can be (`d-dog-x-walk`): each stem the chain names, on **-l** and **-m**, behind the leaf's role letter. */
export function compoundCandidates(core: string, index: GlossIndex): string[] {
  const leaf = core.match(/^((?:th|[zdbvgwhxy])-)?([a-z][a-z.-]*-x-[a-z.-]*[a-z])$/);
  if (!leaf) return [];
  const pos = (leaf[1] ?? "").replace(/-$/, "");
  return chainStems(leaf[2]!, index).flatMap((stem) => ["l", "m"].map((ending) => `${pos}${stem}${spellCode("parser.WORD_ENDING_CONSTRUCTIONS", ending, index.inventory)}`));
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
