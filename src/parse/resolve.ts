/**
 * Stage 4 of the parse: walk the parsed utterances in order and bind what points back (pronouns, resumes, role
 * pointers, tags, the topic pronoun, hooked joins' landmarks), tell fill-asks from yes/no and rhetorical questions,
 * tie replies to the asks they answer, read shared `/ɡ/` words, and order whole-clause frames by scope.
 */

import type {
  AnaphorBind,
  AnswerRecord,
  AskKind,
  AskRecord,
  BodyClause,
  Clause,
  CoordShared,
  Hosted,
  HUnit,
  LexWord,
  MorphWord,
  NpCoord,
  NumberMarker,
  NumberStem,
  PairingRecord,
  ParseResult,
  PointBack,
  PointerVowel,
  ResolveInfo,
  ToneRecord,
  RolePart,
  SharedRecord,
  SharedRole,
  TagVowel,
  Unit,
  Utterance,
} from "./types.js";
import { defaultFormInventory, type FormInventory } from "../forms/inventory.js";
import { actWord, isDigitless, joinHook, kindSeries, scaleSeries, timeHooks } from "./series.js";
import { isGreeting, isScaleShared, isSharedGPackage, isSharedHUnit, joinParts, visitResult, visitUnit, vpUnitLists, type Visitor, type WordSlot } from "./ast-walk.js";
import { ConstructionError } from "./enforce.js";
import { CLOSED, closedDerived } from "../closed-roots.js";
import { isAsOfOverlay, isClauseAdverb, isStandIn, type ClassifyTables } from "./classify.js";
import { clauseScopes, hingeSense, isBareEdge, turnEnded } from "./scope.js";
import { carriedFrames } from "./carry.js";
import { crosses } from "./boundaries.js";
import { type EndEvent, endsAt, type SlotId, SLOT_IDS, slotEnd, slotRow } from "./discourse-slots.js";
import { linkerEnglish, topicEffect } from "./linkers.js";
import { bindLatest, bindContent } from "./resolve-anaphor.js";
import { markerJob, type NumberMarkerJob } from "./number-marker.js";
import { type VerblessContext, sentenceBeforeReply, verblessKind } from "./verbless.js";

const ROLE_FRAME_POS = new Set(["z", "d", "b", "v", "g", "h", "th"]);

/**
 * A word that a later **-r** can resume: a content word by its whole stem and pinned sense (pronouns.md#resume-r), a
 * number by its marker's identity, or a role compound's event by its stem (roles.md#role-compounds).
 */
export type Antecedent =
  | { kind: "content"; word: LexWord; stem: string; sense?: "l" | "m" | undefined }
  | { kind: "number"; word: LexWord; identity: string; body: string }
  | { kind: "roleFrame"; word: LexWord; stem: string };

/** A slot's filler: one word, or a joined group closed by its join word (pronouns.md#role-pointers). */
type Filler = { words: LexWord[]; join?: LexWord | undefined };

/** One predicate and the participants a role pointer can read from its clause (pronouns.md#role-pointers). */
type Anchor = { predicate: LexWord; fillers: Partial<Record<RolePart, Filler>> };

/** An open clause: its own anchor (absent with no predicate) and how many anchors came before it. */
type OpenClause = { anchor?: Anchor | undefined; before: number };

/**
 * A tag's holder (tag-pronouns.md#naming-with-a-tag): `word`, the phrase it was assigned to (or the tag word itself for a
 * new referent), and `key`, its referent key.
 */
type TagBinding = { word: LexWord; key: string };

/**
 * A bound-tag reach (universals-domains.md#bound-tags): open while a tag bound by a `zual` / `zuam` / `zul` fence is live.
 * `shadowed` keeps what each tag assigned inside it held before (restored when it ends); `bound` is the tags a fence bound.
 */
type BoundReach = { shadowed: Map<TagVowel, TagBinding | undefined>; bound: Set<TagVowel> };

/** What the talk is about now: the `/x/` word that set it, and the referent it names (topic.md#topic). */
type Topic = { word: LexWord; key: string };

/**
 * A landmark in play (in-clause-hooks.md#hook-resume, hooked-joins.md#hooked-joins-point-back): a hook's `/b/`, a hosted
 * `bl-` word, or a hooked join's. `vowels` are those of the extra-noun hook that named it (`aol` → `ao`).
 */
type Landmark = { word: LexWord; time: boolean; vowels?: string };

/** An as-of pair (as-of.md#as-of): its introducing word (`henam`, `hunom`) and the `/b/` snapshot right after it. */
type AsOfPair = { word: LexWord; snapshot?: LexWord | undefined };

/**
 * The state the resolver carries through a conversation's walk: what is in play to point back to, the open clauses,
 * and the records it builds (binds, asks, shared readings). One `Ctx` lives for one `resolve` call.
 */
export type Ctx = {
  /** The spellings the text is read with: the tables' inventory, or the default where a resolve is given no tables. */
  inventory: FormInventory;
  /** The left edge of the turn being walked: a greeting is said with nothing on it (word-endings.md#greeting). */
  turnLeft?: Utterance["left"];
  /** The text is a cite's words (`ParseOptions.cite`): the cite's close ends its last sentence, so a citation there greets. */
  cite?: boolean;
  /** Words a later **-r** can resume, in surface order; a resume binds the latest that matches. */
  antecedents: Antecedent[];
  /**
   * Landmarks in surface order, the one store every point-back reads (the slot `hookResume`): a hooked join's takes the
   * latest (on `/h/`, the latest time one), a free hook's the latest (stacked, the latest named with its vowels first).
   */
  landmarks: Landmark[];
  /** The latest as-of pair of each letter (`h`, `g`, `w`, `th`); an as-of resume of that letter binds its snapshot. */
  asOf: Map<string, AsOfPair>;
  /** The as-of pair just introduced, whose snapshot is the next word if that word is its bound `/b/`. */
  asOfOpen?: AsOfPair | undefined;
  /** The last head word, whose hosted `/b/` comes next. */
  host?: LexWord;
  /** The `/b/` heads that extra-noun hooks take as their landmarks, each with its hook's vowels and whether the hook reads it as a time. */
  hookLandmarks: Map<LexWord, { time: boolean; vowels: string }>;
  /** The free point-back hooks (`er`, `aor`; in-clause-hooks.md#hook-resume), as their unit lists are entered. */
  resumeHooks: Set<LexWord>;
  /** Each free point-back hook that found a landmark in play, with that landmark. */
  pointBacks: PointBack[];
  /**
   * Range hooks in **-r** (`oer`): one value in the band, which a question asks for (open-ranges.md#named-ranges), with
   * what a reply names: a noun of the ends' role, or a number.
   */
  rangeBlanks: Map<LexWord, BlankRole | undefined>;
  /** Names said in this conversation; a greeting from one of them while closing is goodbye too. */
  named: Set<string>;
  /** Tags assigned in this conversation (tag-pronouns.md#naming-with-a-tag); a topic change leaves them alone. */
  tags: Map<TagVowel, TagBinding>;
  /** Head of the noun package the walk is in: a tag **-l** riding on the package names it. */
  packageHead?: LexWord;
  /** A tag after a closed fence, and the group it names. */
  groupTags: Map<LexWord, GroupTag>;
  /** The live bound-tag reach, if any (universals-domains.md#bound-tags). */
  reach?: BoundReach | undefined;
  /** Tags that expired with a bound reach and have no holder: a recall is out of scope, not a fallback. */
  expired: Set<TagVowel>;
  /** The last word of the sentence the walk is in, by position: a forward stand-in there carries a bound reach into the next sentence. */
  lastWord?: LexWord | undefined;
  /** The current topic: set only by an `/x/` topic word, cleared by *next*, *by the way*, and goodbye. */
  topic?: Topic | undefined;
  /** Returns that resumed a sentence linker (`xahor` after `xahom`): each is that linker again and sets no topic. */
  linkerReturns: Set<LexWord>;
  /** Names that have greeted; the same greeting again is goodbye. */
  greeted: Set<string>;
  /** After a goodbye: the next utterance that is not a goodbye starts a new conversation. */
  closing: boolean;
  /** This utterance is a goodbye, so its greeting introduces no one. */
  goodbye: boolean;
  /** This utterance's turn cluster said goodbye: its first sentence is the goodbye sentence. */
  goodbyeLeft: boolean;
  /** The slots the goodbye sentence still reads, which the next move ends (`endSlots`). */
  leaving: Set<SlotId>;
  /** Every utterance or body read as a goodbye: each ends a carried frame (evidentiality.md#carry-forward). */
  goodbyes: Set<object>;
  /** Each pointing-back word bound so far, with what it binds; the result's `anaphors`. */
  anaphors: AnaphorBind[];
  /** Predicates in order, one per clause body; role pointers pick from these. */
  anchors: Anchor[];
  /** The clauses the walk is inside, innermost last. */
  clauses: OpenClause[];
  /**
   * Completed turns, in order; a `y` pointer reads these (role-parts.md#content-of-the-event). Every sentence is a turn,
   * a statement with no act word too; its head is the word that stands for it: the act word for the first sentence
   * after one, else the sentence's predicate, never a participant of it.
   */
  turns: { head: LexWord }[];
  /** The turn the walk is in: an utterance's left edge until its first sentence opens, then each sentence until it closes. */
  currentTurn?: { head?: LexWord | undefined } | undefined;
  /** The next clause opened with *therefore* / *it follows that*; its event is the previous event's outcome. */
  pendingConsequence: boolean;
  /** This utterance opened with a consequence linker. */
  consequenceHere: boolean;
  /** Referent identity of each word a pointer resolved to (a group has one key). */
  referents: Map<LexWord, string>;
  /** One record per utterance: its ask kind (none, yes/no, fill-ask, rhetorical) and its blanks. */
  asks: AskRecord[];
  /** Each `/ɡ/` shared across a coordination, with the reading its join word gives it. */
  shared: SharedRecord[];
  /** Blanks of the current utterance's question, in spoken order; reset at each utterance. */
  gaps: LexWord[];
  /** Blanks owned by a `derl` dependent (the rest of the sentence after it), under any act. */
  innerGaps: LexWord[];
  /** The stand-in of the dependent the walk is inside, if any. */
  standIn?: LexWord | undefined;
  /** The current utterance is a question: its act or lead force is a `/y/` join of the `e` series. */
  question: boolean;
  /** What passes into each aside, noted as the walk reaches it (spans.md#asides-th). */
  asides: Map<LexWord, AsideContext>;
};

/** Each number marker's referential identity, by its job: a written marker and its spoken form share one. */
const MARKER_IDENTITY: Readonly<Record<NumberMarkerJob, string>> = {
  plus: "scalarPos",
  minus: "scalarNeg",
  rank: "ordinalFwd",
  rankFromEnd: "ordinalEnd",
  negativeLabel: "negativeLabel",
  errorBound: "errorBound",
  label: "label",
  labelRank: "label",
};

/** Writing / speech number markers that share referential identity. */
export function numberMarkerIdentity(marker: NumberMarker, inventory: FormInventory = defaultFormInventory()): string {
  const job = markerJob(marker, inventory);
  return job ? MARKER_IDENTITY[job] : "label";
}

/**
 * A number's whole body, the same for its written and its spoken form (`+12`, `rabado`): each group's exponent,
 * mantissa, percent and code, then a digitless exponent and the calendar-ordinal reading. A number **-r** resumes only
 * a number with the same body (number-markers.md#number-endings).
 */
export function numberBodyKey(stem: NumberStem): string {
  const groups = stem.groups.map((g) => [g.exponentSign, g.exponentDigits, g.mantissa, g.percent, g.code].map((part) => part ?? "").join(":"));
  return [groups.join(","), stem.digitlessExp ?? "", stem.calendarOrdinal ? "#" : ""].join("|");
}

/**
 * The whole stem of a word: its letters between the role letter and the ending (`odoga` of
 * `zodogal`, `owogala` of *enter* `vowogalal`, `owogaxa` of *can walk* `vowogaxal`). A content
 * **-r** resumes only a word with the identical stem ([pronouns.md](docs/grammar/pronouns.md#resume-r)).
 */
export function wholeStem(word: MorphWord): string {
  let body = word.raw;
  const prefix = word.gl ? "gl" : word.bl ? "bl" : (word.pos ?? "");
  if (body.startsWith(prefix)) body = body.slice(prefix.length);
  if (word.plural && body.endsWith("x")) body = body.slice(0, -1);
  const ending = `${word.ending ?? ""}${word.resumeSense ?? ""}`;
  if (ending && body.endsWith(ending)) body = body.slice(0, -ending.length);
  // An overlay word read as its job's code (`overlayCodeShape`, classify.ts) keeps the letters it is written with, so a
  // later resume, written on those letters, finds it: its stem is the letters before its written ending (`thoval`, `ova`).
  else if ("overlay" in word && word.overlay && /[lmnr]$/.test(body)) body = body.slice(0, -1);
  // So does a pronoun read as its job's code (`pronounShape`, classify.ts): a written `-x` its code lacks comes off with
  // its written ending (`zawanx` read as `awan`, `awa`).
  else if (word.family.kind === "content" && /[mn]x$/.test(body)) body = body.slice(0, -2);
  return body;
}

function contentRoots(word: LexWord): string[] {
  const family = word.family;
  if (family.kind === "content") return family.roots;
  if (family.kind === "x" && family.xFamily === "compound") {
    return [...family.leftRoots, ...(family.rightRoots ?? [])];
  }
  // A hook or numeric prefix's **-r** resumes the whole word, prefix and stem (`zuexavuvur`, hook-compounds.md#hook-prefixes).
  if (family.kind === "x" && (family.xFamily === "hookPrefix" || family.xFamily === "numeric")) return family.rightRoots ?? [];
  // Ability host (`vezehexal`): a resume keeps the *can* ([intention.md](docs/grammar/can-and-cant.md#incapability)).
  if (family.kind === "x" && family.xFamily === "ability") return family.leftRoots;
  return [];
}

/** The event stem a role compound names, or that a later role compound **-r** can name (roles.md#role-compounds). */
function roleStem(word: LexWord): string | undefined {
  const family = word.family;
  if (family.kind === "x" && family.xFamily === "role") return family.rightRoots?.join("x");
  if (word.reading === "joinRelation") return contentRoots(word).length > 0 ? wholeStem(word) : undefined;
  if (family.kind === "content" && word.pos && ROLE_FRAME_POS.has(word.pos)) return wholeStem(word);
  if (family.kind === "x" && family.xFamily === "compound" && word.pos && ROLE_FRAME_POS.has(word.pos)) {
    return wholeStem(word);
  }
  return undefined;
}

/** Whether a word is a question force: a `/y/` join word of the `e` series (`yel`, `yem`; questions.md#question). */
export function isQuestionForce(word: LexWord | undefined): boolean {
  if (!word || word.pos !== "y" || word.family.kind !== "joinMarker") return false;
  return word.family.series === "e";
}

function isJoinGap(word: LexWord): boolean {
  if (isDigitlessNumberBlank(word)) return true;
  if (word.ending !== "r" || word.family.kind !== "joinMarker") return false;
  return word.reading === "join" || word.reading === "restrictor";
}

/**
 * The reading of a `/ɡ/` shared across a coordination, from its join word's series: scale, equative or kind; on an
 * `a` join, collective for a plural package and distributive otherwise; else ordinary.
 */
export function classifySharedRole(join: LexWord, shared: CoordShared, inventory: FormInventory): SharedRole {
  const series = join.family.kind === "joinMarker" ? join.family.series : "";
  if (scaleSeries(inventory).has(series)) return "scale";
  if (series === "oe") return "equative";
  if (kindSeries(inventory).has(series)) return "kind";
  if (series === "a") return isSharedGPackage(shared) && shared.word.plural ? "collective" : "distribute";
  return "ordinary";
}

/** Digitless number **-r** (`g=+`): *some number*, or a fill-ask blank under question — not a resume (digitless-exponents.md#a-number-with-no-digits). */
export function isDigitlessNumberBlank(word: LexWord): boolean {
  const family = word.family;
  return family.kind === "number" && word.ending === "r" && isDigitless(family.stem);
}

function isNumberAnaphor(word: LexWord): boolean {
  return word.family.kind === "number" && word.ending === "r" && !isDigitlessNumberBlank(word);
}

/** Special pronouns name conversation roles, not people, so they take no number. */
export const rolePronounRoots = closedDerived(() => new Set([CLOSED.microphone, CLOSED.headphones, CLOSED.handshake]));

function isNounSlot(word: LexWord): boolean {
  return word.pos === "z" || word.pos === "d" || word.pos === "b";
}

function singleRoot(word: LexWord): string | undefined {
  return word.family.kind === "content" && word.family.roots.length === 1 ? word.family.roots[0] : undefined;
}

/** The root a pronoun is built on: the noun's own, or the one a holder seam names (`thunemozan`, holder.md#naming-a-holder). */
function pronounRoot(word: LexWord): string | undefined {
  if (word.ending !== "n") return undefined;
  if (isNounSlot(word)) return singleRoot(word);
  const { family } = word;
  return family.kind === "x" && family.xFamily === "holder" && family.rightRoots?.length === 1 ? family.rightRoots[0] : undefined;
}

/** The topic pronoun: the star root + **-n** on `/z/` `/d/` `/b/`, or as a holder (`zozan`, topic.md#topic-pronoun). */
export function isTopicPronoun(word: LexWord): boolean {
  return pronounRoot(word) === CLOSED.star;
}

/** The generic pronoun: the person root + **-n** on `/z/` `/d/` `/b/`, or as a holder (`zoben`, pronouns.md#generic-pronoun). */
export function isGenericPronoun(word: LexWord): boolean {
  return pronounRoot(word) === CLOSED.person;
}

/** Who a topic word or a name picks out: its whole stem, plus `-x` for a group. */
function topicKeyOf(word: LexWord): string {
  const family = word.family;
  if (family.kind === "writingSpan") return `span:${family.bracket}:${family.payload}${word.plural ? "+x" : ""}`;
  return `${wholeStem(word)}${word.plural ? "+x" : ""}`;
}

/** Identity of a name (`-n`): its roots, plus `-x` for a group. */
function nameKey(word: LexWord): string | undefined {
  if (word.ending !== "n" || word.family.kind === "joinMarker") return undefined;
  const roots = contentRoots(word);
  if (roots.length === 0 || roots.some((root) => rolePronounRoots().has(root))) return undefined;
  if (isTopicPronoun(word) || isGenericPronoun(word)) return undefined;
  return `${roots.join("x")}${word.plural ? "+x" : ""}`;
}

function isRoleAnaphor(word: LexWord): boolean {
  return word.family.kind === "x" && word.family.xFamily === "role" && word.ending === "r";
}

function isPointer(word: LexWord): boolean {
  return word.family.kind === "x" && word.family.xFamily === "pointer";
}

/**
 * The person a seam's own **-r** resumes: a holder's (`thevemazawar`, holder.md#naming-a-holder) or a viewpoint lateral's facing
 * anchor (`howuhethuzozer`, viewpoint.md#a-side-of-a-facing-person).
 */
export function holderRoots(word: LexWord): string[] {
  const family = word.family;
  if (family.kind !== "x") return [];
  if (family.xFamily === "holder" || (family.xFamily === "lateral" && !family.landmark)) return family.rightRoots ?? [];
  return [];
}

function isContentAnaphor(word: LexWord): boolean {
  if (word.ending !== "r") return false;
  if (word.reading === "sake") return false;
  if (word.reading === "restrictor" || word.reading === "overlay") return false;
  if (word.family.kind === "joinMarker") return false;
  if (word.family.kind === "hook") return false;
  if (isNumberAnaphor(word) || isRoleAnaphor(word) || isPointer(word)) return false;
  return contentRoots(word).length > 0 || holderRoots(word).length > 0;
}

function bindNumber(ctx: Ctx, pronoun: LexWord): void {
  const family = pronoun.family;
  if (family.kind !== "number") return;
  const identity = numberMarkerIdentity(family.stem.marker, ctx.inventory);
  const body = numberBodyKey(family.stem);
  const antecedent = bindLatest(
    ctx.antecedents,
    (item) => item.kind === "number" && item.identity === identity && item.body === body,
  );
  ctx.anaphors.push({ pronoun, kind: "number", antecedent });
}

function bindTopic(ctx: Ctx, pronoun: LexWord): void {
  ctx.anaphors.push({ pronoun, kind: "topic", antecedent: ctx.topic?.word });
}

/**
 * Whether a return's antecedent is a linker: a published one (`xahom`), or an earlier return to one (`xahor`). A return to
 * it is only that linker again; a return to any other word makes that thing the topic (topic.md#topic).
 */
function isLinkerAgain(ctx: Ctx, word: LexWord): boolean {
  if (word.pos !== "x") return false;
  return ctx.linkerReturns.has(word) || !["introduce", "return"].includes(topicEffect(word, ctx.inventory));
}

/**
 * A body's opening `/x/` word. Introduce and return set the topic, *next* and *by the way* clear it (topic.md#topic);
 * role pointers, tags and resumes reach across the change (pronouns.md#role-pointers). A return that resumes a published linker (`xodur` after `xodum`) is
 * only that linker again.
 */
function considerLinker(ctx: Ctx, word: LexWord): void {
  const effect = topicEffect(word, ctx.inventory);
  if (effect === "none") {
    considerWord(ctx, word);
    return;
  }
  if (effect === "return") {
    bindContent(ctx, word);
    const antecedent = ctx.anaphors.at(-1)?.antecedent;
    if (antecedent && isLinkerAgain(ctx, antecedent)) {
      ctx.linkerReturns.add(word);
      harvest(ctx, word);
      return;
    }
  }
  if (effect === "clear") endSlots(ctx, linkerEnglish(word, ctx.inventory) === "by-the-way" ? "byTheWay" : "next");
  else ctx.topic = { word, key: topicKeyOf(word) };
  harvest(ctx, word);
}

/**
 * The greeter's own name in a greeting sentence (`azawan.`, word-endings.md#greeting). A citation with no period after
 * it (`azozon` at the end of the text) is a label: it neither greets nor says goodbye. In a cite's words (`cite`) the
 * cite's close ends the last sentence.
 */
function greetingName(body: BodyClause, left: Utterance["left"] | undefined, cite = false): string | undefined {
  // A one-name reply after `yal` is an answer, not a greeting (questions.md#fill-ask).
  if (!(body.punct || cite) || !isGreeting(body.clause) || (left && !isBareEdge(left))) return undefined;
  const [unit] = body.clause.units;
  const [item] = unit?.kind === "np" ? unit.coord.parts[0]!.items : [];
  return item?.kind === "package" ? nameKey(item.package.head) : undefined;
}

/** How the resolve walk ends each discourse slot it holds (interpreter.md#discourse-slots); the slot table says when. */
const SLOT_ENDS: Partial<Record<SlotId, (ctx: Ctx) => void>> = {
  topic: (ctx) => {
    ctx.topic = undefined;
  },
  resume: (ctx) => {
    ctx.antecedents.length = 0;
  },
  rolePointer: (ctx) => {
    ctx.anchors.length = 0;
    ctx.turns.length = 0;
  },
  tag: (ctx) => {
    ctx.tags.clear();
    ctx.reach = undefined;
    ctx.expired.clear();
  },
  hookResume: (ctx) => {
    ctx.landmarks.length = 0;
  },
  asOfResume: (ctx) => {
    ctx.asOf.clear();
  },
};

/**
 * Ends each slot the walk holds at the event its cell names (the slot table, discourse-slots.ts). `now` ends only the
 * slots the event's own sentence no longer reads; otherwise every slot the event ends goes, and where `said` makes this
 * move that sentence and its cell says the sentence still reads the value, the move after it ends it (`leaving`).
 */
function endSlots(ctx: Ctx, event: EndEvent, { now = false, said = false } = {}): void {
  for (const id of SLOT_IDS) {
    const end = SLOT_ENDS[id];
    const when = slotEnd(id, event);
    if (!end || when === "never" || (now && when === "after")) continue;
    if (when === "after" && said) ctx.leaving.add(id);
    else end(ctx);
  }
}

/**
 * Conversation boundary (word-endings.md#greeting): a greeting from a name that already greeted is goodbye.
 * After a goodbye, the next move that is not one starts a new conversation, with no tags (tag-pronouns.md#naming-with-a-tag),
 * nothing to resume (pronouns.md#resume-r), no sentence for a role pointer (pronouns.md#role-pointers), no landmark in
 * play for a point-back (in-clause-hooks.md#hook-resume) and no as-of pair (as-of.md#as-of): `endSlots` ends each as
 * its slot's goodbye cell says. `said`: the move is the sentence a turn cluster's goodbye is said with, the goodbye
 * sentence, which still reads the slots whose cell says so; the move after it ends them.
 */
function enterMove(ctx: Ctx, greetings: string[], said = false): void {
  for (const id of ctx.leaving) SLOT_ENDS[id]?.(ctx);
  ctx.leaving.clear();
  const known = (key: string) => ctx.greeted.has(key) || (ctx.closing && ctx.named.has(key));
  ctx.goodbye = greetings.length > 0 && greetings.every(known);
  if (ctx.goodbye) {
    ctx.closing = true;
    endSlots(ctx, "goodbye", { now: true });
    return;
  }
  if (ctx.closing) {
    endSlots(ctx, "goodbye", { said });
    ctx.named.clear();
    ctx.greeted.clear();
    ctx.closing = false;
  }
  for (const key of greetings) ctx.greeted.add(key);
}

/** A turn cluster opens a move; a greeting there is the greeter's name with a length bid (`alahexon.`), in a turn its period ends. */
function enterLeft(ctx: Ctx, utterance: Utterance): void {
  const { left } = utterance;
  const words = [...left.vocatives, ...left.interjections, ...left.polars, left.force, left.leadForce, left.hook, ...(left.moreHooks ?? [])].filter(Boolean);
  if (words.length === 0) return;
  const bids = turnEnded(utterance, ctx.cite) ? left.vocatives.filter((word) => !word.pos && word.reading === "greeting") : [];
  const greetings = bids.flatMap((word) => nameKey(word) ?? []);
  enterMove(ctx, greetings);
  ctx.goodbyeLeft = ctx.goodbye;
  if (ctx.goodbye) ctx.goodbyes.add(utterance);
}

function bindRole(ctx: Ctx, pronoun: LexWord): void {
  const family = pronoun.family;
  const stem = roleStem(pronoun);
  const part = family.kind === "x" ? family.part : undefined;
  const antecedent = bindLatest(ctx.antecedents, (item) => item.kind === "roleFrame" && item.stem === stem);
  ctx.anaphors.push({ pronoun, kind: "role", part, antecedent });
}

// ── Role pointers (pronouns.md#role-pointers) ──────────────────────────────

function npFiller(coord: NpCoord): Filler | undefined {
  const words = coord.parts.flatMap((part) => part.items.flatMap((item) => (item.kind === "package" ? [item.package.head] : [])));
  if (words.length === 0) return undefined;
  return { words, join: [...coord.parts].reverse().find((part) => part.join)?.join };
}

function hostedFiller(hosted: Hosted | undefined): Filler | undefined {
  if (!hosted) return undefined;
  return { words: [hosted.bound, ...(hosted.boundJoin?.members ?? [])], join: hosted.boundJoin?.join };
}

/** The `/h/` time hinges by gloss sense, as the resolver reads them. */
export const RESOLVE_TIME_HINGES: ReadonlySet<string> = new Set(["until", "by", "before", "after", "while"]);
const STANCE_SKIP = new Set(["evidential", "may", "notional", "mirative"]);
const SLOT_PARTS = new Set<RolePart>(["z", "d", "b"]);

function isMannerWord(word: LexWord): boolean {
  if (word.pos !== "h") return false;
  if (word.family.kind === "say") return false;
  if (word.family.kind === "x" && word.family.xFamily === "pointer") return false;
  if (word.reading === "restrictor" || word.reading === "joinRelation") return false;
  if (word.family.kind === "number") return false;
  if (isClauseAdverb(word)) return false;
  if (word.overlay?.kind === "clause_hinge" && RESOLVE_TIME_HINGES.has(hingeSense(word.overlay.gloss))) return false;
  return word.family.kind === "content" || word.family.kind === "x";
}

function isStanceWord(word: LexWord): boolean {
  if (word.pos !== "th") return false;
  if (word.family.kind === "x" && word.family.xFamily === "holder") return false;
  if (word.overlay && STANCE_SKIP.has(word.overlay.kind)) return false;
  if (word.reading === "sake") return true;
  if (word.overlay?.kind === "cause" || word.overlay?.kind === "clause_hinge") return true;
  if (word.overlay?.kind === "plan" || word.overlay?.kind === "want" || word.overlay?.kind === "decision") return true;
  return word.family.kind === "content";
}

function takeHUnit(unit: HUnit, pred: (word: LexWord) => boolean, words: LexWord[]): void {
  if (pred(unit.word)) words.push(unit.word);
}

function collectHWords(units: Unit[], pred: (word: LexWord) => boolean, words: LexWord[]): void {
  for (const unit of units) {
    if (unit.kind === "h") takeHUnit(unit.unit, pred, words);
    else if (unit.kind === "vp") {
      for (const part of unit.coord.parts) {
        for (const item of part.shared) if (isSharedHUnit(item)) takeHUnit(item, pred, words);
        for (const nested of part.itemUnits ?? []) collectHWords(nested.units, pred, words);
        collectHWords(part.sharedUnits ?? [], pred, words);
      }
    } else if (unit.kind === "np") {
      for (const part of unit.coord.parts) {
        for (const item of part.shared) if (isSharedHUnit(item)) takeHUnit(item, pred, words);
      }
    } else if (unit.kind === "island") collectHWords(unit.island.units, pred, words);
    else if (unit.kind === "hook" && unit.zone) takeHUnit(unit.zone, pred, words);
  }
}

function contentFiller(clause: Clause, pred: (word: LexWord) => boolean): Filler | undefined {
  const words: LexWord[] = [];
  collectHWords(clause.units, pred, words);
  return words.length > 0 ? { words } : undefined;
}

function isConsequenceLinker(word: LexWord, inventory: FormInventory): boolean {
  const tag = linkerEnglish(word, inventory);
  return tag === "therefore" || tag === "it-follows";
}

/**
 * The anchor of a clause: its verb (or its `/ɡ/` word with no verb) and the overt filler of each
 * role. Doer `/z/`, undergoer `/d/`; the extra party is the verb's unhosted `/b/` or the `/b/` a
 * `/ɡ/` predicate hosts. Content-rule parts harvest manner `/h/` and stance `/th/` words here
 * (role-parts.md#content-of-the-event).
 */
function anchorOf(clause: Clause): Anchor | undefined {
  let verb: LexWord | undefined;
  let gPredicate: { word: LexWord; hosted?: Hosted | undefined } | undefined;
  let sharedPredicate: { word: LexWord; hosted?: Hosted | undefined } | undefined;
  const fillers: Anchor["fillers"] = {};
  let unhosted: Filler | undefined;
  clause.units.forEach((unit, index) => {
    switch (unit.kind) {
      case "vp":
        verb ??= unit.coord.parts[0]?.items[0];
        return;
      case "predicate":
        gPredicate ??= { word: unit.adj.word, hosted: unit.adj.hosted };
        return;
      case "gCoord": {
        const adj = unit.coord.parts[0]?.items.find((item) => item.kind === "adj");
        if (adj?.kind === "adj") gPredicate ??= { word: adj.adj.word, hosted: adj.adj.hosted };
        return;
      }
      case "np": {
        const filler = npFiller(unit.coord);
        if (!filler) return;
        if (unit.coord.level === "z") {
          fillers.z ??= filler;
          // A join with a shared `/ɡ/` and no verb (`zazawan zalahen zel gamadam`): the `/ɡ/` is the predicate.
          const shared = unit.coord.parts.flatMap((part) => part.shared).find(isSharedGPackage);
          if (shared && !isScaleShared(shared)) sharedPredicate ??= { word: shared.word, hosted: shared.hosted };
        }
        else if (unit.coord.level === "d") fillers.d ??= filler;
        else if (clause.units[index - 1]?.kind !== "hook") unhosted ??= filler;
        return;
      }
    }
  });
  gPredicate ??= sharedPredicate;
  const predicate = verb ?? gPredicate?.word;
  if (!predicate) return undefined;
  const extra = verb ? unhosted : hostedFiller(gPredicate?.hosted);
  if (extra) fillers.b = extra;
  const manner = contentFiller(clause, isMannerWord);
  if (manner) fillers.h = manner;
  const stance = contentFiller(clause, isStanceWord);
  if (stance) fillers.th = stance;
  return { predicate, fillers };
}

/** Who a word refers to: a resume or pointer is its antecedent's referent; a name is the same person each time. */
function referentKey(ctx: Ctx, word: LexWord, seen = new Set<LexWord>()): string {
  const known = ctx.referents.get(word);
  if (known) return known;
  const bind = ctx.anaphors.find((item) => item.pronoun === word);
  if (bind?.antecedent && !seen.has(word)) {
    seen.add(word);
    return referentKey(ctx, bind.antecedent, seen);
  }
  const family = word.family;
  if (word.ending === "n" || (word.ending === "r" && family.kind === "content")) {
    return `${word.ending === "n" ? "name" : "the"}:${wholeStem(word)}${word.plural ? "+x" : ""}`;
  }
  return `at:${word.at ?? -1}`;
}

function fillerKey(ctx: Ctx, filler: Filler): string {
  return filler.words.map((word) => referentKey(ctx, word)).sort().join("&");
}

/** The word a pointer binds: the one filler, or the join that closes a group. */
function fillerWord(filler: Filler): LexWord {
  return filler.words.length === 1 ? filler.words[0]! : (filler.join ?? filler.words[0]!);
}

function pinPointer(ctx: Ctx, bind: AnaphorBind, pronoun: LexWord, part: RolePart, filler: Filler | undefined, host: LexWord): void {
  bind.antecedent = filler ? fillerWord(filler) : host;
  // With no filler the pointer is bound to the predicate and names its part of that event; a `g` pointer names the
  // state of the participant it is bound to; `v` names the event itself (role-parts.md#content-of-the-event).
  if (part === "g" || (!filler && part !== "v")) bind.namesPart = true;
  if (pronoun.ending !== "r") ctx.referents.set(pronoun, `${pronoun.ending}:${pronoun.at ?? -1}`);
  else ctx.referents.set(pronoun, filler ? fillerKey(ctx, filler) : `${part}@${host.at ?? -1}`);
}

function resultingState(anchor: Anchor): Filler | undefined {
  return anchor.fillers.d ?? anchor.fillers.z;
}

/** A `y` content pointer: the current turn's act (`o`), the one before the latest (`a`), else the latest. */
function bindTurnPointer(ctx: Ctx, bind: AnaphorBind, pronoun: LexWord, part: RolePart, pointerVowel: PointerVowel): void {
  if (pointerVowel === "o") {
    const head = ctx.currentTurn?.head;
    if (head) pinPointer(ctx, bind, pronoun, part, undefined, head);
    return;
  }
  const latest = ctx.turns.at(-1);
  if (pointerVowel === "a") {
    const other = ctx.turns.at(-2);
    if (other) pinPointer(ctx, bind, pronoun, part, undefined, other.head);
    return;
  }
  if (latest) pinPointer(ctx, bind, pronoun, part, undefined, latest.head);
}

/** An `h` or `th` content pointer: the anchor whose slot it fills, or for `u` the latest that leaves it empty. */
function bindSlotContentPointer(ctx: Ctx, bind: AnaphorBind, pronoun: LexWord, slot: "h" | "th", pointerVowel: PointerVowel, open: OpenClause | undefined, earlier: Anchor[]): void {
  let anchor: Anchor | undefined;
  let filler: Filler | undefined;
  if (pointerVowel === "o") {
    anchor = open?.anchor;
    filler = anchor?.fillers[slot];
  } else if (pointerVowel === "u") {
    anchor = earlier.find((item) => !item.fillers[slot]);
  } else {
    const filled = earlier.filter((item) => item.fillers[slot]);
    anchor = filled[0];
    if (pointerVowel === "a" && anchor) {
      const same = fillerKey(ctx, anchor.fillers[slot]!);
      anchor = filled.find((item) => fillerKey(ctx, item.fillers[slot]!) !== same);
      filler = anchor?.fillers[slot];
    } else if (pointerVowel === "e") {
      filler = anchor?.fillers[slot];
      if (!anchor) anchor = earlier[0];
    }
  }
  if (!anchor) return;
  if (pointerVowel !== "u" && pointerVowel !== "e" && pointerVowel !== "o" && !filler) return;
  pinPointer(ctx, bind, pronoun, slot, filler, anchor.predicate);
}

/** A `g` content pointer: an anchor's resulting state. */
function bindStatePointer(ctx: Ctx, bind: AnaphorBind, pronoun: LexWord, part: RolePart, pointerVowel: PointerVowel, open: OpenClause | undefined, earlier: Anchor[]): void {
  let anchor: Anchor | undefined;
  let filler: Filler | undefined;
  if (pointerVowel === "o") {
    anchor = open?.anchor;
    filler = anchor ? resultingState(anchor) : undefined;
  } else if (pointerVowel === "u") {
    anchor = earlier.find((item) => !resultingState(item)) ?? earlier[0];
    filler = anchor ? resultingState(anchor) : undefined;
  } else {
    anchor = earlier.find((item) => resultingState(item)) ?? earlier[0];
    filler = anchor ? resultingState(anchor) : undefined;
  }
  if (!anchor) return;
  pinPointer(ctx, bind, pronoun, part, filler, anchor.predicate);
}

/** An `x` content pointer: an anchor's outcome, or the open clause's event where a consequence stands here. */
function bindOutcomePointer(ctx: Ctx, bind: AnaphorBind, pronoun: LexWord, part: RolePart, pointerVowel: PointerVowel, open: OpenClause | undefined, earlier: Anchor[]): void {
  let anchor: Anchor | undefined;
  let filler: Filler | undefined;
  if (pointerVowel === "o") {
    if (ctx.consequenceHere && open?.anchor) {
      pinPointer(ctx, bind, pronoun, part, undefined, open.anchor.predicate);
      return;
    }
    anchor = open?.anchor;
    filler = anchor?.fillers.x;
  } else if (pointerVowel === "u") {
    anchor = earlier.find((item) => !item.fillers.x);
  } else {
    const filled = earlier.filter((item) => item.fillers.x);
    anchor = filled[0];
    if (pointerVowel === "a" && anchor) {
      const same = fillerKey(ctx, anchor.fillers.x!);
      anchor = filled.find((item) => fillerKey(ctx, item.fillers.x!) !== same);
    }
    filler = anchor?.fillers.x;
  }
  if (!anchor) return;
  if (pointerVowel !== "u" && !filler) return;
  pinPointer(ctx, bind, pronoun, part, filler, anchor.predicate);
}

/**
 * Content-rule pointers (role-parts.md#content-of-the-event): manner, state, stance, extent, speech move,
 * outcome, and the event itself. Structure decides which words count; the resolver uses no word meanings.
 */
function bindContentPointer(ctx: Ctx, bind: AnaphorBind, pronoun: LexWord, part: RolePart, pointerVowel: PointerVowel): void {
  const open = ctx.clauses.at(-1);
  const earlier = ctx.anchors.slice(0, open?.before ?? ctx.anchors.length).reverse();

  if (part === "y") {
    bindTurnPointer(ctx, bind, pronoun, part, pointerVowel);
    return;
  }

  if ((part === "g" || part === "w") && pointerVowel === "a") return;

  if (part === "h" || part === "th") {
    bindSlotContentPointer(ctx, bind, pronoun, part, pointerVowel, open, earlier);
    return;
  }

  if (part === "g") {
    bindStatePointer(ctx, bind, pronoun, part, pointerVowel, open, earlier);
    return;
  }

  if (part === "w" || part === "v") {
    let anchor: Anchor | undefined;
    if (pointerVowel === "o") anchor = open?.anchor;
    else if (pointerVowel === "a") anchor = earlier[1];
    else anchor = earlier[0];
    if (!anchor) return;
    pinPointer(ctx, bind, pronoun, part, undefined, anchor.predicate);
    return;
  }

  if (part === "x") bindOutcomePointer(ctx, bind, pronoun, part, pointerVowel, open, earlier);
}

/**
 * A name's `-x` in a noun role (`zazozonx`): its associates are a group already named in the conversation that holds
 * the name (collectives.md#associate-set-resolution), the latest earlier `a`-joined list with the name among its members,
 * bound by its join word. With none it binds nothing, and who the associates are stays open.
 */
function bindNamedGroup(ctx: Ctx, word: LexWord): void {
  if (!word.plural || !isNounSlot(word)) return;
  const key = nameKey({ ...word, plural: false });
  if (!key) return;
  const open = ctx.clauses.at(-1);
  const earlier = ctx.anchors.slice(0, open?.before ?? ctx.anchors.length).reverse();
  for (const anchor of earlier) {
    for (const filler of Object.values(anchor.fillers)) {
      const join = filler.join;
      if (join?.family.kind !== "joinMarker" || join.family.series !== "a" || join.family.hook) continue;
      if (!filler.words.some((member) => nameKey({ ...member, plural: false }) === key)) continue;
      ctx.anaphors.push({ pronoun: word, kind: "group", antecedent: join });
      return;
    }
  }
}

function bindPointer(ctx: Ctx, pronoun: LexWord): void {
  const family = pronoun.family;
  if (family.kind !== "x") return;
  const part = family.part!;
  const pointerVowel: PointerVowel = family.pointerVowel!;
  const bind: AnaphorBind = { pronoun, kind: "pointer", part, pointerVowel };
  ctx.anaphors.push(bind);
  if (!SLOT_PARTS.has(part)) {
    bindContentPointer(ctx, bind, pronoun, part, pointerVowel);
    return;
  }
  const open = ctx.clauses.at(-1);
  const earlier = ctx.anchors.slice(0, open?.before ?? ctx.anchors.length).reverse();
  // The pointer follows whoever last filled that slot.
  let anchor: Anchor | undefined;
  let filler: Filler | undefined;
  if (pointerVowel === "o") {
    anchor = open?.anchor;
    filler = anchor?.fillers[part];
    if (filler?.words.includes(pronoun)) {
      bind.ownSlot = true;
      return;
    }
  } else if (pointerVowel === "u") {
    anchor = earlier.find((item) => !item.fillers[part]);
  } else {
    const filled = earlier.filter((item) => item.fillers[part]);
    anchor = filled[0];
    if (pointerVowel === "a" && anchor) {
      const same = fillerKey(ctx, anchor.fillers[part]!);
      anchor = filled.find((item) => fillerKey(ctx, item.fillers[part]!) !== same);
    }
    filler = anchor?.fillers[part];
  }
  if (!anchor) return;
  if (pointerVowel !== "u" && !filler) return;
  pinPointer(ctx, bind, pronoun, part, filler, anchor.predicate);
}

// ── Tag pronouns (tag-pronouns.md#naming-with-a-tag) ────────────────────────────────

type TagWord = LexWord & { family: { kind: "tag"; vowels: TagVowel[] } };

function isTag(word: LexWord): word is TagWord {
  return word.family.kind === "tag";
}

/** A tag after a closed fence names the group: the join word, and the members' referents. */
type GroupTag = { join: LexWord; words: LexWord[] };

/**
 * Assign: on a package (`zodogal zwal`) a tag names that phrase, after a fence (`… zam zwal`) the whole group, and
 * alone (`zwal`, and `zwalx` for some new ones) a new referent; a newer assignment takes the tag over. Tag **-n** assigns
 * a pseudonym the same way, after a phrase only (`zeyel zwan`).
 */
function assignTag(ctx: Ctx, word: TagWord, slot: WordSlot | undefined): void {
  const vowel = word.family.vowels[0]!;
  const group = slot === "groupTag" ? ctx.groupTags.get(word) : undefined;
  const named = slot === "tag" ? ctx.packageHead : group?.join;
  // A tag that a fence bound and that is still live is not assigned again (enforce rejects it).
  if (ctx.reach?.bound.has(vowel)) {
    ctx.anaphors.push({ pronoun: word, kind: "tag", boundRebind: true, ...(named ? { antecedent: named } : {}) });
    return;
  }
  const each = word.ending === "l" && group !== undefined && isQuantifierFence(group.join);
  if (each) ctx.reach ??= { shadowed: new Map(), bound: new Set() };
  if (ctx.reach && !ctx.reach.shadowed.has(vowel)) ctx.reach.shadowed.set(vowel, ctx.tags.get(vowel));
  if (each) ctx.reach!.bound.add(vowel);
  ctx.expired.delete(vowel);
  const key = group ? fillerKey(ctx, { words: group.words }) : referentKey(ctx, named ?? word);
  ctx.referents.set(word, key);
  if (named) ctx.referents.set(named, key);
  ctx.tags.set(vowel, { word: named ?? word, key });
  if (named) ctx.anaphors.push({ pronoun: word, kind: "tag", antecedent: named, ...(each ? { each: true } : {}) });
}

/** A `zual` / `zuam` / `zul` fence (not the kind itself, `zuan`): a tag right after it binds each member in turn (universals-domains.md#bound-tags). */
function isQuantifierFence(join: LexWord): boolean {
  if (join.family.kind !== "joinMarker") return false;
  const series = join.family.series;
  return (series === "ua" && join.ending !== "n") || series === "u";
}

/**
 * A bound reach ends with its sentence, unless the sentence ends on a forward stand-in, whose sentence is still inside it
 * (universals-domains.md#bound-tags): the `grounds` row's `boundTag` cell. Clause-join members,
 * dependents and islands sit inside the sentence, so the walk keeps the reach open across them, as their cells say. Every
 * tag assigned inside it goes back to its earlier holder; one with none is free.
 */
function closeSentence(ctx: Ctx): void {
  const carries = ctx.lastWord?.reading === "standIn" && crosses("grounds", "boundTag", "resolve");
  ctx.lastWord = undefined;
  if (!ctx.reach || carries) return;
  endReach(ctx.reach, ctx.tags, ctx.expired);
  ctx.reach = undefined;
}

/** End a bound reach on these tags: every tag assigned inside it goes back to its earlier holder; one with none expires. */
function endReach(reach: BoundReach, tags: Map<TagVowel, TagBinding>, expired: Set<TagVowel>): void {
  for (const [vowel, previous] of reach.shadowed) {
    if (previous) tags.set(vowel, previous);
    else {
      tags.delete(vowel);
      expired.add(vowel);
    }
  }
}

// ── Asides (spans.md#asides-th) ──────────────────────────────────────────────

/**
 * What an aside's words take from outside: the backward-reference state where the aside sits, so a pronoun, role
 * pointer, tag, topic pronoun or hooked join's point-back in it points back to the outer sentence and the sentences
 * before it, as it would outside the aside (spans.md#asides-th). Nothing else comes in: no ask, carried frame or
 * conversation state. The resolve stage notes one per aside word (`ResolveInfo.asides`); the reader parses the aside's
 * words on their own, as it does a cite's, with it as `ParseOptions.aside`, and their resolve starts from a copy of it,
 * so nothing they bind reaches back out.
 */
export type AsideContext = Pick<Ctx, "antecedents" | "landmarks" | "asOf" | "anchors" | "turns" | "referents" | "tags" | "expired" | "reach" | "topic" | "linkerReturns">;

function isAside(word: LexWord): boolean {
  return word.family.kind === "writingSpan" && word.family.bracket === "(";
}

/**
 * Note an aside's context. A bound reach passes only where the `aside` row's `boundTag` cell says so;
 * where it blocks, the aside sees the tags as they are once the reach ends. The topic passes
 * where the `topic` slot's `aside` cell says so (interpreter.md#discourse-slots).
 */
function noteAside(ctx: Ctx, word: LexWord): void {
  const tags = new Map(ctx.tags);
  const expired = new Set(ctx.expired);
  const reachPasses = crosses("aside", "boundTag", "resolve");
  if (ctx.reach && !reachPasses) endReach(ctx.reach, tags, expired);
  const reach = ctx.reach && reachPasses ? copyReach(ctx.reach) : undefined;
  const topicCell = slotRow("topic").aside;
  const topic = (topicCell.today ?? topicCell.verdict) === "passes" ? ctx.topic : undefined;
  ctx.asides.set(word, {
    antecedents: [...ctx.antecedents],
    linkerReturns: new Set(ctx.linkerReturns),
    landmarks: [...ctx.landmarks],
    asOf: new Map(ctx.asOf),
    anchors: copyAnchors(ctx.anchors),
    turns: [...ctx.turns],
    referents: new Map(ctx.referents),
    tags,
    expired,
    reach,
    topic,
  });
}

function copyReach(reach: BoundReach): BoundReach {
  return { shadowed: new Map(reach.shadowed), bound: new Set(reach.bound) };
}

function copyAnchors(anchors: readonly Anchor[]): Anchor[] {
  return anchors.map((anchor) => ({ predicate: anchor.predicate, fillers: { ...anchor.fillers } }));
}

/** Whether a slot's filler is that referent: one of its words, or the whole joined group. */
function fillerHas(ctx: Ctx, filler: Filler, key: string): LexWord | undefined {
  if (fillerKey(ctx, filler) === key) return fillerWord(filler);
  return filler.words.find((item) => referentKey(ctx, item) === key);
}

/**
 * **-r** and a bare **-n** are the tagged referent; **-m** its part in the latest earlier event it filled a part of. A pair
 * (`zwaor`) is both at once: together on **-r** / **-n**, and their parts in the latest earlier event both took part in on
 * **-m**. A recall or share with a tag not assigned stays unbound (enforce rejects it).
 */
function recallTag(ctx: Ctx, word: TagWord): void {
  const bind: AnaphorBind = { pronoun: word, kind: "tag" };
  ctx.anaphors.push(bind);
  const bindings = word.family.vowels.map((vowel) => ctx.tags.get(vowel));
  if (bindings.some((binding) => !binding)) {
    if (word.family.vowels.some((vowel) => ctx.expired.has(vowel))) bind.boundExpired = true;
    return;
  }
  const tagged = bindings as TagBinding[];
  const pair = tagged.length > 1;
  if (word.ending === "r" || word.ending === "n") {
    bind.antecedent = tagged[0]!.word;
    if (pair) bind.antecedents = tagged.map((binding) => binding.word);
    ctx.referents.set(word, tagged.map((binding) => binding.key).sort().join("&"));
    return;
  }
  if (word.ending !== "m") return;
  const open = ctx.clauses.at(-1);
  const earlier = ctx.anchors.slice(0, open?.before ?? ctx.anchors.length).reverse();
  for (const anchor of earlier) {
    const fillers = Object.entries(anchor.fillers) as [RolePart, Filler][];
    const found = tagged.map((binding) => {
      for (const [role, filler] of fillers) {
        // A pair word (`zwaon` bringing two people in, `zwaor` recalling them) is each of them in its own event.
        const hit =
          fillerHas(ctx, filler, binding.key) ??
          filler.words.find((item) => item === binding.word || (item.family.kind === "tag" && referentKey(ctx, item).split("&").includes(binding.key)));
        if (hit) return { role, word: hit };
      }
      return undefined;
    });
    if (found.some((item) => !item)) continue;
    const parts = found as { role: RolePart; word: LexWord }[];
    bind.antecedent = parts[0]!.word;
    if (pair) bind.antecedents = parts.map((part) => part.word);
    else bind.part = parts[0]!.role;
    // A share is the part in that event, its own referent (pronouns.md#share).
    ctx.referents.set(word, `m:${word.at ?? -1}`);
    return;
  }
}

function considerTag(ctx: Ctx, word: TagWord, slot: WordSlot | undefined): void {
  if (word.ending === "l") assignTag(ctx, word, slot);
  // `zwan` after a phrase assigns, as `zwal` does; a bare `zwan`, `zwanx` or `zwaon` only recalls.
  else if (word.ending === "n" && !word.plural && word.family.vowels.length === 1 && (slot === "tag" || slot === "groupTag")) {
    assignTag(ctx, word, slot);
  } else recallTag(ctx, word);
}

/** Which sense of its stem a word carries: **-l** / **-m**, or a resume's own pin or its antecedent's (resume-sense.md#resume-sense). */
function sensePinned(ctx: Ctx, word: LexWord): "l" | "m" | undefined {
  if (word.ending === "l" || word.ending === "m") return word.ending;
  if (word.ending !== "r") return undefined;
  if (word.resumeSense) return word.resumeSense;
  const bound = ctx.anaphors.find((item) => item.pronoun === word)?.antecedent;
  if (!bound) return undefined;
  for (let i = ctx.antecedents.length - 1; i >= 0; i--) {
    const item = ctx.antecedents[i]!;
    if (item.kind === "content" && item.word === bound) return item.sense;
  }
  return undefined;
}

function harvest(ctx: Ctx, word: LexWord): void {
  if (word.family.kind === "number") {
    ctx.antecedents.push({
      kind: "number",
      word,
      identity: numberMarkerIdentity(word.family.stem.marker, ctx.inventory),
      body: numberBodyKey(word.family.stem),
    });
  }

  if (contentRoots(word).length > 0) {
    ctx.antecedents.push({ kind: "content", word, stem: wholeStem(word), sense: sensePinned(ctx, word) });
  }

  const rStem = roleStem(word);
  if (rStem) {
    ctx.antecedents.push({ kind: "roleFrame", word, stem: rStem });
  }
}

// ── Hooked-join point-back (hooked-joins.md#hooked-joins-point-back) ──────────────

/** A time hinge (`halam`, `harum`, …) or an `/h/` hooked join: its landmark is a time. */
function hostsTime(host: LexWord | undefined): boolean {
  if (!host || host.pos !== "h") return false;
  if (joinHook(host)) return true;
  return host.overlay?.kind === "clause_hinge" && RESOLVE_TIME_HINGES.has(hingeSense(host.overlay.gloss));
}

/** A hook's vowels, without its ending (`aol` → `ao`). */
function hookVowels(word: LexWord): string {
  return word.family.kind === "hook" ? word.family.form.slice(0, -1) : "";
}

/**
 * The `/b/` heads right after extra-noun hooks in one unit list: those hooks' landmarks. A hook with a time reading
 * (`ul blarl` *since*, `al blarl` *while*; hooks.md#since) makes its `blarl` a time, as a time hinge's `bl-` word is.
 * The list's free point-back hooks are noted too, so each binds when the walk reaches it.
 */
function noteHookLandmarks(ctx: Ctx, units: Unit[]): void {
  units.forEach((unit, i) => {
    if (unit.kind === "hook" && unit.job === "resume") ctx.resumeHooks.add(unit.word);
    const next = units[i + 1];
    if (unit.kind !== "hook" || unit.job !== "extraNoun" || next?.kind !== "np" || next.coord.level !== "b") return;
    const timeHook = unit.word.family.kind === "hook" && timeHooks(ctx.inventory).has(unit.word.raw);
    for (const head of landmarkWords(next.coord)) ctx.hookLandmarks.set(head, { time: timeHook && isStandIn(head), vowels: hookVowels(unit.word) });
  });
}

/** The words that name a hook's landmark: the head of each phrase before its first join, or a join word that stands alone (`el blar`, *somewhere*). */
export function landmarkWords(coord: NpCoord): LexWord[] {
  const part = coord.parts[0];
  const heads = (part?.items ?? []).flatMap((item) => (item.kind === "package" ? [item.package.head] : []));
  return heads.length === 0 && part?.join ? [part.join] : heads;
}

/** What a reply to a blank names: a noun of that role, or a number (questions.md#fill-ask). */
type BlankRole = "z" | "d" | "b" | "number";

/**
 * Range hooks in **-r**: under a question, each is a blank. A range between two nouns (`zazozon aor zahelan`) is
 * answered like a blank of their role; a range of numbers (`dorelx gragel oer grazal`, `zragel oer zrazal`) by a number.
 */
function noteRangeBlanks(ctx: Ctx, units: Unit[]): void {
  units.forEach((unit, i) => {
    if (unit.kind !== "hook" || unit.job !== "span" || unit.word.ending !== "r") return;
    const before = units[i - 1];
    const head = before?.kind === "np" ? before.coord.parts[0]?.items[0] : undefined;
    let role: BlankRole | undefined;
    if (units[i + 1]?.kind === "predicate") role = "number";
    else if (head?.kind === "package" && head.package.head.family.kind === "number") role = "number";
    else if (before?.kind === "np") role = before.coord.level;
    ctx.rangeBlanks.set(unit.word, role);
  });
}

/**
 * A blank in a `derl` (question-like) dependent is its own under any act, else the question's (fill-ask-roles.md#blank-in-dependent).
 * A stacked `/th/` **-r** is a word only as such a blank (verb-and-stance-joins.md#standalone-stance-joins).
 */
function pushGap(ctx: Ctx, word: LexWord): void {
  if (ctx.standIn?.raw[1] === "e") ctx.innerGaps.push(word);
  else if (ctx.question) ctx.gaps.push(word);
  else if (word.pos === "th" && word.family.kind === "joinMarker" && word.family.series.length > 1) throw new ConstructionError("stackedJoinResume", word.raw);
}

/** Note a landmark this word puts in play, by the slot it fills. */
function noteLandmark(ctx: Ctx, word: LexWord, slot: WordSlot | undefined): void {
  if (slot === "joinLandmark") ctx.landmarks.push({ word, time: false });
  else if (slot === "bound") ctx.landmarks.push({ word, time: hostsTime(ctx.host) });
  else noteHookLandmark(ctx, word);
  if (slot === "head") ctx.host = word;
}

/** A word an extra-noun hook takes as its landmark puts that landmark in play. */
function noteHookLandmark(ctx: Ctx, word: LexWord): void {
  const named = ctx.hookLandmarks.get(word);
  if (named) ctx.landmarks.push({ word, ...named });
}

/**
 * A free point-back hook (`er`, `aor`; in-clause-hooks.md#hook-resume) takes the latest landmark in play, whatever
 * named it; a stacked one looks first for the latest that an extra-noun hook with its own vowels named. With none in
 * play it binds nothing: it is the place you both know.
 */
function bindPointBack(ctx: Ctx, hook: LexWord): void {
  const vowels = hookVowels(hook);
  const latest = [...ctx.landmarks].reverse();
  const found = (vowels.length > 1 ? latest.find((landmark) => landmark.vowels === vowels) : undefined) ?? latest[0];
  if (found) ctx.pointBacks.push({ hook, landmark: found.word });
}

/** A hooked join's **-r** hook points back to the latest landmark; on `/h/`, to the latest time landmark. */
function bindLandmark(ctx: Ctx, word: LexWord): void {
  if (ctx.resumeHooks.has(word)) {
    bindPointBack(ctx, word);
    return;
  }
  const hook = joinHook(word);
  if (!hook?.endsWith("r")) return;
  const time = word.pos === "h";
  const found = [...ctx.landmarks].reverse().find((landmark) => !time || landmark.time);
  ctx.anaphors.push({ pronoun: word, kind: "landmark", ...(found ? { antecedent: found.word } : {}) });
}

// ── As-of resume (as-of.md#as-of) ──────────────────────────────────────────────

/**
 * An as-of word: one on `-m` (`henam`, `hunom`) is a pair, the latest of its letter, whose snapshot is its bound `/b/`;
 * one on `-r` (`henar`, `hunor`) resumes the latest pair of its letter, ledger or bookmark, in any earlier sentence,
 * until a new pair of that letter or a goodbye (the slot `asOfResume`).
 */
function considerAsOf(ctx: Ctx, word: LexWord): void {
  const letter = word.pos;
  if (!letter) return;
  if (word.ending === "m") {
    const pair: AsOfPair = { word };
    ctx.asOf.set(letter, pair);
    ctx.asOfOpen = pair;
    return;
  }
  if (word.ending !== "r") return;
  const pair = ctx.asOf.get(letter);
  const antecedent = pair?.snapshot ?? pair?.word;
  ctx.anaphors.push({ pronoun: word, kind: "asOf", ...(antecedent ? { antecedent } : {}) });
}

/** The snapshot of the pair just introduced: the word right after its as-of word, when it fills the bound `/b/`. */
function noteAsOfSnapshot(ctx: Ctx, word: LexWord, slot: WordSlot | undefined): void {
  const open = ctx.asOfOpen;
  ctx.asOfOpen = undefined;
  if (open && (slot === "bound" || slot === "asOfBound")) open.snapshot = word;
}

function considerWord(ctx: Ctx, word: LexWord, slot?: WordSlot): void {
  noteAsOfSnapshot(ctx, word, slot);
  if (isTopicPronoun(word)) bindTopic(ctx, word);
  else if (isTag(word)) considerTag(ctx, word, slot);
  else if (isNumberAnaphor(word)) bindNumber(ctx, word);
  else if (isRoleAnaphor(word)) bindRole(ctx, word);
  else if (isPointer(word)) bindPointer(ctx, word);
  else if (isContentAnaphor(word)) bindContent(ctx, word);
  else if (isAsOfOverlay(word)) considerAsOf(ctx, word);
  else if (word.plural && word.ending === "n" && isNounSlot(word)) bindNamedGroup(ctx, word);
  else bindLandmark(ctx, word);
  noteLandmark(ctx, word, slot);

  if (isJoinGap(word)) pushGap(ctx, word);
  if (slot === "hook" && ctx.rangeBlanks.has(word)) pushGap(ctx, word);

  const name = ctx.goodbye ? undefined : nameKey(word);
  if (name) ctx.named.add(name);
  harvest(ctx, word);
}

/** Resolve as a handler set over the AST walk ([ast-walk.ts](./ast-walk.ts)). */
export function resolveVisitor(ctx: Ctx): Visitor {
  return {
    word(word, slot) {
      if (isAside(word)) noteAside(ctx, word);
      if ((word.at ?? -1) >= (ctx.lastWord?.at ?? -1)) ctx.lastWord = word;
      if (slot === "boundJoinClose" || slot === "joinModifier" || slot === "factor") return;
      if (slot === "orodo") ctx.standIn = word;
      if (slot === "linker") {
        if (isConsequenceLinker(word, ctx.inventory)) {
          ctx.pendingConsequence = true;
          ctx.consequenceHere = true;
        }
        considerLinker(ctx, word);
        return;
      }
      if (ctx.currentTurn && !ctx.currentTurn.head) ctx.currentTurn.head = word;
      considerWord(ctx, word, slot);
    },
    join(join, site) {
      bindLandmark(ctx, join);
      noteHookLandmark(ctx, join);
      if (isJoinGap(join)) pushGap(ctx, join);
    },
    enter(node) {
      if (node.kind === "npPackage") ctx.packageHead = node.pkg.head;
      if (node.kind === "np") {
        const heads: LexWord[] = [];
        for (const part of node.coord.parts) {
          for (const item of part.items) if (item.kind === "package") heads.push(item.package.head);
          if (part.tag && part.join) ctx.groupTags.set(part.tag, { join: part.join, words: [...heads] });
        }
      }
      if (node.kind === "body") {
        enterMove(ctx, [greetingName(node.body, ctx.turnLeft, ctx.cite) ?? []].flat(), ctx.goodbyeLeft);
        ctx.goodbyeLeft = false;
        if (ctx.goodbye) ctx.goodbyes.add(node.body);
      }
      if (node.kind === "clause") noteHookLandmarks(ctx, node.clause.units);
      if (node.kind === "island") noteHookLandmarks(ctx, node.island.units);
      if (node.kind === "vp") for (const units of vpUnitLists(node.coord)) noteHookLandmarks(ctx, units);
      if (node.kind === "body") {
        // Each sentence is a turn (role-parts.md#content-of-the-event); a statement stands as its predicate.
        ctx.currentTurn ??= {};
        ctx.currentTurn.head ??= anchorOf(node.body.clause)?.predicate;
      }
      if (node.kind === "clause") noteRangeBlanks(ctx, node.clause.units);
      if (node.kind === "island") noteRangeBlanks(ctx, node.island.units);
      if (node.kind === "vp") for (const units of vpUnitLists(node.coord)) noteRangeBlanks(ctx, units);
      if (node.kind === "clause") {
        const anchor = anchorOf(node.clause);
        if (anchor && ctx.pendingConsequence) {
          const prev = ctx.anchors.at(-1);
          if (prev) prev.fillers.x = { words: [anchor.predicate] };
          ctx.pendingConsequence = false;
        }
        ctx.clauses.push({ anchor, before: ctx.anchors.length });
        if (anchor) ctx.anchors.push(anchor);
      }
      if (node.kind === "utterance") {
        const { left } = node.utterance;
        ctx.turnLeft = left;
        ctx.goodbyeLeft = false;
        ctx.consequenceHere = false;
        ctx.currentTurn = {
          head: actWord(left) ?? left.interjections[0] ?? left.vocatives[0] ?? left.polars[0],
        };
        enterLeft(ctx, node.utterance);
        ctx.question = isQuestionForce(node.utterance.left.leadForce) || isQuestionForce(node.utterance.left.force);
        ctx.gaps = [];
        ctx.innerGaps = [];
        ctx.standIn = undefined;
      }
    },
    exit(node) {
      if (node.kind === "clause") ctx.clauses.pop();
      if (node.kind === "body") {
        closeSentence(ctx);
        if (ctx.currentTurn?.head) ctx.turns.push({ head: ctx.currentTurn.head });
        ctx.currentTurn = undefined;
      }
      if (node.kind === "shared" && node.join) {
        ctx.shared.push({ join: node.join, role: classifySharedRole(node.join, node.item, ctx.inventory), shared: node.item });
      }
      if (node.kind === "utterance") {
        const { left } = node.utterance;
        let kind: AskKind = "none";
        // A question word only as the inner of a stack sounds like a question but asks nothing (more-turn-words.md#stacked-acts).
        if (ctx.question) kind = !isQuestionForce(actWord(left)) ? "rhetorical" : ctx.gaps.length > 0 ? "fillAsk" : "yesNo";
        ctx.asks.push({ utteranceIndex: node.index, kind, gaps: ctx.gaps, ...(ctx.innerGaps.length > 0 ? { inner: ctx.innerGaps } : {}) });
        if (ctx.currentTurn?.head) ctx.turns.push({ head: ctx.currentTurn.head });
        ctx.currentTurn = undefined;
      }
    },
  };
}

function buildResolve(
  result: ParseResult,
  tables?: ClassifyTables,
  tones: ToneRecord[] = [],
  speakers?: readonly string[],
  seed?: AsideContext,
  cite = false,
): ResolveInfo {
  // An aside's words start from what passes in where the aside sits (spans.md#asides-th); a text or a cite from nothing.
  const ctx: Ctx = {
    // fallback: a resolve given no tables reads the default spellings, as every engine does
    inventory: tables?.inventory ?? defaultFormInventory(),
    ...(cite ? { cite } : {}),
    antecedents: [...(seed?.antecedents ?? [])],
    landmarks: [...(seed?.landmarks ?? [])],
    asOf: new Map(seed?.asOf),
    hookLandmarks: new Map(),
    resumeHooks: new Set(),
    pointBacks: [],
    rangeBlanks: new Map(),
    named: new Set(),
    tags: new Map(seed?.tags),
    groupTags: new Map(),
    ...(seed?.reach ? { reach: copyReach(seed.reach) } : {}),
    expired: new Set(seed?.expired),
    ...(seed?.topic ? { topic: seed.topic } : {}),
    linkerReturns: new Set(seed?.linkerReturns),
    greeted: new Set(),
    closing: false,
    goodbye: false,
    goodbyeLeft: false,
    leaving: new Set(),
    goodbyes: new Set(),
    anaphors: [],
    anchors: copyAnchors(seed?.anchors ?? []),
    clauses: [],
    turns: [...(seed?.turns ?? [])],
    pendingConsequence: false,
    consequenceHere: false,
    referents: new Map(seed?.referents),
    asks: [],
    shared: [],
    gaps: [],
    innerGaps: [],
    question: false,
    asides: new Map(),
  };
  visitResult(result, resolveVisitor(ctx));
  const goodbyes = goodbyeSentences(result.utterances, ctx.goodbyes);
  const answers = fillAnswers(result.utterances, ctx.asks, ctx.rangeBlanks, { shared: ctx.shared, goodbyes });
  const blanks = new Set(ctx.asks.flatMap((ask) => [...ask.gaps, ...(ask.inner ?? [])]));
  const scope = clauseScopes(result.utterances, tables, blanks, tones, cite);
  const pairings = respectivelyPairings(result);
  const { carried, suppositions } = carriedFrames(result.utterances, scope, ctx.goodbyes, ctx.inventory, speakers);
  return {
    anaphors: ctx.anaphors,
    ...(ctx.pointBacks.length > 0 ? { pointBacks: ctx.pointBacks } : {}),
    asks: ctx.asks,
    ...(answers.length > 0 ? { answers } : {}),
    shared: ctx.shared,
    ...(scope.length > 0 ? { scope } : {}),
    ...(pairings.length > 0 ? { pairings } : {}),
    ...(tones.length > 0 ? { tones } : {}),
    ...(carried.length > 0 ? { carried } : {}),
    ...(suppositions.length > 0 ? { suppositions } : {}),
    ...(speakers ? { speakers } : {}),
    ...(goodbyes.length > 0 ? { goodbyes } : {}),
    ...(ctx.asides.size > 0 ? { asides: ctx.asides } : {}),
  };
}

/**
 * Each *respectively* list and its partners: the other closed or open `a` lists in its unit list with as many items,
 * the same lists `enforceRespectively` checks (list-structure.md#respectively).
 */
function respectivelyPairings(result: ParseResult): PairingRecord[] {
  const out: PairingRecord[] = [];
  const unitList = (units: Unit[]): void => {
    const lists = joinParts(units).filter(
      (part): part is typeof part & { join: LexWord } =>
        part.items >= 2 && part.join?.family.kind === "joinMarker" && part.join.family.series === "a",
    );
    for (const list of lists) {
      const marker = list.joinModifiers.find((w) => w.overlay?.kind === "pairing");
      if (!marker) continue;
      const partners = lists.filter((other) => other !== list && other.items === list.items).map((other) => other.join);
      out.push({ marker, join: list.join, partners });
    }
  };
  visitResult(result, {
    enter(node) {
      if (node.kind === "clause") unitList(node.clause.units);
      else if (node.kind === "vp") for (const units of vpUnitLists(node.coord)) unitList(units);
      else if (node.kind === "island") unitList(node.island.units);
    },
  });
  return out;
}

/**
 * Each sentence the resolve stage read as a goodbye, in text order: a goodbye body, or a goodbye on an utterance's turn
 * cluster, given as the utterance's first sentence (`ResolveInfo.goodbyes`).
 */
function goodbyeSentences(utterances: readonly Utterance[], goodbyes: ReadonlySet<object>): { utteranceIndex: number; bodyIndex: number }[] {
  return utterances.flatMap((utterance, utteranceIndex) => {
    const bodies = utterance.bodies.flatMap((body, bodyIndex) => (goodbyes.has(body) ? [bodyIndex] : []));
    const at = goodbyes.has(utterance) && !bodies.includes(0) ? [0, ...bodies] : bodies;
    return at.map((bodyIndex) => ({ utteranceIndex, bodyIndex }));
  });
}

/**
 * Tie each reply to the fill-ask it answers (questions.md#fill-ask). A bare citation right after the question fills one
 * blank: a noun for a blank that asks for a noun and stands alone (`zar`, `dar`, `bar`; a `bl-` blank after a hook is
 * answered with its hook, fill-ask-jobs.md#where), a number (`ragel`) or a counted noun (`orelx gradol`) for a number
 * blank (`grar`, a range of numbers). A short reply (fill-ask-jobs.md#short-replies) reaches back to the sentence before it (the
 * `sentenceBefore` window: a call, a polar word or an interjection is skipped) and fills the blanks when it holds a word
 * of each blank's letter, wherever the blank sits; after a `var` blank, a lone verb fills it. A range between two nouns
 * is a blank of their role (`yel zazozon aor zahelan varuyol. yal alazun.`). A reply with no word of a blank's letter
 * fills nothing.
 */
export function fillAnswers(
  utterances: Utterance[],
  asks: AskRecord[],
  rangeBlanks: ReadonlyMap<LexWord, BlankRole | undefined>,
  context: VerblessContext,
): AnswerRecord[] {
  const answers: AnswerRecord[] = [];
  const goodbyeUtterances = new Set(context.goodbyes.map((g) => g.utteranceIndex));
  utterances.forEach((utterance, i) => {
    // A goodbye ends the conversation: a reply after it fills no blank asked before it or in it (the `answer` row's
    // goodbye cell, interpreter.md#discourse-slots).
    if (goodbyeUtterances.has(i - 1) && endsAt("answer", "goodbye")) return;
    const body = utterance.bodies[0];
    // A reply opening with any statement word (`yal`, `yam`, `yar`) still answers (the `answer` row's statement-word cell).
    const act = actWord(utterance.left);
    const statement = act?.family.kind === "joinMarker" && act.family.series === "a";
    if (!body || body.linker || (act && !statement) || (statement && endsAt("answer", "statementWord"))) return;
    const roleOf = (word: LexWord): BlankRole | undefined => {
      if (rangeBlanks.has(word)) return rangeBlanks.get(word);
      if (isDigitlessNumberBlank(word)) return "number";
      return word.pos === "z" || word.pos === "d" || word.pos === "b" ? word.pos : undefined;
    };
    if (body.fragment) {
      const ask = asks.find((record) => record.utteranceIndex === i - 1);
      if (!ask || ask.kind !== "fillAsk") return;
      const blanks = ask.gaps;
      const roles = blanks.map(roleOf);
      const only = roles.length === 1 ? roles[0] : undefined;
      const unit = body.clause.units[0];
      const head = unit?.kind === "np" ? unit.coord.parts[0]?.items[0] : undefined;
      if (!only || blanks[0]!.bl || head?.kind !== "package") return;
      const isNumber = head.package.head.family.kind === "number";
      const counted = head.package.adjs.some((adj) => adj.word.family.kind === "number");
      if (only === "number" ? isNumber || counted : !isNumber) {
        answers.push({ utteranceIndex: i, askIndex: asks.indexOf(ask), form: "citation", blanks });
      }
      return;
    }
    const before = sentenceBeforeReply(utterances, context.goodbyes, i, 0);
    const ask = before && asks.find((record) => record.utteranceIndex === before.utteranceIndex);
    if (!ask || ask.kind !== "fillAsk") return;
    const blanks = ask.gaps;
    const units = body.clause.units;
    const kind = verblessKind(utterances, context, i, 0);
    const loneVerb = units.length === 1 && units[0]!.kind === "vp" && blanks.some((blank) => blank.pos === "v");
    if (!(kind === "shortReply" || kind === "claim" || loneVerb)) return;
    // A blank keeps its letter: a range blank its ends' role, any other blank its own letter. A number blank takes a citation.
    const letters = blanks.map((blank) => roleOf(blank) ?? blank.pos);
    if (letters.some((letter) => !letter || letter === "number")) return;
    const said = new Set(body.wReply ? ["w"] : replyLetters(units));
    if (letters.every((letter) => said.has(letter!))) answers.push({ utteranceIndex: i, askIndex: asks.indexOf(ask), form: "sameRole", blanks });
    // A blank answer keeps its blank's letter (fill-ask-jobs.md#short-replies): a short reply whose lettered words match
    // no blank is rejected. A `/th/` stance word (`thomam.` *maybe*) answers how sure, not the blank.
    else if (kind === "shortReply" && said.size > 0 && ![...said].some((letter) => letter === "th" || letters.some((want) => want === letter))) {
      const want = [...new Set(letters)].map((letter) => (letter === "v" ? "a lone verb" : `${letter === "h" ? "an" : "a"} /${letter === "g" ? "ɡ" : letter}/ word`)).join(" and ");
      const words: LexWord[] = [];
      for (const unit of units) visitUnit(unit, { word: (word) => void words.push(word) });
      words.push(...(body.wReply ?? []));
      const reply = words.map((word) => word.raw).join(" ");
      throw new ConstructionError("replyLetterMismatch", `${reply} (${blanks.map((blank) => blank.raw).join(" ")} takes ${want})`);
    }
  });
  return answers;
}

/** The letters a reply's words keep: each noun phrase's level, each `/h/` or `/th/` word, a predicate's `/ɡ/`, a verb's `/v/`. */
function replyLetters(units: readonly Unit[]): string[] {
  return units.flatMap((unit) => {
    if (unit.kind === "np") return [unit.coord.level];
    if (unit.kind === "h") return [unit.unit.word.pos ?? ""];
    if (unit.kind === "predicate" || unit.kind === "gCoord") return ["g"];
    if (unit.kind === "vp") return ["v"];
    return [];
  });
}

/**
 * Stage 4: annotate anaphor binds, fill-ask vs yes/no, SHARED `/ɡ/` readings, and the scope order of whole-clause
 * frames (`tables` names a holder's host stance).
 *
 * `tones`: the marks `enforceTones` took out of the token stream (tone-marks.md#showing-your-tone). `speakers`: who says each
 * sentence (`ParseOptions.speakers`). `aside`: in an aside's words, what passes in where it sits (`ParseOptions.aside`).
 * `cite`: the text is a cite's words (`ParseOptions.cite`).
 */
export function resolve(
  result: ParseResult,
  tables?: ClassifyTables,
  tones: ToneRecord[] = [],
  speakers?: readonly string[],
  aside?: AsideContext,
  cite = false,
): ParseResult {
  return {
    utterances: result.utterances,
    resolve: buildResolve(result, tables, tones, speakers, aside, cite),
  };
}
