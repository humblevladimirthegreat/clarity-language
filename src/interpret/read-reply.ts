/**
 * Short replies (fill-ask-jobs.md#short-replies): a verbless body that reaches back to the sentence before. The reader
 * rebuilds that sentence's clause and puts the reply's words in it, so the reply's reading says the whole clause.
 * This file is the splice of the earlier reading, for the replies `replyReader` (reply-clause.ts) does not read as
 * their full sentence.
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
 * - A reply of `vul` alone denies the rebuilt clause's verb, or in a claim with no verb its one predicate
 *   (`replyPredicates`): a `/ɡ/` word or list, an IDENTITY pair, a shared `/ɡ/`, or a place's landmark, which takes the
 *   denial as `blul` after it would. A denial the clause already has is the one it replaces, so the reply agrees and
 *   never denies twice. A claim with no verb and not one predicate throws; a sentence with no verb that is no claim
 *   keeps the reply as it was read.
 * - A reply of `/w/` words alone (D6) puts them on its host, the one `wReplyHost` finds: the blank it answers, the
 *   predicate adjective of a verbless claim, or the one gradable word, as if said before that word. In a clause join it
 *   applies to the member that holds that word; with no single host (D-80) the reply stays as it was read.
 * - A citation tied to a `zar`, `dar` or `bar` blank (questions.md#fill-ask), or to a range blank whose ends are nouns
 *   (ranges.md#ranges), fills that blank's role and carries the rest.
 * - A reply of `om` + `bl-` alone (fill-ask-jobs.md#whose) has no noun for its hook to follow, so it goes to the one
 *   `om` + `bl-` the sentence before holds, wherever that sits: it fills its blank, or takes the place of its user.
 *   With none, or two or more (`genitiveHost`), the reply stays as it was read.
 * - A hook's blank (`el blar`, fill-ask-jobs.md#where) goes with its hook when a reply fills it: the reply's own hook
 *   and `bl-` word stand in its place.
 *
 * Carried terms and details are the earlier reading's own objects (pointers, never copies); a nested reading the reply
 * fills is copied along the path to it, so the earlier sentence's reading stays as it was said.
 */
import { assertNever, invariant } from "../assert.js";
import { sentenceBeforeReply, verblessClaim, verblessKind, type VerblessContext } from "../parse/verbless.js";
import { ConstructionError } from "../parse/enforce.js";
import { wReplyHost, type WReplyHost } from "../parse/enforce-structure.js";
import type { LeftEdge, LexWord, ParseResult } from "../parse/types.js";
import { thing } from "./read-context.js";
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

/**
 * The reading under `top` whose own frames or claim hold `word`, through dependents, islands and clause-join members. A
 * hook's detail holds its landmark too, so a hook's blank (`el blar`) is found where its hook is.
 */
function holderOf(top: Reading, word: LexWord): Reading | undefined {
  const seen = new Set<object>();
  const inTerm = (term: Term | undefined): boolean => term !== undefined && "word" in term && term.word === word;
  const visit = (reading: Reading): Reading | undefined => {
    if (seen.has(reading)) return undefined;
    seen.add(reading);
    const { claim } = reading;
    if (reading.frames.some((f) => f.words.includes(word)) || claim.details.some((d) => d.words.includes(word) || inTerm(d.hosted))) return reading;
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
export const POINTERS = new Set(["source", "antecedent", "links", "order", "unordered", "stanceLists", "bind", "partners", "list", "tagged", "resumed", "shared", "occasions", "values", "unread"]);

/** What `swap` puts in a part's place to drop it from the list that holds it. */
const GONE = Symbol("gone");

/** A frame after a swap: what was put in its place, its copy, or itself; none when it was dropped. */
function after(frame: Frame, puts: ReadonlyMap<object, unknown>, done: ReadonlyMap<object, unknown>): Frame | undefined {
  const now = puts.has(frame) ? puts.get(frame) : (done.get(frame) ?? frame);
  return now === GONE ? undefined : (now as Frame);
}

/** Order pairs after a swap: each pair names the frames as they are now, and a pair that lost a frame goes. */
function reorder(order: readonly FrameOrder[], unordered: readonly [Frame, Frame][], now: (frame: Frame) => Frame | undefined): Pick<Parts, "order" | "unordered"> {
  return {
    order: order.flatMap((o) => {
      const [over, under] = [now(o.over), now(o.under)];
      return over && under ? [{ ...o, over, under }] : [];
    }),
    unordered: unordered.flatMap(([a, b]) => {
      const [x, y] = [now(a), now(b)];
      return x && y ? [[x, y] as [Frame, Frame]] : [];
    }),
  };
}

/**
 * `value` with each part `puts` names swapped for what it names, along the path that reaches it; every branch off
 * that path stays the same object. A part put as `GONE` leaves the list that holds it. `done` maps each part walked to
 * what it became, so a part reached twice (a noun's term, from its role and from its binder frame) is copied once, and a
 * reading copied on the way keeps its order pairs on its frames as they are now.
 */
function swap<T>(value: T, puts: ReadonlyMap<object, unknown>, done = new Map<object, unknown>()): T {
  if (value === null || typeof value !== "object") return value;
  if (puts.has(value)) return puts.get(value) as T;
  if (done.has(value)) return done.get(value) as T;
  // A path that comes back to a part it is still walking keeps that part.
  done.set(value, value);
  if (typeof (value as { raw?: unknown }).raw === "string") return value;
  let result: unknown = value;
  if (Array.isArray(value)) {
    const items = value.map((item) => swap(item, puts, done));
    if (items.some((item, i) => item !== value[i])) result = items.filter((item) => item !== GONE);
  } else {
    let out: Record<string, unknown> | undefined;
    for (const [key, child] of Object.entries(value)) {
      if (POINTERS.has(key)) continue;
      const next = swap(child, puts, done);
      if (next !== child) (out ??= { ...(value as Record<string, unknown>) })[key] = next;
    }
    if (out && Array.isArray(out["order"]) && Array.isArray(out["unordered"])) {
      Object.assign(out, reorder(out["order"] as FrameOrder[], out["unordered"] as [Frame, Frame][], (frame) => after(frame, puts, done)));
    }
    if (out) result = out;
  }
  done.set(value, result);
  return result as T;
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
  // A hook's blank is its landmark (`el blar`, fill-ask-jobs.md#where): the hook's detail goes with it.
  const hostsBlank = (detail: Detail): boolean => detail.hosted?.kind === "blank" && blanks.includes(detail.hosted.word);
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
  claim.details = [...reply.claim.details, ...base.claim.details.filter((d) => !goneDetails.has(d) && !blank(d.words) && !hostsBlank(d))];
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
export function personTerms(value: unknown, out: Set<Term> = new Set(), seen = new Set<object>()): Set<Term> {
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
    const puts = new Map<object, unknown>([[holder, inner]]);
    parts = merge({ ...top, frames: swap(top.frames, puts), claim: swap(top.claim, puts) }, partsOf(reply, (l) => !fills(l)), []);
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
export function loneDenial(reading: Reading): ListTerm | undefined {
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

/**
 * The predicate a lone `vul` reply denies in a claim with no verb (fill-ask-jobs.md#short-replies): a term of the claim's
 * predicate, a `/ɡ/` word the subject list's members share, or a place hook whose landmark the reply denies.
 */
export type ReplyPredicate =
  | { kind: "predicate"; term: Term }
  | { kind: "shared"; list: ListTerm; detail: Detail }
  | { kind: "place"; detail: Detail & { hosted: Term }; list?: ListTerm };

/** A place hook with its landmark (hooks.md#extra-noun). */
const isPlace = (detail: Detail): detail is Detail & { hosted: Term } => detail.kind === "place" && detail.key === "hookJob:extraNoun" && !!detail.hosted;

/**
 * Each predicate a claim with no verb says, which a lone `vul` reply denies (fill-ask-jobs.md#short-replies):
 *
 * - the claim's predicate: a `/ɡ/` word, a `/ɡ/` list or an IDENTITY pair, or a denial already said with no word in it
 *   (`zazozon el blohahal gul.`), which the reply's replaces;
 * - a place hook's top-level landmark phrase (hooks.md#extra-noun), in the claim's details, or shared by the subject
 *   list's members right after its join (`zoledel zagedal zal el blohahal.`);
 * - with neither, a `/ɡ/` word the subject list's members share after its join (`zoledel zagedal zal gerulol.`): before
 *   a predicate or a place it describes the members, as a `/ɡ/` word on a noun does (`zazozon gadamul el blohahal.`).
 *
 * The parser gives a claim with no verb exactly one (`verblessClaim`); `rebuildReplies` throws on more.
 */
export function replyPredicates(claim: Claim): ReplyPredicate[] {
  const z = claim.roles.z?.kind === "list" ? claim.roles.z : undefined;
  const shared = z?.sharedDetails ?? [];
  // A denial with no word in it is the one said of the claim, whatever else it holds: the reply's replaces it.
  if (claim.predicate.length && claim.predicate.every((term) => isDenial(term) && !term.members.length)) return claim.predicate.map((term) => ({ kind: "predicate", term }));
  const found: ReplyPredicate[] = [
    ...claim.predicate.map((term) => ({ kind: "predicate" as const, term })),
    ...claim.details.filter(isPlace).map((detail) => ({ kind: "place" as const, detail })),
    ...shared.filter(isPlace).map((detail) => ({ kind: "place" as const, detail, ...(z ? { list: z } : {}) })),
  ];
  if (found.length || !z) return found;
  return shared.filter((d) => d.key === "slot:adj" && d.values["role"] === "distribute").map((detail) => ({ kind: "shared" as const, list: z, detail }));
}

/** Whether `value` is `target` or holds it, along its parts (never through a pointer field). */
function reaches(value: unknown, target: object, seen = new Set<object>()): boolean {
  if (value === target) return true;
  if (value === null || typeof value !== "object" || seen.has(value)) return false;
  seen.add(value);
  if (typeof (value as { raw?: unknown }).raw === "string") return false;
  const children = Array.isArray(value) ? value : Object.entries(value).flatMap(([key, child]) => (POINTERS.has(key) ? [] : [child]));
  return children.some((child) => reaches(child, target, seen));
}

/** `list` with its shared detail `from` swapped for `to` (or taken out, with none), in each part that holds it too. */
function swapShared(list: ListTerm, from: Detail, to?: Detail): ListTerm {
  const swapIn = (details: Detail[]): Detail[] => details.flatMap((d) => (d !== from ? [d] : to ? [to] : []));
  const sharedDetails = swapIn(list.sharedDetails ?? []);
  const parts = list.parts.map((part) => (part.shared?.includes(from) ? { ...part, shared: swapIn(part.shared) } : part));
  const out: ListTerm = { ...list, parts };
  if (sharedDetails.length) out.sharedDetails = sharedDetails;
  else delete out.sharedDetails;
  return out;
}

/**
 * A rebuilt claim with no verb, its one predicate (`found`) denied by the reply's `vul` (fill-ask-jobs.md#short-replies):
 * the predicate's own term; the landmark of a place hook, as `blul` after it denies it (`zazozon el blohahal blul.`);
 * a shared `/ɡ/` word moved off the members to the predicate, as said of each, the way a denied verb is.
 */
function denyPredicate(reply: Reading, vul: ListTerm, found: ReplyPredicate): void {
  const { claim } = reply;
  switch (found.kind) {
    case "predicate":
      reply.claim = { ...claim, predicate: claim.predicate.map((term) => (term === found.term ? deny(vul, term) : term)) };
      return;
    case "place": {
      const denied: Detail = { ...found.detail, hosted: deny(vul, found.detail.hosted) };
      // A denied landmark is no new member, as in `zazozon el blohahal blul.`: its binder frames go.
      const binds = (frame: Frame): boolean => frame.family === "binder" && !!frame.hosted && reaches(found.detail.hosted, frame.hosted);
      const gone = new Set(reply.frames.filter(binds));
      reply.frames = reply.frames.filter((f) => !gone.has(f));
      reply.order = reply.order.filter((o) => !gone.has(o.over) && !gone.has(o.under));
      reply.unordered = reply.unordered.filter(([a, b]) => !gone.has(a) && !gone.has(b));
      if (!found.list) {
        reply.claim = { ...claim, details: claim.details.map((d) => (d === found.detail ? denied : d)) };
        return;
      }
      const list = swapShared(found.list, found.detail, denied);
      reply.frames = swap(reply.frames, new Map([[found.list, list]]));
      reply.claim = swap(claim, new Map([[found.list, list]]));
      return;
    }
    case "shared": {
      const word = found.detail.words[0]!;
      const list = { ...swapShared(found.list, found.detail), shared: found.list.shared.filter((r) => !("word" in r.shared && r.shared.word === word)) };
      const term = thing(word);
      const predicate: Term = term.kind === "thing" ? { ...term, details: [found.detail] } : term;
      reply.frames = swap(reply.frames, new Map([[found.list, list]]));
      reply.claim = { ...swap(claim, new Map([[found.list, list]])), predicate: [deny(vul, predicate)] };
      return;
    }
    default:
      return assertNever(found);
  }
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
  const puts = new Map<object, unknown>([[target, graded]]);
  reply.frames = swap(reply.frames, puts);
  reply.claim = swap(reply.claim, puts);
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

/** A reply of `om` + `bl-` alone (fill-ask-jobs.md#whose): its one detail, which the parser reads with no noun to follow. */
export function userReply(reply: Reading): Detail | undefined {
  const { claim } = reply;
  const [only, ...rest] = claim.details;
  if (!only || rest.length || claim.verb || claim.predicate.length || Object.keys(claim.roles).length) return undefined;
  const hook = only.words[0];
  return only.key === "hookJob:extraNoun" && only.hosted && hook?.family.kind === "hook" && hook.family.form === "om" ? only : undefined;
}

/** Each part of `value` that passes `test`, along its parts and its nested readings (never through a pointer field). */
function partsWhere<T extends object>(value: unknown, test: (part: object) => part is T, out: T[] = [], seen = new Set<object>()): T[] {
  if (value === null || typeof value !== "object" || seen.has(value)) return out;
  seen.add(value);
  if (typeof (value as { raw?: unknown }).raw === "string") return out;
  if (test(value)) out.push(value);
  if (Array.isArray(value)) value.forEach((item) => partsWhere(item, test, out, seen));
  else for (const [key, child] of Object.entries(value)) if (!POINTERS.has(key)) partsWhere(child, test, out, seen);
  return out;
}

/** An `om` + `bl-` on a noun (social-ties.md#genitive). */
const isUser = (part: object): part is Detail => (part as Detail).key === "hookJob:genitive" && "words" in part;

/**
 * Put a reply of `om` + `bl-` alone (`user`) where the sentence before holds its one `om` + `bl-` (`slot`), as said
 * after that noun (fill-ask-jobs.md#whose): the reply says the whole sentence again, its user in the blank's place or
 * the earlier user's. What else hosts the user it replaces (that noun's binder) goes with it.
 */
function placeUser(reply: Reading, base: Reading, edge: Set<LexWord>, blanks: readonly LexWord[], user: Detail, slot: Detail): void {
  recordPeople(reply, base);
  const said: Reading = { ...reply, claim: { ...reply.claim, details: [] } };
  const parts = merge(own(base, (frame) => carries(frame, edge)), own(said), blanks);
  const filled: Detail = { ...user, kind: slot.kind, construction: slot.construction, key: slot.key, anchor: slot.anchor, values: slot.values };
  const puts = new Map<object, unknown>([[slot, filled]]);
  const old = slot.hosted;
  const hostsOld = (part: object): part is Frame => part !== slot && old !== undefined && (part as Frame).hosted === old;
  for (const host of partsWhere([parts.frames, parts.claim], hostsOld)) puts.set(host, GONE);
  const done = new Map<object, unknown>();
  reply.frames = swap(parts.frames, puts, done);
  reply.claim = swap(parts.claim, puts, done);
  Object.assign(reply, reorder(parts.order, parts.unordered, (frame) => after(frame, puts, done)));
}

/**
 * The letter a citation answer's one blank fills: a noun blank's own, `/z/`, `/d/` or `/b/` (questions.md#fill-ask), or
 * a range blank's ends' role (ranges.md#ranges), which its span detail keeps in `values.part`.
 */
export function citedLetter(base: Reading, blanks: readonly LexWord[]): "z" | "d" | "b" | undefined {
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
export function hostOf(result: ParseResult, context: VerblessContext, ui: number, bi: number, words: readonly LexWord[]): WReplyHost | undefined {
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
 * `skip` are the replies already read as their full sentence (`replyReader`, reply-clause.ts): the splice rebuilds the rest.
 */
export function rebuildReplies(result: ParseResult, readings: readonly Reading[], text: string, skip: ReadonlySet<ReadingId> = new Set()): void {
  const info = result.resolve;
  const context: VerblessContext = { shared: info?.shared ?? [], goodbyes: info?.goodbyes ?? [] };
  const byId = new Map(readings.map((reading) => [reading.id, reading]));
  result.utterances.forEach((utterance, ui) => {
    utterance.bodies.forEach((body, bi) => {
      if (!body.punct || skip.has(`${text}:${ui}.${bi}`)) return;
      const kind = verblessKind(result.utterances, context, ui, bi);
      const answer = bi === 0 ? info?.answers?.find((a) => a.utteranceIndex === ui && a.form === "sameRole") : undefined;
      const reply = byId.get(`${text}:${ui}.${bi}`);
      const before = sentenceBeforeReply(result.utterances, context.goodbyes, ui, bi);
      const base = before && byId.get(`${text}:${before.utteranceIndex}.${before.bodyIndex ?? 0}`);
      const citation = bi === 0 && !answer && base ? info?.answers?.find((a) => a.utteranceIndex === ui && a.form === "citation") : undefined;
      const letter = citation && base ? citedLetter(base, citation.blanks) : undefined;
      const cited = letter ? citation : undefined;
      // A lone `vul` after a sentence denies its verb, or after a claim with no verb its one predicate (fill-ask-jobs.md#short-replies).
      const vul = kind === undefined && !answer && reply ? loneDenial(reply) : undefined;
      if (!(kind === "shortReply" || (kind === undefined && answer) || vul || cited)) return;
      if (!base || !reply) return;
      if (vul) {
        const main = lastMain(base).at(-1)!.claim;
        const found = main.verb ? [] : replyPredicates(main);
        const said = result.utterances[before.utteranceIndex]!.bodies[before.bodyIndex ?? 0]!.clause;
        invariant(found.length <= 1, () => `${reply.id}: a lone vul reply after a claim with ${found.length} predicates (${found.map((f) => f.kind).join(", ")})`);
        invariant(main.verb || found.length || !verblessClaim(said, context.shared), () => `${reply.id}: a lone vul reply after a claim with no verb and no predicate`);
        // A sentence with no verb that claims nothing (a lone noun) has nothing to deny: the reply stays as it was read.
        if (!main.verb && !found.length) return;
        delete reply.claim.verb;
        rebuild(reply, base, edgeWords(result.utterances[before.utteranceIndex]!.left), []);
        if (reply.claim.verb) reply.claim = { ...reply.claim, verb: deny(vul, reply.claim.verb) };
        else denyPredicate(reply, vul, found[0]!);
        return;
      }
      if (cited && letter) {
        cite(reply, letter);
        rebuild(reply, base, edgeWords(result.utterances[before.utteranceIndex]!.left), cited.blanks);
        return;
      }
      const blanks = answer?.blanks ?? [];
      const user = kind === "shortReply" ? userReply(reply) : undefined;
      if (user) {
        // With no single `om` + `bl-` before it (`genitiveHost`), the reply stays as it was read; the reader never picks one.
        const slots = partsWhere([base.frames, base.claim], isUser);
        if (slots.length === 1) placeUser(reply, base, edgeWords(result.utterances[before.utteranceIndex]!.left), blanks, user, slots[0]!);
        return;
      }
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
