/**
 * A stand-in right before a period, with the next sentence as its clause (sentence-linkers.md#past-a-period: "a period
 * closes the main sentence right after the stand-in, and the sentence after the rest fills the stand-in's role";
 * stand-in-roles.md#speech-act-verbs for a verb such as `vuorn`). The reader ties the two with the stand-in's link, whose
 * `to` is a sentence of its own, and moves nothing. The program is written as if the period were not there: the
 * sentence is the term the stand-in stands for, or the verb's content, and it is no claim of its own.
 */
import { ENDING } from "../grammar/jobs.generated.js";
import { rowOf } from "./classes.js";
import { allReadings } from "./read.js";
import { replaceTerm } from "./translate-helpers.js";
import type { Claim, Detail, Link, Reading, ReadingId, Term } from "./types.js";

/** Each sentence a stand-in stands for, with the stand-in's link and the sentence of the log it is part of. */
export type StoodFor = ReadonlyMap<ReadingId, { link: Link; in: ReadingId }>;

/** The claim with `next` in the place of the stand-in `link` names; undefined when the claim has no such place. */
function filled(claim: Claim, link: Link, next: Reading): Claim | undefined {
  const word = link.words[0]!;
  const { verb } = claim;
  if (verb?.kind === "thing" && verb.head === word) {
    // The verb's content as the reader writes a sentence right after it (`verbContent`).
    const key = "slot:dependent";
    const content: Detail = { kind: "dependent", construction: key, key, anchor: rowOf(key).anchor, words: [word], values: {}, content: [next] };
    return { ...claim, verb: { ...verb, details: [...verb.details, content] } };
  }
  const places = [...Object.values(claim.roles), ...claim.details.map((d) => d.hosted)];
  const at = places.find((t): t is Extract<Term, { kind: "pronoun" }> => t?.kind === "pronoun" && t.word === word);
  if (!at) return undefined;
  const named = link.values?.["ending"] === ENDING.standInNamed ? link.values["series"] : undefined;
  return replaceTerm(claim, at, { kind: "clause", reading: next, ...(named ? { named } : {}), ...(at.details?.length ? { details: at.details } : {}) });
}

/**
 * Puts each such sentence in its stand-in's place, on the readings themselves, until `restore()`: a claim that takes one
 * is a new object, so a claim the translation keeps still holds its sentence afterwards.
 */
export function fillStandIns(readings: Reading[]): { stoodFor: StoodFor; restore: () => void } {
  const sentences = new Map(readings.map((r) => [r.id, r]));
  const stoodFor = new Map<ReadingId, { link: Link; in: ReadingId }>();
  const undo: (() => void)[] = [];
  for (const reading of allReadings(readings)) {
    for (const link of reading.links) {
      const next = link.kind === "standIn" && link.to ? sentences.get(link.to) : undefined;
      if (!next) continue;
      const own = reading.id.split("/")[0]!;
      // The stand-in's sentence comes first, so when it is itself another one's clause its own entry is already here.
      stoodFor.set(next.id, { link, in: stoodFor.get(own)?.in ?? own });
      const { claim } = reading;
      const taken = filled(claim, link, next);
      if (!taken) continue;
      reading.claim = taken;
      undo.push(() => (reading.claim = claim));
    }
  }
  return { stoodFor, restore: () => undo.reverse().forEach((put) => put()) };
}
