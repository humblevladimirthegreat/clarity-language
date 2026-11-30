/**
 * Sake words for the realizer (sakes.md#word-shape, ought-for-a-sake.md, how-you-feel.md#feeling-word): a sake root,
 * mid-word `th`, its stance vowel and ending, on `/th/` for the event (placed as a stance word, frames-stance.ts), on
 * `/w/` right before the adjective it is about (sakes.md#personal-possession), with a stake holder as the `bl-` word
 * right after it (ought-for-a-sake.md: "names them in a `bl-` word right after the sake word").
 */

import type { ClassifyTables } from "../parse/classify.js";
import { sakeGloss } from "../parse/gloss-inverse.js";
import type { MeaningDetail, MeaningFrame } from "./meaning.js";
import { landmarkOf, unit } from "./terms.js";
import { Unrealized } from "./gaps.js";

/** The values a sake frame carries (read-context.ts `sakeValues`): which sake, its letter, stance, grain and feeling tail. */
const SAKE_VALUES: ReadonlySet<string> = new Set(["root", "pos", "stanceVowel", "ending", "horizon", "locus"]);

/** True when the frame is a sake word with nothing on it but its own values and a stake holder (`party`). */
export function isSakeWord(frame: MeaningFrame): boolean {
  if (frame.family !== "sake") return false;
  if (frame.content || frame.inner?.length || frame.details?.length || frame.occasions || frame.hosted || frame.holderHost) return false;
  return Object.keys(frame.values).every((key) => SAKE_VALUES.has(key));
}

/**
 * A sake word's gloss under its own letter (`th-competence-met-any-term`, `w-relatedness-unmet-modifiable-AIMED-OPEN`):
 * its form from the reader's values (sake root, `th`, stance vowel, then the grain ending, or for a feeling word the
 * horizon letter, urge vowels and duration ending) is only a key the gloss is read off; a stake holder is its `bl-` word
 * right after it.
 */
export function sakeWordGloss(frame: MeaningFrame, tables: ClassifyTables): string {
  const { root, pos, stanceVowel, ending, horizon, locus } = frame.values;
  if (!root || !pos || !stanceVowel || !ending) throw new Unrealized("missingValue", `a ${frame.key} frame with no sake root, letter, stance or ending`);
  const tail = horizon ? `${horizon}${locus ?? ""}${ending}` : ending;
  const gloss = sakeGloss(`${pos}${root}th${stanceVowel}${tail}`, tables);
  if (!gloss) throw new Unrealized("noSpell", `a sake word ${pos}-${root}-${stanceVowel}-${tail}`);
  return frame.party ? unit([gloss, landmarkOf(frame.party, tables)]) : gloss;
}

/**
 * A sake word on `/ɡ/` after a noun you keep (sakes.md#word-shape, sakes.md#personal-possession): the adjective is the
 * sake word itself, which carries its one sake frame, so it is written from that frame.
 */
export function sakeAdjective(detail: MeaningDetail, tables: ClassifyTables): string {
  const [frame, ...more] = detail.frames ?? [];
  const plain = !detail.content && !detail.hosted && !detail.details?.length && !detail.values.plural;
  if (!frame || more.length || !plain || frame.values.pos !== "g" || !isSakeWord(frame)) throw new Unrealized("noRule", `a ${detail.key} word with more than its sake frame`);
  return sakeWordGloss(frame, tables);
}
