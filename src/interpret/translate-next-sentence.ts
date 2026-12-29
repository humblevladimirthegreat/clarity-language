/**
 * A stand-in right before a period, with the next sentence as its clause (sentence-linkers.md#past-a-period: "a period
 * closes the main sentence right after the stand-in, and the sentence after the rest fills the stand-in's role";
 * stand-in-roles.md#speech-act-verbs for a verb such as `vuorn`). The reader ties the two with the stand-in's link, whose
 * `to` is a sentence of its own, and moves nothing. The program is written as if the period were not there: the
 * sentence is the term the stand-in stands for, the verb's content, or the clause of the hinge or the channel whose
 * `blarl` it is (its `grounds` link), and it is no claim of its own.
 */
import { invariant } from "../assert.js";
import { ENDING } from "../grammar/jobs.generated.js";
import { rowOf } from "./classes.js";
import { framePath, readingTree } from "./match.js";
import { allReadings } from "./read.js";
import { commitment, standingOf } from "./standing.js";
import { contentKind } from "./steps.js";
import { replaceTerm } from "./translate-helpers.js";
import type { Claim, Detail, Link, Reading, ReadingId, Term } from "./types.js";

/** A sentence a stand-in stands for: the stand-in's link, the reading with the stand-in (`host`), and the sentence of the log it is part of (`in`). */
type Stood = {
  link: Link;
  host: ReadingId;
  in: ReadingId;
  /**
   * The hinge or channel says the sentence as so (*because*, because-and-iff.md#choosing-a-hinge), so it is claimed on
   * its own where its host has no row. A condition is not, nor is a content (`darl`).
   */
  claimed: boolean;
};

/** Each sentence a stand-in stands for. */
export type StoodFor = ReadonlyMap<ReadingId, Stood>;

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
  return replaceTerm(claim, at, { kind: "clause", reading: next, ...(named ? { named } : contentKind(word)), ...(at.details?.length ? { details: at.details } : {}) });
}

/**
 * Puts the sentence in the place of the hinge's or channel's `blarl`, as the reader writes one with no period between:
 * the frame hosts the clause, one term for every frame that shares it (*even if*), and the stand-in's own link names it.
 * A frame that hosts something else keeps it (a forecast's offset, evidentiality.md#evidence-clause; {@link claimedGrounds}).
 */
function fillFrame(reading: Reading, link: Link, clause: Extract<Term, { kind: "clause" }>): () => void {
  const frame = link.frame!;
  const hosted = frame.hosted!;
  const standIns = reading.links.filter((l) => l.kind === "standIn" && !l.to && l.words.includes(link.words[0]!));
  frame.hosted = clause;
  for (const l of standIns) l.to = clause.reading.id;
  return () => {
    frame.hosted = hosted;
    for (const l of standIns) delete l.to;
  };
}

/**
 * The `grounds` links whose hinge or channel hosts their `blarl`, each with whether its telling says the sentence as so,
 * whatever the sentence's own frames say, and a holder or a channel it carries on, which its own row reads.
 */
function claimedGrounds(readings: Reading[], all: Reading[]): Map<Link, boolean> {
  const grounds = all.flatMap((r) => r.links.filter((l) => l.kind === "grounds" && l.to && l.frame?.hosted?.kind === "pronoun" && l.frame.hosted.word === l.words[0]));
  if (!grounds.length) return new Map();
  const tree = readingTree(readings);
  const sentences = new Map(readings.map((r) => [r.id, r]));
  return new Map(
    grounds.map((link) => {
      const next = sentences.get(link.to!);
      if (!next) return [link, false];
      const path = framePath(next, tree);
      const { stoodFor } = path;
      invariant(stoodFor, `${next.id} fills a stand-in, so its path names the telling`);
      const own = new Set(next.links.flatMap((l) => (l.kind === "carriedFrame" && l.frame ? [l.frame] : [])));
      const telling = standingOf({ ...path, stoodFor: { ...stoodFor, link } }).filter((s) =>
        s.kind === "unsettled" ? !next.unordered.includes(s.pair) : s.reading !== next && !(s.frame && own.has(s.frame)),
      );
      return [link, commitment(telling).value === "yes"];
    }),
  );
}

/**
 * Puts each such sentence in its stand-in's place, on the readings themselves, until `restore()`: a claim that takes one
 * is a new object, so a claim the translation keeps still holds its sentence afterwards.
 */
export function fillStandIns(readings: Reading[]): { stoodFor: StoodFor; restore: () => void } {
  const sentences = new Map(readings.map((r) => [r.id, r]));
  const stoodFor = new Map<ReadingId, Stood>();
  const undo: (() => void)[] = [];
  const all = allReadings(readings);
  // Read before any sentence is moved.
  const claimed = claimedGrounds(readings, all);
  const clauses = new Map<ReadingId, Extract<Term, { kind: "clause" }>>();
  for (const reading of all) {
    const own = reading.id.split("/")[0]!;
    // The stand-in's sentence comes first, so when it is itself another one's clause its own entry is already here.
    const host = stoodFor.get(own);
    for (const link of reading.links) {
      const next = (link.kind === "standIn" || claimed.has(link)) && link.to ? sentences.get(link.to) : undefined;
      // A filled hinge's own stand-in link names the sentence too (`fillFrame`).
      if (!next || (link.kind === "standIn" && stoodFor.get(next.id)?.link.kind === "grounds")) continue;
      if (link.kind === "grounds") {
        const clause = clauses.get(next.id) ?? { kind: "clause", reading: next, ...contentKind(link.words[0]!) };
        undo.push(fillFrame(reading, link, clause));
        clauses.set(next.id, clause);
        stoodFor.set(next.id, { link, host: reading.id, in: host?.in ?? own, claimed: claimed.get(link)! && (host?.claimed ?? true) });
        continue;
      }
      stoodFor.set(next.id, { link, host: reading.id, in: host?.in ?? own, claimed: false });
      const { claim } = reading;
      const taken = filled(claim, link, next);
      if (!taken) continue;
      reading.claim = taken;
      undo.push(() => (reading.claim = claim));
    }
  }
  return { stoodFor, restore: () => undo.reverse().forEach((put) => put()) };
}

/**
 * The question to ask the solver, of the readings a question's text gives (`readQuestion`): the first one, with each
 * sentence after a period that fills a stand-in of it put in its place, as {@link fillStandIns} puts a statement's
 * (`yel zazozon veruvol thohem blarl. zalazun vowurol.`). The readings are the question's own, so they stay filled.
 * After a sentence that asks (`yel`), any other is a statement beside the question. With no such word the text asks every
 * sentence of it, and the solver answers one at a time, so the answer is `several`. Undefined when the text holds no
 * sentence.
 */
export function wholeQuestion(readings: Reading[]): Reading | "several" | undefined {
  const { stoodFor } = fillStandIns(readings);
  const [first, ...rest] = readings;
  if (!first || first.frames.some((f) => f.family === "force" && f.values["ask"] !== undefined)) return first;
  return rest.some((r) => !stoodFor.has(r.id)) ? "several" : first;
}

/** What a tool says of a question of several sentences ({@link wholeQuestion}). */
export const SEVERAL = "holds several sentences: ask them one at a time";
