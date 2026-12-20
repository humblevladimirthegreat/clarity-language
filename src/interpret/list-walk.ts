/**
 * The list walk the mind map and the structure highlighting (`src/highlight/`) share (docs/meta/mind-map.md): what each
 * reading, term, detail and frame holds, in the order the mind map's builder draws it, and the text positions and words
 * of each part. It reads readings only, never the parse tree, and classifies nothing. A new field that holds terms is
 * taught here once. Browser-safe: no Node APIs and no tables (docs/meta/code-layout.md#browser-entries).
 */
import { assertNever } from "../assert.js";
import type { LexWord } from "../parse/types.js";
import type { Term, Frame, Detail, Reading, StanceList } from "./types.js";

export type ListTerm = Extract<Term, { kind: "list" }>;

/**
 * A part something holds: a nested reading, a term with the role it takes there (`v` the verb, a role letter, `g` a
 * predicate, `b` a hosted term), a detail (`shared` for a word after a join that every member shares), a frame whose
 * own parts the walk goes on into, or a stance list.
 */
export type Part =
  | { kind: "reading"; reading: Reading }
  | { kind: "term"; term: Term; role: string | undefined }
  | { kind: "detail"; detail: Detail; shared?: true }
  | { kind: "frame"; frame: Frame }
  | { kind: "stance"; list: StanceList };

export const readingPart = (reading: Reading): Part => ({ kind: "reading", reading });
export const termPart = (term: Term, role: string | undefined): Part => ({ kind: "term", term, role });
const detailPart = (detail: Detail): Part => ({ kind: "detail", detail });
const framePart = (frame: Frame): Part => ({ kind: "frame", frame });

/**
 * What a reading's claim holds, then its frames and stance lists: the verb (`v`), the roles by letter, the predicate
 * (`g`), the clause join, the details, the frames, each stance list.
 */
export function claimHolds(reading: Reading): Part[] {
  const claim = reading.claim;
  const roles = Object.entries(claim.roles).flatMap(([letter, term]) => (term ? [termPart(term, letter)] : []));
  return [
    ...(claim.verb ? [termPart(claim.verb, "v")] : []),
    ...roles,
    ...claim.predicate.map((term) => termPart(term, "g")),
    ...(claim.clauses ? [termPart(claim.clauses, undefined)] : []),
    ...claim.details.map(detailPart),
    ...reading.frames.map(framePart),
    ...(reading.stanceLists ?? []).map((list): Part => ({ kind: "stance", list })),
  ];
}

/** What a frame holds besides its own word: its content, hosted term (`b`), party, details, then the frames it holds. */
export function frameHolds(frame: Frame): Part[] {
  return [
    ...(frame.content ?? []).map(readingPart),
    ...(frame.hosted ? [termPart(frame.hosted, "b")] : []),
    ...(frame.party ? [termPart(frame.party, undefined)] : []),
    ...(frame.details ?? []).map(detailPart),
    ...(frame.inner ?? []).map(framePart),
  ];
}

/**
 * What a list holds besides its members: its list-reach frames, each part's details, the details every member shares
 * (marked `shared`), then a hooked join's bound.
 */
export function listHolds(list: ListTerm): Part[] {
  return [
    ...(list.frames ?? []).map(framePart),
    ...list.parts.flatMap((part) => (part.details ?? []).map(detailPart)),
    ...(list.sharedDetails ?? []).map((detail): Part => ({ kind: "detail", detail, shared: true })),
    ...(list.bound ? [detailPart(list.bound)] : []),
  ];
}

/** What a detail holds: its own details, its hosted term (`b`), its content, then the frames that reach only it. */
export function detailHolds(detail: Detail): Part[] {
  return [
    ...(detail.details ?? []).map(detailPart),
    ...(detail.hosted ? [termPart(detail.hosted, "b")] : []),
    ...(detail.content ?? []).map(readingPart),
    ...(detail.frames ?? []).map(framePart),
  ];
}

/** The readings a term holds as its own text: a quote's readings, a mention's cite. */
export function termReadings(term: Term): Reading[] {
  if (term.kind === "quote") return term.readings;
  if (term.kind === "literal") return term.content ?? [];
  return [];
}

/** What a term holds: a list its members (with `role`) and `listHolds`; a clause its reading; else frames, details, readings. */
export function termHolds(term: Term, role: string | undefined): Part[] {
  if (term.kind === "list") return [...term.members.map((m) => termPart(m, role)), ...listHolds(term)];
  if (term.kind === "clause") return [readingPart(term.reading)];
  const details = "details" in term ? (term.details ?? []) : [];
  return [...(term.frames ?? []).map(framePart), ...details.map(detailPart), ...termReadings(term).map(readingPart)];
}

/** What a part holds, by its kind. */
export function partHolds(part: Part): Part[] {
  switch (part.kind) {
    case "reading":
      return claimHolds(part.reading);
    case "term":
      return termHolds(part.term, part.role);
    case "detail":
      return detailHolds(part.detail);
    case "frame":
      return frameHolds(part.frame);
    case "stance":
      return [...(part.list.inner ?? []).map(framePart), ...(part.list.details ?? []).map(detailPart)];
    default:
      return assertNever(part, "part kind");
  }
}

const partObject = (part: Part): object =>
  part.kind === "reading" ? part.reading : part.kind === "term" ? part.term : part.kind === "detail" ? part.detail : part.kind === "frame" ? part.frame : part.list;

/**
 * Every part under the given parts, depth first in the builder's order, each object once; `visit` sees each before its
 * own parts, and returning `false` skips them.
 */
export function walkParts(parts: Part[], visit: (part: Part) => void | false, seen = new Set<object>()): void {
  for (const part of parts) {
    const object = partObject(part);
    if (seen.has(object)) continue;
    seen.add(object);
    if (visit(part) === false) continue;
    walkParts(partHolds(part), visit, seen);
  }
}

/** The words a part carries itself, not those of the parts it holds: a term's head or word and join, a list's joins, a detail's or frame's words, a stance list's join. */
export function partWords(part: Part): LexWord[] {
  switch (part.kind) {
    case "reading":
      return [];
    case "term": {
      const term = part.term;
      if (term.kind === "thing") return [term.head, ...(term.join ? [term.join] : [])];
      if (term.kind === "list") return term.parts.flatMap((p) => (p.join ? [p.join] : []));
      if (term.kind === "clause") return [];
      return [term.word];
    }
    case "detail":
      return part.detail.words;
    case "frame":
      return part.frame.words;
    case "stance":
      return [part.list.join];
    default:
      return assertNever(part, "part kind");
  }
}

/**
 * `walkParts` over the text the parts are written in: a quote's or a mention's readings point into their own parse, so
 * the walk takes such a term's own word and goes no further into it.
 */
export function walkOwnText(parts: Part[], visit: (part: Part) => void | false): void {
  walkParts(parts, (part) => {
    if (visit(part) === false) return false;
    if (part.kind === "term" && (part.term.kind === "quote" || part.term.kind === "literal")) return false;
    return undefined;
  });
}

/** Every word under a reading in its own text (`walkOwnText`), its frames, nested readings and joins included, each once, in text order. */
export function readingWords(reading: Reading): LexWord[] {
  const words = new Set<LexWord>();
  walkOwnText([readingPart(reading)], (part) => {
    partWords(part).forEach((w) => words.add(w));
  });
  return [...words].sort((a, b) => wordAt(a) - wordAt(b));
}

export const wordAt = (word: LexWord | undefined): number => word?.at ?? Infinity;

const minOf = (values: number[]): number => values.reduce((a, b) => Math.min(a, b), Infinity);

export function termAt(term: Term): number {
  switch (term.kind) {
    case "thing":
      return wordAt(term.head);
    case "list":
      return minOf([...term.members.map(termAt), wordAt(term.join)]);
    case "clause":
      return readingAt(term.reading);
    case "speaker":
    case "listener":
    case "we":
    case "pronoun":
    case "blank":
    case "literal":
    case "number":
    case "quote":
      return wordAt(term.word);
    default:
      return assertNever(term, "term kind");
  }
}

function frameAt(frame: Frame): number {
  return minOf(frame.words.map(wordAt));
}

export function detailAt(detail: Detail): number {
  if (detail.words.length) return minOf(detail.words.map(wordAt));
  if (detail.hosted) return termAt(detail.hosted);
  return minOf((detail.content ?? []).map(readingAt));
}

export function readingAt(reading: Reading): number {
  const claim = reading.claim;
  const terms = [claim.verb, ...Object.values(claim.roles), ...claim.predicate, claim.clauses].filter((t): t is Term => !!t);
  return minOf([...reading.frames.map(frameAt), ...terms.map(termAt), ...claim.details.map(detailAt)]);
}

/** The words that make a term's own wording, in text order. */
export function termWords(term: Term): LexWord[] {
  let words: (LexWord | undefined)[];
  switch (term.kind) {
    case "thing":
      words = [term.head, term.join];
      break;
    case "list":
      words = [...term.members.flatMap(termWords), term.join];
      break;
    case "clause":
      words = term.reading.claim.verb ? termWords(term.reading.claim.verb) : term.reading.claim.predicate.flatMap(termWords);
      break;
    case "speaker":
    case "listener":
    case "we":
    case "pronoun":
    case "blank":
    case "literal":
    case "number":
    case "quote":
      words = [term.word];
      break;
    default:
      return assertNever(term, "term kind");
  }
  return words.filter((w): w is LexWord => !!w).sort((a, b) => wordAt(a) - wordAt(b));
}
