// Row 65 (spans.md#asides-th): an aside is a side comment, a box of its own: "you can drop the aside and the sentence
// means the same". So a sentence's program is written from the readings with every aside taken out, and nothing inside an
// aside touches the claim around it. "An aside takes its own act word, which may differ from the outer sentence's, and with
// none it's a statement": a clause in an aside that is a statement is its speaker's own, written as a reading of the same
// turn right after the sentence it stands in. Each aside goes to `Translation.notes` too, as a comment on that sentence.
import { ROLE, SERIES } from "../grammar/jobs.generated.js";
import { isActFrameKey } from "../parse/scope.js";
import { standingRow } from "./standing.js";
import { statementAct } from "./translate-helpers.js";
import type { Detail, Frame, Reading, ReadingId, Term } from "./types.js";

/**
 * What {@link dropAsides} took out: each reading's asides, in reading order; the readings those asides state, by the
 * top-level reading they stand in, an aside's before the ones inside it; and the call that puts every aside back.
 */
export type Dropped = { asides: Map<ReadingId, Detail[]>; stated: Map<ReadingId, Reading[]>; restore: () => void };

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
 * Whether an aside's reading states something: a clause, with no act word or a statement's. A fragment, "a big surprise"
 * (`th(zemem gelazem)`) as well as one word, has no claim: a new noun and its adjective are a phrase there, and so is
 * anything else with no verb and no subject of its own to say something about.
 */
function states(reading: Reading): boolean {
  const { claim, frames } = reading;
  if (!frames.every((f) => !isActFrameKey(f.key) || statementAct(f))) return false;
  if (claim.verb || claim.clauses) return true;
  const subject = claim.roles[ROLE.subject];
  if (!subject || frames.some((f) => f.key === "slot:newMember" && f.hosted === subject)) return false;
  return claim.predicate.length > 0 || claim.details.some((d) => d.kind !== "aside");
}

/** Whether a frame claims the clause it hosts, on a reading that claims its own sentence: *because*'s reason, not *if*'s condition. */
const saysHosted = (frame: Frame, reading: Reading): boolean =>
  standingRow(frame, reading, "content")?.does === "transparent" && reading.frames.every((f) => f.family === "binder" || standingRow(f, reading)?.does === "transparent");

/** The clause joins that say each of their clauses: "each clause in a join is a claim of its own" (standing.ts `join.each`). */
const SAYS_EACH: readonly unknown[] = [SERIES.and, SERIES.inOrder];

/**
 * Takes every aside out of `readings`, in place, until `restore()`: an `aside` detail of a claim (`th(…)`, `h(…)`), of a
 * noun (`ɡ(…)`, `gl(…)`) or of another detail (`w(…)`), wherever a reading, a frame or a term holds it. The readings
 * keep their objects, so every pointer between them still holds (a pronoun's antecedent, a first mention's frame). A
 * cite's words are the quoted speaker's and stay as written, and so does an aside that is the clause's predicate.
 *
 * The walk's `said` is whether the clause at hand is one its speaker says: the sentence itself, a clause of an *and*, the
 * reason of a *because*. No page says who states an aside inside any other (a `darl` content, a condition, a clause of an
 * *or*), so one there states nothing.
 */
export function dropAsides(readings: readonly Reading[]): Dropped {
  const asides = new Map<ReadingId, Detail[]>();
  const stated = new Map<ReadingId, Reading[]>();
  const undo: (() => void)[] = [];
  const seen = new Set<object>();
  let found: Detail[] = [];
  let remarks: Reading[] = [];

  const strip = <K extends string>(owner: Partial<Record<K, Detail[] | undefined>>, key: K, said: boolean): void => {
    const all = owner[key];
    if (!all) return;
    const dropped = all.filter((d) => d.kind === "aside");
    if (dropped.length) {
      owner[key] = all.filter((d) => d.kind !== "aside");
      undo.push(() => (owner[key] = all));
      for (const d of dropped) if (!found.includes(d)) {
        found.push(d);
        if (said) remarks.push(...(d.content ?? []));
      }
    }
    owner[key]!.forEach((d) => detail(d, said));
  };
  const detail = (d: Detail, said: boolean): void => {
    if (seen.has(d)) return;
    seen.add(d);
    d.content?.forEach((r) => reading(r, false));
    term(d.hosted, said);
    d.frames?.forEach((f) => frame(f, said));
    strip(d, "details", said);
  };
  const frame = (f: Frame, said: boolean, hosts = false): void => {
    if (seen.has(f)) return;
    seen.add(f);
    // A cite's frame holds the quoted words' readings (`unit:writingSpan`), which stay as written.
    if (f.key !== "unit:writingSpan") f.content?.forEach((r) => reading(r, hosts));
    term(f.hosted, said && (f.family !== "hinge" || hosts), hosts);
    term(f.party, said);
    f.inner?.forEach((x) => frame(x, said));
    strip(f, "details", said);
    strip(f, "occasions", said);
  };
  /** `clauses`: whether a clause that stands here is said too. */
  const term = (t: Term | undefined, said: boolean, clauses = false): void => {
    if (!t || seen.has(t)) return;
    seen.add(t);
    if (asideTerm(t) || t.kind === "quote") return;
    if (t.kind === "clause") return reading(t.reading, clauses);
    if (t.kind === "pronoun") term(t.antecedent, said);
    if (t.kind === "list") {
      const each = clauses && SAYS_EACH.includes(t.values["series"]);
      t.members.forEach((m) => term(m, said, each));
      strip(t, "sharedDetails", said);
    }
    if ("frames" in t) t.frames?.forEach((f) => frame(f, said));
    if ("details" in t) strip(t, "details", said);
  };
  function reading(r: Reading, said: boolean): void {
    if (seen.has(r)) return;
    seen.add(r);
    // Read before the walk takes anything out of the frames.
    const hosting = new Set(said ? r.frames.filter((f) => saysHosted(f, r)) : []);
    r.frames.forEach((f) => frame(f, said, hosting.has(f)));
    for (const list of r.stanceLists ?? []) {
      list.inner?.forEach((f) => frame(f, said));
      strip(list, "details", said);
    }
    const c = r.claim;
    [c.verb, c.roles.subject, c.roles.object, c.roles.extraNoun, ...c.predicate].forEach((t) => term(t, said));
    term(c.clauses, said, said);
    strip(c, "details", said);
  }
  /** Walks one sentence, then each aside it states, as a sentence of its own. */
  const sentence = (r: Reading, top: ReadingId): void => {
    found = [];
    remarks = [];
    reading(r, true);
    if (found.length) asides.set(r.id, found);
    for (const remark of remarks.filter(states)) {
      stated.set(top, [...(stated.get(top) ?? []), remark]);
      sentence(remark, top);
    }
  };

  for (const r of readings) sentence(r, r.id);
  return { asides, stated, restore: () => undo.reverse().forEach((put) => put()) };
}
