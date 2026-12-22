/**
 * Built words (grammar-tables.md#forms-drill): a word the glosser or the realizer builds is a sequence of codes, each
 * with the part of the word it is, and one step spells the sequence under the tables' inventory (`spellBuilt`,
 * code-respell.ts). A builder never joins codes into text, so no step has to parse them apart again. Uses no Node API:
 * the site bundles the glosser and the realizer (code-layout.md#browser-entries).
 */
import { endingCode } from "../parse/ending-jobs.js";
import { frontOfCode, HOSTED, LEFT_BOUND, type LeafFront } from "../parse/leaf-front.js";
import { ROLE, roleCode } from "../parse/role-jobs.js";
import type { Ending } from "../parse/types.js";
import { writtenHookForm } from "../parse/written-forms.js";
import type { PartSlot, WordPart } from "./parts.js";

/**
 * One part of a built word: its slot (`PartSlot`, parts.ts) and its code, a hook's whole (`uol`, which the spelling
 * step writes `uo` before a seam). A root, a seam and a number word's marker and digits are no code table row's, so
 * they hold their letters as written. A `written` part is a whole word taken from a line as text, which the respeller
 * reads by parse.
 */
export type BuiltPart = { readonly slot: PartSlot | "written"; readonly code: string };

/** A built word: its parts in the order they are written. */
export type BuiltWord = readonly BuiltPart[];

/** One part. */
export function part(slot: BuiltPart["slot"], code: string): BuiltPart {
  return { slot, code };
}

/** A sequence of parts and runs of parts, less the empty ones (a number with no digits, a word with no ending mark). */
export function built(...parts: readonly (BuiltPart | BuiltWord)[]): BuiltWord {
  return parts.flatMap((one) => ("slot" in one ? [one] : one)).filter((one) => one.code !== "");
}

/** The `x` seam between a word's two halves (compounds.md). */
export const X_SEAM = part("seam", "x");
/** The `th` seam before a stance, a reach or a lateral's anchor. */
export const TH_SEAM = part("seam", "th");
/** The `w` after the role letter of a role word, a say word or a tag pronoun. */
export const W_SEAM = part("seam", "w");
/** The plural `-x`. */
export const PLURAL = part("plural", "x");

/** An ending, by its job. */
export function endingPart(ending: Ending): BuiltPart {
  return part("ending", endingCode(ending));
}

/** A word's front: its role letter, and the `l` of a bound one; nothing for a word with none. */
export function frontParts(front: LeafFront | undefined): BuiltWord {
  if (front === undefined) return [];
  if (front === LEFT_BOUND) return [part("pos", roleCode(ROLE.adjective)), part("bound", "l")];
  if (front === HOSTED) return [part("pos", roleCode(ROLE.extraNoun)), part("bound", "l")];
  return [part("pos", roleCode(front))];
}

/** The front a gloss leaf's code names (`gl`), as parts; nothing for a leaf with none. */
export function frontPartsOf(code: string | undefined): BuiltWord {
  return code ? frontParts(frontOfCode(code)) : [];
}

/** A set member that is a stem and an ending (a pronoun, an overlay's sense form, a bare restrictor), as its parts: a stem of vowels alone is a series. */
export function memberParts(code: string): BuiltWord {
  const split = /^(.*[aeiou])([lmnr])(x?)$/.exec(code);
  if (!split) return [part("root", code)];
  return built(part(/^[aeiou]+$/.test(split[1]!) ? "series" : "root", split[1]!), part("ending", split[2]!), part("plural", split[3]!));
}

/** A part located as the respeller spells it (`WordPart`): a hook before a seam is written without its **-l**. */
export function locatedParts(word: BuiltWord): WordPart[] {
  return word.map(({ slot, code }, i) => ({
    slot: slot as PartSlot,
    letters: slot === "hook" && word[i + 1]?.slot === "seam" ? writtenHookForm(code) : code,
    value: code,
  }));
}

const texts = new WeakMap<BuiltWord, string>();

/** A built word as the default inventory spells it, which the code tables read: what a builder's word is glossed and told apart by. */
export function builtText(word: BuiltWord): string {
  let text = texts.get(word);
  if (text === undefined) texts.set(word, (text = locatedParts(word).map((one) => one.letters).join("")));
  return text;
}
