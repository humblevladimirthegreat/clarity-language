/**
 * Short replies (fill-ask-jobs.md#short-replies): a verbless body that reaches back to the sentence before. The reader
 * rebuilds that sentence's clause and puts the reply's words in it, so the reply's reading says the whole clause.
 *
 * - Which sentence (D2): the parser's window, `sentenceBeforeReply`; a reply before it already holds the clause it rebuilt,
 *   so a chain keeps building on the same clause.
 * - What carries (D3): the verb, the nouns, the `/h/` words, the claim's details and the frames of words inside the
 *   clause. The earlier sentence's turn-edge frames (its act word), and its `/th/` words, do not, except the one a lone
 *   `/w/` reply grades.
 * - How the words combine (D5, N6): a verb, a noun in a filled role, a `/ɡ/` predicate and a restrictor replace what the
 *   clause holds; everything else is added and covers the rebuilt clause, as if said first in it.
 * - Which clause (D8): a blank's filler goes where the blank is, inside a dependent or a clause-join member too; with no
 *   blank, the reply applies to the last main clause.
 *
 * - A reply of `vul` alone denies the rebuilt clause's verb; a denial the clause already has is the one it replaces, so
 *   the reply agrees and never denies twice. A verbless clause before keeps the reply as it was read.
 * - A reply of `/w/` words alone (D6) puts them on its host, the one `wReplyHost` finds: the blank it answers, the
 *   predicate adjective of a verbless claim, or the one gradable word, as if said before that word. In a clause join it
 *   applies to the member that holds that word; with no single host (D-80) the reply stays as it was read.
 * - A citation tied to a `zar`, `dar` or `bar` blank (questions.md#fill-ask), or to a range blank whose ends are nouns
 *   (ranges.md#ranges), fills that blank's role and carries the rest.
 *
 * Carried terms and details are the earlier reading's own objects (pointers, never copies); a nested reading the reply
 * fills is copied along the path to it, so the earlier sentence's reading stays as it was said.
 */
import { sentenceBeforeReply, verblessKind, type VerblessContext } from "../parse/verbless.js";
import { ConstructionError } from "../parse/enforce.js";
import { wReplyHost, type WReplyHost } from "../parse/enforce-structure.js";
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

/**
 * The clause a reply with no blank applies to (D8): the last member of a clause join, through nested joins. A lone `/w/`
 * reply's host word in an earlier member picks that member instead, as the parser counts hosts across every member (D6).
 */
function lastMain(reading: Reading, host?: LexWord): Reading[] {
  const clauses = reading.claim.clauses;
  const members = clauses?.kind === "list" ? clauses.members : [];
  const held = host ? members.find((m) => m.kind === "clause" && holderOf(m.reading, host)) : undefined;
  const next = held ?? members.at(-1);
  return next?.kind === "clause" ? [reading, ...lastMain(next.reading, host)] : [reading];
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
 * The clause `base` holds with the reply's words put in (D5, N6): a verb, a noun in a filled role, a `/ɡ/` predicate,
 * a restrictor and an ability word of the same key replace; the rest is added before what the clause holds and covers it. A blank's frame or detail goes,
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
  // As a reply's restrictor replaces a carried one, a reply's own ability word takes the carried one's place (fill-ask-jobs.md#short-replies).
  const ables = new Set(reply.frames.filter((frame) => frame.family === "ability").map((frame) => frame.key));
  const gone = new Set<Frame>();
  const goneDetails = new Set<Detail>();
  for (const frame of base.frames) {
    const replacedAbility = frame.family === "ability" && ables.has(frame.key);
    if (blank(frame.words) || (restricts && isRestrictor(frame)) || replacedAbility || (frame.hosted && replaced.has(frame.hosted))) {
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

/**
 * Rebuild one reply's reading on the reading of the sentence before (`base`), filling `blanks` where they sit. `keep`
 * is the frame of the `/th/` word a lone `/w/` reply grades: it carries, from `base` or, after a chain of replies,
 * from the sentence that said it. `host` is the word a lone `/w/` reply grades, which picks the clause-join member.
 */
function rebuild(reply: Reading, base: Reading, edge: Set<LexWord>, blanks: readonly LexWord[], keep?: Frame, host?: LexWord): void {
  recordPeople(reply, base);
  const carry = (frame: Frame): boolean => frame === keep || carries(frame, edge);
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
    // D8: with no blank, the last main clause, or the member that holds the host; the frames over the whole join carry too.
    const chain = lastMain(base, host);
    const main = chain.at(-1)!;
    const above = chain.flatMap((reading) => own(reading, carry).frames);
    parts = merge({ ...own(main, carry), frames: above }, own(reply), []);
  }
  reply.frames = keep && !parts.frames.includes(keep) ? [...parts.frames, keep] : parts.frames;
  reply.order = parts.order;
  reply.unordered = parts.unordered;
  reply.claim = parts.claim;
}

/** A list term. */
type ListTerm = Extract<Term, { kind: "list" }>;

/** A plain `u` / `l` join (`vul`): a denial, with no hook. */
const isDenial = (term: Term | undefined): term is ListTerm =>
  term?.kind === "list" && term.values["series"] === "u" && term.values["ending"] === "l" && !term.values["hook"];

/** A body that is `vul` alone: its denial with no members, and nothing else in the clause. */
function loneDenial(reading: Reading): ListTerm | undefined {
  const { claim } = reading;
  const bare = !reading.frames.length && !Object.keys(claim.roles).length && !claim.predicate.length && !claim.details.length && !claim.clauses;
  return bare && isDenial(claim.verb) && !claim.verb.members.length ? claim.verb : undefined;
}

/** The rebuilt verb or `/ɡ/` predicate with the reply's denial on it; a carried denial is the one the reply's replaces (agreement). */
function deny(vul: ListTerm, verb: Term): ListTerm {
  const list: ListTerm | undefined = verb.kind === "list" ? verb : undefined;
  const denied: boolean = isDenial(verb);
  if (list && !denied) {
    // A joined verb or predicate is denied whole, as written with the denial after its join (`val vul`, `gal gul`).
    const frames = [...(list.frames ?? []), ...(vul.frames ?? [])];
    const parts = [...list.parts, { members: [], ...(vul.join ? { join: vul.join } : {}), values: vul.values }];
    return { ...list, ...(vul.join ? { join: vul.join } : {}), values: vul.values, parts, ...(frames.length ? { frames } : {}) };
  }
  if (!isDenial(verb)) return { ...vul, members: [verb], parts: [{ ...vul.parts[0]!, members: [verb] }] };
  const frames = [...(vul.frames ?? []), ...(verb.frames ?? []).filter((f) => !verb.join || !f.words.includes(verb.join))];
  const parts = verb.parts.map((part, i) => (i === verb.parts.length - 1 ? { ...part, join: vul.join, values: vul.values } : part));
  return { ...verb, ...(vul.join ? { join: vul.join } : {}), values: vul.values, parts, ...(frames.length ? { frames } : {}) };
}

/** A reply's `/w/` words, as their lexical reading gives them: frames with adjective reach and degree details. */
type WParts = { frames: Frame[]; details: Detail[] };

/** Take the frames and details of `words` out of a reply's own reading (D6), with the order pairs that name them. */
function takeW(reply: Reading, words: ReadonlySet<LexWord>): WParts {
  const mine = (said: readonly LexWord[]): boolean => said[0] !== undefined && words.has(said[0]);
  const frames = reply.frames.filter((f) => mine(f.words));
  const details = reply.claim.details.filter((d) => mine(d.words));
  const moved = new Set<Frame>(frames);
  reply.frames = reply.frames.filter((f) => !moved.has(f));
  reply.order = reply.order.filter((o) => !moved.has(o.over) && !moved.has(o.under));
  reply.unordered = reply.unordered.filter(([a, b]) => !moved.has(a) && !moved.has(b));
  reply.claim = { ...reply.claim, details: reply.claim.details.filter((d) => !details.includes(d)) };
  return { frames, details };
}

/** The first detail `value` holds that passes `test`, along its parts (never through a pointer field). */
function findDetail(value: unknown, test: (detail: Detail) => boolean, seen = new Set<object>()): Detail | undefined {
  if (value === null || typeof value !== "object" || seen.has(value)) return undefined;
  seen.add(value);
  if (typeof (value as { raw?: unknown }).raw === "string") return undefined;
  if (!Array.isArray(value) && "construction" in value && "values" in value && !("family" in value) && test(value as Detail)) return value as Detail;
  const children = Array.isArray(value) ? value : Object.entries(value).flatMap(([key, child]) => (POINTERS.has(key) ? [] : [child]));
  for (const child of children) {
    const found = findDetail(child, test, seen);
    if (found) return found;
  }
  return undefined;
}

/**
 * D6: put a `/w/` reply's words (`w`) on their host in the rebuilt reading, as `/w/` words said before it are: the
 * detail that holds the blank they answer (the blank's frame or detail goes), the predicate adjective, or the host word's
 * detail. A degree word replaces the host's degree word, and a restrictor its restrictor. With no such detail in the
 * rebuilt clause, they cover it, as any added frame does.
 */
function placeW(reply: Reading, host: WReplyHost, w: WParts, blanks: readonly LexWord[]): void {
  const th = host.kind === "word" && host.word.pos === "th" ? reply.frames.find((f) => f.words[0] === host.word) : undefined;
  if (th) return gradeFrame(reply, th, w);
  const holds = (list: readonly { words: LexWord[] }[] | undefined): boolean => !!list?.some((x) => x.words.some((word) => blanks.includes(word)));
  const target =
    host.kind === "blank"
      ? blanks.length > 0 ? findDetail([reply.frames, reply.claim], (d) => holds(d.frames) || holds(d.details)) : undefined
      : host.kind === "predicate"
        ? findDetail(reply.claim.predicate, (d) => d.words[0]?.pos === "g")
        : findDetail([reply.frames, reply.claim], (d) => d.words[0] === host.word);
  if (!target) {
    const covers: FrameOrder[] = w.frames.flatMap((over) => reply.frames.map((under) => ({ over, under, kind: "rule" as const, anchors: [ANCHOR] })));
    reply.order = [...covers, ...reply.order];
    reply.frames = [...w.frames, ...reply.frames];
    reply.claim = { ...reply.claim, details: [...w.details, ...reply.claim.details] };
    return;
  }
  // A degree word replaces the one its host has (very-and-slightly.md), and a restrictor the restrictor, as in a clause.
  const degree = w.details.some((d) => d.kind === "degree");
  const restricts = w.frames.some(isRestrictor);
  const kept = (x: { words: LexWord[] }): boolean => !x.words.some((word) => blanks.includes(word));
  const frames = [...(target.frames ?? []).filter((f) => kept(f) && !(restricts && isRestrictor(f))), ...w.frames];
  const details = [...(target.details ?? []).filter((d) => kept(d) && !(degree && d.kind === "degree")), ...w.details];
  const graded: Detail = { ...target };
  delete graded.frames;
  delete graded.details;
  if (frames.length) graded.frames = frames;
  if (details.length) graded.details = details;
  reply.frames = swap(reply.frames, target, graded);
  reply.claim = swap(reply.claim, target, graded);
}

/**
 * D6: put a `/w/` reply's words on the `/th/` word's frame it grades, as on a call's frame: its details on the frame's
 * details, its frames inside it. A degree word replaces the frame's degree word, and a restrictor its restrictor. The
 * frame is the earlier reading's own, so the reply gets a copy, with the order pairs that name it moved to the copy.
 */
function gradeFrame(reply: Reading, frame: Frame, w: WParts): void {
  const degree = w.details.some((d) => d.kind === "degree");
  const restricts = w.frames.some(isRestrictor);
  const details = [...(frame.details ?? []).filter((d) => !(degree && d.kind === "degree")), ...w.details];
  const inner = [...(frame.inner ?? []).filter((f) => !(restricts && isRestrictor(f))), ...w.frames];
  const graded: Frame = { ...frame };
  delete graded.details;
  delete graded.inner;
  if (details.length) graded.details = details;
  if (inner.length) graded.inner = inner;
  const to = (f: Frame): Frame => (f === frame ? graded : f);
  reply.frames = reply.frames.map(to);
  reply.order = reply.order.map((o) => (o.over === frame || o.under === frame ? { ...o, over: to(o.over), under: to(o.under) } : o));
  reply.unordered = reply.unordered.map(([a, b]) => (a === frame || b === frame ? [to(a), to(b)] : [a, b]));
}

/** D6: the frame of the `/th/` word a lone `/w/` reply grades, in the reading that said it. */
function thFrame(readings: readonly Reading[], host: WReplyHost | undefined): Frame | undefined {
  if (host?.kind !== "word" || host.word.pos !== "th") return undefined;
  for (const reading of readings) {
    const frame = holderOf(reading, host.word)?.frames.find((f) => f.words[0] === host.word);
    if (frame) return frame;
  }
  return undefined;
}

/**
 * The letter a citation answer's one blank fills: a noun blank's own, `/z/`, `/d/` or `/b/` (questions.md#fill-ask), or
 * a range blank's ends' role (ranges.md#ranges), which its span detail keeps in `values.part`.
 */
function citedLetter(base: Reading, blanks: readonly LexWord[]): "z" | "d" | "b" | undefined {
  const blank = blanks.length === 1 ? blanks[0]! : undefined;
  if (!blank) return undefined;
  const span = blank.family.kind === "hook" ? holderOf(base, blank)?.claim.details.find((d) => d.words[0] === blank) : undefined;
  const letter = span ? span.values["part"] : blank.pos;
  return letter === "z" || letter === "d" || letter === "b" ? letter : undefined;
}

/**
 * A citation that answers a `zar`, `dar` or `bar` blank (questions.md#fill-ask) fills it: its noun moves to the blank's
 * letter, and a bare name answering a blank is no greeting.
 */
function cite(reply: Reading, letter: "z" | "d" | "b"): void {
  const term = reply.claim.roles.z;
  if (!term) return;
  reply.frames = reply.frames.filter((f) => !(f.key === "reading:greeting" && f.hosted === term));
  const kept = new Set(reply.frames);
  reply.order = reply.order.filter((o) => kept.has(o.over) && kept.has(o.under));
  reply.unordered = reply.unordered.filter(([a, b]) => kept.has(a) && kept.has(b));
  const roles: Claim["roles"] = { ...reply.claim.roles };
  delete roles.z;
  roles[letter] = term;
  reply.claim = { ...reply.claim, roles };
}

/** The parser's host for a `/w/` reply; none for a parse that skipped the check. */
function hostOf(result: ParseResult, context: VerblessContext, ui: number, bi: number, words: readonly LexWord[]): WReplyHost | undefined {
  try {
    return wReplyHost(result, context, ui, bi, words);
  } catch (error) {
    if (error instanceof ConstructionError) return undefined;
    throw error;
  }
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
      const reply = byId.get(`${text}:${ui}.${bi}`);
      const before = sentenceBeforeReply(result.utterances, context.goodbyes, ui, bi);
      const base = before && byId.get(`${text}:${before.utteranceIndex}.${before.bodyIndex ?? 0}`);
      const citation = bi === 0 && !answer && base ? info?.answers?.find((a) => a.utteranceIndex === ui && a.form === "citation") : undefined;
      const letter = citation && base ? citedLetter(base, citation.blanks) : undefined;
      const cited = letter ? citation : undefined;
      // A lone `vul` after a sentence denies its verb, or after a verbless claim its `/ɡ/` predicate (fill-ask-jobs.md#short-replies).
      const vul = kind === undefined && !answer && reply ? loneDenial(reply) : undefined;
      if (!(kind === "shortReply" || (kind === undefined && answer) || vul || cited)) return;
      if (!base || !reply) return;
      if (vul) {
        const main = lastMain(base).at(-1)!.claim;
        if (!main.verb && main.predicate.length !== 1) return;
        delete reply.claim.verb;
        rebuild(reply, base, edgeWords(result.utterances[before.utteranceIndex]!.left), []);
        if (reply.claim.verb) reply.claim = { ...reply.claim, verb: deny(vul, reply.claim.verb) };
        else reply.claim = { ...reply.claim, predicate: [deny(vul, reply.claim.predicate[0]!)] };
        return;
      }
      if (cited && letter) {
        cite(reply, letter);
        rebuild(reply, base, edgeWords(result.utterances[before.utteranceIndex]!.left), cited.blanks);
        return;
      }
      const blanks = answer?.blanks ?? [];
      const host = body.wReply && hostOf(result, context, ui, bi, body.wReply);
      // D-80: a `/w/` reply with no single host stays as it was read; the reader never picks one.
      if (body.wReply && !host) return;
      const w = host ? takeW(reply, new Set(body.wReply)) : undefined;
      const word = host && host.kind === "word" ? host.word : undefined;
      rebuild(reply, base, edgeWords(result.utterances[before.utteranceIndex]!.left), blanks, thFrame(readings, host || undefined), word);
      if (host && w) placeW(reply, host, w, blanks);
    });
  });
}
