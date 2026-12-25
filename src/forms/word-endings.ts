/**
 * Whether a text ends in a word ending, asked by the ending's job (form-tables.md#by-id): code that holds a word's
 * letters and no parse of them (a flashcard form, an English helper row, a compound's join letter) names the ending it
 * looks for, never its letter. Every letter is the tree's own (`memberText`), but where a caller gives the inventory its
 * text is spelled in. Uses no Node API, since the site bundles
 * its readers.
 */
import { ENDING } from "../grammar/jobs.generated.js";
import type { FormInventory } from "./inventory.js";
import { memberSpelling, memberText } from "./set-jobs.js";
import type { Ending } from "../parse/types.js";

/** The endings of one letter each, in the set's order: a compound's join is one, and the two-letter endings are made of them. */
export const PLAIN_ENDINGS = [ENDING.concrete, ENDING.abstract, ENDING.named, ENDING.resume] as const;

/** The endings an overlay's sense form, a hook and a join word take: every plain ending but the name's. */
export const SENSE_FORM_ENDINGS = [ENDING.concrete, ENDING.abstract, ENDING.resume] as const;

const lettersOf = (ending: Ending): string => memberText("parser.WORD_ENDING_CONSTRUCTIONS", ending);

/** `stem` with an ending on it, as the tree spells it (`azozo` on `named` → `azozon`). */
export function onEnding(stem: string, ending: Ending): string {
  return `${stem}${lettersOf(ending)}`;
}

/** Whether `text` ends in the letters of one of `endings`, as `inventory` spells them (the tree when none is given). */
export function endsOn(text: string, endings: readonly Ending[], inventory?: FormInventory): boolean {
  return endings.some((ending) => text.endsWith(inventory ? memberSpelling("parser.WORD_ENDING_CONSTRUCTIONS", ending, inventory) : lettersOf(ending)));
}

/** Whether `letters` are a plain ending and nothing more, as a compound's join letter is. */
export function isPlainEnding(letters: string): boolean {
  return PLAIN_ENDINGS.some((ending) => lettersOf(ending) === letters);
}

/** The source of a regular expression that matches one of `endings`, the longest first, for a pattern with more in it than an ending. */
export function endingPattern(endings: readonly Ending[]): string {
  return `(?:${endings.map(lettersOf).sort((a, b) => b.length - a.length).join("|")})`;
}
