/** Gloss labels back to their letters ([glosses.md § Round trip](../../docs/meta/glosses.md#round-trip)): role parts, reaches and pointers, and a name's root. */
import { nameLabelStem } from "../forms/name-labels.js";
import { ENDING, ROLE } from "../grammar/jobs.generated.js";
import { memberCode, memberText } from "../forms/set-jobs.js";
import { ROLE_PART, REACH_VOWEL, POINTER_VOWEL } from "./morph-gloss-tables.js";
import type { RolePart } from "./types.js";
import type { Code } from "../forms/spelling.js";

/** Role part label → its role (`agent` → the subject's), the inverse of `ROLE_PART`. */
const PART_BY_LABEL: ReadonlyMap<string, RolePart> = new Map(Object.values(ROLE).map((part) => [ROLE_PART[part], part]));

/** A role part label's letters in codes (`agent` → `z`), as a role word or a pointer built in codes holds its part; throws on a label no part has. */
export function partCode(label: string): Code {
  const part = PART_BY_LABEL.get(label);
  if (part === undefined) throw new Error(`no role part is labelled ${label}`);
  return memberCode("form.roleLetter", part);
}

/** Label reach label → its vowel (`episode` → `u`), the inverse of `REACH_VOWEL`. */
export const REACH_BY_LABEL: Record<string, string> = Object.fromEntries(
  Object.entries(REACH_VOWEL).map(([vowel, label]) => [label, vowel]),
);

/** A role word's front, `REACH-PART` (`episode-agent`), then the rest. */
export const ROLE_FRONT = new RegExp(
  `^(${Object.keys(REACH_BY_LABEL).join("|")})-(${[...PART_BY_LABEL.keys()].join("|")})(.*)$`,
);

/** Role pointer label → its vowel (`same` → `e`), the inverse of `POINTER_VOWEL`. */
export const POINTER_BY_LABEL: Record<string, string> = Object.fromEntries(
  Object.entries(POINTER_VOWEL).map(([vowel, label]) => [label, vowel]),
);

/**
 * The root of a name gloss (`Azozon` → `azozo`, `-x-` pieces joined by `x`), or undefined when the label is not a
 * capitalized name ending in the code of the `named` ending (**-n**): the gloss index reads a label as the code tables
 * write it (`codeNameLabels`, name-labels.ts).
 */
export function nameRoot(label: string): string | undefined {
  if (!/^[A-Z]/.test(label)) return undefined;
  return nameLabelStem(label.split("-x-").join("x"), memberText("parser.WORD_ENDING_CONSTRUCTIONS", ENDING.named));
}

/**
 * A name's roots: the label as written, and for a name compound also each earlier name without its own **-n**, when
 * the label shows a whole name there (`Azozon-x-Alazun` → `azozoxalazu`, compounds.md); in codes, as {@link nameRoot}.
 */
export function nameRoots(label: string): string[] {
  const root = nameRoot(label);
  if (!root) return [];
  const named = memberText("parser.WORD_ENDING_CONSTRUCTIONS", ENDING.named);
  const names = label.split("-x-");
  const compound = names.map((name, i) => nameLabelStem(name, named) ?? (i < names.length - 1 ? name.toLowerCase() : "")).join("x");
  return compound === root ? [root] : [root, compound];
}
