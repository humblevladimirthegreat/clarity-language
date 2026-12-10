/**
 * Which numeric prefix bodies keep the kind (numeric-derivation.md#numeric-derivation): a word built `NUM x ROOT` whose
 * body still makes it a ROOT, so that under `widen` it answers a question about the bare root. The list is the user's
 * (numeric-prefix-bodies, decision 1); the matcher (`match.ts`) and the solver's `head(px(B, K), K)` fact both read it
 * from here.
 *
 * The body is the term's `values.number`, in shorthand (`numberBody` in `read-context.ts`: `+3`, `#e-`, `-0e`, `_12`).
 * `approx` (the `mx` seam) leaves the kind as the body has it: about three parts is still a count of parts.
 */

/** The values a prefixed term carries (`builtValues` in `read-context.ts`); only `built`, `number` and `approx` count here. */
export type NumericValues = { built?: string; number?: string; approx?: string };

/** One digit string, with decimals or groups (`3`, `1.1`, `3,000`). */
const DIGITS = String.raw`\d+(?:[.,]\d+)*`;

/** Bodies that never keep the kind, checked first. */
const LOSES: readonly (readonly [string, RegExp])[] = [
  ["percent (a half-truth is not a truth)", /yo/],
  ["void of", /^-e$/],
  ["quasi- and quasi-N", /^-e-\d*$/],
  ["de- / un-", /^-$/],
  ["wiped, and every zero × exponent wipe", /^\+0(?:e-?\d*)?$/],
  ["the wiped rank", /^#0e$/],
  // Neither list names these two parsed bodies; decided by agent (review later, medium): no `head` fact, so a
  // magnitude below one (`+e-N`) or a minus magnitude (`-eN`) never answers for its root.
  ["a magnitude below one", /^\+e-\d+$/],
  ["a minus magnitude", /^-e\d+$/],
];

/** Bodies that keep the kind. A body on neither list keeps nothing. */
const KEEPS: readonly (readonly [string, RegExp])[] = [
  ["essence", /^\+e$/],
  ["grain", /^\+e-$/],
  ["first form", /^#e-$/],
  ["final form", /^#e$/],
  ["multi-", /^\+$/],
  ["thousands of", /^\+e\d+$/],
  // A mantissa, then `e` with no digits after it, under any sign.
  ["hyperbole", /^(?:\+|-|#|#-|_-|_)[1-9]\d*e-?$/],
  ["a part count", new RegExp(String.raw`^\+${DIGITS}(?:e-?\d+)?$`)],
  ["a rank", /^#\d+$/],
  ["a rank from the end", /^#-\d+$/],
  ["a label", /^_(?!#)/],
  ["a negative label", /^_-/],
  ["the privative", new RegExp(String.raw`^-(?!0(?:e|$))${DIGITS}(?:e-?\d+)?$`)],
  ["a residue", /^-0(?:e-?\d*)?$/],
];

/** Whether a numeric prefix body (shorthand, as `values.number`) keeps the root's kind. */
export function bodyKeepsKind(body: string): boolean {
  if (LOSES.some(([, re]) => re.test(body))) return false;
  return KEEPS.some(([, re]) => re.test(body));
}

/** Whether a term's values are a numeric prefix's (`built: "numeric"`). */
export function isNumericPrefix(values: NumericValues | undefined): boolean {
  return values?.built === "numeric";
}

/**
 * Whether a term built with a numeric prefix is still a thing of its root's kind: false for a term with no numeric
 * prefix, or one whose body is not on the keeping list.
 */
export function keepsKind(values: NumericValues | undefined): boolean {
  return isNumericPrefix(values) && values!.number !== undefined && bodyKeepsKind(values!.number);
}

/**
 * Whether two terms agree on their numeric prefix: neither has one, or both do with the same body and seam (`number`,
 * `approx`). A prefixed and a bare term never agree; `widen` alone lets a prefix that keeps the kind answer for its root.
 */
export function samePrefix(a: NumericValues | undefined, b: NumericValues | undefined): boolean {
  if (!isNumericPrefix(a) && !isNumericPrefix(b)) return true;
  return isNumericPrefix(a) && isNumericPrefix(b) && a!.number === b!.number && a!.approx === b!.approx;
}
