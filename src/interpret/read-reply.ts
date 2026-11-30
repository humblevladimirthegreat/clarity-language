/**
 * Short replies (fill-ask-jobs.md#short-replies): a verbless body that reaches back to the sentence before. The reader
 * rebuilds that sentence's clause and puts the reply's words in it, so the reply's reading says the whole clause.
 *
 * - Which sentence (D2): the parser's window, `sentenceBeforeReply`; a reply before it already holds the clause it rebuilt,
 *   so a chain keeps building on the same clause.
 * - What carries (D3): the verb, the nouns, the `/h/` words, the claim's details and the frames of words inside the
 *   clause. The earlier sentence's turn-edge frames (its act word), and its `/th/` words, do not.
 * - How the words combine (D5, N6): a verb, a noun in a filled role, a `/ɡ/` predicate and a restrictor replace what the
 *   clause holds; everything else is added and covers the rebuilt clause, as if said first in it.
 * - Which clause (D8): a blank's filler goes where the blank is, inside a dependent or a clause-join member too; with no
 *   blank, the reply applies to the last main clause.
 *
 * Carried terms and details are the earlier reading's own objects (pointers, never copies); a nested reading the reply
 * fills is copied along the path to it, so the earlier sentence's reading stays as it was said.
 */
import { sentenceBeforeReply, verblessKind, type VerblessContext } from "../parse/resolve.js";
import type { LeftEdge, LexWord, ParseResult } from "../parse/types.js";
import type { Claim, Detail, Frame, FrameOrder, Reading, ReadingId, Term } from "./types.js";

const ANCHOR = "fill-ask-jobs.md#short-replies";

/** What a reply's words or a rebuilt clause hold: the frames over the claim, their order, and the claim. */
type Parts = { frames: Frame[]; order: FrameOrder[]; unordered: [Frame, Frame][]; claim: Claim };

const isRestrictor = (frame: Frame): boolean => frame.key.startsWith("lexReading:restrictor");

/** Every word of a turn's left edge: its act words, polar words, calls, reactions and hook. */
function edgeWords(left: LeftEdge): Set<LexWord> {
  const out = new Set<LexWord>();
  const walk = (value: unknown): void => {
    if (value === null || typeof value !== "object") return;
    if (Array.isArray(value)) return value.forEach(walk);
    if (typeof (value as LexWord).raw === "string" && "family" in value) {
      out.add(value as LexWord);
      return;
    }
    Object.values(value).forEach(walk);
  };
  walk(left);
  return out;
}

/** Whether an earlier sentence's frame carries into a reply (D3): not its turn edge (act word, calls), not a `/th/` word. */
function carries(frame: Frame, edge: Set<LexWord>): boolean {
  const word = frame.words[0];
  if (frame.key.startsWith("edge:")) return false;
  return !word || (!edge.has(word) && word.pos !== "th");
}

/** The clause a reply with no blank applies to (D8): the last member of a clause join, through nested joins. */
function lastMain(reading: Reading): Reading[] {
  const clauses = reading.claim.clauses;
  const last = clauses?.kind === "list" ? clauses.members.at(-1) : undefined;
  return last?.kind === "clause" ? [reading, ...lastMain(last.reading)] : [reading];
}

/** The reading under `top` whose own frames or claim hold `word`, through dependents, islands and clause-join members. */
function holderOf(top: Reading, word: LexWord): Reading | undefined {
  const seen = new Set<object>();
  const inTerm = (term: Term | undefined): boolean => term !== undefined && "word" in term && term.word === word;
  const visit = (reading: Reading): Reading | undefined => {
    if (seen.has(reading)) return undefined;
    seen.add(reading);
    const { claim } = reading;
    if (reading.frames.some((f) => f.words.includes(word)) || claim.details.some((d) => d.words.includes(word))) return reading;
    if (inTerm(claim.verb) || Object.values(claim.roles).some(inTerm) || claim.predicate.some(inTerm)) return reading;
    for (const nested of nestedOf(reading)) {
      const found = visit(nested);
      if (found) return found;
    }
    return undefined;
  };
  return visit(top);
}

/** The readings nested right under a reading: its frames' and details' content, and its clause-join members. */
function nestedOf(reading: Reading): Reading[] {
  const out: Reading[] = [];
  const detail = (d: Detail): void => {
    out.push(...(d.content ?? []));
    d.details?.forEach(detail);
  };
  for (const frame of reading.frames) out.push(...(frame.content ?? []));
  reading.claim.details.forEach(detail);
  const clauses = reading.claim.clauses;
  if (clauses?.kind === "list") for (const member of clauses.members) if (member.kind === "clause") out.push(member.reading);
  return out;
}

/** Fields that point into another place (or into the parse) rather than hold a part: never walked when copying a path. */
const POINTERS = new Set(["source", "antecedent", "links", "order", "unordered", "stanceLists", "bind", "partners", "list", "tagged", "resumed", "shared", "occasions", "values", "unread"]);

/** `value` with `from` swapped for `to` along the path that reaches it; every branch off that path stays the same object. */
function swap<T>(value: T, from: object, to: object, seen = new Set<object>()): T {
  if (value === (from as unknown)) return to as T;
  if (value === null || typeof value !== "object" || seen.has(value)) return value;
  seen.add(value);
  if (typeof (value as { raw?: unknown }).raw === "string") return value;
  if (Array.isArray(value)) {
    const items = value.map((item) => swap(item, from, to, seen));
    return (items.some((item, i) => item !== value[i]) ? items : value) as T;
  }
  let out: Record<string, unknown> | undefined;
  for (const [key, child] of Object.entries(value)) {
    if (POINTERS.has(key)) continue;
    const next = swap(child, from, to, seen);
    if (next !== child) (out ??= { ...(value as Record<string, unknown>) })[key] = next;
  }
  return (out ?? value) as T;
}

/** The reply's words of one letter group: those that fill a blank (`fills`), or the rest. */
function partsOf(reply: Reading, keep: (letter: string | undefined) => boolean): Parts {
  const { claim } = reply;
  const roles: Claim["roles"] = {};
  for (const [letter, term] of Object.entries(claim.roles) as [keyof Claim["roles"], Term][]) if (keep(letter)) roles[letter] = term;
  const frames = reply.frames.filter((f) => keep(f.words[0]?.pos));
  const kept = new Set(frames);
  return {
    frames,
    order: reply.order.filter((o) => kept.has(o.over) && kept.has(o.under)),
    unordered: reply.unordered.filter(([a, b]) => kept.has(a) && kept.has(b)),
    claim: {
      ...(claim.verb && keep("v") ? { verb: claim.verb } : {}),
      roles,
      predicate: keep("g") ? claim.predicate : [],
      details: claim.details.filter((d) => keep(d.words[0]?.pos)),
    },
  };
}

/**
 * The clause `base` holds with the reply's words put in (D5, N6): a verb, a noun in a filled role, a `/ɡ/` predicate and
 * a restrictor replace; the rest is added before what the clause holds and covers it. A blank's frame or detail goes,
 * since its filler takes its place; a binder frame goes with the noun it binds.
 */
function merge(base: Parts, reply: Parts, blanks: readonly LexWord[]): Parts {
  const claim: Claim = { roles: { ...base.claim.roles }, predicate: base.claim.predicate, details: [] };
  const replaced = new Set<Term>();
  const verb = reply.claim.verb ?? base.claim.verb;
  if (verb) claim.verb = verb;
  if (reply.claim.verb && base.claim.verb) replaced.add(base.claim.verb);
  for (const [letter, term] of Object.entries(reply.claim.roles) as [keyof Claim["roles"], Term][]) {
    const old = claim.roles[letter];
    if (old) replaced.add(old);
    claim.roles[letter] = term;
  }
  if (reply.claim.predicate.length) {
    base.claim.predicate.forEach((term) => replaced.add(term));
    claim.predicate = reply.claim.predicate;
  }
  const blank = (words: readonly LexWord[]): boolean => words.some((word) => blanks.includes(word));
  const restricts = reply.frames.some(isRestrictor);
  const gone = new Set<Frame>();
  const goneDetails = new Set<Detail>();
  for (const frame of base.frames) {
    if (blank(frame.words) || (restricts && isRestrictor(frame)) || (frame.hosted && replaced.has(frame.hosted))) {
      gone.add(frame);
      frame.occasions?.forEach((d) => goneDetails.add(d));
    }
  }
  const carried = base.frames.filter((frame) => !gone.has(frame));
  claim.details = [...reply.claim.details, ...base.claim.details.filter((d) => !goneDetails.has(d) && !blank(d.words))];
  const kept = new Set(carried);
  const covers: FrameOrder[] = reply.frames.flatMap((over) => carried.map((under) => ({ over, under, kind: "rule" as const, anchors: [ANCHOR] })));
  return {
    frames: [...reply.frames, ...carried],
    order: [...reply.order, ...covers, ...base.order.filter((o) => kept.has(o.over) && kept.has(o.under))],
    unordered: [...reply.unordered, ...base.unordered.filter(([a, b]) => kept.has(a) && kept.has(b))],
    claim,
  };
}

/** A reading's own parts, its frames cut to those `carry` keeps. */
function own(reading: Reading, carry: (frame: Frame) => boolean = () => true): Parts {
  const frames = reading.frames.filter(carry);
  const kept = new Set(frames);
  return {
    frames,
    order: reading.order.filter((o) => kept.has(o.over) && kept.has(o.under)),
    unordered: reading.unordered.filter(([a, b]) => kept.has(a) && kept.has(b)),
    claim: reading.claim,
  };
}

/** Each person term (speaker, listener, `zaya`) `value` holds, along its parts (never through a pointer field). */
function personTerms(value: unknown, out: Set<Term> = new Set(), seen = new Set<object>()): Set<Term> {
  if (value === null || typeof value !== "object" || seen.has(value)) return out;
  seen.add(value);
  if (typeof (value as { raw?: unknown }).raw === "string") return out;
  const kind = (value as { kind?: unknown }).kind;
  if ((kind === "speaker" || kind === "listener" || kind === "we") && "word" in value) out.add(value as Term);
  if (Array.isArray(value)) value.forEach((item) => personTerms(item, out, seen));
  else for (const [key, child] of Object.entries(value)) if (!POINTERS.has(key)) personTerms(child, out, seen);
  return out;
}

/**
 * D3: a person term keeps the people of the reading it was said in. The reply's own are its turn's; one carried from
 * `base` is base's turn's, or, when base is itself a reply, the turn base recorded for it.
 */
function recordPeople(reply: Reading, base: Reading): void {
  const people = new Map<Term, ReadingId>();
  for (const term of personTerms([base.frames, base.claim])) people.set(term, base.people?.get(term) ?? base.id);
  for (const term of personTerms([reply.frames, reply.claim])) people.set(term, reply.id);
  if (people.size) reply.people = people;
}

/** Rebuild one reply's reading on the reading of the sentence before (`base`), filling `blanks` where they sit. */
function rebuild(reply: Reading, base: Reading, edge: Set<LexWord>, blanks: readonly LexWord[]): void {
  recordPeople(reply, base);
  const carry = (frame: Frame): boolean => carries(frame, edge);
  let parts: Parts;
  const holder = blanks.length ? holderOf(base, blanks[0]!) : undefined;
  if (holder && holder !== base) {
    // D8: the blank sits in a nested reading. Its filler goes there; the rest of the reply covers the whole clause.
    const letters = new Set<string>(blanks.flatMap((word) => (word.pos ? [word.pos] : [])));
    const fills = (letter: string | undefined): boolean => letter !== undefined && letters.has(letter);
    const filled = merge(own(holder), partsOf(reply, fills), blanks);
    const inner: Reading = { ...holder, ...filled };
    const top = own(base, carry);
    parts = merge({ ...top, frames: swap(top.frames, holder, inner), claim: swap(top.claim, holder, inner) }, partsOf(reply, (l) => !fills(l)), []);
  } else if (holder) {
    parts = merge(own(base, carry), own(reply), blanks);
  } else {
    // D8: with no blank, the last main clause; the frames over the whole join carry too.
    const chain = lastMain(base);
    const main = chain.at(-1)!;
    const above = chain.flatMap((reading) => own(reading, carry).frames);
    parts = merge({ ...own(main, carry), frames: above }, own(reply), []);
  }
  reply.frames = parts.frames;
  reply.order = parts.order;
  reply.unordered = parts.unordered;
  reply.claim = parts.claim;
}

/**
 * Rebuild each short reply's reading (fill-ask-jobs.md#short-replies): a verbless body the parser reads as a short reply,
 * or a lone verb that fills a `var` blank. `readings` are the parse's sentence readings in text order, ids `<text>:<u>.<b>`.
 */
export function rebuildReplies(result: ParseResult, readings: readonly Reading[], text: string): void {
  const info = result.resolve;
  const context: VerblessContext = { shared: info?.shared ?? [], goodbyes: info?.goodbyes ?? [] };
  const byId = new Map(readings.map((reading) => [reading.id, reading]));
  result.utterances.forEach((utterance, ui) => {
    utterance.bodies.forEach((body, bi) => {
      if (!body.punct) return;
      const kind = verblessKind(result.utterances, context, ui, bi);
      const answer = bi === 0 ? info?.answers?.find((a) => a.utteranceIndex === ui && a.form === "sameRole") : undefined;
      if (!(kind === "shortReply" || (kind === undefined && answer))) return;
      const before = sentenceBeforeReply(result.utterances, context.goodbyes, ui, bi);
      const base = before && byId.get(`${text}:${before.utteranceIndex}.${before.bodyIndex ?? 0}`);
      const reply = byId.get(`${text}:${ui}.${bi}`);
      if (!base || !reply) return;
      rebuild(reply, base, edgeWords(result.utterances[before.utteranceIndex]!.left), answer?.blanks ?? []);
    });
  });
}
