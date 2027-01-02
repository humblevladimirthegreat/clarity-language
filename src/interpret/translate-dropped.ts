/**
 * The parts of a written reading that its program does not hold (docs/meta/solver.md#dropped-parts): a detail no row
 * wrote, a list whose members no row wrote, a join whose job the rows read alike. The accounting guard
 * (`accountReading`) leaves a whole reading out for a frame or a link no row used. A part here takes nothing from the
 * answers the rest of the reading gives, so the reading stays in the program and `Translation.left` names the part.
 */
import { ENDING, SERIES } from "../grammar/jobs.generated.js";
import type { LexWord } from "../parse/types.js";
import { claimTerms, newTopic, raws, termDetails } from "./translate-helpers.js";
import { pickedMember, type ListTerm } from "./steps.js";
import type { Translator } from "./translate.js";
import type { LeftOut } from "./translate-types.js";
import type { Claim, Detail, Frame, Reading, Term } from "./types.js";

/** The degree words that keep the claim they grade: "A degree word keeps that claim and adds how strongly" (very-and-slightly.md#grading-a-quality). */
const KEEPS_CLAIM: ReadonlySet<string | undefined> = new Set(["quite", "very", "extremely"]);

/** The joins a rank's rows read by their ending alone, and those whose denial as a whole list has rows (3 and 4). */
const RANKS: ReadonlySet<string | undefined> = new Set([SERIES.rankMore, SERIES.rankLess, SERIES.inOrder]);
const DENIED_WHOLE: ReadonlySet<string | undefined> = new Set([SERIES.and, SERIES.orExactlyOne, SERIES.andOr, SERIES.not]);

/** The words a term is said with: its own, its members', and its details'. */
export function termWords(term: Term): LexWord[] {
  const details = termDetails(term).flatMap(detailWords);
  if (term.kind === "thing") return [term.head, ...details];
  if (term.kind === "clause") return [...claimWords(term.reading.claim), ...details];
  if (term.kind !== "list") return [term.word, ...details];
  const joins = [...term.parts.map((p) => p.join), term.join].filter((j) => j !== undefined);
  return [...term.members.flatMap(termWords), ...joins, ...(term.bound ? detailWords(term.bound) : []), ...(term.sharedDetails ?? []).flatMap(detailWords)];
}

/** The words a detail is said with: its own, those that grade it, and its landmark's. */
function detailWords(detail: Detail): LexWord[] {
  return [...(detail.details ?? []).flatMap(detailWords), ...(detail.frames ?? []).flatMap((f) => f.words), ...detail.words, ...(detail.hosted ? termWords(detail.hosted) : [])];
}

/** The words a claim is said with. */
function claimWords(claim: Claim): LexWord[] {
  return [...claimTerms(claim, false).flatMap(termWords), ...claim.details.flatMap(detailWords)];
}

/** A `left` line for a part of a reading that is in the program without it. */
export function droppedLine(reading: Reading, kind: string, key: string, words: readonly LexWord[]): LeftOut {
  const said = [...new Set(words)].sort((a, b) => (a.at ?? 0) - (b.at ?? 0));
  return { reading: reading.id, construction: key, key, reason: "dropped", unused: [`${kind} ${key} "${raws(said)}"`] };
}

/** The joins of a list that its rows read as another: a rank left open, and a list inside another, but the lists written join by join and those a denial reads whole. */
function unreadJoins(tr: Translator, list: ListTerm): LexWord[] {
  const joins = list.parts.flatMap((p) => (p.join ? [p.join] : []));
  if (joins.length > 1) {
    if (tr.nested.has(list)) return [];
    const last = list.parts.at(-1)!;
    const denied = !last.members.length && last.values?.["series"] === SERIES.not && list.parts.length === 2;
    return denied && DENIED_WHOLE.has(list.parts[0]!.values?.["series"]) ? [] : joins;
  }
  return RANKS.has(list.values["series"]) && list.values["ending"] !== ENDING.concrete && !pickedMember(list) ? joins : [];
}

/** Each part of a written reading that the program does not hold, as a `left` line of reason `dropped`. */
export function droppedParts(tr: Translator, reading: Reading): LeftOut[] {
  const out: LeftOut[] = [];
  const seen = new Set<object>();
  const drop = (kind: string, key: string, words: LexWord[]): void => void out.push(droppedLine(reading, kind, key, words));
  const detail = (d: Detail): void => {
    if (seen.has(d) || KEEPS_CLAIM.has(d.values["degree"])) return;
    seen.add(d);
    // The unpicked marker takes back what an ending says, which no term holds (knowing.md#when-unsure).
    if (d.key.startsWith("overlay:unpicked:")) return;
    if (!tr.wrote.has(d)) return drop("detail", d.key, detailWords(d));
    if (d.hosted) term(d.hosted);
    d.details?.forEach(detail);
    // A frame on the word alone, such as its stage (`dahelan wawum guzemel`).
    for (const f of d.frames ?? []) if (!tr.wrote.has(f)) drop("frame", f.key, f.words);
  };
  /** A thing's own word is a detail of itself where it is a predicate or a verb: its landmark and what grades it are parts of their own. */
  const ownWord = (d: Detail): void => {
    if (seen.has(d)) return;
    seen.add(d);
    if (d.hosted && !tr.wrote.has(d)) drop("detail", d.key, termWords(d.hosted));
    else if (d.hosted) term(d.hosted);
    if (!tr.wrote.has(d)) d.details?.forEach(detail);
  };
  const list = (l: ListTerm, claim?: Claim): void => {
    const key = `joinSeries:${l.values["series"]}`;
    if (!tr.wrote.has(l)) {
      // A denial with no items (`zazozon dur vayebel.`) has no member to deny, so nothing of its claim is written.
      const empty = claim && !l.members.length && (l.values["series"] === SERIES.not || l.values["series"] === SERIES.anythingBut);
      return empty ? drop("claim", key, claimWords(claim)) : drop("list", key, termWords(l));
    }
    const joins = unreadJoins(tr, l);
    if (joins.length) drop("join", key, joins);
    if (l.bound) detail(l.bound);
    l.sharedDetails?.forEach(detail);
    l.members.forEach((m) => term(m));
  };
  const term = (t: Term, claim?: Claim): void => {
    if (seen.has(t)) return;
    seen.add(t);
    if (t.kind === "list") return list(t, claim);
    // A mentioned cite is a `lit(..)` where the words used are a `quote(..)`; a mentioned loan and the loan are one term.
    if (t.kind === "literal" && t.values?.["bracket"] === "[") return;
    for (const d of termDetails(t)) t.kind === "thing" && d.words.includes(t.head) ? ownWord(d) : detail(d);
  };
  const frame = (f: Frame): void => {
    for (const t of [f.party, f.hosted]) if (t) term(t);
    f.details?.forEach(detail);
    f.inner?.forEach(frame);
  };
  for (const v of tr.visited) {
    for (const t of claimTerms(v.claim, false)) term(t, v.claim);
    for (const d of v.claim.details) {
      if (d.hosted?.kind === "list" && tr.wrote.has(d)) term(d.hosted, v.claim);
      detail(d);
    }
    v.frames.forEach(frame);
    // What describes a topic word is on its link, for no term of the claim need be the word. Of a new noun it is part of what the first claim about it brings in.
    for (const l of v.links) if (l.topic && !newTopic(l.topic)) l.details?.forEach(detail);
  }
  return out;
}
