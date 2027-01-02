/**
 * A stand-in right before a period, with the next sentence as its clause (sentence-linkers.md#past-a-period: "a period
 * closes the main sentence right after the stand-in, and the sentence after the rest fills the stand-in's role";
 * stand-in-roles.md#speech-act-verbs for a verb such as `vuorn`). The reader ties the two with the stand-in's link, whose
 * `to` is a sentence of its own, and moves nothing. The program is written as if the period were not there: the
 * sentence is the term the stand-in stands for, the verb's content, or the clause of the hinge or the channel whose
 * `blarl` it is (its `grounds` link, which has no frame for a time hinge), and it is no claim of its own.
 */
import { invariant } from "../assert.js";
import { ENDING, SERIES } from "../grammar/jobs.generated.js";
import { rowOf } from "./classes.js";
import { framePath, readingTree } from "./match.js";
import { allReadings } from "./read.js";
import { commitment, standingOf } from "./standing.js";
import { openKey, WHILE } from "./looser.js";
import { contentKind, universalSet } from "./steps.js";
import { replaceTerm } from "./translate-helpers.js";
import type { Translator } from "./translate.js";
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

/**
 * The claim's verb with `to` as what its shared hinge hosts in the place of `from` (`vowurol vul halam blarl.`, whose
 * hinge is the denial's and no detail of the claim); undefined when no list of it holds `from`.
 */
function filledList(verb: Term | undefined, from: (t: Term | undefined) => boolean, to: Term): Term | undefined {
  if (verb?.kind !== "list" || !verb.sharedDetails?.some((d) => from(d.hosted))) return undefined;
  const made = new Map<Detail, Detail>();
  const put = (d: Detail): Detail => {
    if (!from(d.hosted)) return d;
    const out = made.get(d) ?? { ...d, hosted: to };
    made.set(d, out);
    return out;
  };
  return { ...verb, sharedDetails: verb.sharedDetails.map(put), parts: verb.parts.map((p) => (p.shared ? { ...p, shared: p.shared.map(put) } : p)) };
}

/**
 * The claim with `next` in the place of the stand-in `link` names; undefined when the claim has no such place. `keep`
 * takes what has the claim hold the sentence as it then is, whatever a later `restore()` takes out of it.
 */
function filled(claim: Claim, link: Link, next: Reading, keep: (hold: () => void) => void): Claim | undefined {
  const word = link.words[0]!;
  const { verb } = claim;
  if (verb?.kind === "thing" && verb.head === word) {
    // The verb's content as the reader writes a sentence right after it (`verbContent`).
    const key = "slot:dependent";
    const content: Detail = { kind: "dependent", construction: key, key, anchor: rowOf(key).anchor, words: [word], values: {}, content: [next] };
    keep(() => (content.content = [{ ...next }]));
    return { ...claim, verb: { ...verb, details: [...verb.details, content] } };
  }
  const isStandIn = (t: Term | undefined): t is Extract<Term, { kind: "pronoun" }> => t?.kind === "pronoun" && t.word === word;
  const places = [...Object.values(claim.roles), ...claim.details.map((d) => d.hosted)];
  const at = places.find(isStandIn);
  const named = link.values?.["ending"] === ENDING.standInNamed ? link.values["series"] : undefined;
  const clause: Extract<Term, { kind: "clause" }> = { kind: "clause", reading: next, ...(named ? { named } : contentKind(word)), ...(at?.details?.length ? { details: at.details } : {}) };
  const shared = at ? undefined : filledList(verb, isStandIn, clause);
  if (!at && !shared) return undefined;
  keep(() => (clause.reading = { ...next }));
  return at ? replaceTerm(claim, at, clause) : { ...claim, verb: shared };
}

/**
 * Marks as used what a sentence past a period carries on from the sentence it is part of (its channel, its holder): that
 * frame covers the whole of it, as it does with no period between.
 */
export function useCarried(tr: Translator, host: Reading, content: Reading): void {
  const own = new Set([...host.frames, ...host.links.flatMap((l) => (l.kind === "carriedFrame" && l.frame ? [l.frame] : []))]);
  tr.use(...content.links.filter((l) => l.kind === "carriedFrame" && l.frame && own.has(l.frame)));
}

/**
 * Puts the sentence in the place of the hinge's or channel's `blarl`, as the reader writes one with no period between:
 * the frame hosts the clause, one term for every frame that shares it (*even if*), and the stand-in's own link names it.
 * A frame that hosts something else keeps it (a forecast's offset, evidentiality.md#evidence-clause; {@link claimedGrounds}).
 */
function fillFrame(reading: Reading, link: Link, clause: Extract<Term, { kind: "clause" }>): () => void {
  const frame = link.frame!;
  const hosted = frame.hosted!;
  const unname = nameSentence(reading, link, clause.reading.id);
  frame.hosted = clause;
  return () => {
    frame.hosted = hosted;
    unname();
  };
}

/**
 * Has the stand-in link of a `grounds` link's `blarl` name the sentence, as the reader does with no period between. That
 * of a time hinge is then the only one: no frame is left to read the `grounds` link, nor those of the binders before the
 * hinge (`groundsBinders`, read.ts), which reach the sentence in its place as they reach any clause there.
 */
function nameSentence(reading: Reading, grounds: Link, to: ReadingId): () => void {
  const { links } = reading;
  const standIns = links.filter((l) => l.kind === "standIn" && !l.to && l.words.includes(grounds.words[0]!));
  for (const l of standIns) l.to = to;
  if (!grounds.frame) reading.links = links.filter((l) => l.kind !== "grounds" || l.words[0] !== grounds.words[0]);
  return () => {
    for (const l of standIns) delete l.to;
    reading.links = links;
  };
}

/** The time hinge whose `blarl` a `grounds` link is of: a detail of the claim (`halam blarl.`), so the link has no frame. */
const timeHinge = (reading: Reading, link: Link): Detail | undefined =>
  link.kind === "grounds" && !link.frame ? reading.claim.details.find((d) => d.hosted?.kind === "pronoun" && d.hosted.word === link.words[0]) : undefined;

/**
 * Whether a universal over a set that may have no one in it (*every dog*, and not *everyone*) stands before the `blarl` of
 * a `grounds` link, so that it covers the sentence, and with no dog the sentence is not said as so (translate-while.ts).
 */
const underEvery = ({ links }: Reading, grounds: Link): boolean =>
  links.some((l) => l.kind === "grounds" && l.to === grounds.to && l.frame?.hosted?.kind === "list" && l.frame.hosted.values["series"] === SERIES.everythingBut && universalSet(l.frame.hosted)?.row !== 88);

/**
 * The `grounds` links whose hinge or channel hosts their `blarl`, each with whether its telling says the sentence as so,
 * whatever the sentence's own frames say, and a holder or a channel it carries on, which its own row reads. Of the time
 * hinges only *while* says so, where its own sentence is so (translate-while.ts) and no {@link underEvery} covers it.
 */
function claimedGrounds(readings: Reading[], all: Reading[]): Map<Link, boolean> {
  const hosts = (l: Link): boolean => l.frame?.hosted?.kind === "pronoun" && l.frame.hosted.word === l.words[0];
  const grounds = all.flatMap((r) => r.links.flatMap((link) => {
    const hinge = link.to ? timeHinge(r, link) : undefined;
    return hinge || (link.kind === "grounds" && link.to && hosts(link)) ? [{ reading: r, link, hinge }] : [];
  }));
  if (!grounds.length) return new Map();
  const tree = readingTree(readings);
  const sentences = new Map(readings.map((r) => [r.id, r]));
  return new Map(
    grounds.map(({ reading, link, hinge }) => {
      const next = sentences.get(link.to!);
      if (!next) return [link, false];
      if (hinge) return [link, openKey(hinge.key) === WHILE && !underEvery(reading, link) && commitment(standingOf(framePath(reading, tree))).value === "yes"];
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
 * is a new object, so a claim the translation keeps still holds its sentence afterwards, and that one the sentence of a
 * stand-in of its own.
 */
export function fillStandIns(readings: Reading[]): { stoodFor: StoodFor; restore: () => void } {
  const sentences = new Map(readings.map((r) => [r.id, r]));
  const stoodFor = new Map<ReadingId, Stood>();
  const undo: (() => void)[] = [];
  const kept: (() => void)[] = [];
  const all = allReadings(readings);
  // Read before any sentence is moved.
  const claimed = claimedGrounds(readings, all);
  const clauses = new Map<ReadingId, Extract<Term, { kind: "clause" }>>();
  /** Puts the sentence in the claim's place, and in that of each later one that says the hinge again (`habar`). */
  const fillClaims = (reading: Reading, link: Link, next: Reading): void => {
    const again = (r: Reading): boolean => r.claim.details.some((d) => d.resumes && d.hosted?.kind === "pronoun" && d.hosted.word === link.words[0]);
    for (const r of all) {
      if (r !== reading && !again(r)) continue;
      const { claim } = r;
      const taken = filled(claim, link, next, (hold) => kept.push(hold));
      if (!taken) continue;
      r.claim = taken;
      undo.push(() => (r.claim = claim));
    }
  };
  for (const reading of all) {
    const own = reading.id.split("/")[0]!;
    // The stand-in's sentence comes first, so when it is itself another one's clause its own entry is already here.
    const host = stoodFor.get(own);
    for (const link of reading.links) {
      const next = (link.kind === "standIn" || claimed.has(link)) && link.to ? sentences.get(link.to) : undefined;
      // A filled hinge's own stand-in link names the sentence too (`fillFrame`).
      if (!next || (link.kind === "standIn" && stoodFor.get(next.id)?.link.kind === "grounds")) continue;
      if (link.kind === "grounds" && link.frame) {
        const clause = clauses.get(next.id) ?? { kind: "clause", reading: next, ...contentKind(link.words[0]!) };
        undo.push(fillFrame(reading, link, clause));
        clauses.set(next.id, clause);
        stoodFor.set(next.id, { link, host: reading.id, in: host?.in ?? own, claimed: claimed.get(link)! && (host?.claimed ?? true) });
        continue;
      }
      if (link.kind === "grounds") undo.push(nameSentence(reading, link, next.id));
      stoodFor.set(next.id, { link, host: reading.id, in: host?.in ?? own, claimed: !!claimed.get(link) && (host?.claimed ?? true) });
      fillClaims(reading, link, next);
    }
  }
  return { stoodFor, restore: () => [...kept, ...undo.reverse()].forEach((put) => put()) };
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
