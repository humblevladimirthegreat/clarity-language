/**
 * Which numeric prefix bodies keep the kind (numeric-derivation.md#numeric-derivation): a word built `NUM x ROOT` whose
 * body still makes it a ROOT, so that under `widen` it answers a question about the bare root. The list is the user's
 * (numeric-prefix-bodies, decision 1); the matcher (`match.ts`) and the solver's `head(px(B, K), K)` fact both read it
 * from here.
 *
 * The body is the term's `values.number`, in shorthand (`numberBody` in `read-context.ts`: `+3`, `#e-`, `-0e`, `_12`).
 * `approx` (the `mx` seam) leaves the kind as the body has it: about three parts is still a count of parts.
 */

import { numberValue, type NumberValue } from "./value.js";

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
 * A count's shorthand body as its value where it has one (`numberValue`): a free count's `number` with its `marker` `+`
 * or `-`, and a numeric prefix's `number`, whose first character is its marker. "`Ne0` = the same number" and "a group
 * with an exponent adds as written" (digitless-exponents.md#exponents, #group-separator), so `g+3e0`, `g+3` and
 * `gragel` compare alike, as `g+5e3,860`, `g+5,860` and `g+5860` do. A part count with an exponent is "the same part
 * count its plain digits give" (numeric-derivation.md#part-count-with-exponent), so the bodies `+3e3` and `+3,000`
 * compare alike, as `+25e-1` and `+2.5` do; the prefix keeps its marker beside the value, as a free count does, so a
 * privative stays apart. A written exponent is no precision the reading keeps, except on a prefix's zero count: `+0e-1`
 * measures the kind as zero to the tenths (numeric-derivation.md#zero-exponent-derivation), so a `±0eK` body keeps its
 * writing. A rank, a code, a digitless or hyperbole body and the ending (`gragem` *about*) keep what they had.
 */
export function countValues(values: Record<string, string | undefined>): Record<string, string | undefined> {
  const prefix = isNumericPrefix(values);
  const body = values["number"];
  const marker = prefix ? body?.[0] : values["marker"];
  if (body === undefined || (marker !== "+" && marker !== "-") || !body.startsWith(marker)) return values;
  const parts = body.slice(1).split(",").map((group) => group.match(/^(\d+(?:\.\d+)?)(?:e(-?)(\d+))?(yo|yu)?$/));
  if (parts.some((part) => !part)) return values;
  const groups = parts.map((part) => {
    const [, mantissa, minus, exponentDigits, percent] = part!;
    return { mantissa: mantissa!, ...(exponentDigits ? { exponentSign: minus ? ("wu" as const) : ("wa" as const), exponentDigits } : {}), ...(percent ? { percent: percent as "yo" | "yu" } : {}) };
  });
  if (prefix && groups.some((group) => Number(group.mantissa) === 0 && group.exponentDigits)) return values;
  const number = scalarText(numberValue({ marker, groups }));
  if (number === undefined) return values;
  return prefix ? { ...values, marker, number } : { ...values, number };
}

/** A scalar value as `countValues` and a number term compare it (`5860`, `70 percent`); undefined for any other value. */
export const scalarText = (value: NumberValue | undefined): string | undefined =>
  value?.kind === "scalar" ? `${value.value}${value.percent ? ` ${value.percent}` : ""}` : undefined;

/**
 * Whether a term says what a query asks of its numeric prefix: neither has one, or both do with the same body, by its
 * value ({@link countValues}), and the seam says as much: *three parts* are *about three*, and never the other way round
 * (looser.ts). A prefixed and a bare term never agree; `widen` alone lets a prefix that keeps the kind answer for its root.
 */
export function prefixFits(query: NumericValues | undefined, target: NumericValues | undefined): boolean {
  if (!isNumericPrefix(query) && !isNumericPrefix(target)) return true;
  if (!isNumericPrefix(query) || !isNumericPrefix(target) || (target!.approx && !query!.approx)) return false;
  const [one, other] = [countValues({ ...query }), countValues({ ...target })];
  return one["number"] === other["number"] && one["marker"] === other["marker"];
}
