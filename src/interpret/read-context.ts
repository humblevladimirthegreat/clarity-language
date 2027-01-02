/** Reader context: word keys, the `Ctx` and `Here` records, scope copying, and the frame builders every reader group shares. */
import { invariant } from "../assert.js";
import { type ClassifyTables } from "../parse/classify.js";
import { overlayConstructionId } from "../parse/construction-trace.js";
import { pronounRoot } from "../parse/pronoun-parts.js";
import { endsAt } from "../parse/discourse-slots.js";
import { linkerEnglish } from "../parse/linkers.js";
import { hookLabel, joinMarkerLabel, listVerbLabel } from "../parse/morph-gloss-labels.js";
import type { NestedKind } from "../parse/boundaries.js";
import { FRAME_KEYS, newMemberHead, type ClauseScope, type ScopeFrame } from "../parse/scope.js";
import { isWordMember } from "../parse/scope-profiles.js";
import type {
  AnaphorBind,
  Clause,
  CoordShared,
  LexWord,
  NpCoord,
  NumberStem,
  ParseResult,
  SharedRecord,
} from "../parse/types.js";
import { formatNumberGroup } from "../parse/morph-gloss-tables.js";
import { degreeJob } from "../forms/word-reads.js";
import { kinNumber } from "../parse/kin-number.js";
import { kinBody } from "../forms/number-body.js";
import { type ClassRow, classOf, overlayClassKey, rowOf } from "./classes.js";
import { namesNothing } from "./read-rows.js";
import { defaultFormInventory } from "../forms/inventory.js";
import { toneFrame } from "./tones.js";
import type { Detail, Frame, Link, LinkKind, Reading, ReadingId, Term, Unread } from "./types.js";
import { ENDING, ROLE, SERIES, VOWEL } from "../grammar/jobs.generated.js";
import { firstMemberText, memberText } from "../forms/set-jobs.js";
import { vowelOfParts } from "../forms/vowel-parts.js";
import { HOOK_MEMBER_SETS, hookParts, hookVowelsText } from "../forms/hook-members.js";
import { frontText, LEFT_BOUND } from "../forms/leaf-front.js";
import { spanInside } from "../forms/span-scan.js";
import { hostKey } from "../forms/word-codes.js";

/** What a caller may pass the reader beyond the parse. */
export type ReadOptions = {
  /**
   * Needed to read a quote's words (they are parsed as their own text), and to name a closed word by its job in their
   * inventory. Without them a quote is an `unread` entry, and a word read by its job (a discourse hook that points back,
   * the *used by* hook of a short reply) reads as no job.
   */
  tables?: ClassifyTables;
  /** The text id that starts every {@link ReadingId}. */
  text?: string;
  /**
   * In an aside: the term already read outside it from a word, for a pronoun in the aside that points back out
   * (spans.md#asides-th). The reader sets it on an aside's words only.
   */
  outerTerm?: (word: LexWord) => Term | undefined;
  /**
   * In a question of a log, which is read with the log's turns again: the log's own reading of a sentence, by the id the
   * second read gives it, so a pointer to a part of an event names the event of the log (`shareEvents`).
   */
  logged?: (id: ReadingId) => Reading | undefined;
  /**
   * In the same question: the log's own term for a noun that a word of the second read is, so a resume (`zodozer`) goes
   * back to that one dog, and not to another of its kind. A span's words are counted apart, so it has none for them.
   */
  loggedNoun?: (word: LexWord) => Term | undefined;
};

// ── Keys ────────────────────────────────────────────────────────────────────

/** The classification-table key one word reads by (interpreter.md#classification-table). */
export function wordKey(word: LexWord, closes?: number[]): string {
  const family = word.family;
  const pos = word.pos ?? "";
  switch (family.kind) {
    case "say":
      return "wordFamily:say";
    case "joinMarker":
      if (word.reading !== "join") break;
      if (pos === ROLE.stance && family.series === SERIES.not && closes?.length === 0) return "joinSeries:not:standalone";
      return `joinSeries:${family.series}`;
    case "tag":
      return "wordFamily:tag";
    case "foreign":
      return "wordFamily:foreign";
    case "writingSpan":
      return "unit:writingSpan";
    case "hookCompound":
      return "wordFamily:hookCompound";
    case "hook":
      return "unit:hook";
    case "x":
      // The `overlay.ability` set's word on `/w/` (`wodaxam`) grades the adjective after it and is keyed by its overlay
      // (can-and-cant.md#ability-fallback), as the `/h/` one is in the scope record (scope.ts `wordFrames`).
      if (family.xFamily === "ability" && pos === ROLE.nextDescriber && word.hostOverlay?.kind === "ability") return "overlay:ability:nextDescriber";
      if (family.xFamily === "holder" || family.xFamily === "ability" || family.xFamily === "pointer") return `xFamily:${family.xFamily}`;
      // A numeric prefix (numeric-derivation.md) is a built content word; on `/th/` it is a stance word built on its root,
      // as an ordinary root there is (tone-marks.md#speech-manner).
      if (family.xFamily === "numeric") return pos === ROLE.stance ? "slot:stance" : "xFamily:numeric";
      break;
  }
  switch (word.reading) {
    case "overlay":
      return word.overlay ? overlayClassKey(word.overlay) : "lexReading:overlay";
    case "sake":
      return pos === ROLE.adjective ? "lexReading:sake:adjective" : "lexReading:sake";
    case "restrictor":
      return pos === ROLE.nextDescriber ? "lexReading:restrictor:nextDescriber" : "lexReading:restrictor";
    case "number":
      return pos === ROLE.stance ? "lexReading:number:stance" : "lexReading:number";
    case "ordinary":
      if (pos === ROLE.stance && family.kind === "content") return "slot:stance";
      if (pos === ROLE.adverb) return "unit:adverb";
      if (pos === ROLE.nextDescriber) return "slot:nextDescriber";
      if (pos === ROLE.adjective) return "slot:adj";
      return "lexReading:ordinary";
    // fallback: every other reading keys by its name; a key with no row is the caller's noRow (classOf)
    default:
      return `lexReading:${word.reading}`;
  }
}

/** The construction id a word carries for one key, or the key when no id names it. */
export function constructionFor(key: string, word?: LexWord): string {
  const [type, name] = key.split(":");
  if (!word) return key;
  if (type === "overlay" && word.overlay) return overlayConstructionId(word.overlay);
  switch (type) {
    case "lexReading":
      return `word.reading.${name}`;
    case "wordFamily":
      return `word.family.${name}`;
    case "xFamily":
      return `word.xFamily.${name}`;
    case "joinSeries":
      return `join.${name}`;
    case "reading":
      return `reading.${name}`;
    case "unit":
      return name === "writingSpan" ? "word.family.writingSpan" : key;
    case "edge":
      return { force: "token.force", interjection: "token.yInterjection", vocative: "token.yVocative", polar: "token.polar" }[name!] ?? key;
    default:
      return key;
  }
}

export const SAY_VALUES = (word: LexWord): Record<string, string> => {
  const family = word.family;
  if (family.kind !== "say") return {};
  return { reach: family.reach, part: family.part, answer: family.answer, ...(word.ending ? { ending: word.ending } : {}) };
};

/**
 * A number stem as its shorthand body, with no role letter or ending mark (`+3`, `#2`, `+5e3,860`): the marker symbol,
 * then the digit groups, a digitless exponent after them (`+3e`, hyperbole three-gazillion, special-values.md#hyperbole), or
 * alone with no groups (`+e3`, magnitude three), so the two never share a body. Both writings of one number give the same body
 * (number-markers.md#writing-preferred-shorthand: "Both writings name the same word").
 */
export function numberBody(stem: NumberStem): string {
  const marker = stem.calendarOrdinal ? "_#" : stem.marker;
  const groups = stem.groups.map(formatNumberGroup).join(",");
  return `${marker}${groups}${stem.digitlessExp ?? ""}`;
}

/**
 * A number word's value (numbers.md#counts, number-roles.md#number-as-stance-by-marker): its stem in shorthand as `number`, and
 * its marker symbol apart as `marker`, since the body alone cannot tell the marker `+-` from `+` with the exponent `-`
 * (number-markers.md). A digitless blank (`drar`, *how many?*; digitless-exponents.md#how-many) is its marker alone.
 * A kin number is no count: it has its `generation` and `closeness` in place of both (generations.md#kin-generations), so
 * `growubayabal` and `growubal` read alike.
 */
function numberValues(word: LexWord): Record<string, string> {
  const family = word.family;
  if (family.kind !== "number") return {};
  const kin = kinNumber(word);
  if (kin) return { generation: String(kin.generation), closeness: String(kin.closeness) };
  const stem = family.stem;
  return { number: numberBody(stem), marker: stem.calendarOrdinal ? "_#" : stem.marker };
}

/**
 * A span's own marks (spans.md#exact-approximate-proper): its `bracket` (`[` a cite, `<` opaque, `(` an aside), its
 * `marks` before the bracket (`~` approximate, `@` a name, `^@` one of a title), an editorial `close` just inside a
 * cite's or aside's closing bracket (`#`, `|`; span-nesting.md#close-forms-complete-editorial-close-all), and its
 * letter as `pos`, which says what the span is or, for an aside, what it comments on (spans.md#asides-th).
 * The marks go in either order and read alike (`~@` and `@~`), so the reading holds them `~` first; the parse keeps
 * them as written.
 */
function spanValues(word: LexWord): Record<string, string> {
  const family = word.family;
  if (family.kind !== "writingSpan") return {};
  const values: Record<string, string> = { bracket: family.bracket };
  const marks = [...family.marks.filter((mark) => mark === "~"), ...family.marks.filter((mark) => mark !== "~")];
  if (marks.length > 0) values["marks"] = marks.join("");
  const close = family.bracket === "<" ? "" : spanInside(family.payload).close;
  if (close) values["close"] = close;
  if (word.pos) values["pos"] = word.pos;
  // A `/ɡ/` span's side (spans-as-words.md#gl-spans): `gl` before its noun; an after-noun span carries no side.
  if (word.gl) values["side"] = frontText(LEFT_BOUND);
  return values;
}

/** A word's values. A join-relation gives its overlay's job (`LexOverlay.job`), any other overlay its gloss. */
export function wordValues(word: LexWord): Record<string, string> {
  const family = word.family;
  const values: Record<string, string> = { ...numberValues(word) };
  if (family.kind === "say") Object.assign(values, SAY_VALUES(word));
  if (family.kind === "joinMarker") {
    values["series"] = family.series;
    // A hooked join's or restrictor's hook: which relation to the landmark bounds it (hooked-joins.md#hooked-joins).
    if (family.hook) values["hook"] = firstMemberText(HOOK_MEMBER_SETS, family.hook);
  }
  // An ability word's vowel: can, or which kind of can't (can-and-cant.md#ability); a sake's or scope's vowel likewise.
  if (family.kind === "x" && family.stanceVowel) values["stanceVowel"] = family.stanceVowel;
  // An ability word's letter: `/v/` or `/ɡ/` for the verb or adjective it is built into, `/h/` for the whole clause,
  // `/w/` for the next adjective (can-and-cant.md#ability, can-and-cant.md#ability-fallback). `oda` on `/v/` is built into
  // no verb: it says what `hodaxol` says, so its letter is `/h/`.
  if (family.kind === "x" && family.xFamily === "ability" && word.pos) values["pos"] = word.pos === ROLE.verb && word.hostOverlay?.kind === "ability" ? ROLE.adverb : word.pos;
  if (family.kind === "x" && family.xFamily === "sake") Object.assign(values, sakeValues(word, family));
  // A tag's vowels: which tags it names (tag-pronouns.md#naming-with-a-tag, two stacked in #tag-pairs).
  if (family.kind === "tag") values["tag"] = vowelOfParts(family.vowels);
  // A hook's vowels, which say its relation (hooks.md, ranges.md#ranges), from its code (hook-members.ts); its ending is `ending`.
  if (family.kind === "hook" && word.ending) values["series"] = hookVowelsText(hookParts(family.members).column);
  if (family.kind === "writingSpan") Object.assign(values, spanValues(word));
  // A join-relation is its row's job, on `/ɡ/` and `/h/` alike (join-relations.md#join-relations); any other overlay its gloss.
  if (word.overlay?.kind === "join_relation") values["job"] = word.overlay.job;
  else if (word.overlay) values["gloss"] = word.overlay.gloss;
  if (word.ending && family.kind !== "say") values["ending"] = word.ending;
  // A plural `-x` on the word (plurality.md#associative).
  if (word.plural) values["plural"] = "x";
  return values;
}

/**
 * A sake word's meaning beyond its stance vowel and ending: which sake its `root` names (sakes.md#sake-inventory), its
 * role letter `pos` (`/th/` the event, `/w/` the next adjective, `/ɡ/` a kept noun; sakes.md#word-shape,
 * sakes.md#personal-possession), and a feeling word's `horizon` and `locus` (how-you-feel.md#feeling-word: the grain
 * letter moved mid-word, and the urge vowels that say what the feeling pulls toward).
 */
function sakeValues(word: LexWord, family: Extract<LexWord["family"], { kind: "x" }>): Record<string, string> {
  const values: Record<string, string> = { root: family.leftRoots.join("") };
  if (word.pos) values["pos"] = word.pos;
  if (family.horizon) values["horizon"] = family.horizon;
  if (family.locus) values["locus"] = family.locus;
  return values;
}

// ── Context ─────────────────────────────────────────────────────────────────

/** What the reader keeps for one parse while it reads it: the resolve stage's records, by tree node, and what it has read so far. */
export type Ctx = {
  result: ParseResult;
  options: ReadOptions;
  /** The text id that starts every reading id (`options.text`, else `t`). */
  text: string;
  /** The resolve stage's scope record of each clause with a body. */
  scopes: Map<Clause, ClauseScope>;
  /** The scope record of each turn with no body, by utterance (a bare question, a call). */
  bodiless: Map<number, ClauseScope>;
  /** The resolve stage's bind for each pronoun word: the antecedent it names. */
  anaphors: Map<LexWord, AnaphorBind>;
  /** The details each described topic word's adjectives say of it (`topicDetails`, read-terms.ts). */
  topicDetails: Map<LexWord, Detail[]>;
  /**
   * Each term read so far, by the word it was built from (a thing, number, pronoun, ...): a later pronoun that resumes
   * that word points at it (reader rule 6). A list is found by its join word in `lists`.
   */
  terms: Map<LexWord, Term>;
  /** The words a question asks about (the resolve stage's ask gaps). */
  blanks: Set<LexWord>;
  /** Phrases inside a title (proper-names.md#titled-phrases): a name's wording, no new member. */
  titled: Set<NpCoord>;
  /** The resolve stage's shared-word records, by the join word of the list that shares them. */
  shared: Map<LexWord, SharedRecord[]>;
  /** The resolve stage's record for each shared word, keyed by the tree's shared item. */
  sharedItems: Map<CoordShared, SharedRecord>;
  /**
   * First reading id of each sentence, in text order: what a linker, grounds or answer points to. `goodbye` marks a
   * sentence the resolve stage read as a goodbye (`ResolveInfo.goodbyes`).
   */
  sentences: { utterance: number; body: number; id: ReadingId; goodbye?: true }[];
  /** A dependent's reading, made once where its stand-in names it. */
  dependents: Map<Clause, Reading>;
  /** Each list term by the join words of its parts: where a *respectively* link finds its partner list. */
  lists: Map<LexWord, Term>;
  /** Each *respectively* link and its `/w/` word, filled once every list is read. */
  pairings: { link: Link; marker: LexWord }[];
  /**
   * Each share term (pronouns.md#share), given its event once every reading is read, and each `y` turn pointer, given
   * the reading its turn made (role-parts.md#content-of-the-event: `dwuyer`); `shareEvents` resolves both.
   */
  shares: Term[];
  /** The resolve stage's landmark for each free point-back hook that found one in play (`ResolveInfo.pointBacks`). */
  pointBacks: Map<LexWord, LexWord>;
  /** Each extra-noun hook's detail, by the head words of the landmark it hosts: what a point-back hook resumes. */
  hookHosts: Map<LexWord, Detail>;
  /** Each relation word's detail with its noun (`hewem blazozon`, `habam blerulal`), by the word: what its resume (`hewer`) says again. */
  relations: Map<LexWord, Detail>;
};

export type Here = {
  ctx: Ctx;
  reading: Reading;
  utterance: number;
  body: number;
  /** A hook detail waiting for the phrase right after it: its landmark, or the phrase it joins to (in-clause-hooks.md#in-clause). */
  pendingHook?: Detail | undefined;
};

/** A frame for `key` on `word`; `here` records a key with no frame row as unread. */
export function frameOf(key: string, word: LexWord | undefined, here: Here | undefined): Frame {
  const row = classOf(key);
  if (!row || !row.cls.startsWith("frame:")) {
    if (here) here.reading.unread.push({ construction: constructionFor(key, word), key, ...(word ? { word } : {}), reason: "noRow" });
    return { family: "unknown", construction: constructionFor(key, word), key, anchor: "", words: word ? [word] : [], values: {} };
  }
  const family = row.cls.slice("frame:".length) as Frame["family"];
  const values = word ? wordValues(word) : {};
  // An opaque span's frame (a loan word on a describing letter, `h<allegro>`; spans.md#pos) has no readings to hold its
  // words, so it keeps them.
  if (word?.family.kind === "writingSpan" && word.family.bracket === "<") values["payload"] = word.family.payload;
  return { family, construction: constructionFor(key, word), key, anchor: row.anchor, words: word ? [word] : [], values };
}

/** Urges with no landmark: STAYING, HELD, UNPLACED (how-you-feel.md#urge-landmark). */
const STAKE_URGES: ReadonlySet<string> = new Set([VOWEL.open, VOWEL.openFront, VOWEL.closeFront]);

/**
 * Whether a frame's hosted `bl-` word is its party: a holder's, or a sake word's whose stake it is (for-a-sake.md#whose-stake).
 * After a feeling word whose urge moves you relative to someone (`e`, `o`, `u` and their pairs), the `bl-` word is the urge's
 * landmark instead, held as `hosted` (how-you-feel.md#urge-landmark: "`thewathumum blalazun.`" gets away from Alazun).
 */
export function takesParty(frame: Pick<Frame, "family" | "values">): boolean {
  if (frame.family === "holder") return true;
  if (frame.family !== "sake") return false;
  return !frame.values["horizon"] || STAKE_URGES.has(frame.values["locus"] ?? "");
}

/**
 * A holder seam's host stance: the channel, MAY or NOTIONAL its left root names (holder.md#naming-a-holder). The seam word has
 * no overlay of its own, so the host row's gloss is the stance word's own field, as a plain `/th/` overlay carries it.
 */
export function holderHostValues(word: LexWord, tables: ClassifyTables | undefined): Record<string, string> {
  const family = word.family;
  if (family.kind !== "x" || !tables || !family.leftRoots[0]) return {};
  const row = tables.overlays.get(hostKey(family.leftRoots[0]!, family.grade, tables.inventory));
  return row ? { gloss: row.gloss } : {};
}

export function fromScope(frame: ScopeFrame, ctx: Ctx): Frame {
  const tables = ctx.options.tables;
  // A tone mark has no word of its own (tone-marks.md#showing-your-tone).
  if (frame.tone) return toneFrame(frame.tone);
  const out = frameOf(frame.key, frame.word, undefined);
  if (frame.holderHost) out.values = { ...holderHostValues(frame.word, tables), ...out.values };
  // A reaction is its root under `/y/` (speech-moves.md#interjections-reactions): the root is what it reacts with.
  if (frame.key === "edge:interjection" && frame.word?.family.kind === "content") out.values["root"] = frame.word.family.roots.join("");
  // A span with no term of its own (an opaque reaction `y<…>`, a loan word on a describing letter `h<…>`; spans.md#pos,
  // spans.md#y-spans) keeps its words on the frame.
  if (frame.word?.family.kind === "writingSpan") out.values["payload"] = frame.word.family.payload;
  // A stance word built on an ordinary root (tone-marks.md#speech-manner, clause.md#stance-th): the root is the stance.
  if (frame.key === "slot:stance" && frame.word?.family.kind === "content") out.values["root"] = frame.word.family.roots.join("");
  // One built with a numeric prefix (numeric-derivation.md) keeps how it was built, its stem as the root (builtValues).
  if (frame.key === "slot:stance" && frame.word?.family.kind === "x") Object.assign(out.values, builtValues(frame.word), { root: stemOf(frame.word) });
  return {
    ...out,
    family: frame.family,
    ...(frame.member ? { [isWordMember(frame.family, frame.member) ? "wordMember" : "member"]: frame.member } : {}),
    ...(frame.holderHost ? { holderHost: true as const } : {}),
    // A restrictor's occasion list; each word's detail joins it as the reader meets the word (readH).
    ...(frame.occasions ? { occasions: [] } : {}),
    // A call names the addressee (speech-moves.md#vocative).
    ...(frame.key === "edge:vocative" ? { party: callTerm(frame.word, ctx) } : {}),
  };
}

/**
 * Whom a call names. A call on the listener root names no one new (collectives.md#vocatives-y: "`yawanx` calls the
 * people you are addressing now"): its party is the listener term the word is in a role, so the calls that did name
 * them say who they are, through the link {@link copyScope} gives the word. A call on **-r** that resumes a degree
 * word (say-people-places.md: `yelazer.`, *that much?!*) carries that word's job (`resumedDegree`).
 */
function callTerm(word: LexWord, ctx: Ctx): Term {
  if (isListenerWord(word)) return { kind: "listener", word, values: termValues(word) };
  const term = thing(word);
  const degree = resumedDegree(word, ctx);
  if (degree && term.kind === "thing") term.values = { ...term.values, degree };
  return term;
}

/** The listener root as a name (`awan`, `awanx`): *you*, whatever letter it is on. */
const isListenerWord = (word: LexWord): boolean => word.family.kind === "content" && word.ending === ENDING.named && word.family.roots.length === 1 && word.family.roots[0] === pronounRoot("listener");

/** Copy a scope record's frames, orders and unsettled pairs into a reading (reader rule 3); returns the frames copied, the clause's whole-clause frames. */
export function copyScope(reading: Reading, scope: ClauseScope | undefined, ctx: Ctx): Frame[] {
  if (!scope) return [];
  const byScope = new Map<ScopeFrame, Frame>();
  for (const frame of scope.frames) {
    const copy = fromScope(frame, ctx);
    byScope.set(frame, copy);
    reading.frames.push(copy);
    // A call on the listener root is *you* as its role word is: the same link finds who that is (read-terms.ts
    // `buildHeadTerm`, read.ts `pointBackLinks`).
    const called = copy.key === "edge:vocative" && copy.party?.kind === "listener" ? copy.party.word : undefined;
    if (called) reading.links.push(called.plural ? link("addressees", "slot:addressees", [called]) : link("listener", "slot:listener", [called]));
  }
  // Row 59: MAY as its own word right before the *although* hinge `thezem` takes only the hinge's expectation
  // (contrary-to.md#contrary-to-holder), and right before a *because* hinge only the link (fault.md#fault). A holder's
  // seam word there still covers its whole clause (holder.md#what-the-holder-covers).
  const copies = [...byScope.values()];
  for (const h of copies) {
    const next = (h.words[0]?.at ?? -2) + 1;
    if (h.key !== "overlay:may:stance" || h.holderHost) continue;
    const gloss = copies.find((f) => f.family === "hinge" && f.words[0]?.at === next)?.values["gloss"];
    if (gloss === "although") h.values["reach"] = "expectation";
    else if (typeof gloss === "string" && gloss.split(".")[0] === "because") h.values["reach"] = "link";
  }
  for (const o of scope.order) reading.order.push({ over: byScope.get(o.over)!, under: byScope.get(o.under)!, kind: o.kind, anchors: o.anchors });
  for (const u of scope.unordered) reading.unordered.push([byScope.get(u.frames[0])!, byScope.get(u.frames[1])!]);
  return [...byScope.values()];
}

/** Frames whose word heads the role phrase they reach over: a new member (joins.md#everything-ua) and a greeting's name. */
export const PHRASE_FRAMES = new Set(["slot:newMember", "reading:greeting"]);

/** Such a frame keeps the head word and hosts the role's term, so the noun has one place (rule 5). */
export function hostOnHead(term: Term, head: LexWord | undefined, here: Here): void {
  const frame = here.reading.frames.find((f) => PHRASE_FRAMES.has(f.key) && !f.hosted && f.words[0] === head);
  if (frame) frame.hosted = term;
}

/**
 * A role phrase or landmark that brings in a new member (joins.md#everything-ua): its frame, from the reading's scope
 * record, hosts the phrase's term.
 */
export function memberFrame(coord: NpCoord, term: Term, here: Here, landmark = false): void {
  const head = here.ctx.titled.has(coord) ? undefined : newMemberHead(coord, here.ctx.blanks, landmark);
  if (!head) return;
  hostOnHead(term, head, here);
}

/**
 * A hook's landmark after a frame word on the hook (`wal al bohahal`, *never in a house*): the resolve stage gives it
 * no whole-clause frame (`framedLandmarks` in the scope stage), and its binder sits under that frame, earlier over later
 * (clause.md#which-covers-which, joins.md#everything-ua).
 */
export function framedMember(coord: NpCoord, term: Term, under: Frame, here: Here): void {
  const head = here.ctx.titled.has(coord) ? undefined : newMemberHead(coord, here.ctx.blanks, true);
  if (!head) return;
  nestFrame("slot:newMember", head, under, here).hosted = term;
}

/** A detail whose key must have a classification row (`rowOf`): a constant key, or one a row was already found for. */
export function detailOf(key: string, word: LexWord, kind: string, tables: ClassifyTables | undefined): Detail {
  return detailAt(rowOf(key).anchor, key, word, kind, tables);
}

/**
 * A detail for a key built from a word, which the caller looked up with `classOf` and, on a miss, recorded as `noRow`
 * (interpreter.md#classification-table); the detail then has no anchor.
 */
export function wordDetailOf(key: string, word: LexWord, kind: string, row: ClassRow | undefined, tables: ClassifyTables | undefined): Detail {
  // fallback: a word's key with no row reads with no anchor; the caller recorded it as noRow
  return detailAt(row?.anchor ?? "", key, word, kind, tables);
}

function detailAt(anchor: string, key: string, word: LexWord, kind: string, tables: ClassifyTables | undefined): Detail {
  const values = wordValues(word);
  // A degree word says its job (very-and-slightly.md#grading-a-quality): `wohalal` is *extremely*, whatever root and
  // ending spell it, so a respelling of the set leaves its meaning as it was.
  const degree = tables && degreeJob(word, tables.inventory);
  if (degree) {
    delete values["ending"];
    values["degree"] = degree;
  }
  // A plain content word's root is what the adjective, adverb or degree word says (clause.md#adjectives-ɡ).
  else if (word.reading === "ordinary" && word.family.kind === "content") values["root"] = word.family.roots.join("");
  // An ability word's root is the act or quality it says *can* of (can-and-cant.md#ability): `guzemexam` and
  // `gozuyexam` are two adjectives.
  if (word.family.kind === "x" && word.family.xFamily === "ability") values["root"] = word.family.leftRoots.join("");
  // A built word's stem is the root it builds on, and how it was built is meaning too (builtValues).
  const built = builtValues(word);
  if (built["built"]) Object.assign(values, built, { root: stemOf(word) });
  // A key whose letter is `*` (a time hinge, `overlay:clause_hinge:*:after`) drops the word's role letter, which says what
  // the word applies to (as-of.md#as-of: `/h/` the clause, `/th/` the stances, `/ɡ/` one noun), so the detail keeps it.
  if (key.includes(":*:") && word.pos) values["pos"] = word.pos;
  return { kind, construction: constructionFor(key, word), key, anchor, words: [word], values };
}

/** The `x` families that build a word from a stem (word-building), as against a seam that frames a host. */
const BUILT_X: ReadonlySet<string> = new Set(["role", "hookPrefix", "numeric", "scope", "lateral", "compound"]);

/**
 * How a built word was built, since each way says something of its own (interpreter.md#terms): `built` is
 * `role` (a role word, roles.md#role-compounds: its `part` consonant and `reach` vowel), `hookPrefix` (an extra-noun
 * hook before the seam, hook-compounds.md#hook-prefixes: its `hook`, and a `reach` after the stem's `th` seam),
 * `numeric` (a number before the seam, numeric-derivation.md: its `number` in shorthand, and `approx` for the `mx`
 * seam), `scope` (a label seam, label-seams.md: its `stanceVowel`), `lateral` (a viewpoint lateral `DIR th ANCHOR`,
 * viewpoint.md#a-side-of-a-facing-person: its arrow root as the stem, its `anchor`, and `landmark` when it faces the hosted
 * landmark, viewpoint.md#landmark-facing, with that facing's `reach`), `compound` (two roots at a mid-word `x`,
 * compounds.md) or `hookCompound` (a hook fused after a cited word, hook-compounds.md#hook-compounds: its `hook`).
 * A word built none of these ways gives nothing.
 */
export function builtValues(word: LexWord): Record<string, string> {
  const fused = word.hookCompound ?? (word.family.kind === "hookCompound" ? word.family : undefined);
  if (fused) return { built: "hookCompound", hook: memberText("parser.HOOK_EXTRA_NOUN", fused.hook) };
  const family = word.family;
  if (family.kind !== "x" || !BUILT_X.has(family.xFamily)) return {};
  const values: Record<string, string> = { built: family.xFamily };
  if (family.part) values["part"] = family.part;
  if (family.reachVowel) values["reach"] = family.reachVowel;
  if (family.stanceVowel) values["stanceVowel"] = family.stanceVowel;
  if (family.hook) values["hook"] = memberText("parser.HOOK_EXTRA_NOUN", family.hook);
  if (family.stemHook) values["stemHook"] = `${memberText("parser.WORD_ENDING_CONSTRUCTIONS", family.stemHook.leftEnding)}${memberText("parser.HOOK_EXTRA_NOUN", family.stemHook.hook)}`;
  if (family.numberStem) values["number"] = numberBody(family.numberStem);
  if (family.approx) values["approx"] = "mx";
  if (family.xFamily === "lateral" && family.rightRoots?.length) values["anchor"] = family.rightRoots.join("");
  if (family.landmark) values["landmark"] = "true";
  return values;
}

/** A built word's stem: its roots, parts joined at `x`; a listed hook compound's whole stem (`owurolul`). */
export function stemOf(word: LexWord): string {
  const family = word.family;
  // A lateral's stem is its arrow root; what it faces from is its `anchor` (builtValues).
  if (family.kind === "x" && family.xFamily === "lateral") return family.leftRoots.join("");
  return word.hookCompound?.stem ?? rootOf(word);
}

/** The link kinds whose one word's meaning the solver reads off `values` (interpreter.md#links). */
export type ValuedLinkKind = Extract<LinkKind, "linker" | "discourse" | "hookResume" | "polar" | "standIn" | "standInBack">;

/** A link whose kind's solver reads no word's values; a valued kind's link is {@link valuedLink}. */
export function link(kind: Exclude<LinkKind, ValuedLinkKind>, key: string, words: LexWord[], extra: Partial<Link> = {}): Link {
  return { kind, key, anchor: rowOf(key).anchor, words, ...extra };
}

/** A link of a valued kind: its one word's values, read with the read's `tables` ({@link linkValues}). */
export function valuedLink(kind: ValuedLinkKind, key: string, words: LexWord[], tables: ClassifyTables | undefined, extra: Partial<Link> = {}): Link {
  const values = words.length === 1 ? linkValues(words[0]!, kind, tables) : undefined;
  return { kind, key, anchor: rowOf(key).anchor, words, ...(values ? { values } : {}), ...extra };
}

/**
 * A link word's values: its gloss as the morph gloss gives it (a sentence linker's, a discourse hook's, a join word's),
 * and, for a word built from a vowel series and an ending (a hook, a polar word, a stand-in), `series` and `ending`.
 */
function linkValues(word: LexWord, kind: ValuedLinkKind, tables: ClassifyTables | undefined): Record<string, string> {
  // A discourse hook is its row's job alone (hooks.md#discourse-hooks); its word stays on the link. Every discourse
  // hook that parses has a row, so one without is a parser and table mismatch, not a word to gloss.
  if (kind === "discourse" && word.family.kind === "hook") {
    const job = word.family.members.discourseHook;
    if (!job) throw new Error(`discourse hook \`${word.raw}\` has no row in closed.discourseHook`);
    return { job };
  }
  const values = wordValues(word);
  const family = word.family;
  // fallback: a read given no tables (ReadOptions.tables) reads the default spellings, as every engine does
  const inventory = tables?.inventory ?? defaultFormInventory(); // default inventory: no tables given, so the words are the tree's
  let gloss: string | undefined;
  // A hook's `series` comes with its word's values; a point-back hook glosses by its landmark job (*there*).
  if (family.kind === "hook") gloss = hookLabel(family.members, { hookJob: kind === "hookResume" ? "resume" : "discourse" });
  else if (family.kind === "joinMarker") gloss = joinMarkerLabel(word, {});
  else gloss = linkerEnglish(word, inventory);
  if (gloss && !values["gloss"]) values["gloss"] = gloss;
  // A topic word (an `/x/` word that is not a sentence linker, topic.md#topic) is its noun, which keeps its ending: the
  // root says which thing the talk is now about, or, on `-r`, which earlier one it returns to; a built noun keeps how
  // it was built, its stem as the root, as a built detail does (builtValues).
  if (kind === "linker" && !gloss) {
    if (family.kind === "content") values["root"] = family.roots.join("");
    // A topic span (`x[odoze]`, `x@[onuren alazun]`; spans-as-words.md) is its words, with its bracket and marks.
    if (family.kind === "writingSpan") values["payload"] = family.payload;
    const built = builtValues(word);
    if (built["built"]) Object.assign(values, built, { root: stemOf(word) });
  }
  return values;
}

/**
 * A plain content word on **-r** that resumes a relation word means that relation again (say-people-places.md: after
 * `hewem`, *like*, `zuzewel gewer` is *a studio mic is that way*, glossed `g-←like`), so its values take the resumed
 * word's gloss, through a resume of a resume to the first word, as the parser glosses the resume, not the root's own
 * sense on another ending (`ewel`, *like* on `-l`, closed). A `-r` linker takes its resumed linker's gloss the same way
 * (`linkerLink`, read.ts). A resume of a degree word takes that word's job (`degree`), not its root.
 */
export function resumedRelation(word: LexWord, here: Here, values: Record<string, string> | undefined): void {
  if (!values || word.ending !== ENDING.resume || word.family.kind !== "content" || word.overlay) return;
  const first = firstResumed(word, here.ctx);
  if (first?.overlay?.gloss) values["gloss"] = first.overlay.gloss;
  const degree = resumedDegree(word, here.ctx);
  if (degree) {
    delete values["root"];
    values["degree"] = degree;
  }
}

/** The word a resume reaches, through a resume of a resume to the first word; undefined when it reaches none. */
export function firstResumed(word: LexWord, ctx: Ctx): LexWord | undefined {
  let first = ctx.anaphors.get(word)?.antecedent;
  for (const seen = new Set<LexWord>(); first?.ending === ENDING.resume && !seen.has(first); ) {
    seen.add(first);
    const next: LexWord | undefined = ctx.anaphors.get(first)?.antecedent;
    if (!next) break;
    first = next;
  }
  return first;
}

const RESUMED = new WeakMap<LexWord, LexWord>();

/** Keeps each resume's first word past the read, by the word, so that no reading carries it ({@link resumedWord}). */
export function recordResumed(ctx: Ctx): void {
  for (const word of ctx.anaphors.keys()) {
    const first = word.ending === ENDING.resume ? firstResumed(word, ctx) : undefined;
    if (first) RESUMED.set(word, first);
  }
}

/** The first word a read resume reaches ({@link firstResumed}), for the meaning view's label of it; undefined for any other word. */
export const resumedWord = (word: LexWord): LexWord | undefined => RESUMED.get(word);

/**
 * The job of the degree word a content resume reaches (say-people-places.md: `delazer` after `welazem`, *that
 * degree*): the resume is that degree again, so it carries the job in place of its root, as the degree word does
 * (detailAt), and a respelling of the set leaves its meaning as it was. Undefined for any other word.
 */
export function resumedDegree(word: LexWord, ctx: Ctx): string | undefined {
  if (word.ending !== ENDING.resume || word.family.kind !== "content" || word.overlay) return undefined;
  const first = firstResumed(word, ctx);
  const tables = ctx.options.tables;
  return first && tables ? degreeJob(first, tables.inventory) : undefined;
}

export function unread(here: Here, reason: Unread["reason"], key: string, word?: LexWord): void {
  here.reading.unread.push({ construction: constructionFor(key, word), key, ...(word ? { word } : {}), reason });
}

/**
 * The sentence that fills a stand-in right before a period, a hinge's or a channel's `blarl` included
 * (sentence-linkers.md#past-a-period: "a period closes the main sentence right after the stand-in, and the sentence after
 * the rest fills the stand-in's role"): the same speaker's next sentence. Not one that opens with a turn word, which "starts a new act", nor one that opens with a linker or a
 * discourse hook, which reads the sentence before it, nor a goodbye or a bare reply, which is no clause.
 */
export function restSentence(here: Here): ReadingId | undefined {
  const { sentences, result } = here.ctx;
  const at = sentences.findIndex((s) => s.utterance === here.utterance && s.body === here.body);
  const next = at >= 0 ? sentences[at + 1] : undefined;
  const speakers = result.resolve?.speakers;
  if (!next || next.goodbye || (speakers && speakers[at] !== speakers[at + 1])) return undefined;
  const { left, bodies } = result.utterances[next.utterance]!;
  const body = bodies[next.body];
  if (!body || body.linker || body.fragment || body.wReply) return undefined;
  const opens = next.body === 0 && (left.leadForce ?? left.force ?? left.hook ?? [...left.vocatives, ...left.interjections, ...left.polars][0]);
  return opens ? undefined : next.id;
}

/**
 * The sentence before this one, if any: what a sentence linker, a discourse hook or a polar word reads
 * (sentence-linkers.md#past-a-period). A goodbye ends the conversation, so the sentence after one has none
 * (interpreter.md#discourse-slots).
 */
export function previousSentence(here: Here): ReadingId | undefined {
  const at = here.ctx.sentences.findIndex((s) => s.utterance === here.utterance && s.body === here.body);
  const before = at > 0 ? here.ctx.sentences[at - 1] : undefined;
  return before?.goodbye && endsAt("sentenceBefore", "goodbye") ? undefined : before?.id;
}

function rootOf(word: LexWord): string {
  const family = word.family;
  if (family.kind === "content") return family.roots.join("");
  if (family.kind === "x") return [...family.leftRoots, ...(family.rightRoots ?? [])].join("x");
  // A relative is the same one on every letter and in both writings (`zrowuban`, `d@#1e-1`), so its root is its number.
  const kin = kinNumber(word);
  if (kin) return kinBody(kin);
  return word.raw;
}

export function thing(word: LexWord): Term {
  // A list verb (`van`, `vaen`; list-verbs.md#list-verbs) is the act its join vowel names, its gloss in `values.gloss`:
  // on these verbs `-n` does not mark a name.
  if (word.reading === "listVerb") {
    invariant(word.family.kind === "joinMarker", () => `a list verb on a ${word.family.kind} word: ${word.raw}`);
    return { kind: "thing", head: word, root: rootOf(word), named: false, values: { ...termValues(word), gloss: listVerbLabel(word.family.series) }, details: [] };
  }
  // `-n` / `-ln` marks a name unless the word's row says `reads.named: false` (join-relations.md#join-relations: "On a
  // join-relation `-n` does not mark a name"; the word is its row's job, `values.job`). A mid-word `x` word's family
  // row counts too, whatever slot it fills: a role compound's `-n` is any such participant (roles.md#the-extra-b-party-b).
  const keys = [wordKey(word), ...(word.family.kind === "x" ? [`xFamily:${word.family.xFamily}`] : [])];
  const named = (word.ending === ENDING.named || word.ending === ENDING.nameInstance) && !keys.some(namesNothing);
  return { kind: "thing", head: word, root: rootOf(word), named, values: termValues(word), details: [] };
}

/**
 * `-x` on a first mention of a kind (`zogozelx`, `dobevamx`; plurality.md#associative). On a verb or an adjective
 * `-x` is collective and names no set (collectives.md#verbs-v, collectives.md#adjectives-g), and a number word is no
 * kind.
 */
const indefiniteGroup = (word: LexWord): boolean =>
  !!word.plural && (word.ending === ENDING.concrete || word.ending === ENDING.abstract) && word.pos !== ROLE.verb && word.pos !== ROLE.adjective && word.family.kind !== "number";

/**
 * A term word's own ending and plural (word-endings.md, plurality.md#associative): the ending says how to take the
 * root, and `-x` names the set built on the word, so a term keeps both as meaning. On a word for a kind, a first
 * mention in `-l` or `-m`, that set is an indefinite group, some of the kind with no anchor and no associates:
 * `group: "indefinite"`; on any other word it is the word's one and its associates. A word with no role letter is
 * a bare citation, the word cited outside a sentence (word-endings.md#citation-forms): `citation: "bare"`.
 */
export function termValues(word: LexWord): Record<string, string> {
  return {
    ...builtValues(word),
    // A number word in a slot a thing fills (the verb, `vrawal`; number-roles.md#number-as-verb-by-marker) is its number.
    ...numberValues(word),
    // A standalone join as a term (a `bl-` landmark, hooked-joins.md#hooked-joins-endings: `zexual blual`) is the
    // widest bound its series names, *everything*, *none*: its series says which.
    ...(word.family.kind === "joinMarker" ? { series: word.family.series } : {}),
    ...(word.ending ? { ending: word.ending } : {}),
    ...(word.plural ? { plural: "x" } : {}),
    ...(indefiniteGroup(word) ? { group: "indefinite" } : {}),
    ...(word.pos ? {} : { citation: "bare" }),
  };
}

/**
 * A frame word met in the clause: the resolve stage's frame when it gave one, else a frame of its own. A whole-clause
 * frame missing from the scope record is an `unread` entry, never placed here (interpreter.md#reader-rules, rule 3).
 */
export function placeFrame(key: string, word: LexWord, here: Here): Frame {
  // The resolve stage may file the word under another key of the same family (`overlay:ability:adverb` for the
  // `xFamily:ability` word `hodaxol`): one word, one frame of that family.
  const family = classOf(key)?.cls.slice("frame:".length);
  const existing = here.reading.frames.find((f) => f.words[0] === word && (f.key === key || f.family === "holder" || f.family === family));
  if (existing) return existing;
  const frame = frameOf(key, word, here);
  if (FRAME_KEYS[key]?.reach === "clause") unread(here, "unplaced", key, word);
  else here.reading.frames.push(frame);
  return frame;
}

/** A frame held inside another (rule 2): it keeps its word and sits in the outer frame's `inner`. */
function nestFrame(key: string, word: LexWord, outer: Frame, here: Here): Frame {
  const frame = frameOf(key, word, here);
  outer.inner = [...(outer.inner ?? []), frame];
  return frame;
}

/**
 * The boundary kinds a nested reading sits behind, outermost first (interpreter.md#boundaries), from its id's path under
 * its sentence: `m` a clause-join member, `d` a dependent (in a slot when its parent's `slot:dependent` link names it),
 * `i` / `v` an island, `q` a cite, `a` an aside. `byId` holds every reading.
 */
export function nestedKinds(reading: Reading, byId: ReadonlyMap<ReadingId, Reading>): NestedKind[] {
  const steps = reading.id.split("/");
  const kinds: NestedKind[] = [];
  for (let i = 1; i < steps.length; i++) {
    const parent = byId.get(steps.slice(0, i).join("/"));
    const id = steps.slice(0, i + 1).join("/");
    const step = steps[i]!;
    if (step.startsWith("m")) kinds.push("member");
    else if (step.startsWith("i") || step.startsWith("v")) kinds.push("island");
    else if (step === "d") kinds.push(parent?.links.some((l) => l.key === "slot:dependent" && l.to === id) ? "slotDependent" : "standInDependent");
    else if (step.startsWith("q")) kinds.push("quote");
    else if (step.startsWith("a")) kinds.push("aside");
  }
  return kinds;
}

/**
 * The unpicked marker (knowing.md#when-unsure): each `detail:unpicked` among `holder.details` moves to the frame of
 * the word right after it, as a detail of that frame, and leaves that frame's ending choice unclaimed: `values.ending`
 * moves to `values.unpicked`, so no rule reads the `-m` member (MAY's follow-up, a sake's horizon, a grade) and the
 * frame reads as its bare host. A marker with no frame after it stays where it was.
 */
export function unpick(holder: Detail, frames: Frame[] = holder.frames ?? []): void {
  if (!holder.details?.some((d) => d.kind === "unpicked")) return;
  holder.details = holder.details.filter((d) => {
    const at = d.words[0]?.at;
    const host = d.kind === "unpicked" && at !== undefined ? frames.find((f) => f.words[0]?.at === at + 1) : undefined;
    if (!host) return true;
    unpickOn(host, d);
    return false;
  });
}

/**
 * Hosts one unpicked marker (knowing.md#when-unsure) on what it marks: a frame, a join's part (read-joins.ts
 * `joinModifiers`) or a stand-in's link (`unpickStandIn`). The marker joins its `details` and its `values.ending`
 * moves to `values.unpicked`, so no rule reads the `-m` member.
 */
export function unpickOn(host: { values?: Record<string, string>; details?: Detail[] }, marker: Detail): void {
  if (!host.details?.includes(marker)) host.details = [...(host.details ?? []), marker];
  const values = (host.values ??= {});
  if (values["ending"]) values["unpicked"] = values["ending"];
  delete values["ending"];
}

/**
 * The `/ɡ/` unpicked marker beside a stand-in (`darm gohevem`, `glohevem darm`; stand-in-vowels.md#stand-in): it
 * leaves the stand-in's `-rm` unclaimed, so it moves from the stand-in's adjectives onto its `standIn` link.
 * Returns the adjectives left.
 */
export function unpickStandIn(details: Detail[], head: LexWord, here: Here): Detail[] {
  const host = [...here.reading.links].reverse().find((l) => l.kind === "standIn" && l.words[0] === head);
  if (!host) return details;
  return details.filter((d) => {
    if (d.kind !== "unpicked") return true;
    unpickOn(host, d);
    return false;
  });
}
