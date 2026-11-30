/** Gloss labels back to their letters ([glosses.md § Round trip](../../docs/meta/glosses.md#round-trip)): role parts, reaches and pointers, and a name's root. */
import { ROLE_PART, REACH_VOWEL, POINTER_VOWEL } from "./morph-gloss-tables.js";

export const PART_BY_LABEL: Record<string, string> = Object.fromEntries(
  Object.entries(ROLE_PART).map(([part, label]) => [label, part]),
);

export const REACH_BY_LABEL: Record<string, string> = Object.fromEntries(
  Object.entries(REACH_VOWEL).map(([vowel, label]) => [label, vowel]),
);

/** A role word's front, `REACH-PART` (`episode-agent`), then the rest. */
export const ROLE_FRONT = new RegExp(
  `^(${Object.keys(REACH_BY_LABEL).join("|")})-(${Object.keys(PART_BY_LABEL).join("|")})(.*)$`,
);

export const POINTER_BY_LABEL: Record<string, string> = Object.fromEntries(
  Object.entries(POINTER_VOWEL).map(([vowel, label]) => [label, vowel]),
);

export function nameRoot(label: string): string | undefined {
  if (!/^[A-Z]/.test(label)) return undefined;
  const joined = label.toLowerCase().split("-x-").join("x");
  return joined.endsWith("n") ? joined.slice(0, -1) : undefined;
}
