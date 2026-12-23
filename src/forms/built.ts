/**
 * Built words (grammar-tables.md#forms-drill): a word the glosser or the realizer builds is a sequence of codes, each
 * with the part of the word it is, and one step spells the sequence under the tables' inventory (`spellBuilt`,
 * code-respell.ts). A builder never joins codes into text, so no step has to parse them apart again. Uses no Node API:
 * the site bundles the glosser and the realizer (code-layout.md#browser-entries).
 */
import { memberCode } from "./set-jobs.js";
import type { VowelJob } from "./vowel-parts.js";
import { ROLE } from "../grammar/jobs.generated.js";
import { frontOfText, HOSTED, LEFT_BOUND, type LeafFront } from "./leaf-front.js";
import type { Ending } from "../parse/types.js";
import { writtenHookForm } from "../parse/written-forms.js";
import { codeOfText } from "./word-codes.js";
import { codeText, defaultFormInventory } from "./inventory.js";
import { stemParts } from "./series-parts.js";
import type { Code } from "./spelling.js";
import type { PartSlot, WordPart } from "./parts.js";

/**
 * One part of a built word: its slot (`PartSlot`, parts.ts), its `text`, which the spelling step alone reads (a hook's
 * whole, `uol`, which it writes `uo` before a seam), and the `code` whose text that is (`codePart`), which a builder
 * compares. A root, a seam and a number word's marker and digits are no code table row's, so they hold their letters
 * as written and no code. A `written` part is a whole word taken from a line as text, which the respeller reads by
 * parse.
 */
export type BuiltPart = { readonly slot: PartSlot | "written"; readonly text: string; readonly code?: Code };

/** A built word: its parts in the order they are written. */
export type BuiltWord = readonly BuiltPart[];

/** One part of letters no code table row holds. */
export function part(slot: BuiltPart["slot"], text: string): BuiltPart {
  return { slot, text };
}

/** One part whose letters are a set's member: its code. */
export function codePart(slot: BuiltPart["slot"], code: Code): BuiltPart {
  return { slot, text: codeText(code), code };
}

/** A sequence of parts and runs of parts, less the empty ones (a number with no digits, a word with no ending mark). */
export function built(...parts: readonly (BuiltPart | BuiltWord)[]): BuiltWord {
  return parts.flatMap((one) => ("slot" in one ? [one] : one)).filter((one) => one.text !== "");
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
  return codePart("ending", memberCode("parser.WORD_ENDING_CONSTRUCTIONS", ending));
}

/** A seam vowel, by its job in `form.vowelSeries`, in the slot it stands in (a reach, a stance, a pointer, an urge, an answer, a tag). */
export function vowelPart(slot: BuiltPart["slot"], vowel: VowelJob): BuiltPart {
  return codePart(slot, memberCode("form.vowelSeries", vowel));
}

/** A word's front: its role letter, and the `l` of a bound one; nothing for a word with none. */
export function frontParts(front: LeafFront | undefined): BuiltWord {
  if (front === undefined) return [];
  if (front === LEFT_BOUND) return [codePart("pos", memberCode("form.roleLetter", ROLE.adjective)), part("bound", "l")];
  if (front === HOSTED) return [codePart("pos", memberCode("form.roleLetter", ROLE.extraNoun)), part("bound", "l")];
  return [codePart("pos", memberCode("form.roleLetter", front))];
}

/** The front a gloss leaf's text names (`gl`), as parts; nothing for a leaf with none. */
export function frontPartsOf(text: string | undefined): BuiltWord {
  return text ? frontParts(frontOfText(text)) : [];
}

/** A set member that is a stem and an ending (a pronoun, an overlay's sense form, a bare restrictor), as its parts: a stem of vowels alone is a series. */
export function memberParts(code: Code): BuiltWord {
  return textParts(codeText(code));
}

/** The parts of a stem and an ending the tree writes as `text` (`memberParts`): a member's, or a name word's. */
export function textParts(text: string): BuiltWord {
  // default inventory: the text is the tree's own
  const parts = stemParts(text, defaultFormInventory());
  if (!parts) return [part("root", text)];
  const { stem } = parts;
  const series = /^[aeiou]+$/.test(stem) ? codeOfText("parser.JOIN_SERIES_CONSTRUCTIONS", stem) : undefined;
  const front = series ? codePart("series", series) : part(/^[aeiou]+$/.test(stem) ? "series" : "root", stem);
  return built(front, endingPart(parts.ending), parts.plural ? PLURAL : []);
}

/** A part located as the respeller spells it (`WordPart`): a hook before a seam is written without its **-l**. */
export function locatedParts(word: BuiltWord): WordPart[] {
  return word.map(({ slot, text }, i) => ({
    slot: slot as PartSlot,
    letters: slot === "hook" && word[i + 1]?.slot === "seam" ? writtenHookForm(text) : text,
    value: text,
  }));
}

const texts = new WeakMap<BuiltWord, string>();

/** A built word as the default inventory spells it, which the code tables read: what a builder's word is glossed and told apart by. */
export function builtText(word: BuiltWord): string {
  let text = texts.get(word);
  if (text === undefined) texts.set(word, (text = locatedParts(word).map((one) => one.letters).join("")));
  return text;
}
