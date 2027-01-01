/** Before parsing: `markContext` retypes tokens by what comes after them, with the lookahead and word tests it uses. */

import type { IToken, TokenType } from "chevrotain";
import {
  B,
  D,
  G,
  GGl,
  GGlBefore,
  type GlTarget,
  GPlain,
  GAdj,
  GInList,
  GInRespList,
  GOnItem,
  H,
  HostedB,
  HostedBNoun,
  HostedBNumber,
  HostedBJoined,
  HostedBShared,
  HostedBTagged,
  HostedBJoinedTagged,
  HostedTag,
  HostedOdo,
  HostedOdoMark,
  LateOdo,
  HPlain,
  HTh,
  HList,
  HLone,
  HPlainList,
  HPlainLone,
  HThList,
  HThLone,
  Amount,
  Factor,
  HScale,
  HZone,
  HZoneHeld,
  BScale,
  Bar,
  BarPlain,
  FenceBar,
  Citation,
  TagB,
  TagD,
  JoinB,
  JoinD,
  JoinG,
  HostedJoinG,
  JoinH,
  JoinTh,
  JoinV,
  JoinX,
  JoinZ,
  Linker,
  Period,
  Polar,
  Force,
  IslandEdge,
  Odo,
  OdoB,
  OdoD,
  OdoZ,
  Hook,
  HookHosting,
  HookPlain,
  ItemHook,
  SameRolePair,
  V,
  VPlain,
  VPlainEnd,
  VPlainMore,
  VStandIn,
  JoinVEnd,
  JoinVMore,
  Vocative,
  Interjection,
  W,
  WAsOf,
  WLikeness,
  WPairing,
  WritingSpanB,
  WritingSpanD,
  WritingSpanZ,
  WLeaf,
  type WTarget,
  Z,
  isBItemToken,
  isLexWordPayload,
  type TokenPayload,
} from "./tokens.js";
import { isScaleStem, joinHook } from "./series.js";
import type { FormInventory } from "../forms/inventory.js";
import { degreeJob } from "../forms/word-reads.js";
import { writtenMarkerJob } from "../forms/number-marker.js";
import { ENDING, ROLE, SERIES, VOWEL } from "../grammar/jobs.generated.js";
import { isMemberIn } from "../forms/set-jobs.js";
import type { LexWord, NumberMarker, Series, XFamily } from "./types.js";
import { allowsImpliedSubject, isNamedNounStandIn } from "./classify.js";
import { NP_HEAD, NP_JOIN, NP_SLOTS, tokenIs } from "./sentence-shapes.js";
import type { NpLevel } from "./types.js";
// A cycle (enforce-rows.ts imports enforce.ts, which imports this file): `partnerHolds` is called only while marking, never at load.
import { partnerHolds } from "./enforce-rows.js";

/** A label-reach verb that names a pair or a situation hosts the `/b/` right after it (label-seams.md#reach-relative). */
function isScopeThoVerb(token: IToken): boolean {
  const family = (token.payload as LexWord | undefined)?.family;
  const v = family?.kind === "x" && family.xFamily === "scope" ? family.stanceVowel : undefined;
  return tokenIs(token, V) && (v === VOWEL.front || v === VOWEL.openFront || v === VOWEL.closeFront);
}

function joinSeries(token: IToken): string {
  const family = (token.payload as LexWord | undefined)?.family;
  return family?.kind === "joinMarker" ? family.series : "";
}

/** A join token's series, for a lookup in a series set (`isMemberIn`); undefined on any other token. */
function seriesOfJoin(token: IToken): Series | undefined {
  const family = (token.payload as LexWord | undefined)?.family;
  return family?.kind === "joinMarker" ? family.series : undefined;
}

function isStanceWord(token: IToken): boolean {
  return tokenIs(token, HTh);
}

/** A holder seam word (`thunemazawan`): whose view it is (holder.md#naming-a-holder). */
function isHolderWord(token: IToken): boolean {
  const family = (token.payload as LexWord | undefined)?.family;
  return family?.kind === "x" && family.xFamily === "holder";
}

/** A `/th/` WANT, PLAN or DECISION word (want-and-decide.md#whose-intention). */
function isIntentionStance(token: IToken): boolean {
  const word = token.payload as LexWord | undefined;
  const kind = word?.overlay?.kind;
  return tokenIs(token, HTh) && word?.pos === ROLE.stance && (kind === "want" || kind === "plan" || kind === "decision");
}

/** `uom` *contrary to*: a `/th/` stance right after it is its opposing zone (contrary-to.md#contrary-to-stance). */
function isZoneHook(token: IToken): boolean {
  const word = token.payload as LexWord | undefined;
  return tokenIs(token, Hook) && word?.family.kind === "hook" && word.family.members.extraNoun === "contraryTo";
}


/**
 * A `/th/` stance word right before a closed or open rank join of a noun list (`zol` / `zuol` / `zoel`, -l or -m) is that
 * fence's bar (comparatives.md § bars), after the list's items. Its hosted tail (`/b/`, a `/b/` join, an offset amount,
 * `barl`) may sit between; so may a second stance word, which enforce rejects.
 */
function barTypeAt(tokens: IToken[], at: number, inventory: FormInventory): TokenType | undefined {
  if (!isStanceWord(tokens[at]!)) return undefined;
  // The list the bar sits in: the item before it (past what describes the item, or an earlier bar), or a closed fence.
  let before = at - 1;
  let afterBar = false;
  for (; before >= 0; before -= 1) {
    const tok = tokens[before]!;
    // An item hook (`em bamun`) rides on the item before it.
    if (tok.tokenType === B && tokens[before - 1] && tokenIs(tokens[before - 1]!, Hook)) before -= 1;
    else if (isStanceWord(tok)) afterBar = true;
    else if (!tokenIs(tok, W, G, HostedB, HostedJoinG, HostedOdo)) break;
  }
  const prev = tokens[before];
  const level = prev && NP_SLOTS.find((slot) => tokenIs(prev, NP_JOIN[slot], ...Object.values(NP_HEAD[slot])));
  if (!level) return undefined;
  // After a closed fence, only a universal `ua` fence is ranked as one item (comparatives.md § every bar).
  const fence = prev.tokenType === NP_JOIN[level];
  if (fence && joinSeries(prev) !== SERIES.everythingBut) return undefined;
  // After the bar's `/b/`, a plain adjective describes that noun (*than tired learners*, clause.md § complex chaining).
  let bound = false;
  for (let i = at; i < tokens.length; i++) {
    const tok = tokens[i]!;
    if (tok.tokenType === NP_JOIN[level]) {
      const ending = (tok.payload as LexWord | undefined)?.ending;
      const series = seriesOfJoin(tok);
      if (series === undefined || !isMemberIn("parser.BAR_SERIES", "parser.JOIN_SERIES", series) || (ending !== ENDING.concrete && ending !== ENDING.abstract)) return undefined;
      // The first bar after the fence; a later one follows a bar like any other.
      return fence && !afterBar ? FenceBar : BarPlain;
    }
    const payload = tok.payload as LexWord | undefined;
    const number = payload?.family?.kind === "number";
    const landmarkAdj = bound && tokenIs(tok, GPlain, HostedJoinG);
    if (!(isStanceWord(tok) || tokenIs(tok, W, B, HostedB, HostedTag, JoinB, GOnItem, Odo, HostedOdo, LateOdo, Amount) || (tokenIs(tok, G) && number) || landmarkAdj)) return undefined;
    if (tokenIs(tok, HostedB)) bound = true;
  }
  return undefined;
}

/** Hosted `/b/` continues as a join: zero or more further `/b/` words, then a `/b/` join word. */
/** A digit `/h/` number with a `+` / `-` marker: the ratio after an equative scale. */
/** A digitless `+` number token (`/ɡ/`, `/h/` or `/b/`): the scale after a rank join (comparatives.md § amount / frequency / time scale). */
function scaleNumberAhead(tok: IToken): boolean {
  if (!tokenIs(tok, G, H, B, HScale, BScale)) return false;
  const word = tok.payload as LexWord;
  if (word.family.kind !== "number") return false;
  return isScaleStem(word.family.stem);
}

function factorAhead(tok: IToken): boolean {
  if (!tokenIs(tok, H)) return false;
  const word = tok.payload as LexWord;
  if (word.family.kind !== "number") return false;
  const stem = word.family.stem;
  return (stem.marker === "+" || stem.marker === "-") && stem.groups.length > 0;
}

/** A place in a series (`#` from the start, `#-` from the end), including kin generations. */
function isOrdinalMarker(marker: NumberMarker): boolean {
  const job = writtenMarkerJob(marker);
  return job === "rank" || job === "rankFromEnd";
}

/** A code or label, a negative one, or a date (number-markers.md#writing-preferred-shorthand). */
function isLabelMarker(marker: NumberMarker): boolean {
  const job = writtenMarkerJob(marker);
  return job === "label" || job === "negativeLabel" || job === "labelRank";
}

/**
 * Give words the token their neighbors decide. A word that completes the word right before it (clause.md § extra
 * nouns): a `bl-` word after an `/h/`, `/th/` or `/ɡ/` word, a hooked join (hooked-joins.md#hooked-joins), or a label-reach
 * verb that names a pair (label-seams.md#reach-relative), becomes {@link HostedB}, and a `bl-` stand-in after an `/h/` or `/th/` word
 * {@link HostedOdo}. A plain `/b/` there stays the verb's recipient.
 * A cardinal `/ɡ/` right after a hosted `/b/` is that unit's {@link Amount}, and a signed `/h/` number after an
 * equative's shared scale its {@link Factor}. An `/h/` or digitless `/b/` number right after a rank noun join is its
 * shared scale ({@link HScale}, {@link BScale}), and a stance right after `uom` its zone ({@link HZone}). Neither has a `/b/` slot, so a `/b/` after one fails to parse (`slotlessHost`).
 * A stance word that is a rank fence's bar becomes {@link Bar}, or {@link FenceBar} as the first bar after a closed `ua` fence.
 */
export function markContext(tokens: IToken[], inventory: FormInventory): IToken[] {
  const kept = marks.get(tokens);
  if (kept?.inventory === inventory) return kept.marked;
  const marked = CONTEXT_PASSES.reduce((current, pass) => pass.run(current, inventory), tokens);
  marks.set(tokens, { inventory, marked });
  return marked;
}

// The marks of a text's tokens, which the word checks, the sentence parser and the diagnosis of a failure each ask for:
// a caller must not change a token list, or its marks, once it has asked.
const marks = new WeakMap<IToken[], { inventory: FormInventory; marked: IToken[] }>();

/** One step of {@link markContext}: a name for reports (`npm run context-report`) and the retyping it does. */
export type ContextPass = { name: string; run: (tokens: IToken[], inventory: FormInventory) => IToken[] };

function retype(token: IToken, type: TokenType | undefined): IToken {
  return type ? { ...token, tokenType: type, tokenTypeIdx: type.tokenTypeIdx! } : token;
}

/** A pass that retypes each token from the whole list as the previous pass left it. */
function eachToken(typeAt: (tokens: IToken[], at: number, inventory: FormInventory) => TokenType | undefined): ContextPass["run"] {
  return (tokens, inventory) => tokens.map((token, i) => retype(token, typeAt(tokens, i, inventory)));
}

/** The passes of {@link markContext}, in order; each reads the tokens as the passes before it left them. */
export const CONTEXT_PASSES: readonly ContextPass[] = [
  { name: "sameRolePair", run: eachToken((tokens, i) => (isSameRolePairAt(tokens, i) ? SameRolePair : undefined)) },
  // A `bl-` tag completes the word before it as a `bl-` noun does; right after a hook it stays the hook's own tag.
  { name: "blTag", run: eachToken((tokens, i) => (isBlTagAt(tokens, i) ? B : undefined)) },
  {
    // Left to right: a word sees the words before it as this pass already retyped them.
    name: "hosted",
    run: (tokens, inventory) => {
      const out: IToken[] = [];
      for (const [i, token] of tokens.entries()) out.push(retype(token, hostedType(token, out, tokens.slice(i + 1), inventory)));
      return out;
    },
  },
  { name: "taggedLandmark", run: eachToken(taggedLandmarkTypeAt) },
  { name: "bar", run: eachToken(barTypeAt) },
  { name: "itemHook", run: eachToken((tokens, i) => (isItemHookAt(tokens, i) ? ItemHook : undefined)) },
  // Before `verbEnd`: a verb after a stand-in starts the next sentence, so it joins no verb list of the main clause.
  { name: "namedStandIn", run: eachToken(namedStandInTypeAt) },
  {
    // Left to right: a verb after a speech-act verb's stand-in starts the next sentence, so it sees that verb as retyped.
    name: "verbStandIn",
    run: (tokens) => {
      const out: IToken[] = [];
      for (const [i, token] of tokens.entries()) out.push(retype(token, verbStandInTypeAt(token, out, tokens.slice(i + 1))));
      return out;
    },
  },
  { name: "verbEnd", run: eachToken(verbTypeAt) },
  { name: "hRun", run: eachToken(hListTypeAt) },
  { name: "gRun", run: eachToken(gListTypeAt) },
  { name: "glLean", run: eachToken(glTypeAt) },
  { name: "standIn", run: eachToken(odoTypeAt) },
  { name: "wLeaf", run: eachToken(wTypeAt) },
  { name: "hostedShared", run: eachToken(hostedSharedTypeAt) },
];

/** Past a host's hosted `/b/` (the list that fills it) and its amount, from `next`; a landmark that a tag names ends at that tag. */
function skipHosted(tokens: IToken[], next: number): number {
  if (tokens[next] && tokenIs(tokens[next]!, HostedBTagged, HostedBJoinedTagged)) return taggedLandmarkEnd(tokens, next) + 1;
  if (tokens[next] && tokenIs(tokens[next]!, HostedBJoined, HostedBShared)) {
    next = skipHostedItems(tokens, next + 1);
    if (tokens[next]?.tokenType === JoinB) next += 1;
  } else if (tokens[next] && tokenIs(tokens[next]!, HostedB)) next += 1;
  if (tokens[next]?.tokenType === Amount) next += 1;
  return next;
}

/** The place of the tag that names the landmark at `at` ({@link HostedBTagged}): past its list, its amount and its adjectives. */
function taggedLandmarkEnd(tokens: IToken[], at: number): number {
  const joined = tokens[at]!.tokenType === HostedBJoinedTagged;
  let next = joined ? skipHostedItems(tokens, at + 1) + 1 : at + 1;
  if (tokens[next]?.tokenType === Amount) next += 1;
  return skipLandmarkAdjs(tokens, next);
}

/** Past the plain adjectives on a landmark, each with its hosted `/b/`, and the joins that close them ({@link HostedJoinG}), from `next`. */
function skipLandmarkAdjs(tokens: IToken[], next: number): number {
  for (;;) {
    const adj = skipW(tokens, next);
    if (tokens[adj] && tokenIs(tokens[adj]!, GPlain)) next = skipHosted(tokens, adj + 1);
    else if (tokens[next]?.tokenType === HostedJoinG) next += 1;
    else return next;
  }
}

/** The landmark a tag later on names ({@link namedLandmark}), by whether a list fills its slot. */
function taggedLandmarkTypeAt(tokens: IToken[], at: number): TokenType | undefined {
  const token = tokens[at]!;
  if (!tokenIs(token, HostedB)) return undefined;
  for (let tag = at + 1; tokens[tag] && tokenIs(tokens[tag]!, HostedB, HostedTag, Amount, JoinB, B, WritingSpanB, G, HostedJoinG, W); tag += 1) {
    if (tokens[tag]!.tokenType === HostedTag && namedLandmark(tokens.slice(0, tag)) === at) return token.tokenType === HostedBJoined ? HostedBJoinedTagged : HostedBTagged;
  }
  return undefined;
}

/** A hosted list right before a plain adjective that no `/ɡ/` join closes into a list of its own ({@link HostedBShared}). */
function hostedSharedTypeAt(tokens: IToken[], at: number): TokenType | undefined {
  if (tokens[at]!.tokenType !== HostedBJoined) return undefined;
  const adj = tokens[skipW(tokens, skipHosted(tokens, at))];
  return adj && tokenIs(adj, GAdj) ? HostedBShared : undefined;
}

/** Past the later items of a list that fills a hosted `/b/`, each with what describes and names it, from `next` to its join. */
function skipHostedItems(tokens: IToken[], next: number): number {
  next = skipItemTail(tokens, next);
  while (isBItemToken(tokens[next])) next = skipItemTail(tokens, next + 1);
  return next;
}

/** Past the adjectives on one item of such a list and the tag that names the item, from `next`. */
function skipItemTail(tokens: IToken[], next: number): number {
  next = skipItemAdjs(tokens, next);
  return isItemTag(tokens[next]) ? next + 1 : next;
}

/** A plain `/b/` tag, which names the item before it (tag-pronouns.md#naming-with-a-tag); a `bl-` one is an item. */
function isItemTag(token: IToken | undefined): boolean {
  return !!token && tokenIs(token, TagB, HostedTag) && !(token.payload as LexWord | undefined)?.bl;
}

/** A plain `/b/` tag **-l**, which names a lone landmark or a hosted list's group; one on **-n** there recalls a pseudonym, as **-r** recalls a tag. */
function isLandmarkTag(token: IToken): boolean {
  return isItemTag(token) && (token.payload as LexWord | undefined)?.ending === ENDING.concrete;
}

/**
 * The landmark whose phrase ends right before a tag, or -1: the outermost one, with its amount, its plain adjectives and
 * the joins that close them, as a tag after a noun and its adjectives names that noun, not a landmark in them
 * (`hewem blodozel gorel blogozel bwol`: the dog). None in a `/b/` phrase or a hook's landmark, whose own tag it is (`al blohahal gorel blodozel bwal`: the house),
 * nor after a verb's or a hooked join's `bl-` word, nor inside a hosted list, where a tag names an item.
 */
function namedLandmark(before: IToken[]): number {
  if (hostedListStart(before, before.length - 1) >= 0) return -1;
  let landmark = -1;
  let described = false;
  for (let i = before.length - 1; before[i]; ) {
    while (before[i]?.tokenType === HostedJoinG) i -= 1;
    let slot = before[i]?.tokenType === Amount ? i - 1 : i;
    if (before[slot]?.tokenType === JoinB) slot = hostedListStart(before, slot - 1);
    const hosted = !!before[slot] && tokenIs(before[slot]!, HostedB);
    const host = before[hosted ? slot - 1 : i];
    if (!host || (hosted && !tokenIs(host, G, H, HScale, HZone))) return landmark;
    // A number takes no adjective: the ones after it describe the host's own noun.
    if (hosted && !(described && tokenIs(before[slot]!, HostedBNumber))) landmark = slot;
    if (!tokenIs(host, GPlain)) return !hosted && tokenIs(host, B, OdoB, WritingSpanB, JoinB) ? -1 : landmark;
    described = true;
    i = skipWPairsBack(before, (hosted ? slot - 1 : i) - 1);
  }
  return landmark;
}

/**
 * Whether a `/ɡ/` join closes the adjectives of the landmark before it into one list ({@link HostedJoinG}), as it does after
 * a hook: the lone landmark of an `/h/` or `/th/` word, with at least one adjective. A `/ɡ/` relation word stands in a row
 * of adjectives itself, which the join closes, and a list, a number or a join word there takes no list of adjectives.
 */
function closesLandmarkAdjs(token: IToken, before: IToken[]): boolean {
  if (token.tokenType !== JoinG) return false;
  const at = namedLandmark(before);
  const landmark = before[at];
  if (landmark?.tokenType !== HostedBNoun || (landmark.payload as LexWord | undefined)?.family.kind === "joinMarker") return false;
  return tokenIs(before[at - 1]!, H, HScale, HZone) && before.slice(at + 1).some((word) => tokenIs(word, GPlain));
}

/** The index of the last token at or before `i` that no `/w/` run holds, an as-of or likeness word's `/b/` with it (the reverse of {@link skipW}). */
function skipWPairsBack(tokens: IToken[], i: number): number {
  for (;;) {
    const pair = tokens[i]?.tokenType === B && !!tokens[i - 1] && tokenIs(tokens[i - 1]!, WAsOf, WLikeness);
    if (!pair && !(tokens[i] && tokenIs(tokens[i]!, W))) return i;
    i -= pair ? 2 : 1;
  }
}

/** A `bl-` tag that is not right after a hook. */
function isBlTagAt(tokens: IToken[], at: number): boolean {
  const token = tokens[at]!;
  return token.tokenType === TagB && !!(token.payload as LexWord | undefined)?.bl && !(tokens[at - 1] && tokenIs(tokens[at - 1]!, Hook));
}

/** Past the adjectives on one item of such a list, each with the `/w/` words that grade it, from `next`. */
function skipItemAdjs(tokens: IToken[], next: number): number {
  for (;;) {
    const adj = skipW(tokens, next);
    if (!tokens[adj] || !isItemAdj(tokens[adj]!)) return next;
    next = adj + 1;
  }
}

/** The constructions of an `x` word whose form names a relation or a role, so the word has a `/b/` of its own. */
const RELATION_X: ReadonlySet<XFamily> = new Set(["role", "pointer", "lateral", "holder", "sake"]);

/**
 * A plain adjective that may stay on its item in a list that fills a hosted `/b/`: one whose form names no relation.
 * An overlay (`gewem`), a join relation (`gan`), a number or a role word always takes the `bl-` word after it. An ordinary root
 * never shows whether it names a relation (clause.md#role-letters), so the list's join decides ({@link joinClosesAhead}).
 */
function isItemAdj(token: IToken): boolean {
  if (token.tokenType === GOnItem) return true;
  const word = token.payload as LexWord | undefined;
  if (!tokenIs(token, GPlain) || !word?.family || word.overlay) return false;
  return word.family.kind === "content" || (word.family.kind === "x" && !RELATION_X.has(word.family.xFamily));
}

/** Past a run of `/w/` words, each as-of or likeness one with its `/b/`, from `next`. */
function skipW(tokens: IToken[], next: number): number {
  while (tokens[next] && tokenIs(tokens[next]!, W)) {
    const asOf = tokenIs(tokens[next]!, WAsOf, WLikeness);
    next += 1;
    if (asOf && tokens[next]?.tokenType === B) next += 1;
  }
  return next;
}

/**
 * An `/h/` or `/th/` word by its run ({@link HList}): the adverbs after it, each with its hosted `/b/`, the plain
 * adjectives that describe that `/b/` with their joins, and the `/w/` words before it, up to the first word that is none of these. An
 * `/h/` join there closes the run as a list.
 */
function hListTypeAt(tokens: IToken[], at: number): TokenType | undefined {
  const token = tokens[at]!;
  if (token.tokenType !== HPlain && token.tokenType !== HTh) return undefined;
  let next = at;
  while (true) {
    // A noun `/b/` or a list takes the plain adjectives after it, each with its own hosted `/b/` (longer-chains.md#complex-chaining).
    const landmark = !!tokens[next + 1] && tokenIs(tokens[next + 1]!, HostedBNoun, HostedBJoined);
    next = skipHosted(tokens, next + 1);
    if (landmark) next = skipLandmarkAdjs(tokens, next);
    const head = skipW(tokens, next);
    if (tokens[head] && (tokens[head]!.tokenType === HPlain || tokens[head]!.tokenType === HTh)) {
      next = head;
      continue;
    }
    const list = !!tokens[head] && tokenIs(tokens[head]!, JoinH);
    if (token.tokenType === HTh) return list ? HThList : HThLone;
    return list ? HPlainList : HPlainLone;
  }
}

/**
 * A plain adjective by its run ({@link GAdj}): the adjectives after it, each with its hosted `/b/` (and the list that
 * fills it, and its amount) and the `/w/` words before it, up to the first word that is none of these. A `/ɡ/` join
 * there closes the run as a list, and `wazem` right before that join makes it a respectively list.
 */
function gListTypeAt(tokens: IToken[], at: number): TokenType | undefined {
  if (!tokenIs(tokens[at]!, GPlain)) return undefined;
  let next = at;
  while (true) {
    next = skipHosted(tokens, next + 1);
    const head = skipW(tokens, next);
    if (tokens[head] && tokenIs(tokens[head]!, GPlain)) {
      next = head;
      continue;
    }
    if (!tokens[head] || !tokenIs(tokens[head]!, JoinG, HostedJoinG)) return GAdj;
    return head > next && tokenIs(tokens[head - 1]!, WPairing) ? GInRespList : GInList;
  }
}

/** Past a noun's plain adjectives (each with its hosted `/b/`) and the tag that names it, from `next`. */
function skipNpTail(tokens: IToken[], next: number, level: NpLevel): number {
  for (let adj = skipW(tokens, next); tokens[adj] && tokenIs(tokens[adj]!, GPlain); adj = skipW(tokens, next)) next = skipHosted(tokens, adj + 1);
  return tokens[next]?.tokenType === NP_HEAD[level].tag ? next + 1 : next;
}

/** Past one noun package of a slot from `next` (a `gl-` adjective, the head, what describes it), or `undefined`. */
function skipNpPackage(tokens: IToken[], next: number, level: NpLevel): number | undefined {
  const gl = skipW(tokens, next);
  if (tokens[gl]?.tokenType === GL_OF_SLOT[level]) {
    next = skipHosted(tokens, gl + 1);
    for (let adj = skipW(tokens, next); tokens[adj] && tokenIs(tokens[adj]!, GPlain); adj = skipW(tokens, next)) next = skipHosted(tokens, adj + 1);
  }
  const { noun, standIn, span } = NP_HEAD[level];
  if (!tokens[next] || !tokenIs(tokens[next]!, noun, standIn, span)) return undefined;
  return skipNpTail(tokens, next + 1, level);
}

const GL_OF_SLOT = { [ROLE.subject]: GGlBefore.Z, [ROLE.object]: GGlBefore.D, [ROLE.extraNoun]: GGlBefore.B } as const;

/**
 * A noun-phrase stand-in is an item of a list when the items after it reach that list's item hook, bar, or join
 * ({@link OdoZList}): `zarl zodogal zam` is one list. Any other keeps its type ({@link OdoZ}) and ends its phrase.
 */
function odoTypeAt(tokens: IToken[], at: number): TokenType | undefined {
  const token = tokens[at]!;
  const level = NP_SLOTS.find((slot) => token.tokenType === NP_HEAD[slot].standIn);
  if (!level) return undefined;
  let next = skipNpTail(tokens, at + 1, level);
  for (let after = skipNpPackage(tokens, next, level); after !== undefined; after = skipNpPackage(tokens, next, level)) next = after;
  const head = tokens[skipW(tokens, next)];
  const list = tokens[next]?.tokenType === ItemHook || (!!head && tokenIs(head, NP_JOIN[level], Bar));
  return list ? NP_HEAD[level].standInList : undefined;
}

/**
 * A named stand-in on a noun letter (`zarn`, `darn`, `baorn`) with a sentence right after its phrase: that sentence is
 * its content, so the word takes its slot's stand-in type and ends the main clause as `darl` does
 * (stand-in-roles.md#speech-act-verbs). The sentence starts at its subject, or at its verb when the content type needs
 * no subject (`dorn vehohel`). In a list, as a hosted `/b/`, or with anything else after it, the word is a plain noun.
 */
function namedStandInTypeAt(tokens: IToken[], at: number): TokenType | undefined {
  const token = tokens[at]!;
  const word = token.payload as LexWord | undefined;
  const level = NP_SLOTS.find((slot) => token.tokenType === NP_HEAD[slot].noun);
  if (!level || !word?.family || word.bl || !isNamedNounStandIn(word)) return undefined;
  const next = skipNpTail(tokens, at + 1, level);
  const subject = skipNpPackage(tokens, next, ROLE.subject) !== undefined;
  if (!subject && !(tokens[next] && tokenIs(tokens[next]!, V) && allowsImpliedSubject(word))) return undefined;
  let end = next;
  for (let after = skipNpPackage(tokens, end, level); after !== undefined; after = skipNpPackage(tokens, end, level)) end = after;
  const head = tokens[skipW(tokens, end)];
  const list = tokens[end]?.tokenType === ItemHook || (!!head && tokenIs(head, NP_JOIN[level], Bar));
  return list ? undefined : NP_HEAD[level].standIn;
}

/** The words that end the clause a word stands in: nothing past one of them is that clause's. */
const CLAUSE_END = [Period, JoinX, IslandEdge, Force, Polar, Vocative, Interjection, Linker];

/**
 * A named stand-in on `/v/` (`varn`, `vaorn`) with a sentence after it: that sentence is its content, so the verb
 * takes the stand-in type and ends the main clause as `darl` does, and the sentence starts right after it, on any word
 * (stand-in-roles.md#speech-act-verbs). A sentence follows when a subject comes right after the verb, or a verb comes
 * later in the clause, before any other stand-in (`zazozon varn darl zalazun vehohel.`: the sentence is `darl`'s). On a verb list the word is one of the list's verbs: a verb or a `/v/` join stands before it, or
 * a `/v/` join closes the verbs from it on. With no sentence after it, the words after it are its own
 * (`zazozon vaorn darth.`).
 */
function verbStandInTypeAt(token: IToken, before: IToken[], after: IToken[]): TokenType | undefined {
  const word = token.payload as LexWord | undefined;
  if (token.tokenType !== VPlain || word?.reading !== "standInNamed" || isVerbListAt(before)) return undefined;
  // The verbs from this one on, each past its item words, then the join that would close them as a list.
  let next = 0;
  for (;;) {
    while (after[next] && tokenIs(after[next]!, ...VP_ITEM_MATERIAL)) next += 1;
    if (!after[next] || !tokenIs(after[next]!, V)) break;
    next += 1;
  }
  if (after[next] && tokenIs(after[next]!, JoinV)) return undefined;
  const upTo = (ends: TokenType[]): IToken[] => {
    const end = after.findIndex((other) => tokenIs(other, ...ends));
    return end < 0 ? after : after.slice(0, end);
  };
  if (skipNpPackage(upTo(CLAUSE_END), 0, ROLE.subject) !== undefined || describesSubjectAhead(after)) return VStandIn;
  // A stand-in ends the verb's clause, so a verb past one belongs to that stand-in's sentence.
  return upTo([...CLAUSE_END, Odo, HostedOdo, LateOdo]).some((other) => tokenIs(other, V)) ? VStandIn : undefined;
}

/**
 * Whether the words start with a `/ɡ/` word that describes a whole sentence under `zarl` (`gamahum zarl zazozon vowurol`,
 * stand-in-roles.md#subject-clause): adjectives, each with its hosted `/b/` and the words that grade it, among `/h/` and
 * `/th/` words, and then a subject stand-in.
 */
function describesSubjectAhead(words: IToken[]): boolean {
  let next = 0;
  while (words[next] && tokenIs(words[next]!, W, GPlain, JoinG, H, HostedB, Amount)) next += 1;
  return !!words[next] && tokenIs(words[next]!, OdoZ) && words.slice(0, next).some((word) => tokenIs(word, GPlain, JoinG));
}

/** The word a `gl-` adjective leans on, by token type ({@link GGlBefore}). */
const GL_TARGET_HEADS: [GlTarget, TokenType[]][] = [
  ["Z", [Z, OdoZ, WritingSpanZ]],
  ["D", [D, OdoD, WritingSpanD]],
  ["B", [B, OdoB, WritingSpanB]],
  ["Turn", [Vocative, Interjection]],
  ["Citation", [Citation]],
  ["Linker", [Linker]],
];

/**
 * A `gl-` adjective leans on the word after it (left-bound-adjectives.md#left-bound-adjectives), past its own hosted `/b/` (with the
 * list that fills it and its amount), the plain adjectives that describe that `/b/` (`glugol bazawan gugol zodogal`) and the
 * `gl-` adjectives after it, which lean on the same word (`glonumul glelazem zodozel`).
 */
function glTypeAt(tokens: IToken[], at: number): TokenType | undefined {
  if (!tokenIs(tokens[at]!, GGl)) return undefined;
  let next = at + 1;
  while (tokens[next] && tokenIs(tokens[next]!, W, GPlain, GGl, HostedB, Amount)) {
    next = tokenIs(tokens[next]!, HostedBJoined, HostedBTagged, HostedBJoinedTagged) ? skipHosted(tokens, next) : next + 1;
  }
  const head = tokens[next];
  const target = (head && GL_TARGET_HEADS.find(([, types]) => tokenIs(head, ...types))?.[0]) ?? "Other";
  return GGlBefore[target];
}

/** The head each `/w/` target names: the word right after the `/w/` run. */
const W_TARGET_HEADS: [WTarget, TokenType[]][] = [
  ["Turn", [Vocative, Interjection]],
  ["HookPlain", [HookPlain]],
  ["HookHosting", [HookHosting]],
  ["JoinZ", [JoinZ]],
  ["JoinD", [JoinD]],
  ["JoinB", [JoinB]],
  ["JoinV", [JoinV]],
  ["JoinG", [JoinG]],
  ["HList", [HList]],
  ["HLone", [HLone]],
  ["Bar", [Bar]],
  ["HScale", [HScale]],
  ["GAdj", [GAdj]],
  ["GInList", [GInList]],
  ["GInRespList", [GInRespList]],
  ["GOnItem", [GOnItem]],
  ["GlZ", [GGlBefore.Z]],
  ["GlD", [GGlBefore.D]],
  ["GlB", [GGlBefore.B]],
  ["GlTurn", [GGlBefore.Turn]],
  ["GlCitation", [GGlBefore.Citation]],
];

/**
 * A `/w/` word that grades the restrictor right after it (`restrictor.degree`, very-and-slightly.md#grading-a-quality):
 * a degree word, or a special number (`wruwul`, special-values.md#special-number-as-verb-and-adverb). Any other `/w/` word
 * there is an occasion word of a `/w/` restrictor.
 */
export function gradesRestrictor(word: LexWord, inventory: FormInventory): boolean {
  return word.pos === ROLE.nextDescriber && (word.family.kind === "number" || degreeJob(word, inventory) !== undefined);
}

/**
 * A `/w/` word on a lexicon root that an `/h/` restrictor does not host: an occasion word, which goes before a `/w/`
 * restrictor only (restrictors.md#on-the-following-adjective-w). A degree word grades the restrictor, a special number
 * (`wruwul`) is no lexicon root, and the unpicked marker leaves open the ending of a hooked join (`wohevem hexam`).
 */
function isOccasionBeforeH(token: IToken, head: IToken, inventory: FormInventory): boolean {
  const word = token.payload as LexWord | undefined;
  const restrictor = head.payload as LexWord | undefined;
  if (restrictor?.pos !== ROLE.adverb || restrictor.reading !== "restrictor") return false;
  return tokenIs(token, W) && word?.family.kind === "content" && word.overlay?.kind !== "unpicked" && degreeJob(word, inventory) === undefined;
}

/**
 * A `/w/` word grades the word after its run (past an as-of or likeness pair's `/b/`), so its type names that word ({@link WLeaf}):
 * the grammar then knows at the first `/w/` which word the run belongs to. A `/w/` occasion word before an `/h/` restrictor
 * names no host ({@link isOccasionBeforeH}).
 */
function wTypeAt(tokens: IToken[], at: number, inventory: FormInventory): TokenType | undefined {
  const token = tokens[at]!;
  if (!tokenIs(token, W)) return undefined;
  let next = at;
  while (tokens[next] && tokenIs(tokens[next]!, W)) {
    const asOf = tokenIs(tokens[next]!, WAsOf, WLikeness);
    next += 1;
    if (asOf && tokens[next]?.tokenType === B) next += 1;
  }
  const head = tokens[next];
  // The run names no host when a word of it from here on is an occasion word before an `/h/` restrictor.
  const hosted = head && !tokens.slice(at, next).some((word) => isOccasionBeforeH(word, head, inventory)) ? head : undefined;
  const target = (hosted && W_TARGET_HEADS.find(([, types]) => tokenIs(hosted, ...types))?.[0]) ?? "Other";
  const kind = tokenIs(token, WAsOf) ? "AsOf" : tokenIs(token, WLikeness) ? "Likeness" : tokenIs(token, WPairing) ? "Pairing" : "Plain";
  return WLeaf[kind][target];
}

/** A fill-ask blank of a noun or verb: a `/z/`, `/d/` or `/v/` join word on **-r** (questions.md#fill-ask). */
const PAIR_BLANKS = [JoinZ, JoinD, JoinV];

/** A same-role word right before a blank ({@link SameRolePair}): `abam zar`. */
function isSameRolePairAt(tokens: IToken[], at: number): boolean {
  const word = tokens[at]?.payload as LexWord | undefined;
  if (word?.reading !== "sameRole" || !tokenIs(tokens[at]!, HookPlain)) return false;
  const next = tokens[at + 1];
  const blank = next?.payload as LexWord | undefined;
  return !!next && tokenIs(next, ...PAIR_BLANKS) && blank?.ending === ENDING.resume;
}

/**
 * A hook and its `/b/` right before a noun list's join word, or before its bar, after a noun of that slot and what
 * describes it: the hook belongs to that last item (list-structure.md#a-word-for-the-whole-list), not to the clause.
 */
function isItemHookAt(tokens: IToken[], at: number): boolean {
  if (!tokenIs(tokens[at]!, Hook) || tokens[at + 1]?.tokenType !== B) return false;
  let item = at - 1;
  while (item >= 0 && tokenIs(tokens[item]!, GPlain, HostedB, HostedTag, Amount, W)) item -= 1;
  const head = tokens[item];
  const level = head && NP_SLOTS.find((slot) => tokenIs(head, ...Object.values(NP_HEAD[slot])));
  if (!level || tokenIs(tokens[at - 1]!, W)) return false;
  let next = at + 2;
  while (tokens[next] && tokenIs(tokens[next]!, W)) next += 1;
  return !!tokens[next] && tokenIs(tokens[next]!, NP_JOIN[level], Bar);
}

/** Whether an `/h/` or `/th/` word says nothing without a `/b/` of its own: a clause hinge, a likeness, a hooked join. */
function needsLandmark(host: IToken): boolean {
  const word = host.payload as LexWord | undefined;
  return word?.overlay?.kind === "clause_hinge" || word?.overlay?.kind === "likeness" || !!(word && joinHook(word));
}

function hostedType(token: IToken, before: IToken[], after: IToken[], inventory: FormInventory): TokenType | undefined {
  if (tokenIs(token, Hook)) return hostsAhead(token, after, inventory) ? HookHosting : undefined;
  const host = before.at(-1);
  if (!host) return undefined;
  if (tokenIs(token, G) && isItemAdj(token) && hostedListStart(before, before.length - 1) >= 0 && hostedListCloses(after, 0)) return GOnItem;
  if (isItemTag(token) && !isItemTag(host) && hostedListStart(before, before.length - 1) >= 0) return HostedTag;
  if (isLandmarkTag(token) && namedLandmark(before) >= 0) return HostedTag;
  if (closesLandmarkAdjs(token, before)) return HostedJoinG;
  // The word after an item's adjective is the list's next item, or a number that nothing here counts.
  if (host.tokenType === GOnItem || (tokenIs(host, GPlain) && isHookListItem(token, before, after))) return undefined;
  if (isStanceWord(token) && isZoneHook(host)) return HZone;
  if (host.tokenType === HZone && isHolderWord(host) && isIntentionStance(token)) return HZoneHeld;
  if (tokenIs(token, H) && isRankNounJoin(before[skipWBack(before, before.length - 1)], inventory)) return HScale;
  if (tokenIs(token, B) && isRankNounJoin(host, inventory) && scaleNumberAhead(token)) return BScale;
  const locked = !!(token.payload as LexWord | undefined)?.bl;
  // A hooked join's landmark: one `bl-` word, never a list (hooked-joins.md#hooked-joins). An `/h/` one hosts as any `/h/` word.
  // The `bl-` word is a noun, a join blank or a span (spans.md#pos: `gorel bl@<Sam>`), here and after a host below.
  if (locked && tokenIs(token, B, JoinB, WritingSpanB) && isHookedNounJoin(host)) {
    return (token.payload as LexWord | undefined)?.family.kind === "number" ? HostedBNumber : HostedBNoun;
  }
  // A `bl-` join blank (`hewom blar`, `thebam blar`) completes its host like a `bl-` noun.
  if (locked && tokenIs(token, B, JoinB, WritingSpanB) && (tokenIs(host, H, G, Amount, Factor, HScale, HZone) || isScopeThoVerb(host))) {
    if (!isScopeThoVerb(host) && joinClosesAhead(after)) return HostedBJoined;
    return (token.payload as LexWord | undefined)?.family.kind === "number" ? HostedBNumber : HostedBNoun;
  }
  // A plain stand-in right after a word that is no sentence part without its `/b/` is still read as hosted, so
  // `standInHost` names the slip (`thahum darl`, `thezem barl`, `hewem darl`): that word's stand-in is `blarl`
  // (dependents.md#hinges). After any other `/h/` or `/th/` word the stand-in is the clause's own (`hadurom darl`,
  // dependents.md#dependent-clauses).
  if (tokenIs(token, Odo) && tokenIs(host, H, Factor, HScale, HZone) && (locked || needsLandmark(host))) return HostedOdo;
  if (host.tokenType === HostedOdo && tokenIs(token, G) && (token.payload as LexWord | undefined)?.overlay?.kind === "unpicked") return HostedOdoMark;
  if (locked && token.tokenType === OdoB && isLateOdoAt(before)) return LateOdo;
  if (isAmountAt(token, before, inventory)) return Amount;
  if (isFactorAt(token, before)) return Factor;
  return undefined;
}

/**
 * The words a verb list's item may hold before its verb (verb-and-stance-joins.md#vp-clause-forms): its `/d/`, `/b/` and
 * `/h/` phrases and lists, with what describes them. A shared adverb after a `/v/` join is crossed too. A stand-in is
 * not: it ends the main clause, so a verb after it starts the next sentence (dependents.md#dependent-clauses), and
 * neither is a speech-act verb that holds its sentence ({@link VStandIn}).
 */
const VP_ITEM_MATERIAL = [
  D, B, WritingSpanD, WritingSpanB, TagD, TagB, HostedTag, JoinD, JoinB, ItemHook, HookHosting, Bar, HScale, BScale, Factor,
  H, JoinH, HostedB, Amount, G, HostedJoinG, W,
];

/**
 * A verb or a `/v/` join before this point, past only item material: a verb here goes on that list. The grammar reads
 * this by place; enforce asks it to find a list that does not close.
 */
export function isVerbListAt(before: IToken[]): boolean {
  let i = before.length - 1;
  while (before[i] && tokenIs(before[i]!, ...VP_ITEM_MATERIAL)) i -= 1;
  // A verb blank in a same-role pair (`abam var`) is a unit of its own, not a list's join.
  if (before[i - 1]?.tokenType === SameRolePair) return false;
  return !!before[i] && before[i]!.tokenType !== VStandIn && tokenIs(before[i]!, V, JoinV);
}

/** A verb or `/v/` join with another verb after it, past only item material, is `…More` ({@link VPlainMore}). */
function verbTypeAt(tokens: IToken[], at: number): TokenType | undefined {
  const token = tokens[at]!;
  if (!tokenIs(token, V, JoinV) || token.tokenType === VStandIn) return undefined;
  let next = at + 1;
  while (tokens[next] && tokenIs(tokens[next]!, ...VP_ITEM_MATERIAL)) next += 1;
  const more = !!tokens[next] && tokenIs(tokens[next]!, V);
  if (tokenIs(token, JoinV)) return more ? JoinVMore : JoinVEnd;
  return more ? VPlainMore : VPlainEnd;
}

/**
 * A `/b/` word right after the hook (an extra noun, hooks.md#extra-noun), as the row `token.hookHosting` states it, or
 * the stance `uom` holds as its zone (no row: the zone row `sentence.hookUnit.zone` reads the stance by a predicate).
 */
function hostsAhead(hook: IToken, after: IToken[], inventory: FormInventory): boolean {
  const next = after[0];
  if (!next) return false;
  const payload = next.payload as TokenPayload | undefined;
  if (partnerHolds("token.hookHosting", hook.payload as LexWord, payload && isLexWordPayload(payload) ? payload : undefined, { inventory })) return true;
  return isZoneHook(hook) && isStanceWord(next);
}

/** Whether a token is a `bl-` word that may be a list's item. */
function isBlItem(token: IToken | undefined): boolean {
  return isBItemToken(token) && !!(token!.payload as LexWord | undefined)?.bl;
}

/**
 * A list that takes the hosted `/b/` before it as its first item (joins.md#right-close): shown by a second `bl-` word
 * right after it, or by `/b/` words and then a `/b/` join. A written span is such a word ({@link isBItemToken}).
 * An adjective on that first item leaves it a list when one `bl-` word stands between the adjective and the join
 * (`bledavol gelazem blezahol bal`), since that word as the adjective's own `/b/` would leave the join one item. With two or
 * more there, they are the adjective's own list (`blodozel gegunum blazozon blahelan bal`). A tag names the item before it
 * and is none itself, so the list goes on past it.
 */
function joinClosesAhead(after: IToken[]): boolean {
  if (isBlItem(after[0])) return true;
  if (isItemTag(after[0])) return hostedListCloses(after, 0);
  let i = 0;
  while (isBItemToken(after[i])) i += isItemTag(after[i + 1]) ? 2 : 1;
  if (after[i]?.tokenType === JoinB) return true;
  const second = skipItemAdjs(after, 0);
  if (second > 0 && isItemTag(after[second])) return hostedListCloses(after, second);
  return second > 0 && isBlItem(after[second]) && after[skipItemTail(after, second + 1)]?.tokenType === JoinB;
}

/** Whether `/b/` items, each with its own adjectives, and then a `/b/` join start at `from`. */
export function hostedListCloses(tokens: IToken[], from: number): boolean {
  return tokens[skipHostedItems(tokens, from)]?.tokenType === JoinB;
}

/**
 * What keeps the `bl-` words from `from` on from closing as a hosted list, though a `/b/` join follows: a `/w/` word
 * right before the join (`blogozel wubam blal`), or, after a later item, a `/ɡ/` word that takes the `bl-` words after
 * it and the join for itself (`blurahal gwezeduyol bal`, {@link isItemAdj}). `at` is that word; none for other tokens.
 */
export function hostedListSlip(tokens: IToken[], from: number): { kind: "joinDetail" | "itemRelation"; at: number } | undefined {
  const stop = skipHostedItems(tokens, from);
  const join = skipW(tokens, stop);
  if (join > stop && tokens[join]?.tokenType === JoinB) return { kind: "joinDetail", at: join - 1 };
  if (!tokens.slice(from, stop).some(isBItemToken) || !tokens[join] || !tokenIs(tokens[join]!, GPlain) || isItemAdj(tokens[join]!)) return undefined;
  const own = skipHosted(tokens, join + 1);
  const closes = tokens[own - 1]?.tokenType === JoinB || tokens[skipHostedItems(tokens, own)]?.tokenType === JoinB;
  return closes ? { kind: "itemRelation", at: join } : undefined;
}

/**
 * Whether a `bl-` word after an adjective is the next item of a hook's landmark list (`al blodozel gelazem blogozel bal`,
 * clause.md#extra-nouns), by the rule of a list that fills a hosted `/b/` ({@link joinClosesAhead}).
 */
function isHookListItem(token: IToken, before: IToken[], after: IToken[]): boolean {
  if (!isBlItem(token) || !hostedListCloses(after, 0)) return false;
  let hook = before.length - 1;
  while (before[hook] && (isBItemToken(before[hook]) || tokenIs(before[hook]!, W, TagB) || isItemAdj(before[hook]!))) hook -= 1;
  return before[hook]?.tokenType === HookHosting && joinClosesAhead([...before.slice(hook + 2), token, ...after]);
}

/** The start of the hosted list whose items (with their adjectives and tags) end at `i`, or -1. */
function hostedListStart(before: IToken[], i: number): number {
  while (before[i] && (isBItemToken(before[i]) || tokenIs(before[i]!, W, GOnItem, HostedTag))) i -= 1;
  return before[i]?.tokenType === HostedBJoined ? i : -1;
}

/**
 * `blarl` that fills a `/th/` host from further right: after a stance join that closes a hinge with no `/b/` yet
 * (verb-and-stance-joins.md#stance-join-before-barl), or after a channel's offset (evidentiality.md#evidence-clause).
 */
function isLateOdoAt(before: IToken[]): boolean {
  let i = before.length - 1;
  if (before[i]?.tokenType === JoinTh) return before[skipWBack(before, i - 1)]?.tokenType === HTh;
  if (before[i]?.tokenType === Amount) i -= 1;
  if (before[i]?.tokenType === JoinB) i = hostedListStart(before, i - 1);
  const offset = before[i];
  // The end mark of the sentence before has a payload with no family.
  const number = (offset?.payload as Partial<LexWord> | undefined)?.family?.kind === "number";
  return !!offset && tokenIs(offset, HostedBNumber, HostedBJoined) && number && !!before[i - 1] && tokenIs(before[i - 1]!, HTh, HZone);
}

/** A cardinal `/ɡ/` right after a hosted `/b/`, or after the join that fills that slot: the measure amount. */
function isAmountAt(token: IToken, before: IToken[], inventory: FormInventory): boolean {
  const family = (token.payload as LexWord | undefined)?.family;
  if (!tokenIs(token, G) || family?.kind !== "number") return false;
  if (isOrdinalMarker(family.stem.marker) || isLabelMarker(family.stem.marker)) return false;
  let i = before.length - 1;
  if (before[i]?.tokenType === JoinB) i = hostedListStart(before, i - 1);
  return !!before[i] && tokenIs(before[i]!, HostedB);
}

/** The index of the last token at or before `i` that is not a `/w/` word. */
function skipWBack(tokens: IToken[], i: number): number {
  while (i >= 0 && tokenIs(tokens[i]!, W)) i -= 1;
  return i;
}

/** A rank, equative or route join of a noun list: the word after it may be its shared scale (list-structure.md#a-word-for-the-whole-list). */
/** A `/z/`, `/d/` or `/b/` hooked join, which hosts its landmark (hooked-joins.md#hooked-joins). */
function isHookedNounJoin(token: IToken): boolean {
  const family = (token.payload as LexWord | undefined)?.family;
  return tokenIs(token, JoinZ, JoinD, JoinB) && family?.kind === "joinMarker" && !!family.hook;
}

function isRankNounJoin(token: IToken | undefined, inventory: FormInventory): boolean {
  const series = token && seriesOfJoin(token);
  return !!token && series !== undefined && tokenIs(token, JoinZ, JoinD, JoinB) && isMemberIn("parser.RANK_SERIES", "parser.JOIN_SERIES", series);
}

/** A signed `/h/` number right after the scale an `oe` join shares (comparatives.md § factor). */
function isFactorAt(token: IToken, before: IToken[]): boolean {
  if (!factorAhead(token) || !before.at(-1) || !tokenIs(before.at(-1)!, G, H, B, HScale, BScale)) return false;
  let i = before.length - 2;
  while (i >= 0 && tokenIs(before[i]!, W)) i -= 1;
  const join = before[i];
  return !!join && tokenIs(join, JoinZ, JoinD, JoinB) && joinSeries(join) === SERIES.equalRank;
}
