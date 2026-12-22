// Row 65 (spans.md#asides-th): an aside is a side comment, a box of its own: "you can drop the aside and the sentence
// means the same", and a plain word "is part of what you claim" where the aside is not. So the program is written from
// the readings with every aside taken out, and an aside's own words derive nothing; each goes to `Translation.notes`.
import type { Detail, Frame, Reading, ReadingId, Term } from "./types.js";

/** What {@link dropAsides} took out: each top-level reading's asides, in reading order, and the call that puts them back. */
export type Dropped = { asides: Map<ReadingId, Detail[]>; restore: () => void };

/**
 * A thing whose own word is an aside: a `ɡ(…)` that stands as the clause's predicate (`zodozel g(gerulol).`). Without
 * it the clause is no sentence, so it stays, and its reading has no row.
 */
function asideTerm(term: Term): boolean {
  if (term.kind !== "thing") return false;
  const family = term.head.family;
  return family.kind === "writingSpan" && family.bracket === "(";
}

/**
 * Takes every aside out of `readings`, in place, until `restore()`: an `aside` detail of a claim (`th(…)`, `h(…)`), of a
 * noun (`ɡ(…)`, `gl(…)`) or of another detail (`w(…)`), wherever a reading, a frame or a term holds it. The readings
 * keep their objects, so every pointer between them still holds (a pronoun's antecedent, a first mention's frame). A
 * cite's words are the quoted speaker's and stay as written, and so does an aside that is the clause's predicate.
 */
export function dropAsides(readings: readonly Reading[]): Dropped {
  const asides = new Map<ReadingId, Detail[]>();
  const undo: (() => void)[] = [];
  const seen = new Set<object>();
  let found: Detail[] = [];

  const strip = <K extends string>(owner: Partial<Record<K, Detail[] | undefined>>, key: K): void => {
    const all = owner[key];
    if (!all) return;
    const dropped = all.filter((d) => d.kind === "aside");
    if (dropped.length) {
      owner[key] = all.filter((d) => d.kind !== "aside");
      undo.push(() => (owner[key] = all));
      for (const d of dropped) if (!found.includes(d)) found.push(d);
    }
    owner[key]!.forEach(detail);
  };
  const detail = (d: Detail): void => {
    if (seen.has(d)) return;
    seen.add(d);
    d.content?.forEach(reading);
    term(d.hosted);
    d.frames?.forEach(frame);
    strip(d, "details");
  };
  const frame = (f: Frame): void => {
    if (seen.has(f)) return;
    seen.add(f);
    // A cite's frame holds the quoted words' readings (`unit:writingSpan`), which stay as written.
    if (f.key !== "unit:writingSpan") f.content?.forEach(reading);
    term(f.hosted);
    term(f.party);
    f.inner?.forEach(frame);
    strip(f, "details");
    strip(f, "occasions");
  };
  const term = (t: Term | undefined): void => {
    if (!t || seen.has(t)) return;
    seen.add(t);
    if (asideTerm(t) || t.kind === "quote") return;
    if (t.kind === "clause") return reading(t.reading);
    if (t.kind === "pronoun") term(t.antecedent);
    if (t.kind === "list") {
      t.members.forEach(term);
      strip(t, "sharedDetails");
    }
    if ("frames" in t) t.frames?.forEach(frame);
    if ("details" in t) strip(t, "details");
  };
  function reading(r: Reading): void {
    if (seen.has(r)) return;
    seen.add(r);
    r.frames.forEach(frame);
    for (const list of r.stanceLists ?? []) {
      list.inner?.forEach(frame);
      strip(list, "details");
    }
    const c = r.claim;
    [c.verb, c.roles.subject, c.roles.object, c.roles.extraNoun, ...c.predicate, c.clauses].forEach(term);
    strip(c, "details");
  }

  for (const r of readings) {
    found = [];
    reading(r);
    if (found.length) asides.set(r.id, found);
  }
  return { asides, restore: () => undo.reverse().forEach((put) => put()) };
}
