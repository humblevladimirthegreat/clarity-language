/**
 * The hostless ability word (can-and-cant.md#ability-fallback): the special root `oda`, `x`, the ability vowel and the
 * ending, on `/h/` over the clause (`hodaxol`) or on `/w/` right before the adjective it grades (`wodaxam guzemel`).
 */
import type { ClassifyTables } from "../parse/classify.js";
import { seamGloss } from "../parse/gloss-inverse.js";
import { spellCode, spellFront } from "../parse/word-codes.js";
import type { MeaningFrame } from "./meaning.js";
import { Unrealized } from "./gaps.js";

/** Whether a frame is the hostless ability word on `pos` with only its letter, ability vowel and ending. */
export function isHostlessAbility(frame: MeaningFrame, pos: string): boolean {
  if (frame.family !== "ability" || frame.values["pos"] !== pos) return false;
  if (frame.hosted || frame.holderHost || frame.party || frame.content || frame.inner?.length || frame.details?.length) return false;
  return Object.keys(frame.values).every((key) => key === "pos" || key === "stanceVowel" || key === "ending");
}

/** The word's gloss, read off the gloss index by its spelling: the hostless ability root, `x`, the ability vowel and the ending. */
export function hostlessAbilityGloss(frame: MeaningFrame, tables: ClassifyTables): string {
  const { pos, stanceVowel, ending } = frame.values;
  const able = tables.hostlessAbilityRoot && pos && stanceVowel && ending ? seamGloss(`${spellFront(pos, tables.inventory)}${tables.hostlessAbilityRoot}x${stanceVowel}${spellCode("parser.WORD_ENDING_CONSTRUCTIONS", ending, tables.inventory)}`, tables) : undefined;
  if (!able) throw new Unrealized("missingValue", "an ability word with no letter, ability vowel or ending in the view");
  return able;
}
