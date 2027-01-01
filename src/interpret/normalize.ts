/**
 * Normal readings (docs/meta/equal-readings.md#the-normal-pass): one pass, `normalize`, rewrites each construction a reading
 * holds into the one the pages say makes the same claim, so the solver, standing and equal each read one spelling of
 * it. Each rewrite cites its grammar sentence. A new equivalence is stated here once, and holds in every tool that reads
 * normal readings. The realizer and the round trip read the reading as written.
 *
 * The pass never changes its input: it copies the reading's objects (its frames, details, terms, links and nested
 * readings), sharing what points into the parse (words, `source`, the resolve stage's records) and each `values` record,
 * which a rewrite replaces rather than edits. One memo for every object keeps identity across calls, so a pronoun's
 * antecedent in another reading, an `order` entry's frame and a reading's `people` stay the same objects as the ones they
 * point at; a normal reading passes through unchanged. No Node API: the browser entry exports equal, which reads it.
 */
import { invariant } from "../assert.js";
import { isClaimRole } from "./claim-roles.js";
import { carriedOf, setCarried } from "./reply-record.js";
import type { Claim, Detail, Frame, Link, Reading, ReadingId, Term } from "./types.js";
import { ENDING, ROLE, SERIES } from "../grammar/jobs.generated.js";
import type { Ending } from "../parse/types.js";
import { senseParts } from "../forms/word-codes.js";
import { vowelOfParts } from "../forms/vowel-parts.js";
import { isSequenceLinker } from "../parse/linkers.js";
import { infinity, isEvenRange, termNumber, wordValue } from "./value.js";


/** Each object the pass made, so a normal object passes through. */
const NORMAL = new WeakSet<object>();

/** Each object the pass copied, with its copy. */
const COPIES = new WeakMap<object, object>();

/** Fields that point into the parse or hold a record the pass never rewrites: shared, not copied. */
const SHARED = new Set(["source", "words", "values", "bind", "answer", "stem", "anchors", "speakers"]);

/**
 * The normal form of each reading: a copy with every rewrite below, the reading itself when it is already normal.
 * `then` is one more rewrite in place, for a caller that takes more words as another construction than two equal sentences
 * may differ by (`solverForm`, solver-form.ts). It is passed in so that equal, and the truth check with it, import nothing
 * of the solver.
 */
export function normalize(readings: readonly Reading[], then?: (reading: Reading) => void): Reading[] {
  const made: Made[] = [];
  const out = readings.map((reading) => copy(reading, made) as Reading);
  // Frames and details first, then the terms that hold them, then the claims, so each rewrite sees its parts in normal form.
  for (const { to } of made) {
    if (isFrame(to)) to.values = iffValues(to.values);
    if (!isDetail(to)) continue;
    to.values = iffValues(to.values);
    adjectiveAbility(to);
    evenCount(to);
  }
  for (const { to } of made) {
    if (isThing(to)) rewriteThing(to);
    if (isPronoun(to)) tagPair(to);
  }
  for (const { from, to } of made) {
    if (!isReading(to)) continue;
    toldSubject(to.claim);
    rewriteClaim(to.claim);
    evenEnds(to.claim);
    pairLinks(to);
    sequenceLinker(to);
    then?.(to);
    carryOver(from as Reading, to);
  }
  return out;
}

/** Whether the pass made this reading. */
export function isNormal(reading: Reading): boolean {
  return NORMAL.has(reading);
}

// ── The copy ────────────────────────────────────────────────────────────────

/** An object the pass copied in this call, and its copy. */
type Made = { from: object; to: object };

const isWord = (value: object): boolean => typeof (value as { raw?: unknown }).raw === "string";

function copy(value: unknown, made: Made[]): unknown {
  if (value === null || typeof value !== "object") return value;
  if (NORMAL.has(value) || isWord(value)) return value;
  const known = COPIES.get(value);
  if (known) return known;
  if (Array.isArray(value)) {
    const out: unknown[] = [];
    remember(value, out, made);
    for (const item of value) out.push(copy(item, made));
    return out;
  }
  if (value instanceof Map) {
    const out = new Map<unknown, unknown>();
    remember(value, out, made);
    for (const [key, item] of value) out.set(copy(key, made), copy(item, made));
    return out;
  }
  const out: Record<string, unknown> = {};
  remember(value, out, made);
  for (const [key, item] of Object.entries(value)) out[key] = SHARED.has(key) ? item : copy(item, made);
  return out;
}

function remember(from: object, to: object, made: Made[]): void {
  COPIES.set(from, to);
  NORMAL.add(to);
  made.push({ from, to });
}

/** A reply read as its full sentence keeps its record (`carriedOf`), each carried part as its copy; what it said (`said`) is kept as it was read, as the realizer reads it. */
function carryOver(from: Reading, to: Reading): void {
  const carried = carriedOf(from);
  if (carried) setCarried(to, { from: carried.from, parts: new Set([...carried.parts].map((part) => COPIES.get(part) ?? part)), said: carried.said, ...(carried.no ? { no: carried.no } : {}) });
}

// ── Another name ────────────────────────────────────────────────────────────

/** A reading under other ids, and the part of it that stands for a part of the one it was made from. */
export type Renamed = { reading: Reading; partOf: <T extends object>(part: T) => T };

/**
 * A normal reading with every id in it as `name` gives it: its own, those of the readings nested in it, those its links
 * point `to` and those its people were said in. Only what holds such an id is copied, so a term with none in it is the
 * same object in both, as a pronoun of another reading that resumes it needs. The copy is normal.
 */
export function renamed(reading: Reading, name: (id: ReadingId) => ReadingId): Renamed {
  const partOf = copyChanged([reading], (part) => idsOf(part).some((id) => name(id) !== id), (out) => {
    NORMAL.add(out);
    if (isLink(out)) out.to = name(out.to!);
    if (isReading(out)) {
      out.id = name(out.id);
      if (out.people) out.people = new Map([...out.people].map(([term, id]) => [term, name(id)]));
    }
  });
  return { reading: partOf(reading), partOf };
}

/**
 * What gives each part of `roots` as it is once `change` has changed the ones `picks` names: such a part and every part
 * that holds one, near or far, is copied once, so two that shared a part share its copy, and any other part is the same
 * object as before. `change` gets each copy with its own parts in place, and the part it is a copy of.
 */
export function copyChanged(roots: readonly object[], picks: (part: object) => boolean, change: (copy: object, of: object) => void): <T>(part: T) => T {
  const holders = new Map<object, object[]>(roots.map((root) => [root, []]));
  const found: object[] = [];
  const walk = [...holders.keys()];
  for (let at = walk.pop(); at; at = walk.pop()) {
    if (picks(at)) found.push(at);
    for (const part of partsIn(at)) {
      const known = holders.get(part);
      if (known) known.push(at);
      else {
        holders.set(part, [at]);
        walk.push(part);
      }
    }
  }
  const changed = new Set<object>();
  for (let at = found.pop(); at; at = found.pop()) {
    if (changed.has(at)) continue;
    changed.add(at);
    found.push(...holders.get(at)!);
  }
  const copies = new Map<object, object>();
  const partOf = <T>(value: T): T => {
    if (value === null || typeof value !== "object" || !changed.has(value)) return value;
    const known = copies.get(value);
    if (known) return known as T;
    const out: object = Array.isArray(value) ? [] : value instanceof Map ? new Map() : {};
    copies.set(value, out);
    if (Array.isArray(value)) (out as unknown[]).push(...value.map((item) => partOf(item as unknown)));
    else if (value instanceof Map) for (const [key, item] of value) (out as Map<unknown, unknown>).set(partOf(key as unknown), partOf(item as unknown));
    else for (const [key, item] of Object.entries(value)) (out as Record<string, unknown>)[key] = SHARED.has(key) ? item : partOf(item as unknown);
    change(out, value);
    return out as T;
  };
  return partOf;
}

/** The ids an object holds itself. */
function idsOf(value: object): ReadingId[] {
  if (isLink(value)) return [value.to!];
  return isReading(value) ? [value.id, ...(value.people?.values() ?? [])] : [];
}

/** The objects an object holds, but for the words and records the pass shares. */
function partsIn(value: object): object[] {
  const held = Array.isArray(value) ? value : value instanceof Map ? [...value].flat() : Object.entries(value).flatMap(([key, item]) => (SHARED.has(key) ? [] : [item as unknown]));
  return held.filter((item): item is object => item !== null && typeof item === "object" && !isWord(item));
}

// ── What each rewrite reads ─────────────────────────────────────────────────

const isReading = (value: object): value is Reading => "claim" in value && Array.isArray((value as Reading).unread);
/** A link that names the reading it points to. */
const isLink = (value: object): value is Link => typeof (value as Link).to === "string" && Array.isArray((value as Link).words);
const isFrame = (value: object): value is Frame => typeof (value as Frame).family === "string" && Array.isArray((value as Frame).words);
const isDetail = (value: object): value is Detail =>
  typeof (value as Detail).construction === "string" && Array.isArray((value as Detail).words) && !("family" in value);
const isThing = (value: object): value is Extract<Term, { kind: "thing" }> => (value as Term).kind === "thing" && "head" in value;

const isPronoun = (value: object): value is Extract<Term, { kind: "pronoun" }> => (value as Term).kind === "pronoun" && "word" in value;

function rewriteThing(term: Extract<Term, { kind: "thing" }>): void {
  hingePredicate(term);
  roleAbility(term);
  closedAdjectiveRow(term);
}

// ── The rewrites ────────────────────────────────────────────────────────────

/**
 * The plain *iff* hinge, by its sense form in the overlay inventory: its root, and its ending, the form's last letter.
 * "`thohel` and `thebel` make the same claim as `thewum`" (because-and-iff.md#closed-hinges), so each closed *iff*
 * hinge is the plain one: its gloss and ending on `/th/` and on a noun's `/ɡ/` word, and as a `/ɡ/` predicate its root
 * and ending too.
 */
const plainIff = (): { gloss: string; root: string; ending: Ending } => {
  const { stem, ending } = senseParts("overlay.clauseHinge", "iff");
  return { gloss: "iff", root: stem, ending };
};
const IFF_CLOSED: ReadonlySet<string> = new Set(["iff.enough", "iff.needed"]);

const iffValues = (values: Record<string, string>): Record<string, string> =>
  IFF_CLOSED.has(values["gloss"] ?? "") ? { ...values, gloss: plainIff().gloss, ending: plainIff().ending } : values;

/** A `/ɡ/` hinge read as its own term (`zerulal gohel blugalal.`): the word is the hinge its one detail carries. */
function hingePredicate(term: Extract<Term, { kind: "thing" }>): void {
  if (!IFF_CLOSED.has(term.head.overlay?.gloss ?? "") || !term.details.some((d) => d.key === "overlay:clause_hinge:adjective" && d.words[0] === term.head)) return;
  const { root, ending } = plainIff();
  term.root = root;
  term.values = { ...term.values, ending };
}

/**
 * A tag pair on `-r` or `-n` is the list of its two: "`zwaor` says in one word what a list of `zwar` and `zwor` closed by
 * `zam` says", and `zwaon` recalls two pseudonyms, "both together, as `zwaor` does" (tag-pronouns.md#tag-pairs). Each
 * member keeps the pair's word, its own tag and the term that tag names. With `-x` it is "*A, O, and associates*", the
 * list whose last member brings the associates. The list has no join word, since the pair is one word, and the words
 * after the pair are the whole list's.
 */
function tagPair(term: Extract<Term, { kind: "pronoun" }>): void {
  const { word, bind, antecedents, details, frames, values } = term;
  if (!antecedents || antecedents.length < 2) return;
  invariant(bind?.antecedents && word.family.kind === "tag", `a pair of tags is bound to a word for each: ${word.raw}`);
  const { vowels } = word.family;
  const bound = bind.antecedents;
  const { plural, ...own } = values ?? {};
  const members = antecedents.map((antecedent, i): Term => {
    const last = i === antecedents.length - 1;
    const member: Term = {
      kind: "pronoun",
      word,
      bind: { pronoun: word, kind: bind.kind, antecedent: bound[i]! },
      antecedent,
      values: { ...own, tag: vowelOfParts([vowels[i]!]), ...(plural && last ? { plural } : {}) },
    };
    NORMAL.add(member);
    return member;
  });
  const shared = details?.map((d): Detail => {
    d.values = { ...d.values, role: "distribute" };
    return d;
  });
  const join = { series: SERIES.and, ending: ENDING.abstract };
  const list: Extract<Term, { kind: "list" }> = {
    kind: "list",
    members,
    shared: [],
    values: join,
    parts: [{ members, values: { ...join }, ...(shared?.length ? { shared } : {}) }],
    ...(frames ? { frames } : {}),
    ...(shared?.length ? { sharedDetails: shared } : {}),
  };
  for (const key of Object.keys(term)) delete (term as Partial<Record<string, unknown>>)[key];
  Object.assign(term, list);
}

/** The one link of a tag pair as a link for each of its two, as `zwar` and `zwor` have ({@link tagPair}). */
function pairLinks(reading: Reading): void {
  reading.links = reading.links.flatMap((link) => {
    const { bind } = link;
    if (link.kind !== "anaphor" || bind?.kind !== "tag" || bind.pronoun.ending === ENDING.abstract || (bind.antecedents?.length ?? 0) < 2) return [link];
    return bind.antecedents!.map((antecedent) => {
      const one = { ...link, bind: { pronoun: bind.pronoun, kind: bind.kind, antecedent } };
      NORMAL.add(one);
      return one;
    });
  });
}

/** What the ability vowel adds to an adjective's values; every other value is the plain word's. */
const ABLE_VALUES: ReadonlySet<string> = new Set(["stanceVowel", "pos"]);

/** The ability frame on an adjective detail, built into the word (`xFamily:ability`) or `oda` on `/w/` (`slot:adj`). */
const abilityOf = (detail: Detail): Frame | undefined =>
  detail.key === "slot:adj" || detail.key === "xFamily:ability" ? detail.frames?.find((f) => f.family === "ability") : undefined;

/**
 * *Can* on one adjective is the vowel built into the word (`guzemexam`, `gwuzaruyoxam`), however it is written: `oda`
 * on `/w/` right before the plain word (`wodaxam guzemel`) takes "the same `x`, vowel, and ending as a verb"
 * (can-and-cant.md#ability-fallback). So the detail is the plain adjective (`slot:adj`, its values without the vowel),
 * and its ability frame is the built vowel's (`xFamily:ability`) with the vowel alone.
 */
function adjectiveAbility(detail: Detail): void {
  const able = abilityOf(detail);
  if (!able) return;
  detail.key = "slot:adj";
  detail.values = Object.fromEntries(Object.entries(detail.values).filter(([k]) => !ABLE_VALUES.has(k)));
  able.key = "xFamily:ability";
  const vowel = able.values["stanceVowel"];
  able.values = vowel === undefined ? {} : { stanceVowel: vowel };
}

/**
 * A role word with the ability vowel (`zalazun gwuzaruyoxam.`) says it on its adjective detail, whose ability frame
 * holds the vowel: "put the ability vowel on a role compound" (can-and-cant.md#role-ability), the same *can* as `oda`
 * on `/w/` before the plain role word (`zalazun wodaxam gwuzaruyom.`). So the term keeps no vowel of its own.
 */
function roleAbility(term: Extract<Term, { kind: "thing" }>): void {
  if (term.values?.["built"] !== "role" || term.values["stanceVowel"] === undefined) return;
  if (!term.details.some((d) => d.frames?.some((f) => f.family === "ability"))) return;
  const { stanceVowel: _vowel, ...values } = term.values;
  term.values = values;
}

/**
 * A closed `gal` after a row of plain adjectives on a noun is the row's own adjective details: "Closed `gal` after the
 * row makes the same claim as the bare row, with the qualities taken as one list" (joins.md#unspecified-member-r-phrase).
 * Only the plain *and* join on `-l` with nothing on the list itself: `gam` adds *(and possibly more)*, and a word after
 * the join is about the whole list.
 */
function closedAdjectiveRow(term: Extract<Term, { kind: "thing" }>): void {
  if (!term.details.some((d) => adjectiveRow(d))) return;
  term.details = term.details.flatMap((d) => adjectiveRow(d) ?? [d]);
}

function adjectiveRow(detail: Detail): Detail[] | undefined {
  const list = detail.hosted;
  if (detail.key !== "unit:adjectiveCoord" || detail.details?.length || detail.frames?.length || list?.kind !== "list") return undefined;
  const plainAnd = (values: Record<string, string> | undefined) => Object.keys(values ?? {}).length === 2 && values?.["series"] === SERIES.and && values["ending"] === ENDING.concrete;
  if (!plainAnd(list.values) || list.parts.length !== 1 || !plainAnd(list.parts[0]!.values)) return undefined;
  if (list.shared.length || list.frames?.length || list.bound || list.sharedDetails?.length || list.parts[0]!.shared?.length || list.parts[0]!.details?.length) return undefined;
  const row: Detail[] = [];
  for (const member of list.members) {
    if (member.kind !== "thing" || member.frames?.length || member.details.length !== 1 || member.details[0]!.kind !== "adjective") return undefined;
    row.push(member.details[0]!);
  }
  return row;
}

/**
 * "As a quality, the same word goes on `/ɡ/`" (can-and-cant.md#can-xa): a verbless claim whose one predicate is a plain
 * quality with *can* on it (`zazozon gozuyexal.`, `zazozon wodaxal gozuyel.`) is the verb with the vowel
 * (`zazozon vozuyexal.`), the word in the verb's place with the ability frame on it. A role word has no verb form
 * (`gwuzaruyoxam`, `/ɡ/` only), and a name is no quality. Denied, the quality is the verb denied: `gozuyexal gul` is
 * `vozuyexal vul`, since the denial reaches its one item either way (joins.md#negation-u).
 */
function rewriteClaim(claim: Claim): void {
  const [own] = claim.predicate;
  const denial = own?.kind === "list" && own.values["series"] === SERIES.not && own.members.length === 1 && own.parts.length === 1 && !own.bound && !own.sharedDetails?.length ? own : undefined;
  const term = denial ? denial.members[0] : own;
  if (claim.verb || claim.predicate.length !== 1 || term?.kind !== "thing" || term.named || term.values?.["built"] || term.frames?.length || term.details.length !== 1) return;
  const detail = term.details[0]!;
  const able = detail.frames?.length === 1 && detail.frames[0]!.family === "ability" ? detail.frames[0]! : undefined;
  if (!able || detail.key !== "slot:adj" || detail.hosted || detail.details?.length || detail.content?.length) return;
  if (!able.values["stanceVowel"] || able.hosted || able.inner?.length || able.content?.length) return;
  const ending = term.values?.["ending"];
  invariant(ending !== undefined, `a quality with can has no ending: ${term.head.raw}`);
  able.values = { ending, pos: ROLE.verb, stanceVowel: able.values["stanceVowel"] };
  term.details = [];
  term.frames = [able];
  claim.verb = denial ?? term;
  claim.predicate = [];
}

/**
 * An instruction to the one told says who is to do it, written or not: "you may leave out the inner `/z/`, and the one who
 * is to do it is then the one told" (stand-in-vowels.md#stand-in). So the one told, which the reader keeps beside the
 * claim (`Claim.told`), is its subject.
 */
function toldSubject(claim: Claim): void {
  if (claim.told) claim.roles.subject ??= claim.told;
  delete claim.told;
}

/** What orders the two ends of a range: a number's value, a ray's open end (`zrawal`) included, or a noun's root. Any other end stays where it is said. */
function endKey(end: Term): string | undefined {
  const number = termNumber(end);
  const value = number && (wordValue(number) ?? infinity(number));
  if (value) return JSON.stringify(value);
  return end.kind === "thing" && !number ? end.root : undefined;
}

/** Whether the second end goes first. */
function outOfOrder(first: Term, second: Term): boolean {
  const [one, other] = [endKey(first), endKey(second)];
  return one !== undefined && other !== undefined && other < one;
}

/**
 * "With `oel`, `uol` and `ual` the two ends are treated alike, so either order names the same members"
 * (ranges.md#ranges): the claim's role and the range's hook hold the two ends in one order, however they were said.
 */
function evenEnds(claim: Claim): void {
  for (const range of claim.details) {
    const role = range.values["part"];
    if (!isEvenRange(range) || !isClaimRole(role)) continue;
    const [first, second] = [claim.roles[role], range.hosted!];
    if (!first || !outOfOrder(first, second)) continue;
    claim.roles[role] = second;
    range.hosted = first;
  }
}

/** The same for a range of numbers on a noun (`gragel oel grazal`, ranges.md#number-ranges), where nothing describes either number. */
function evenCount(detail: Detail): void {
  const range = detail.details?.length === 1 ? detail.details[0]! : undefined;
  const [word] = detail.words;
  const second = range?.hosted;
  if (!range || !isEvenRange(range) || second?.kind !== "number" || second.details?.length || detail.words.length !== 1 || word?.family.kind !== "number") return;
  const first: Term = { kind: "number", word, stem: word.family.stem, values: detail.values };
  if (!outOfOrder(first, second)) return;
  detail.words = [second.word];
  detail.values = second.values ?? {};
  range.hosted = first;
}

/** What `xevewom` *next* puts on its link: its gloss, and the ending its row's form has. */
const nextValues = (): Record<string, string> => ({ ending: senseParts("parser.LINKER_ENGLISH", "next").ending, gloss: "next" });

/** What tells `xan`'s link from `xun`'s: its series and its gloss. */
const THEN: Readonly<Record<string, string>> = { series: SERIES.and, gloss: "and-then" };

/** The acts a sentence linker's job differs on: a command and a *don't*, by the series of the first act word. */
const COMMANDS: ReadonlySet<string> = new Set([SERIES.rankMore, SERIES.not]);

/**
 * A sentence that starts with `xan` or `xun` "links back to the last one as `xevewom` does, and it clears the topic
 * too", and `xun` "also denies its own clause, as `vul` does" (sentence-linkers.md#sentence-linkers): the link is
 * `xevewom`'s, and the denial is one `vul` writes, with no mark that the linker says it. In a command "both words keep
 * the job they have inside one sentence", which stops it with the command before, where "`xevewom` stops nothing", so a
 * command's link is `xan`'s, and `xun` there is `xan` over a denied command. The link's word stays as written.
 */
function sequenceLinker(reading: Reading): void {
  const command = COMMANDS.has(reading.frames.find((f) => f.family === "force")?.values["series"] ?? "");
  for (const link of reading.links) {
    if (link.kind !== "linker" || !link.words.some(isSequenceLinker)) continue;
    link.values = command ? { ...link.values, ...THEN } : nextValues();
    for (const term of [reading.claim.verb, ...reading.claim.predicate]) {
      if (term?.kind !== "list") continue;
      for (const frame of term.frames ?? []) {
        if (frame.key !== "joinSeries:not" || frame.values["from"] !== "linker") continue;
        const { from: _linker, ...values } = frame.values;
        frame.values = values;
      }
    }
  }
}
