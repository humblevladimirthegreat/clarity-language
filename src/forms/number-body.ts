// A number body as a slot's `body` (NumberBody, src/grammar/types.ts) picks it out: its marker, digits, tail, groups
// and value, read off the stem the word grammar gives (a number word's `family.stem`, a numeric prefix's
// `family.numberStem`; written forms).
import type { NumberBody } from "../grammar/types.js";
import { NUMBER_SYLLABLES } from "../tts/numbers.js";
import type { LexWord, MorphWord, NumberStem } from "../parse/types.js";
import { type FormInventory } from "./inventory.js";
import { markerJob, spokenMarker } from "./number-marker.js";

/** The NumberBody fields `slotMatches` reads (`bodyMatches`); a row the parser runs that uses any other is refused. */
export const BODY_FIELDS = new Set(["markers", "digits", "tails", "notTails", "groups", "decimal", "percent", "percentPoints", "percentGroups", "percentNotLast", "value", "plain", "special", "groupCount", "sign", "exponent", "digit"]);

/** The number body a word carries: a number word's stem, or a numeric prefix's body before its `x` (`zruowaxobewom`). */
export function bodyStem(word: MorphWord): NumberStem | undefined {
  const family = word.family;
  if (family.kind === "number") return family.stem;
  return family.kind === "x" && family.xFamily === "numeric" ? family.numberStem : undefined;
}

/**
 * A word's number marker as a body's `markers` spell it, when it carries a number body with one (`bodyStem`): a written
 * marker by its spoken form (`#` is `ro`, `#-` is `ruo`).
 */
export function bodyMarker(word: LexWord, inventory: FormInventory): string | undefined {
  const marker = bodyStem(word)?.marker;
  if (marker === undefined) return undefined;
  const job = markerJob(marker, inventory);
  return job ? spokenMarker(job, inventory) : marker;
}

/** The one plain-digit group of a stem (`#2`), else undefined: no exponent, decimal, percent or digitless exponent. */
export function plainDigits(stem: NumberStem): number | undefined {
  const only = stem.groups[0];
  if (stem.groups.length !== 1 || stem.digitlessExp || !only || only.exponentDigits || only.exponentSign || only.decimal || only.percent) {
    return undefined;
  }
  return /^\d+$/.test(only.mantissa ?? "") ? Number(only.mantissa) : undefined;
}

/**
 * A digit group the parser folded into a hyperbole's digitless exponent (`-3e`, `+1.1e`), as the groups it was before;
 * a `0` or `1` mantissa (`-1e`, `+0e`) is a special value of its own (word.peggy `foldDigitlessTail`).
 */
export function foldedDigits(stem: NumberStem): boolean {
  const mantissa = (stem.digitlessExp ?? "").match(/^(\d*(?:\.\d+)?)e-?$/)?.[1];
  return !!mantissa && mantissa !== "0" && mantissa !== "1";
}

/**
 * How many digits a body spells: those of its groups' mantissas (the point not counted), and those folded into a
 * hyperbole's tail (`3e` is 1, `1.1e` is 2). Exponent digits, a code's characters and the special values `0e` and
 * `1e` count none.
 */
export function bodyDigits(stem: NumberStem): number {
  const groups = stem.groups.reduce((sum, group) => sum + (group.mantissa?.replace(/\D/g, "").length ?? 0), 0);
  const folded = foldedDigits(stem) ? (stem.digitlessExp ?? "").replace(/e.*$/, "").replace(/\D/g, "").length : 0;
  return groups + folded;
}

/**
 * A body's digitless tail spelled as speech (`e` is `wa`, `e-` `wu`, `0e` `mowa`, `1e-` `bawu`, `e3` `wage`), or
 * undefined when it has none. Digits folded into the tail are the body's digits (`bodyDigits`), so `3e` is `wa`.
 */
export function bodyTail(stem: NumberStem): string | undefined {
  const exp = stem.digitlessExp;
  if (!exp) return undefined;
  const match = exp.match(/^(\d*(?:\.\d+)?)e(-?)(\d*)$/);
  if (!match) return exp;
  const [, mantissa, minus, digits] = match;
  const value = mantissa === "0" || mantissa === "1" ? NUMBER_SYLLABLES.digits[mantissa]! : "";
  return value + (minus ? NUMBER_SYLLABLES.minus : NUMBER_SYLLABLES.plus) + [...digits!].map((digit) => NUMBER_SYLLABLES.digits[digit]!).join("");
}

/**
 * A body's sign as an offset from now reads it (`offsetSign`, enforce-structure.ts): `+` for `ra`, `-` for `ru`,
 * and none for any other marker or for zero (every group's mantissa zero, with no exponent digits).
 */
export function bodySign(stem: NumberStem): "+" | "-" | undefined {
  if (stem.groups.length > 0 && stem.groups.every((g) => /^(0+|(ma)+)$/.test(g.mantissa ?? "") && !g.exponentDigits)) return undefined;
  if (stem.marker === "+") return "+";
  if (stem.marker === "-") return "-";
  return undefined;
}

/** A body's exponent with its own digits: its sign (`+` for `wa`, `-` for `wu`) and its digits, written. */
export type BodyExponent = { sign: "+" | "-"; digits: string };

/**
 * The exponents with digits a body has: each group's (`wageyaba`, `+1e3`; `rawubayamo`, `+0e-1`), and its digitless
 * tail's, whose digits follow the tail (`rawuba`, `+e-1`). A bare `wa` or `wu` has none.
 */
export function bodyExponents(stem: NumberStem): BodyExponent[] {
  const exponents: BodyExponent[] = [];
  for (const group of stem.groups) {
    if (group.exponentSign && group.exponentDigits) exponents.push({ sign: group.exponentSign === "wa" ? "+" : "-", digits: group.exponentDigits });
  }
  const tail = (stem.digitlessExp ?? "").match(/e(-?)(\d+)$/);
  if (tail) exponents.push({ sign: tail[1] ? "-" : "+", digits: tail[2]! });
  return exponents;
}

/**
 * The value of a body's one group of whole digits, before or after an exponent (`3` in `+3e0`, `12` in `#12e`), or of
 * the whole digits a digitless tail folds in (`0` in `+0e`): a plain body's value (`plainDigits`), with an
 * exponent allowed. Undefined for no digits, a point, a percent, a code, or two or more groups.
 */
export function bodyDigitValue(stem: NumberStem): number | undefined {
  const only = stem.groups.length === 1 ? stem.groups[0]! : undefined;
  const mantissa = stem.groups.length === 0 ? stem.digitlessExp?.match(/^(\d+)e/)?.[1] : only && !only.percent ? only.mantissa : undefined;
  return mantissa !== undefined && /^\d+$/.test(mantissa) ? Number(mantissa) : undefined;
}

/**
 * Whether a `ra` body with digits is no likelihood on `/th/`, which is a percent from 0 to 100 with no `%`
 * (number-roles.md#number-as-stance-by-marker): it has a `%` or `%*`, or its value is over 100. The value counts as
 * `numberValue` (src/interpret/value.ts) does: a point and an exponent as written, and a group with no exponent that
 * is not the last in thousands. A bare exponent with a figure is a size (`+e2`, *hundreds*), over 100 from 2 up. A
 * special value has no figure on its exponent (`th+1e`, special-values.md) and is never out of range.
 */
export function likelihoodOutOfRange(stem: NumberStem): boolean {
  if (stem.marker !== "+") return false;
  const size = stem.digitlessExp?.match(/^e(\d+)$/)?.[1];
  if (size !== undefined) return Number(size) >= 2;
  if (stem.groups.length === 0 || stem.digitlessExp) return false;
  if (stem.groups.some((group) => group.percent)) return true;
  const last = stem.groups.length - 1;
  const value = stem.groups.reduce((sum, group, i) => {
    const exponent = Number(group.exponentDigits || "0") * (group.exponentSign === "wu" ? -1 : 1);
    return sum + Number(group.mantissa || "1") * 10 ** exponent * 1000 ** (group.exponentDigits ? 0 : last - i);
  }, 0);
  return value > 100;
}

/** Whether a number lies within a `{ min?, max? }` bound. */
function within(n: number, bound: { min?: number; max?: number }): boolean {
  return (bound.min === undefined || n >= bound.min) && (bound.max === undefined || n <= bound.max);
}

/** Whether a body's exponent meets a `NumberBody.exponent` (`bodyExponents`): one of them meets every field given. */
function exponentMatches(want: NonNullable<NumberBody["exponent"]>, stem: NumberStem): boolean {
  return bodyExponents(stem).some(
    (exp) =>
      (want.sign === undefined || exp.sign === want.sign) &&
      (want.value === undefined || within(Number(exp.digits), want.value)) &&
      (want.digits === undefined || within(exp.digits.length, want.digits)) &&
      (want.zeroInFront === undefined || /^0\d/.test(exp.digits)),
  );
}

/**
 * Whether a word carries a number body (`bodyStem`: a number, or a numeric prefix's body) that a slot's `body` picks
 * out: every field given holds, and `{}` is any such word.
 */
export function bodyMatches(body: NumberBody, word: LexWord, inventory: FormInventory): boolean {
  const stem = bodyStem(word);
  if (!stem) return false;
  // A date is a label with the calendar ordinal, so `re` picks it out as it does any label, and `roe` it alone.
  const dated = stem.calendarOrdinal && body.markers?.includes(spokenMarker("labelRank", inventory));
  if (body.markers && !body.markers.includes(bodyMarker(word, inventory) ?? "") && !dated) return false;
  if (body.digits) {
    const count = bodyDigits(stem);
    if (count < body.digits.min || (body.digits.max !== undefined && count > body.digits.max)) return false;
  }
  const tail = bodyTail(stem);
  // `tails: []` is no tail.
  if (body.tails && !(body.tails.length === 0 ? tail === undefined : body.tails.includes(tail ?? ""))) return false;
  if (body.notTails && tail !== undefined && body.notTails.includes(tail)) return false;
  // `groups`, `decimal`, `percent` and `percentPoints` each say the body has one.
  if (body.groups && stem.groups.length < 2) return false;
  // A bound on how many digit groups (`max: 0` is none: the blank `wrar`).
  const groupCount = body.groupCount;
  if (groupCount && ((groupCount.min !== undefined && stem.groups.length < groupCount.min) || (groupCount.max !== undefined && stem.groups.length > groupCount.max))) return false;
  if (body.decimal && !stem.groups.some((group) => group.decimal)) return false;
  if (body.percent && !stem.groups.some((group) => group.percent === "yo")) return false;
  if (body.percentPoints && !stem.groups.some((group) => group.percent === "yu")) return false;
  // A bound on how many digit groups have `yo` or `yu` (`g+2%,300%` has two).
  if (body.percentGroups && !within(stem.groups.filter((group) => group.percent).length, body.percentGroups)) return false;
  // A group before the last has `yo` or `yu` (`g+2%,300`).
  if (body.percentNotLast && !stem.groups.slice(0, -1).some((group) => group.percent)) return false;
  const plain = plainDigits(stem);
  if (body.plain !== undefined && body.plain !== (plain !== undefined)) return false;
  if (body.value) {
    if (plain === undefined) return false;
    if ((body.value.min !== undefined && plain < body.value.min) || (body.value.max !== undefined && plain > body.value.max)) return false;
  }
  // A special value: no digit group, and a digitless tail (special-values.md#special-values).
  if (body.special !== undefined && body.special !== (stem.groups.length === 0 && !!stem.digitlessExp)) return false;
  if (body.exponent && !exponentMatches(body.exponent, stem)) return false;
  if (body.digit) {
    const digit = bodyDigitValue(stem);
    if (digit === undefined || !within(digit, body.digit)) return false;
  }
  // Signed and not zero, as an offset from now (dated-channel.md#counting-from-now).
  if (body.sign) {
    const sign = bodySign(stem);
    if (sign === undefined || !body.sign.includes(sign)) return false;
  }
  return true;
}

/** A relative a kin number names (generations.md#kin-generations): its generation from the person (`-1` one up, `0` the same, `1` one down), and its closeness, `1` the closest. */
export type KinNumber = { generation: number; closeness: number };

/** A kin number's body in shorthand, with no role letter or ending, and no digit for the closest: `#e-1`, `#2e-1`. */
export const kinBody = ({ generation, closeness }: KinNumber): string => `#${closeness === 1 ? "" : closeness}e${generation}`;
