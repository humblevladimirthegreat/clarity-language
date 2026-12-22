/**
 * Sake words for the realizer (sakes.md#word-shape, ought-for-a-sake.md, how-you-feel.md#feeling-word): a sake root,
 * mid-word `th`, its stance vowel and ending, on `/th/` for the event (placed as a stance word, frames-stance.ts), on
 * `/w/` right before the adjective it is about (sakes.md#personal-possession), with a stake holder as the `bl-` word
 * right after it (ought-for-a-sake.md: "names them in a `bl-` word right after the sake word"), or after a feeling word
 * whose urge moves you relative to someone, that urge's landmark (how-you-feel.md#urge-landmark).
 */

import { viewEndingCode } from "./words.js";
import type { ClassifyTables } from "../parse/classify.js";
import { sakeGloss } from "../parse/gloss-inverse.js";
import type { MeaningDetail, MeaningFrame } from "./meaning.js";
import { landmarkOf, plainWord, unit } from "./terms.js";
import { Unrealized } from "./gaps.js";
import { ROLE, type RoleJob } from "../parse/role-jobs.js";
import { frontCode, frontLeaf } from "../parse/leaf-front.js";

/** The values a sake frame carries (read-context.ts `sakeValues`): which sake, its letter, stance, grain and feeling tail. */
const SAKE_VALUES: ReadonlySet<string> = new Set(["root", "pos", "stanceVowel", "ending", "horizon", "locus"]);

/**
 * Urges with no landmark: STAYING, HELD, UNPLACED (how-you-feel.md#urge-landmark). The realizer's own copy of the
 * reader's (read-context.ts `takesParty`, outside the import rule); meaning.test.ts holds the two equal.
 */
const STAKE_URGES: ReadonlySet<string> = new Set(["a", "ae", "ue"]);

/**
 * Whether a sake frame's `bl-` word is whose stake it is (`party`, for-a-sake.md#whose-stake) rather than its urge's
 * landmark (`hosted`, how-you-feel.md#urge-landmark): a sake word with no feeling tail, or a feeling word whose urge has
 * no landmark.
 */
export function sakeTakesParty(frame: Pick<MeaningFrame, "values">): boolean {
  return !frame.values["horizon"] || STAKE_URGES.has(frame.values["locus"] ?? "");
}

/**
 * True when the frame is a sake word with nothing on it but its own values, one `bl-` word and, on `/th/` or a `/w/`
 * feeling word, the degree words before it ({@link sakeDegrees}): a stake holder (`party`), or a feeling word's urge
 * landmark (`hosted`), each only where the reader puts that `bl-` word ({@link sakeTakesParty}).
 */
export function isSakeWord(frame: MeaningFrame): boolean {
  if (frame.family !== "sake") return false;
  if (frame.content || frame.inner?.length || frame.occasions || frame.holderHost) return false;
  if (frame.details?.length && (!takesDegrees(frame) || !frame.details.every(plainDegree))) return false;
  if (frame.party && !sakeTakesParty(frame)) return false;
  if (frame.hosted && (frame.party || sakeTakesParty(frame))) return false;
  return Object.keys(frame.values).every((key) => SAKE_VALUES.has(key));
}

/**
 * A sake word's gloss under its own letter (`th-competence-met-for-a-while`, `w-relatedness-unmet-modifiable-AIMED-LINGERING`):
 * its form from the reader's values (sake root, `th`, stance vowel, then the grain ending, or for a feeling word the
 * horizon letter, urge vowels and duration ending) is only a key the gloss is read off; a stake holder or an urge's
 * landmark is its `bl-` word right after it.
 */
export function sakeWordGloss(frame: MeaningFrame, tables: ClassifyTables): string {
  const gloss = sakeWordAlone(frame, tables);
  const bl = frame.party ?? frame.hosted;
  const degrees = sakeDegrees(frame, tables);
  return bl || degrees.length ? unit([...degrees, gloss, ...(bl ? [landmarkOf(bl, tables)] : [])]) : gloss;
}

/**
 * A plain degree word (a `slot:nextDescriber` degree detail with nothing on it), as the reader puts one on a sake frame (read.ts
 * `frameDetails`, read-terms.ts `modifier`).
 */
function plainDegree(d: MeaningDetail): boolean {
  return d.key === "slot:nextDescriber" && d.kind === "degree" && !d.content && !d.hosted && !d.details?.length && !d.frames?.length;
}

/** Whether the reader puts degree words on the frame: a `/th/` sake word, or a `/w/` feeling word (one with its emotion tail). */
function takesDegrees(frame: MeaningFrame): boolean {
  return frame.values["pos"] === ROLE.stance || (frame.values["pos"] === ROLE.nextDescriber && !!frame.values["horizon"]);
}

/**
 * The degree words on a `/th/` sake word or a `/w/` feeling word (feelings.md#feeling-strength: `wamezem thawethumem`,
 * `wamezem wawethumem goyom`, "right before the feeling word"), written right before it.
 */
function sakeDegrees(frame: MeaningFrame, tables: ClassifyTables): string[] {
  return (frame.details ?? []).map((d) => {
    if (!takesDegrees(frame) || !plainDegree(d)) throw new Unrealized("noRule", `${d.key} on ${frame.key}`);
    return plainWord(d, ROLE.nextDescriber, d.values["root"], tables);
  });
}

/**
 * The sake word's own gloss, without the `bl-` word after it: for a word whose caller writes that `bl-` word itself, as a
 * bar does its hosted party (terms.ts `barLeaf`, stance-bars.md).
 */
export function sakeWordAlone(frame: MeaningFrame, tables: ClassifyTables): string {
  const { root, pos: job, stanceVowel, ending, horizon, locus } = frame.values;
  if (!root || !job || !stanceVowel || !ending) throw new Unrealized("missingValue", `a ${frame.key} frame with no sake root, letter, stance or ending`);
  const pos = job as RoleJob;
  // The word in codes: the ending and a feeling word's horizon as the reader read them.
  const tail = horizon ? `${viewEndingCode(horizon)}${locus ?? ""}${viewEndingCode(ending)}` : viewEndingCode(ending);
  const gloss = sakeGloss(`${frontCode(pos)}${root}th${stanceVowel}${tail}`, tables);
  if (!gloss) throw new Unrealized("noSpell", `a sake word ${frontCode(pos)}-${root}-${stanceVowel}-${tail}`);
  return gloss;
}

/**
 * A sake word on `/ɡ/` after a noun you keep (sakes.md#word-shape, sakes.md#personal-possession): the adjective is the
 * sake word itself, which carries its one sake frame, so it is written from that frame. A feeling word whose urge moves
 * you relative to someone (how-you-feel.md#urge-landmark: `zonal gawethumem blalazun`) has that landmark on the
 * adjective, not on its frame, and it is the `bl-` word right after it.
 */
export function sakeAdjective(detail: MeaningDetail, tables: ClassifyTables): string {
  const [frame, ...more] = detail.frames ?? [];
  const plain = !detail.content && !detail.details?.length && !detail.values["plural"];
  const landmark = detail.hosted && frame && !frame.party && !frame.hosted && !sakeTakesParty(frame) ? detail.hosted : undefined;
  if (!frame || more.length || !plain || (detail.hosted && !landmark) || frame.values["pos"] !== ROLE.adjective || !isSakeWord(frame))
    throw new Unrealized("noRule", `a ${detail.key} word with more than its sake frame`);
  const word = sakeWordGloss(frame, tables);
  return landmark ? unit([word, landmarkOf(landmark, tables)]) : word;
}

/**
 * A feeling's stimulus (how-you-feel.md#feeling-word, feelings.md#feeling-strength): `goyom` on `/ɡ/`, the `/w/` feeling
 * words that carry it right before it, each with the degree word that grades it right before it (feelings.md#feeling-strength:
 * "before a `/w/` feeling word it grades the feeling", the reader's `modifier`), and whose stake as the `bl-` word
 * after them (feelings.md#whose-stake).
 */
export function stimulusAdjective(detail: MeaningDetail, tables: ClassifyTables): string {
  const [own, ...feelings] = detail.frames ?? [];
  const gloss = detail.values["gloss"];
  const plain = !detail.content && !detail.hosted && !detail.values["plural"];
  const bare = own && !own.content && !own.inner?.length && !own.details?.length && !own.occasions && !own.hosted && !own.holderHost;
  if (!gloss || !plain || !bare || own.key !== detail.key || own.values["gloss"] !== gloss) throw new Unrealized("noRule", `a ${detail.key} word with more than its feeling words`);
  const words = feelings.flatMap((frame) => {
    if (frame.values["pos"] !== ROLE.nextDescriber || frame.party || frame.hosted || !isSakeWord(frame)) throw new Unrealized("noRule", `a ${frame.key} frame on ${detail.key}`);
    return [...sakeDegrees(frame, tables), sakeWordAlone(frame, tables)];
  });
  const degrees = (detail.details ?? []).map((d) => {
    if (d.key !== "slot:nextDescriber" || d.details?.length) throw new Unrealized("noRule", `${d.key} on ${detail.key}`);
    return plainWord(d, ROLE.nextDescriber, d.values["root"], tables);
  });
  const word = unit([...degrees, ...words, frontLeaf(ROLE.adjective, gloss)]);
  return own.party ? unit([word, landmarkOf(own.party, tables)]) : word;
}
