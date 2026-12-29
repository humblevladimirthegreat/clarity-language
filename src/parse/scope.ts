/**
 * Scope order of whole-clause frames (clause.md#which-covers-which).
 *
 * Two tables:
 * - {@link FRAME_KEYS}: the frame rows of the classification table (key → family, and whether the form reaches the
 *   whole clause), copied as data, with the entries a family row in `src/grammar/` states joined in (scope-rows.ts).
 * - {@link PAIR_ROWS}: the pair table, one row per pair of families, with the anchor of its rule, derived from the family
 *   profiles (`scope-profiles.ts`).
 *
 * {@link clauseScopes} reads each clause's whole-clause frames off the tree and emits, for every two of them, the
 * order the pair table gives: the earlier over the later by text order (the decided rule), a fixed order where a
 * row states one, nothing where the pair commutes, and an `unordered` entry where the pair is still unsettled.
 */
import { invariant } from "../assert.js";
import { writtenMarkerJob } from "../forms/number-marker.js";
import { fillsStandIn, isAsOfOverlay, isSoftWe, type ClassifyTables } from "./classify.js";
import { crosses, type NestedKind } from "./boundaries.js";
import { caseApplies, derivePairRows, HOLDER, MAY_BEFORE, pairMember, type PairSide, TEXT_ORDER, type PairRow } from "./scope-profiles.js";
import { fillFromRows, frameKeyRows, FROM_ROWS, type FromRows } from "./scope-rows.js";
import { actWord, isCommandAct } from "./series.js";
import { kinNumber } from "./kin-number.js";
import { stackKind } from "./enforce-act.js";
import { isGreeting, isIslandItem, isKindReference, isNoKindFence, isScaleShared, isSharedHUnit, visitUnit } from "./ast-walk.js";
import { ENDING, ROLE, SERIES } from "../grammar/jobs.generated.js";
import { isMemberIn } from "../forms/set-jobs.js";
import type { BodyClause, Clause, Ending, AdjectivePackage, Hosted, HUnit, IslandUnit, LeftEdge, LexWord, NpCoord, NpPackage, Series, ToneRecord, Unit, Utterance, VpCoord, VpItem } from "./types.js";
import { actJobOf, hostKey } from "../forms/word-codes.js";

/**
 * The family a whole-clause frame belongs to: what kind of frame it is (force, stance, holder, hinge, …), as the
 * classification table names it (interpreter.md#classification-table). The pair table orders frames by family.
 */
export type FrameFamily =
  | "force"
  | "polarity"
  | "say"
  | "stance"
  | "holder"
  | "hinge"
  | "intention"
  | "ability"
  | "phase"
  | "residue"
  | "notional"
  | "mirative"
  | "contrary"
  | "occasion"
  | "sake"
  | "attitude"
  | "bar"
  | "quote"
  | "binder"
  | "call"
  | "unknown";

/** How far a frame form reaches: only `clause` forms pair. Each value's level on the reach scale is `FRAME_REACH_LEVELS` (grammar/traits.ts). */
export type FrameReach = "clause" | "adjective" | "list" | "noun" | "word" | "nested";

/** One frame row of the classification table: the frame's family, its reach, and the anchor of the section that teaches it. */
export type FrameKeyRow = { family: FrameFamily; reach: FrameReach; anchor: string };

/**
 * The frame rows of the classification table (interpreter.md#classification-table). A `FROM_ROWS` entry comes from a
 * family row's `forms` in `src/grammar/` (scope-rows.ts).
 */
const FRAME_KEY_TABLE: Record<string, FrameKeyRow | FromRows> = {
  "unit:writingSpan": FROM_ROWS,
  "hookJob:zone": FROM_ROWS,
  "lexReading:sake": FROM_ROWS,
  "lexReading:sake:adjective": FROM_ROWS,
  "lexReading:ability": FROM_ROWS,
  "lexReading:greeting": FROM_ROWS,
  "lexReading:restrictor": FROM_ROWS,
  "lexReading:restrictor:nextDescriber": FROM_ROWS,
  "lexReading:number:stance": FROM_ROWS,
  "lexReading:unknown": FROM_ROWS,
  "wordFamily:say": FROM_ROWS,
  "xFamily:sake": FROM_ROWS,
  "xFamily:holder": FROM_ROWS,
  "xFamily:ability": FROM_ROWS,
  "overlay:sake:stance": FROM_ROWS,
  "overlay:sake:nextDescriber": FROM_ROWS,
  "overlay:evidential:stance": FROM_ROWS,
  "overlay:evidential:nextDescriber": FROM_ROWS,
  "overlay:mirative:stance": FROM_ROWS,
  "overlay:residue:adverb": FROM_ROWS,
  "overlay:residue:nextDescriber": FROM_ROWS,
  "overlay:former_climate:adverb": FROM_ROWS,
  "overlay:former_climate:nextDescriber": FROM_ROWS,
  "overlay:plan:stance": FROM_ROWS,
  "overlay:decision:stance": FROM_ROWS,
  "overlay:may:stance": FROM_ROWS,
  "overlay:may:nextDescriber": FROM_ROWS,
  "overlay:notional:stance": FROM_ROWS,
  "overlay:notional:nextDescriber": FROM_ROWS,
  "overlay:ability:adverb": FROM_ROWS,
  "overlay:ability:nextDescriber": FROM_ROWS,
  "overlay:clause_hinge:stance": FROM_ROWS,
  "overlay:clause_hinge:adjective": FROM_ROWS,
  "overlay:clause_hinge:adverb": FROM_ROWS,
  "overlay:cause:stance": FROM_ROWS,
  "overlay:cause:nextDescriber": FROM_ROWS,
  "overlay:stimulus:adjective": FROM_ROWS,
  "overlay:phasal:adverb": FROM_ROWS,
  "overlay:phasal:nextDescriber": FROM_ROWS,
  "overlay:phasal:stance": FROM_ROWS,
  "overlay:attempt:adverb": FROM_ROWS,
  "overlay:want:stance": FROM_ROWS,
  "joinSeries:not": FROM_ROWS,
  "joinSeries:not:standalone": FROM_ROWS,
  "joinSeries:and:standalone": FROM_ROWS,
  "joinSeries:rankMore:standalone": FROM_ROWS,
  "joinSeries:inOrder:standalone": FROM_ROWS,
  "joinSeries:everythingBut:standalone": FROM_ROWS,
  "joinSeries:rankLess:standalone": FROM_ROWS,
  "joinSeries:orExactlyOne:standalone": FROM_ROWS,
  "joinSeries:andOr:standalone": FROM_ROWS,
  "joinSeries:equalRank:standalone": FROM_ROWS,
  "joinSeries:anythingBut:standalone": FROM_ROWS,
  "joinSeries:everythingBut": FROM_ROWS,
  "joinSeries:not:kind": FROM_ROWS,
  "slot:newMember": FROM_ROWS,
  "joinSeries:rankLess": FROM_ROWS,
  "joinSeries:anythingBut": FROM_ROWS,
  "ask:yesNo": FROM_ROWS,
  "ask:fillAsk": FROM_ROWS,
  "ask:rhetorical": FROM_ROWS,
  "slot:bar": FROM_ROWS,
  "slot:stance": FROM_ROWS,
  "edge:vocative": FROM_ROWS,
  "edge:interjection": FROM_ROWS,
  "edge:force": FROM_ROWS,
  "edge:tone": FROM_ROWS,
  "reading:bareQuestion": FROM_ROWS,
  "reading:greeting": FROM_ROWS,
};

/** The frame rows of the classification table by key, with the `FROM_ROWS` entries filled from `src/grammar/` (scope-rows.ts). */
export const FRAME_KEYS: Readonly<Record<string, FrameKeyRow>> = fillFromRows(FRAME_KEY_TABLE, frameKeyRows(), "FRAME_KEYS");

/**
 * The keys of an act word's frame: `edge:force`, and `reading:bareQuestion`, a `yel` or `yem` act with no body
 * (questions.md#question), which is still the turn's act.
 */
const ACT_FRAME_KEYS: ReadonlySet<string> = new Set(["edge:force", "reading:bareQuestion"]);
/** Whether a frame key is an act word's frame (`edge:force`, `reading:bareQuestion`). */
export const isActFrameKey = (key: string): boolean => ACT_FRAME_KEYS.has(key);

/**
 * Which member of a family a frame is, where a pair row tells members apart. `repeat`: either word of a doubled act
 * word (more-turn-words.md#doubled-act).
 */
/**
 * A frame's member tag; `handCount` is a stance number with the rank marker, `th#N` (evidentiality.md#hand-depth).
 * `prescription` is on no frame: the pair table's readers ask {@link pairMember} for it, since the word's stance vowel
 * and the turn's act say it.
 */
export type FrameMember = "channel" | "may" | "number" | "handCount" | "residue" | "former" | "repeat" | "prescription";

/** One whole-clause frame of a clause: its family, its classification key, and the word that carries it. */
export type ScopeFrame = {
  family: FrameFamily;
  /** Its classification-table key (a key of {@link FRAME_KEYS}). */
  key: string;
  /** The word that carries it: text, gloss, and position (`word.at`). */
  word: LexWord;
  /** Which member of its family the frame is, where a pair row tells members apart. */
  member?: FrameMember;
  /** A holder's stance, NOTIONAL or intention: the frame the holder seam sits on (holder.md#naming-a-holder). */
  holderHost?: true;
  /**
   * A `/h/` restrictor's occasions, in text order: the unbroken run of `/h/` words right before it
   * (restrictors.md#only-when-never-hal). They are its list, not frames of the clause.
   */
  occasions?: LexWord[];
  /**
   * A tone mark before the rest of the sentence (tone-marks.md#showing-your-tone). No word carries it: `word` is the first
   * word it colors, and its place in the text is just before that word.
   */
  tone?: ToneRecord;
};

/** How a pair's order is fixed: by a grammar rule (`rule`), or by the shape of one word (`wordShape`, a holder seam). */
export type PairKind = "rule" | "wordShape";

/** `over` covers `under`. */
export type ScopeOrder = { over: ScopeFrame; under: ScopeFrame; kind: PairKind; anchors: string[] };

/** A pair no rule orders yet: no reader, consumer, or host picks an order for it. */
export type ScopeUnordered = { frames: [ScopeFrame, ScopeFrame]; anchors: string[] };

/** The scope record of one clause: its whole-clause frames and how each two of them are ordered. */
export type ClauseScope = {
  clause: Clause;
  utteranceIndex: number;
  /** Whole-clause frames in text order. */
  frames: ScopeFrame[];
  /** The pairs that have an order: one entry per ordered pair, `over` covering `under`. */
  order: ScopeOrder[];
  /** The pairs whose order is still unsettled; a pair that commutes is in neither list. */
  unordered: ScopeUnordered[];
  /** The record of a turn with no body: its `clause` is empty, and the reader matches it by `utteranceIndex`. */
  bodiless?: true;
};

/**
 * The pair table (interpreter.md#pair-table), derived from the family profiles. Same-family
 * pairs other than those with a row follow the scope statements: tone marks commute (never on the tree). Any other pair
 * with no row takes the decided rule, text order.
 */
export const PAIR_ROWS: readonly PairRow[] = derivePairRows();

/** Families that never pair (interpreter.md#pair-table). */
const NEVER_PAIRS = new Set<FrameFamily>(["bar", "quote", "unknown"]);

function pairKey(a: FrameFamily, b: FrameFamily): string {
  return a < b ? `${a}|${b}` : `${b}|${a}`;
}

const PAIRS = new Map<string, PairRow>(PAIR_ROWS.map((row) => [pairKey(row.pair[0], row.pair[1]), row]));

/** The pair table's row for two families, if it has one. */
export function pairRow(a: FrameFamily, b: FrameFamily): PairRow | undefined {
  return PAIRS.get(pairKey(a, b));
}

const DEFAULT_ROW: PairRow = { pair: ["unknown", "unknown"], kind: "rule", cases: [{ order: "textOrder", anchors: [TEXT_ORDER] }] };

/** MAY right before the `/th/` word it covers (already-still-yet.md#stage-of-change). */
function mayRightBefore(earlier: ScopeFrame, later: ScopeFrame): boolean {
  return earlier.member === "may" && later.word.pos === ROLE.stance && later.word.at === (earlier.word.at ?? -2) + 1;
}

const position = (frame: ScopeFrame): number => (frame.tone ? frame.tone.at - 0.5 : (frame.word.at ?? -1));

/** A frame as one side of its pair: its family and the member the pair table tells apart ({@link pairMember}), given the frames of its clause. */
function pairSide(frame: ScopeFrame, frames: readonly ScopeFrame[]): PairSide {
  const { family } = frame.word;
  // The first act word is what the turn really does (more-turn-words.md#stacked-acts).
  const act = frames.find((f) => isActFrameKey(f.key));
  const member = pairMember(frame.family, frame.member, family.kind === "x" ? family.stanceVowel : undefined, isCommandAct(act?.word) ? "command" : undefined);
  return { family: frame.family, ...(member && { member }), ...(frame.holderHost && { holderHost: true as const }) };
}

/**
 * Order two frames of one clause by the pair table and push the result into `scope`: an order, an `unordered` entry,
 * or nothing when the pair commutes. A holder over its host stance and two tone marks are settled before the table.
 */
export function orderPair(a: ScopeFrame, b: ScopeFrame, scope: ClauseScope): void {
  // A holder and the stance, NOTIONAL or intention its seam sits on: fixed by word shape.
  if (a.word === b.word && !a.tone && !b.tone && (a.holderHost || b.holderHost)) {
    const [holder, host] = a.family === "holder" ? [a, b] : [b, a];
    scope.order.push({ over: holder, under: host, kind: "wordShape", anchors: [HOLDER] });
    return;
  }
  // Two tone marks: each colors its own words, and a later free-standing mark takes over from its place on, so the
  // pair commutes (tone-marks.md#showing-your-tone).
  if (a.tone && b.tone) return;
  const row = pairRow(a.family, b.family) ?? DEFAULT_ROW;
  const [sideA, sideB] = [pairSide(a, scope.frames), pairSide(b, scope.frames)];
  const found = row.cases.find((c) => caseApplies(c, sideA, sideB));
  if (!found || found.order === "commutes") return;
  if (found.order === "unsettled") {
    scope.unordered.push({ frames: [a, b], anchors: found.anchors });
    return;
  }
  const kind: PairKind = row.kind === "wordShape" ? "wordShape" : "rule";
  if (found.order === "over") {
    // A seam case covers from the seam word, which may share its family with the other frame (two stance words).
    const onTop = (f: ScopeFrame) => f.family === found.over && (!found.seam || f.holderHost === true);
    const [top, bottom] = onTop(a) ? [a, b] : [b, a];
    scope.order.push({ over: top, under: bottom, kind, anchors: found.anchors });
    return;
  }
  const [earlier, later] = position(a) <= position(b) ? [a, b] : [b, a];
  const anchors = found.anchors.filter((anchor) => anchor !== MAY_BEFORE || mayRightBefore(earlier, later));
  scope.order.push({ over: earlier, under: later, kind, anchors });
}

// ── Reading frames off the tree ─────────────────────────────────────────────

/** The time hinges by gloss sense that frame no stance here, as-of included; the other files' lists leave as-of out. */
export const SCOPE_TIME_HINGES: ReadonlySet<string> = new Set(["while", "until", "by", "before", "after", "as-of.ledger", "as-of.bookmark"]);

/** A closed hinge's gloss read as the plain hinge it narrows (because-and-iff.md#closed-hinges): `iff.enough` and
 * `iff.needed` are `iff`, `while.only` is a `while` time hinge, `so-that.only` is `so-that`. Any other gloss is itself. */
const CLOSED_HINGES: Record<string, string> = { "iff.enough": "iff", "iff.needed": "iff", "while.only": "while", "so-that.only": "so-that" };
/** A hinge gloss read as the plain hinge it narrows (`CLOSED_HINGES`): `iff.enough` is `iff`; any other gloss is itself. */
export function hingeSense(gloss: string): string {
  return CLOSED_HINGES[gloss] ?? gloss;
}

function frame(key: string, word: LexWord, member?: FrameMember): ScopeFrame | undefined {
  const row = FRAME_KEYS[key];
  if (!row || row.reach !== "clause") return undefined;
  return { family: row.family, key, word, ...(member ? { member } : {}) };
}

/** The member an overlay kind's frames are; a kind not here has none. The trait badges read it too (trait-badge.ts). */
export const OVERLAY_MEMBER: Readonly<Record<string, FrameMember>> = { may: "may", evidential: "channel", residue: "residue", former_climate: "former" };

function overlayFrame(word: LexWord, kind: string, role: string): ScopeFrame | undefined {
  if ((kind === "clause_hinge" || kind === "cause") && word.overlay && SCOPE_TIME_HINGES.has(hingeSense(word.overlay.gloss))) return undefined;
  const member: FrameMember | undefined = Object.hasOwn(OVERLAY_MEMBER, kind) ? OVERLAY_MEMBER[kind] : undefined;
  return frame(`overlay:${kind}:${role}`, word, member);
}

/** The holder seam's host row: an evidential, MAY or NOTIONAL `/th/` overlay (holder.md#naming-a-holder). */
function holderFrames(word: LexWord, tables: ClassifyTables | undefined): ScopeFrame[] {
  const holder = frame("xFamily:holder", word);
  if (!holder) return [];
  const family = word.family;
  if (family.kind !== "x" || !tables) return [holder];
  const row = tables.overlays.get(hostKey(family.leftRoots[0]!, family.grade, tables.inventory));
  const host = row ? overlayFrame(word, row.kind, ROLE.stance) : undefined;
  return host ? [holder, { ...host, holderHost: true }] : [holder];
}

/**
 * The verb of a verb phrase that is `oda` on `/v/` alone (`zazozon vodaxol.`), or undefined. It says what `hodaxol`
 * says (can-and-cant.md#ability-fallback): the hostless ability over the whole clause, naming no act, so it is filed
 * under that word's key and the reader gives the clause no verb (read.ts).
 */
export function hostlessAbilityVerb(coord: VpCoord): LexWord | undefined {
  const [part, ...rest] = coord.parts;
  const word = part && rest.length === 0 && !part.join && part.items.length === 1 ? part.items[0] : undefined;
  if (!word || isIslandItem(word)) return undefined;
  return word.pos === ROLE.verb && word.reading === "ability" && word.hostOverlay?.kind === "ability" ? word : undefined;
}

/** Whole-clause frames carried by one `/h/` or `/th/` word. */
/** A stance number with the rank marker (`th#N`), the hand count; with no tables, never. */
function isHandCount(word: LexWord, tables: ClassifyTables | undefined): boolean {
  return !!tables && word.family.kind === "number" && writtenMarkerJob(word.family.stem.marker) === "rank";
}

function wordFrames(unit: HUnit, tables: ClassifyTables | undefined, blanks: ReadonlySet<LexWord>): ScopeFrame[] {
  const word = unit.word;
  const family = word.family;
  const pos = word.pos ?? "";
  if (family.kind === "say") return [frame("wordFamily:say", word)].filter((f) => f !== undefined);
  if (family.kind === "joinMarker" && word.reading === "join") {
    // A standalone `/th/` join closes no stance words: the stance list is empty and the join says what that empty
    // stance means, so it pairs (`u`, *no judgment*, as polarity; every other series as a stance). One that closes
    // stance words is that list's join (the stance join node, verb-and-stance-joins.md#stance-join-reach). Under a
    // question a standalone `-r` join is a fill-ask for the grounds, a blank and no frame
    // (verb-and-stance-joins.md#standalone-stance-joins).
    if (pos !== ROLE.stance || unit.closes?.length !== 0) return [];
    if (family.series === SERIES.not) return [frame("joinSeries:not:standalone", word)].filter((f) => f !== undefined);
    if (blanks.has(word)) return [];
    return [frame(`joinSeries:${family.series}:standalone`, word)].filter((f) => f !== undefined);
  }
  if (family.kind === "x" && family.xFamily === "holder") return holderFrames(word, tables);
  let found: ScopeFrame | undefined;
  switch (word.reading) {
    case "overlay":
      found = word.overlay ? overlayFrame(word, word.overlay.kind, word.pos ?? "") : undefined;
      break;
    case "sake":
      found = pos === ROLE.stance ? frame("lexReading:sake", word) : undefined;
      break;
    case "ability":
      // The `overlay.ability` set's word on `/h/` (`hodaxol`) is keyed by its overlay; any other ability word keeps the lexicon key.
      if (pos === ROLE.adverb) found = frame(word.hostOverlay?.kind === "ability" ? "overlay:ability:adverb" : "lexReading:ability", word);
      break;
    case "restrictor":
      // Under a question a bare `har` asks *when?*: the blank, no frame (fill-ask-jobs.md#when, more-occasions.md).
      found = pos === ROLE.adverb && !blanks.has(word) ? frame("lexReading:restrictor", word) : undefined;
      break;
    case "number":
      // A numeric prefix on `/th/` is a stance word built on its root (tone-marks.md#speech-manner), not a number.
      // A rank marker on it counts the hands a claim passed through (evidentiality.md#hand-depth).
      if (pos === ROLE.stance) found = family.kind === "x" ? frame("slot:stance", word) : frame("lexReading:number:stance", word, isHandCount(word, tables) ? "handCount" : "number");
      break;
    case "ordinary":
      found = pos === ROLE.stance && family.kind === "content" ? frame("slot:stance", word) : undefined;
      break;
  }
  return found ? [found] : [];
}

/**
 * A noun that brings in a new member: a plain first mention, concrete `-l` or abstract `-m` (word-endings.md#concrete-l),
 * a dictionary root, an `x` compound or a numeric-prefixed word, which behaves as a content word
 * (numeric-derivation.md#numeric-derivation); a kin number, which names a relative (`zrowubal`, generations.md#kin-nouns);
 * or a "new one" pointer in `-l` (pronouns.md#a-new-one), which brings in a new thing as the noun it copies would
 * (joins.md#new-member-in-a-statement).
 */
function memberNoun(head: LexWord, landmark: boolean): boolean {
  if (head.family.kind === "x" && head.family.xFamily === "pointer") return head.ending === ENDING.concrete;
  // A numeric-prefixed word reads as `number` (classify.ts), never `ordinary`.
  const numeric = head.family.kind === "x" && head.family.xFamily === "numeric";
  const kind = head.family.kind === "content" || (head.family.kind === "x" && head.family.xFamily === "compound");
  const reading = kind ? head.reading === "ordinary" : (numeric && head.reading === "number") || kinNumber(head) !== undefined;
  return reading && (landmark || !head.bl) && (head.ending === ENDING.concrete || head.ending === ENDING.abstract) && !isSoftWe(head);
}

/**
 * A measure phrase (measures-and-percent.md#units): a unit noun, the abstract `-m` sense of a root, with its amount as
 * a `/ɡ/` number. It gives an amount, not members. A counted `-l` noun (*three cats*) and an `-m` noun with no number
 * are not measures.
 */
function isMeasure(pkg: NpPackage): boolean {
  return pkg.head.ending === ENDING.abstract && pkg.adjs.some((adj) => adj.word.pos === ROLE.adjective && adj.word.family.kind === "number");
}

/**
 * A join with no hook that names members: the `a`-series and-list (`-l`), or the unspecified member (`-r`) on any
 * one-vowel join, `zar`, `zer`, `zor`, `zur` (joins.md#unspecified-member-r-phrase).
 */
function memberJoin(join: LexWord | undefined, ending: Ending): boolean {
  if (join?.family.kind !== "joinMarker" || join.family.hook || join.ending !== ending) return false;
  return ending === ENDING.concrete ? join.family.series === SERIES.and : UNSPECIFIED_MEMBER_SERIES.has(join.family.series);
}

/** The series whose `-r` join names an unspecified member: and, rank, not, choice (`zar`, `zor`, `zur`, `zer`). */
const UNSPECIFIED_MEMBER_SERIES: ReadonlySet<Series> = new Set([SERIES.and, SERIES.rankMore, SERIES.not, SERIES.orExactlyOne]);

/**
 * The first word of a role phrase that brings in a new member (joins.md#everything-ua), or undefined: a lone member
 * noun (a tag may name it; its adjectives, a number among them, sit inside the phrase); an and-list of member nouns,
 * fenced or not, which scopes as one phrase at its position; or a phrase with the unspecified member `-r` on any
 * one-vowel join, whatever its items. A hook's landmark counts like a role phrase (*at a house*). A fill-ask blank in `blanks` asks and brings no
 * member in (questions.md#fill-ask); nor does a measure phrase (measures-and-percent.md#units).
 */
export function newMemberHead(coord: NpCoord, blanks?: ReadonlySet<LexWord>, landmark = false): LexWord | undefined {
  const parts = coord.parts;
  const first = parts[0];
  if (!first) return undefined;
  const lead = first.items[0]?.kind === "package" ? first.items[0].package.head : first.items.length === 0 ? first.join : undefined;
  if (!lead) return undefined;
  if (blanks && isBlankPhrase(coord, blanks)) return undefined;
  const nouns = parts.every((part) => part.items.every((item) => item.kind === "package" && memberNoun(item.package.head, landmark) && !isMeasure(item.package)));
  if (parts.length === 1 && !first.join) return first.items.length === 1 && nouns ? lead : undefined;
  if (!parts.every((part) => memberJoin(part.join, ENDING.concrete) || memberJoin(part.join, ENDING.resume))) return undefined;
  return parts.some((part) => memberJoin(part.join, ENDING.resume)) || nouns ? lead : undefined;
}

/** A phrase whose head or join is a fill-ask blank (questions.md#fill-ask). */
function isBlankPhrase(coord: NpCoord, blanks: ReadonlySet<LexWord>): boolean {
  return coord.parts.some(
    (part) => (part.join && blanks.has(part.join)) || part.items.some((item) => item.kind === "package" && blanks.has(item.package.head)),
  );
}

/**
 * The phrases on either side of a titling hook (`-n`, proper-names.md#titled-phrases): the wording of a name, which
 * brings nothing into the clause.
 */
export function titledPhrases(units: readonly Unit[]): Set<NpCoord> {
  const out = new Set<NpCoord>();
  units.forEach((unit, k) => {
    if (unit.kind !== "hook" || unit.word.ending !== ENDING.named || k === 0 || !units[k + 1]) return;
    for (const side of [units[k - 1], units[k + 1]]) if (side?.kind === "np") out.add(side.coord);
  });
  return out;
}

/** The frame row of a `/w/` word on a hook (a restrictor, a sake, an ability or a mood on one word), if it has one. */
function hookModifierFrame(word: LexWord): FrameKeyRow | undefined {
  const pos = word.pos ?? "";
  if (word.reading === "restrictor") return FRAME_KEYS[pos === ROLE.nextDescriber ? "lexReading:restrictor:nextDescriber" : "lexReading:restrictor"];
  if (word.reading === "sake") return FRAME_KEYS["lexReading:sake"];
  if (word.reading === "ability") return FRAME_KEYS[word.hostOverlay?.kind === "ability" ? "overlay:ability:nextDescriber" : "xFamily:ability"];
  if (word.reading === "overlay" && word.overlay) return FRAME_KEYS[`overlay:${word.overlay.kind}:${word.pos ?? ""}`];
  return undefined;
}

/** The phrases right after a hook: its landmark, a `bl-` word that brings in a new member as a role phrase does (hooks.md#extra-noun). */
function hookLandmarks(units: readonly Unit[]): Set<NpCoord> {
  const out = new Set<NpCoord>();
  units.forEach((unit, k) => {
    const next = units[k + 1];
    if (unit.kind === "hook" && next?.kind === "np") out.add(next.coord);
  });
  return out;
}

/**
 * The landmarks of hooks that carry a frame word (`wal al bohahal`, *never in a house*): the frame comes first and
 * reaches only the hook's phrase, so by the earlier-covers-later rule it covers the new member the landmark brings in
 * (clause.md#which-covers-which, joins.md#everything-ua, in-clause-hooks.md#hook-w). Such a landmark binds under that
 * frame, not over the clause.
 */
export function framedLandmarks(units: readonly Unit[]): Set<NpCoord> {
  const out = new Set<NpCoord>();
  units.forEach((unit, k) => {
    const next = units[k + 1];
    if (unit.kind !== "hook" || next?.kind !== "np") return;
    if (unit.modifiers.some((w) => hookModifierFrame(w) !== undefined)) out.add(next.coord);
  });
  return out;
}

/**
 * The join word on `-l` or `-m` with no items that a hinge or a relation hosts (`thahum blual`, `herom blual gazurom`,
 * `gaen bluam gazurom`), or undefined: it is the list it is in a role (`zual`, `zuam`, joins.md#everything-ua), so it
 * binds as a role phrase's join does. A join on `-r` is a blank or an unspecified member, and no list here.
 */
export function hostedJoin(hosted: Hosted | undefined): LexWord | undefined {
  const bound = hosted?.bound;
  if (!bound || hosted.boundJoin || bound.family.kind !== "joinMarker" || bound.family.hook || (bound.ending !== ENDING.concrete && bound.ending !== ENDING.abstract)) return undefined;
  return bound.reading === "join" ? bound : undefined;
}

const countPackages = new WeakMap<Hosted, AdjectivePackage>();

/**
 * The shared words of a hosted list (`hostedListJoin`): the count right after its join (`gaen blual gragel`), then the
 * plain adjectives, as after a role's list (list-structure.md#a-word-for-the-whole-list). A count is the same
 * package on every call, since the shared records are looked up by it.
 */
export function hostedShared(hosted: Hosted): AdjectivePackage[] {
  const adjs = hosted.adjs ?? [];
  if (!hosted.amount) return adjs;
  let count = countPackages.get(hosted);
  if (!count) countPackages.set(hosted, (count = { word: hosted.amount, modifiers: [] }));
  return [count, ...adjs];
}

/** A hosted *no K* (`gaen blul gazurom`): the hosted join and its shared words pass the test a role's fence does (`isNoKindFence`). */
export function isHostedNoKind(hosted: Hosted | undefined): boolean {
  const join = hostedJoin(hosted);
  return !!hosted && !!join && isNoKindFence({ items: [], join, shared: hostedShared(hosted) });
}

/**
 * The noun-list join a hook right after the unit `before` is SHARED on (list-structure.md#a-word-for-the-whole-list):
 * the unit's last word, on a role's list or on one a word of the unit hosts (`gewem blodozel blogozel bal om blazozon`).
 * A genitive comes after its noun's `/ɡ/` words (social-ties.md#genitive), so it is SHARED past the list's own: past the
 * adjective SHARED on the list (`zodozel zogozel zal gamahum om blahelan`), a rank join's scale too, with the `bl-`
 * words it hosts (`zodozel zogozel zal gegunum blazozon om blahelan`), and past the kind and its adjectives after a join
 * with no items, which names the range its kind says (`zal godozel om blazozon`, `hedam blual godozel om blazozon`).
 * The reader and the gloss both place the hook by it.
 */
export function sharedHookJoin(before: Unit, job: Extract<Unit, { kind: "hook" }>["job"]): LexWord | undefined {
  // `list`: a list's join; `end`: where a hosted list's own words end, past which a `/ɡ/` word is the host noun's.
  // `inAdjective`: a word of a `/ɡ/` word's package, the `bl-` words it hosts too.
  const words: { word: LexWord; inAdjective?: boolean; list?: boolean; end?: number }[] = [];
  let adjectives = 0;
  const hosted = (h: Hosted | undefined): void => {
    const join = hostedListJoin(h);
    const at = words.findLastIndex(({ word }) => word === join);
    if (at >= 0) Object.assign(words[at]!, { list: true, end: words.length });
  };
  visitUnit(before, {
    word: (word) => void words.push({ word, inAdjective: adjectives > 0 }),
    join: (word, site) => void words.push({ word, list: site.kind === "np" }),
    enter: (node) => {
      if (node.kind === "adjectivePackage") adjectives++;
    },
    exit: (node) => {
      if (node.kind !== "adjectivePackage") return;
      adjectives--;
      hosted(node.pkg.hosted);
    },
  });
  if (before.kind === ROLE.adverb) hosted(before.unit.hosted);
  const last = words.at(-1);
  if (last?.list) return last.word;
  const at = words.findLastIndex(({ list, end = words.length }) => list && end === words.length);
  if (job !== "genitive" || at < 0) return undefined;
  const pastAdjectives = words.slice(at + 1).every(({ word, inAdjective }) => inAdjective || word.pos === ROLE.adjective || word.pos === ROLE.nextDescriber);
  return pastAdjectives ? words[at]!.word : undefined;
}

/** The join word that closes the list a hinge or a relation hosts: after its items (`gaen blazozon blual`), or alone (`hostedJoin`). */
export function hostedListJoin(hosted: Hosted | undefined): LexWord | undefined {
  return hosted?.boundJoin?.join ?? hostedJoin(hosted);
}

/**
 * The join word whose shared words a hosted list has after it: {@link hostedListJoin}, or a join on `-r` alone
 * (`gewem blar gelazem`), one unnamed member of its list, whose `/ɡ/` words are SHARED as after `zar` in a role
 * (joins.md#unspecified-member-r-phrase, list-structure.md#a-word-for-the-whole-list). It binds nothing, so it is no
 * {@link hostedJoin}.
 */
export function hostedSharedJoin(hosted: Hosted | undefined): LexWord | undefined {
  const bound = hosted?.bound;
  const unnamed = bound && !hosted.boundJoin && bound.family.kind === "joinMarker" && !bound.family.hook && bound.ending === ENDING.resume && bound.reading === "join";
  return unnamed ? bound : hostedListJoin(hosted);
}

/** What the hinges and relations of one clause's own units host: each `/h/` word's `/b/`, and each adjective's. */
function unitHosts(unit: Unit): (Hosted | undefined)[] {
  if (unit.kind === ROLE.adverb) return [unit.unit.hosted];
  if (unit.kind === "predicate") return [unit.adj.hosted];
  if (unit.kind === "np") return unit.coord.parts.flatMap((part) => part.items.flatMap((item) => (item.kind === "package" ? item.package.adjs.map((adj) => adj.hosted) : [])));
  return [];
}

/** The role phrases a clause reads itself: its own, and those every verb of a verb list shares (verb-and-stance-joins.md#vp-clause-forms). */
function rolePhrases(clause: Clause): NpCoord[] {
  return clause.units.flatMap((unit): NpCoord[] => {
    if (unit.kind === "np") return [unit.coord];
    if (unit.kind === "vp") return unit.coord.parts.flatMap((part) => (part.sharedUnits ?? []).flatMap((u) => (u.kind === "np" ? [u.coord] : [])));
    return [];
  });
}

const NO_BLANKS: ReadonlySet<LexWord> = new Set();

/**
 * An `/h/` word that is never an occasion: one with a frame reading of its own (FORMER, RESIDUE, an ability word …), an
 * as-of word, which sets whose-now (as-of.md#as-of-ledger), or a word made from no lexicon root, a number or a bare
 * join-relation (`hrawul` *barely*, `han` *including*), since an occasion's word is made from one
 * (restrictors.md#only-when-never-hal). With its `/b/` such a word is a longer unit, which can be an occasion
 * (more-occasions.md#occasions-vs-a-dependent-when).
 */
function isHFrameWord(unit: Unit | undefined): boolean {
  if (unit?.kind !== ROLE.adverb || unit.unit.word.pos !== ROLE.adverb) return false;
  const { word, hosted } = unit.unit;
  if (!hosted && (word.family.kind === "number" || word.family.kind === "joinMarker")) return true;
  return isAsOfOverlay(word) || wordFrames(unit.unit, undefined, NO_BLANKS).length > 0;
}

/** An aside (`th(…)`): a remark apart from the sentence, so it is no occasion and ends no run of them (spans.md#asides-th). */
export function isAside(word: LexWord): boolean {
  return word.family.kind === "writingSpan" && word.family.bracket === "(";
}

/** Where the last unit before `k` that is no aside stands, or -1. */
export function unitBefore(units: readonly Unit[], k: number): number {
  let at = k - 1;
  for (let unit = units[at]; unit?.kind === ROLE.adverb && isAside(unit.unit.word); unit = units[at]) at--;
  return at;
}

/**
 * The `/h/` restrictors right after an `/h/` frame word or one with no lexicon root: no occasion list, since that
 * word ends the run before it starts (`helam hual`, FORMER over *always*; `hrawul hual`, *barely* and *always*), so the
 * gloss reads the restrictor bare.
 */
export function unlistedAfterFrameWord(units: readonly Unit[]): LexWord[] {
  return units.flatMap((unit, k) => {
    const before = units[unitBefore(units, k)];
    return unit.kind === ROLE.adverb && isHRestrictor(unit) && !isHRestrictor(before) && isHFrameWord(before) ? [unit.unit.word] : [];
  });
}

/** An `/h/` word that is a restrictor (restrictors.md). */
function isHRestrictor(unit: Unit | undefined): boolean {
  return unit?.kind === ROLE.adverb && unit.unit.word.pos === ROLE.adverb && unit.unit.word.reading === "restrictor";
}

/**
 * Each `/h/` restrictor's occasion list: the unbroken run of occasion words on `/h/` right before it, which it ends the
 * way a join word ends a list (restrictors.md#only-when-never-hal). A word of another role, an earlier restrictor, or an
 * `/h/` frame word (`isHFrameWord`: FORMER, RESIDUE, an as-of word, *barely* …) ends the run: that word keeps its own reading and
 * pairs with the restrictor by text order (residue-and-former.md#former-climate). An aside in the run is passed over. `lead` is the `/h/` word a list's join
 * shares right before the units (a verb list's shared units, `… val herulal hal`), which starts the first unit's run
 * as any unit before it would (enforce-structure.ts `enforceListRestrictors`).
 */
export function restrictorOccasions(units: readonly Unit[], lead?: HUnit): Map<LexWord, LexWord[]> {
  const out = new Map<LexWord, LexWord[]>();
  const run: readonly Unit[] = lead ? [{ kind: ROLE.adverb, unit: lead }, ...units] : units;
  run.forEach((unit, k) => {
    if (unit.kind !== ROLE.adverb || !isHRestrictor(unit)) return;
    const list: LexWord[] = [];
    for (let j = unitBefore(run, k); j >= 0; j = unitBefore(run, j)) {
      const before = run[j];
      if (before?.kind !== ROLE.adverb || before.unit.word.pos !== ROLE.adverb || isHRestrictor(before)) break;
      if (isHFrameWord(before)) break;
      list.unshift(before.unit.word);
    }
    if (list.length) out.set(unit.unit.word, list);
  });
  return out;
}

/**
 * The `/h/` frames of one unit list, each restrictor with its occasion list (`restrictorOccasions`); `lead` is the
 * shared `/h/` word before a verb list's shared units, and `restrictorsOnly` keeps only the restrictors' frames.
 */
function hFrames(units: readonly Unit[], tables: ClassifyTables | undefined, blanks: ReadonlySet<LexWord>, lead?: HUnit, restrictorsOnly = false): ScopeFrame[] {
  const frames: ScopeFrame[] = [];
  const occasions = restrictorOccasions(units, lead);
  const listed = new Set([...occasions.values()].flat());
  for (const unit of units) {
    if (unit.kind !== ROLE.adverb || listed.has(unit.unit.word)) continue;
    // An asked restrictor with occasions before it (`yel heyaham hanurul hor zayan vowurol.`, more-occasions.md) keeps
    // its frame, which holds the list the listener picks from; a bare one is the blank.
    for (const found of wordFrames(unit.unit, tables, occasions.has(unit.unit.word) ? NO_BLANKS : blanks)) {
      if (restrictorsOnly && found.key !== "lexReading:restrictor") continue;
      const list = occasions.get(found.word);
      frames.push(list && found.key === "lexReading:restrictor" ? { ...found, occasions: list } : found);
    }
  }
  return frames;
}

/**
 * The restrictor frames among a verb list's shared units (verb-and-stance-joins.md#vp-clause-forms), the last `/h/`
 * word its join shares (not a scale) leading their occasion run (restrictors.md#only-when-never-hal: `zazozon vowurol
 * veruvol val herulal hal`).
 */
function sharedRestrictorFrames(coord: VpCoord, tables: ClassifyTables | undefined, blanks: ReadonlySet<LexWord>): ScopeFrame[] {
  return coord.parts.flatMap((part) => {
    if (!part.sharedUnits) return [];
    const last = part.shared.at(-1);
    const lead = last && !isScaleShared(last) && isSharedHUnit(last) && last.word.pos === ROLE.adverb ? last : undefined;
    return hFrames(part.sharedUnits, tables, blanks, lead, true);
  });
}

function clauseFrames(clause: Clause, tables: ClassifyTables | undefined, blanks: ReadonlySet<LexWord>): ScopeFrame[] {
  const frames: ScopeFrame[] = [];
  const titled = titledPhrases(clause.units);
  const framed = framedLandmarks(clause.units);
  const landmarks = hookLandmarks(clause.units);
  for (const coord of rolePhrases(clause)) {
    const head = titled.has(coord) || framed.has(coord) ? undefined : newMemberHead(coord, blanks, landmarks.has(coord));
    const member = head ? frame("slot:newMember", head) : undefined;
    if (member) frames.push(member);
  }
  const own = new Set(hFrames(clause.units, tables, blanks));
  clause.units.forEach((unit) => {
    if (unit.kind === ROLE.adverb) frames.push(...[...own].filter((f) => f.word === unit.unit.word));
    if (unit.kind === "vp") {
      frames.push(...sharedRestrictorFrames(unit.coord, tables, blanks));
      const verb = hostlessAbilityVerb(unit.coord);
      const ability = verb ? frame("overlay:ability:adverb", verb) : undefined;
      if (ability) frames.push(ability);
    }
    if (unit.kind === "hook" && unit.job === "zone") {
      const contrary = frame("hookJob:zone", unit.word);
      if (contrary) frames.push(contrary);
    }
    for (const hosted of unitHosts(unit)) {
      const join = hostedListJoin(hosted);
      const series = join?.family.kind === "joinMarker" ? join.family.series : undefined;
      // fallback: a scope given no tables reads the default spellings, as every engine does
      const binder = join && series && isMemberIn("parser.BINDER_SERIES", "parser.JOIN_SERIES", series) ? frame(`joinSeries:${series}`, join) : undefined;
      // *No K* binds as in a role: its denial rides in the binder.
      const noKind = join && isHostedNoKind(hosted) ? frame("joinSeries:not:kind", join) : undefined;
      const found = binder ?? noKind;
      if (found) frames.push(found);
    }
    if (unit.kind === "np") {
      for (const part of unit.coord.parts) {
        const join = part.join;
        if (join?.family.kind !== "joinMarker") continue;
        const series = join.family.series;
        // A kind reference (`zuan` + the kind on shared `/ɡ/`) names the kind itself and binds nothing
        // (universals-domains.md#kind-reference).
        if (isKindReference(part)) continue;
        // fallback: a scope given no tables reads the default spellings, as every engine does
          if (isMemberIn("parser.BINDER_SERIES", "parser.JOIN_SERIES", series)) {
          const binder = frame(`joinSeries:${series}`, join);
          if (binder) frames.push(binder);
        } else if (isNoKindFence(part)) {
          // *No K* (`zul` + kind) binds as *every K* does; its denial rides in the binder.
          const binder = frame("joinSeries:not:kind", join);
          if (binder) frames.push(binder);
        }
      }
    }
  });
  return frames;
}

/**
 * A turn its period ends (word-endings.md#greeting): the period after its last body, or after a bodiless turn. In a
 * cite's words (`cite`) the cite's close ends the last turn. Only the text's last turn can be unended.
 */
export function turnEnded(utterance: Utterance, cite = false): boolean {
  const last = utterance.bodies.at(-1);
  return cite || (last ? last.punct : utterance.punct) !== undefined;
}

/**
 * Whether an act word asks: the question turn word, the for-now question word (*just checking*, firm-soft.md#act-for-now)
 * or the polar *I wonder* word, each a bare question with no body and no polar word (questions.md#question), and a turn
 * under which the speaker's own say asks the listener.
 */
export function isAskingAct(word: LexWord | undefined): boolean {
  const act = word && actJobOf(word);
  return act !== undefined && ASKING_ACTS[act.set] === act.job;
}

/** The act word of each act set that asks (`isAskingAct`). */
const ASKING_ACTS: Partial<Record<string, string>> = { "closed.turn": "question", "closed.stance": "justChecking", "closed.polar": "wonder" };

/**
 * `bodiless`: the turn has no body, so a question or *I wonder* act with no polar word is a bare question
 * (questions.md#question); before a polar word it is a check-back's act, as any act word is
 * (polar-inventory.md#check-backs). `ended`: the turn's period ends it ({@link turnEnded}), so a bid greets. `tables`
 * name the act words; a bodiless turn needs them.
 */
function edgeFrames(left: LeftEdge, bodiless: boolean, ended: boolean, tables: ClassifyTables | undefined): ScopeFrame[] {
  const frames: ScopeFrame[] = [];
  for (const word of left.vocatives) {
    // A bid on the speaker's own named citation, with no `/y/`, is a greeting; under `/y/` it is a call
    // (conversation-length.md#conversation-length). With no period after its turn it is a label, as a citation is.
    const bid = !word.pos && word.reading === "greeting";
    if (bid && !ended) continue;
    const call = frame(bid ? "reading:greeting" : "edge:vocative", word);
    if (call) frames.push(call);
  }
  // Each act word is a frame of its own: a stack's first word is the act, the second how it sounds
  // (more-turn-words.md#stacked-acts); a doubled word repeats the act (more-turn-words.md#doubled-act).
  // With no body and no polar word, the question or *I wonder* word as the act is a bare question, *Huh?* / *Hm?*
  // (questions.md#question): the same test as `addReadingConstructions` (construction-trace.ts).
  const repeat = stackKind(left.leadForce, left.force, tables) === "emphatic" ? "repeat" : undefined;
  const act = actWord(left);
  const asks = (): boolean => {
    invariant(tables, "a bodiless turn's frames need the tables, to name its act word");
    return isAskingAct(act);
  };
  const bare = bodiless && left.polars.length === 0 && act && asks() ? act : undefined;
  for (const word of [left.leadForce, left.force]) {
    const found = word ? frame(word === bare ? "reading:bareQuestion" : "edge:force", word, repeat) : undefined;
    if (found) frames.push(found);
  }
  for (const word of left.interjections) {
    const attitude = frame("edge:interjection", word);
    if (attitude) frames.push(attitude);
  }
  return frames;
}

function scopeOf(
  clause: Clause,
  utteranceIndex: number,
  inherited: ScopeFrame[],
  tables: ClassifyTables | undefined,
  blanks: ReadonlySet<LexWord>,
): ClauseScope {
  const frames = [...inherited, ...clauseFrames(clause, tables, blanks)]
    .filter((f) => !NEVER_PAIRS.has(f.family))
    .sort((a, b) => position(a) - position(b));
  const scope: ClauseScope = { clause, utteranceIndex, frames, order: [], unordered: [] };
  for (let i = 0; i < frames.length; i++) {
    for (let j = i + 1; j < frames.length; j++) orderPair(frames[i]!, frames[j]!, scope);
  }
  return scope;
}

function collectClause(
  clause: Clause,
  utteranceIndex: number,
  inherited: ScopeFrame[],
  tables: ClassifyTables | undefined,
  blanks: ReadonlySet<LexWord>,
  out: ClauseScope[],
  tones: readonly BodyTone[] = [],
): void {
  const own = toneFramesIn(clause, tones);
  const reaching = [...inherited, ...own];
  out.push(scopeOf(clause, utteranceIndex, reaching, tables, blanks));
  for (const unit of clause.units) {
    // One reading per member of a clause join (reader rule 1). The turn's edge frames stay on the sentence and reach each
    // member by nesting (joins.md#clause-joins: the act word is about every clause in the turn).
    if (unit.kind === "clauseCoord") {
      // A binder reaches to the end of its sentence (joins.md#everything-ua): an earlier member's binder frames reach
      // each later member too.
      const members = [unit.coord.first, ...unit.coord.links.map((link) => link.clause)];
      const binders: ScopeFrame[] = [];
      for (const member of members) {
        if (!member) continue;
        const passed = copied([...reaching, ...binders], "member");
        const at = out.length;
        collectClause(member, utteranceIndex, passed, tables, blanks, out, tones);
        binders.push(...out[at]!.frames.filter((frame) => frame.family === "binder" && !passed.includes(frame)));
      }
    }
  }
  // A dependent is a nested reading with its own frames (reader rule 2).
  if (clause.dependent) {
    const kind = fillsStandIn(clause.dependent.orodo) ? "standInDependent" : "slotDependent";
    collectClause(clause.dependent.clause, utteranceIndex, copied(reaching, kind), tables, blanks, out, tones);
  }
  // A scope island and a verb-list item with words of its own are nested readings too (reader rule 2). A
  // rest-of-sentence tone reaches them by nesting, so they take none here.
  for (const island of islandsIn(clause)) collectClause(island, utteranceIndex, copied(reaching, "island"), tables, blanks, out);
}

/**
 * The outermost scope islands and verb-list items with words of their own (verb-and-stance-joins.md#vp-clause-forms)
 * among a clause's own units: each is a nested reading, keyed by its tree object. Those inside one are its own.
 */
function islandsIn(clause: Clause): Clause[] {
  const out: Clause[] = [];
  const seen = new Set<object>(nestedClauses(clause));
  const walk = (value: unknown): void => {
    if (value === null || typeof value !== "object" || seen.has(value) || isWord(value)) return;
    seen.add(value);
    const node = value as { kind?: unknown; island?: IslandUnit; itemUnits?: { verb: VpItem; units: Unit[] }[] };
    if (node.kind === "island" && node.island) {
      seen.add(node.island);
      out.push(node.island);
      return;
    }
    for (const item of node.itemUnits ?? []) {
      seen.add(item);
      out.push(item);
    }
    for (const child of Array.isArray(value) ? value : Object.values(value)) walk(child);
  };
  walk(clause.units);
  return out;
}

/**
 * The outer frames a nested clause's scope record holds: those whose boundary cell passes by copy
 * (interpreter.md#boundaries). A rest-of-sentence tone is the `tone` column, a binder the `binder` column, every other
 * frame `outerFrames`.
 */
function copied(reaching: readonly ScopeFrame[], kind: NestedKind): ScopeFrame[] {
  return reaching.filter((frame) => crosses(kind, frame.tone ? "tone" : frame.family === "binder" ? "binder" : "outerFrames", "copy"));
}

// ── Tone marks over the rest of the sentence ────────────────────────────────

export function isWord(value: object): value is LexWord {
  return typeof (value as LexWord).raw === "string" && "family" in value && "reading" in value;
}

/** Every word under `value`, less what sits under the objects in `skip`. */
export function wordsUnder(value: unknown, skip: ReadonlySet<object> = new Set(), out = new Set<LexWord>(), seen = new Set<object>()): Set<LexWord> {
  if (value === null || typeof value !== "object" || seen.has(value) || skip.has(value)) return out;
  seen.add(value);
  if (isWord(value)) {
    out.add(value);
    return out;
  }
  for (const child of Array.isArray(value) ? value : Object.values(value)) wordsUnder(child, skip, out, seen);
  return out;
}

/** A clause's own words: not those of its dependent or of its clause-join members, which have readings of their own. */
function ownWords(clause: Clause): Set<LexWord> {
  return wordsUnder(clause, new Set(nestedClauses(clause)));
}

/** A clause's dependent and its clause-join members. */
function nestedClauses(clause: Clause): Clause[] {
  const out: Clause[] = clause.dependent ? [clause.dependent.clause] : [];
  for (const unit of clause.units) {
    if (unit.kind !== "clauseCoord") continue;
    if (unit.coord.first) out.push(unit.coord.first);
    for (const link of unit.coord.links) if (link.clause) out.push(link.clause);
  }
  return out;
}

/** A rest-of-sentence tone's frame and the first word it colors inside a sentence body. */
type BodyTone = { frame: ScopeFrame; anchor: LexWord };

/**
 * The tone frames whose first colored body word is this clause's own: a tone that starts in a dependent or a join
 * member frames that clause, and one before the body (on its act word or a call) frames the clause it reaches.
 */
function toneFramesIn(clause: Clause, tones: readonly BodyTone[]): ScopeFrame[] {
  if (tones.length === 0) return [];
  const own = ownWords(clause);
  return tones.filter((tone) => own.has(tone.anchor)).map((tone) => tone.frame);
}

/**
 * Split one turn's sentence-initial free-standing tones (a later one colors only its words, so it is no frame): those
 * that color a body word frame the clause of their first body word; those that color only left-edge words
 * (`! yem.`) frame the turn's edge.
 */
function turnTones(utterance: Utterance, tones: readonly ToneRecord[]): { body: BodyTone[]; edge: ScopeFrame[] } {
  const out: { body: BodyTone[]; edge: ScopeFrame[] } = { body: [], edge: [] };
  const rest = tones.filter((tone) => tone.scope === "rest" && tone.initial);
  if (rest.length === 0) return out;
  const turn = wordsUnder(utterance);
  const bodies = wordsUnder(utterance.bodies);
  for (const tone of rest) {
    if (!turn.has(tone.words[0]!)) continue;
    const found = frame("edge:tone", tone.words[0]!);
    if (!found) continue;
    const toneFrame: ScopeFrame = { ...found, tone };
    const anchor = tone.words.find((word) => bodies.has(word));
    if (anchor) out.body.push({ frame: toneFrame, anchor });
    else out.edge.push(toneFrame);
  }
  return out;
}

/** True when nothing is on the turn's left edge: no act word, call, reaction, polar particle or hook. */
export function isBareEdge(left: LeftEdge): boolean {
  return !left.force && !left.leadForce && !left.hook && [left.vocatives, left.interjections, left.polars].every((words) => words.length === 0);
}

/**
 * The name of a greeting (word-endings.md#greeting): the named citation alone, "exactly as the citation", in a turn
 * with nothing on its left edge. A one-name reply after `yal` is an answer, not a greeting (questions.md#fill-ask).
 * A greeting bid (`alahexon.`) sits on the left edge, so its frame comes from the edge, not here. A citation with no
 * period after it (`azozon` at the end of the text: a list, a heading) is a label, not a greeting. In a cite's words
 * (`cite`, `d[azozon]`) the cite's close ends the last one, so a quoted citation greets.
 */
export function greetingHead(left: LeftEdge, body: BodyClause, cite = false): LexWord | undefined {
  if (!(body.punct || cite) || !isBareEdge(left) || body.linker || body.topicMarker || !isGreeting(body.clause)) return undefined;
  const [unit] = body.clause.units;
  const item = unit?.kind === "np" ? unit.coord.parts[0]?.items[0] : undefined;
  const head = item?.kind === "package" ? item.package.head : undefined;
  return head && head.reading !== "greeting" ? head : undefined;
}

/**
 * Scope records for every clause of the parse, in text order: each clause's whole-clause frames and the order of
 * every two of them. `tables` names a holder's host; without them a holder word gives the holder frame alone.
 * `blanks` are the resolve stage's fill-ask blanks, which bring no new member in. `tones` are the marks
 * `enforceTones` kept: a free-standing one at the start of its sentence is a whole-clause attitude frame
 * (tone-marks.md#showing-your-tone). `cite`: the text is a cite's words, whose last sentence the cite's close ends.
 * `speakers` names who says each sentence, in text order (one per body, or per bodiless utterance), as for
 * `carriedFrames` (carry.ts). A call reaches only its own turn (sentence-linkers.md#past-a-period), so a body whose
 * speaker is not the speaker of its utterance's first sentence takes the edge without its call. Unset: one speaker.
 */
export function clauseScopes(
  utterances: Utterance[],
  tables?: ClassifyTables,
  blanks: ReadonlySet<LexWord> = new Set(),
  tones: readonly ToneRecord[] = [],
  cite = false,
  speakers?: readonly string[],
): ClauseScope[] {
  const out: ClauseScope[] = [];
  let sentence = 0;
  utterances.forEach((utterance, utteranceIndex) => {
    const first = sentence;
    sentence += Math.max(utterance.bodies.length, 1);
    const toned = turnTones(utterance, tones);
    const edge = [...toned.edge, ...edgeFrames(utterance.left, utterance.bodies.length === 0, turnEnded(utterance, cite), tables)];
    const uncalled = edge.filter((f) => f.key !== "edge:vocative");
    // A turn with no body (a bare question, a call): one record for its edge frames, matched by utterance.
    if (utterance.bodies.length === 0) out.push({ ...scopeOf({ units: [] }, utteranceIndex, edge, tables, blanks), bodiless: true });
    utterance.bodies.forEach((body: BodyClause, bodyIndex) => {
      const head = greetingHead(utterance.left, body, cite);
      const greeting = head ? frame("reading:greeting", head) : undefined;
      // Another speaker's body in the same utterance is a turn of its own, which the call does not reach.
      const own = speakers === undefined || speakers[first + bodyIndex] === speakers[first] ? edge : uncalled;
      collectClause(body.clause, utteranceIndex, greeting ? [...own, greeting] : own, tables, blanks, out, toned.body);
    });
  });
  return out.filter((scope) => scope.frames.length > 0);
}
