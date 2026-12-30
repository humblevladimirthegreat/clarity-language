/**
 * The construction trace of a parse: the set of construction ids a sentence uses, gathered from its CST tokens and
 * rules, its words' own features, its resolve binds, and its readings. Each id names a grammar row in the registry;
 * `parseWithTables` fills `ParseResult.constructions` from these collectors when asked.
 */

import type { CstElement, CstNode, IToken } from "chevrotain";

import type { FormInventory } from "../forms/inventory.js";
import { classifyToTokenType, classifyTokenBranch, HPlain, isLexWordPayload, type TokenPayload } from "./tokens.js";
import { POLAR_GROUP, RESTRICTOR_BLANK_GROUP, RESTRICTOR_GROUP } from "./construction-sets.js";
import { actWord, isDigitless, isScaleStem } from "./series.js";
import { stackKind } from "./enforce-act.js";
import { isGreeting, isIslandItem, isKindReference, isScaleShared, SKIP, visitClause, visitResult, vpUnitLists } from "./ast-walk.js";
import { greetingHead, isAskingAct } from "./scope.js";
import type { ClassifyTables } from "./classify.js";
import { numberMarkerIdentity } from "./resolve.js";
import { isGenerationCount, kinNumber } from "./kin-number.js";
import { sentenceBeforeReply, verblessClaim, verblessKind, type VerblessContext } from "./verbless.js";
import type { BodyClause, Clause, ClauseCoord, Hosted, LexWord, NumberStem, ParseResult, ResolveInfo } from "./types.js";
import { gradesRestrictor } from "./mark-context.js";
import { ENDING, ROLE, SERIES, VOWEL } from "../grammar/jobs.generated.js";
import type { VowelJob } from "../forms/vowel-parts.js";
import { jobsBySeries } from "../forms/series-parts.js";
import { extraNounMembers, hookMemberName, type HookMembers } from "../forms/hook-members.js";
import { isMemberIn } from "../forms/set-jobs.js";
import { invariant } from "../assert.js";
import type { Pos } from "./types.js";

/** `overlay.<job>.<role>` for one lexicon-overlays.csv row: its job and its role's, so a trade of the forms moves no id. */
export function overlayConstructionId(overlay: { job: string; role: string }): string {
  return `overlay.${overlay.job}.${overlay.role}`;
}

function isCstNode(element: CstElement): element is CstNode {
  return "children" in element;
}

/**
 * The seam families a learner writes with a mid-word `x`: the words of `word.family.x`, homed on
 * compounds.md#two-roots-one-word. The others (a role pointer, a sake word, a reach vowel, a lateral, a holder, a role
 * compound) have no `x` at the seam and are taught before that section or apart from it.
 */
const X_SPELLED: ReadonlySet<XFamily["xFamily"]> = new Set<XFamily["xFamily"]>(["compound", "ability", "numeric", "hookPrefix"]);

/** Construction IDs a word carries on its own (`word.*`), independent of its slot. */
export function wordConstructions(word: LexWord): string[] {
  // A closed overlay is its own construction (its home is the overlay row's anchor).
  // A seam word with no mid-word `x` traces its `word.xFamily.*` id alone, in place of `word.family.x`.
  const seam = word.family.kind === "x" ? word.family.xFamily : undefined;
  const spelledX = seam !== undefined && X_SPELLED.has(seam);
  const ids = [
    seam !== undefined && !spelledX ? `word.xFamily.${seam}` : `word.family.${word.family.kind}`,
    word.overlay ? overlayConstructionId(word.overlay) : `word.reading.${word.reading}`,
  ];
  if (spelledX) ids.push(`word.xFamily.${seam}`);
  if (word.ending) ids.push(`word.ending.${word.ending}`);
  if (word.plural && word.pos) ids.push(`word.plural.${word.pos}`);
  if (word.gl) ids.push("word.gl");
  if (word.bl) ids.push("word.bl");
  if (word.family.kind === "joinMarker" && word.family.hook) ids.push("word.hookedJoin");
  if (word.hostOverlay) ids.push(overlayConstructionId(word.hostOverlay));
  // Classify re-reads a fused hook compound as content; the fusion is still its own construction.
  if (word.hookCompound) ids.push("word.family.hookCompound");
  ids.push(...featureConstructions(word));
  return ids;
}

/** Digitless-exponent class: which lesson a shorthand like `e`, `0e`, `e3`, `1e` belongs to. */
function digitlessExpClass(stem: NumberStem, exp: string): string {
  const negative = stem.marker === "-";
  if (exp.includes("-e-") || (negative && exp === "e-")) return "shortfall";
  if (/^[+±-]?0e/.test(exp)) return "zero";
  if (/^e-?\d/.test(exp)) return "bareOom";
  if (/^[\d.]+e/.test(exp)) return "hyperbole";
  return "landmark";
}

/** `number.*` features of one stem (numbers.md lessons). */
function numberFeatures(stem: NumberStem): string[] {
  const ids = [`number.marker.${numberMarkerIdentity(stem.marker)}`];
  if (isDigitless(stem)) ids.push("number.digitless");
  if (stem.groups.length > 1) ids.push("number.groups");
  if (stem.calendarOrdinal) ids.push("number.calendar");
  if (stem.digitlessExp) ids.push(`number.exp.${digitlessExpClass(stem, stem.digitlessExp)}`);
  // A lone mantissa-`0` group with exponent digits (`+0e2`, `-0e-1`) is zero × exponent too.
  const only = stem.groups.length === 1 ? stem.groups[0]! : undefined;
  if (only?.mantissa === "0" && only.exponentDigits) ids.push("number.exp.zero");
  for (const group of stem.groups) {
    if (group.exponentDigits) ids.push("number.exponent");
    if (group.decimal) ids.push("number.decimal");
    if (group.percent) ids.push("number.percent");
    if (group.code !== undefined) ids.push("number.code");
  }
  return ids;
}

const NUMBER_POS = new Set<Pos>([ROLE.verb, ROLE.adverb, ROLE.stance, ROLE.act, ROLE.joiner]);

type Family = LexWord["family"];
type XFamily = Extract<Family, { kind: "x" }>;

/** A sake word's stance vowel, its horizon ending and an emotion horizon. */
function sakeFeatures(word: LexWord, family: XFamily, ids: string[]): void {
  if (!family.stanceVowel) return;
  ids.push(`sake.stance.${family.stanceVowel}`);
  const horizon = family.horizon ?? word.ending;
  if (horizon === ENDING.concrete || horizon === ENDING.abstract || horizon === ENDING.resume) ids.push(`sake.ending.${family.stanceVowel}.${horizon}`);
  if (family.horizon) ids.push("sake.emotion");
}

/** A role compound's reach, part, ability, instance and acting-as. */
function roleFeatures(word: LexWord, family: XFamily, ids: string[]): void {
  if (family.reachVowel) ids.push(`role.scope.${family.reachVowel}`);
  if (family.part) ids.push(`role.part.${family.part}`);
  if (family.stanceVowel) ids.push("role.ability");
  if (word.ending === ENDING.resume) ids.push("role.instance");
  if (word.pos === ROLE.adverb) ids.push("role.actingAs");
}

/** A role pointer's reach, part, vowel and ending. */
function pointerFeatures(word: LexWord, family: XFamily, ids: string[]): void {
  if (family.reachVowel === VOWEL.close) ids.push(`pointer.scope.${VOWEL.close}`);
  if (family.part) ids.push(`pointer.part.${family.part}`);
  if (family.pointerVowel) ids.push(`pointer.vowel.${family.pointerVowel}`);
  if (word.ending === ENDING.concrete) ids.push("pointer.new");
  if (word.ending === ENDING.abstract) ids.push("pointer.share");
}

/** Features of a mid-word `x` family, by its `xFamily`. */
function xFeatures(word: LexWord, family: XFamily): string[] {
  const ids: string[] = [];
  if (family.numberStem) ids.push(...numberFeatures(family.numberStem));
  if (family.xFamily === "sake") sakeFeatures(word, family, ids);
  if (family.xFamily === "scope" && family.stanceVowel) ids.push(`scope.vowel.${family.stanceVowel}`);
  if (family.xFamily === "role") roleFeatures(word, family, ids);
  // A hook prefix teaches its hook, and any label reach after the stem (hook-compounds.md#hook-prefixes).
  if (family.xFamily === "hookPrefix") {
    if (family.hook) ids.push(`hook.${hookMemberName(extraNounMembers(family.hook))}`);
    if (family.reachVowel) ids.push(`scope.vowel.${family.reachVowel}`);
  }
  if (family.xFamily === "pointer") pointerFeatures(word, family, ids);
  return ids;
}

/** The stand-in job of each one-vowel series, for the `standIn.*` ids (`standIn.that`). */
const STAND_IN_JOBS = jobsBySeries("parser.STAND_IN_CONSTRUCTIONS");

/** Features of a join-marker word that is no overlay: stand-in, restrictor, polar, act word or join. */
function joinMarkerFeatures(word: LexWord, family: Extract<Family, { kind: "joinMarker" }>): string[] {
  const { series } = family;
  if (word.reading === "standIn") return [`standIn.${STAND_IN_JOBS.get(series)}`];
  if (word.reading === "standInBack") return [`standInBack.${series}`];
  if (word.reading === "restrictor") {
    // `-r` names no occasion, so its word traces the job of its own section (`har` *sometimes*, not *only when*).
    const blank = word.ending === ENDING.resume ? RESTRICTOR_BLANK_GROUP[series] : undefined;
    return [`restrictor.${blank ?? RESTRICTOR_GROUP[series]}`];
  }
  if (word.pos === ROLE.act) {
    // A polar word's series is one of the six `POLAR_GROUP` names; any other `/y/` join word is a force vowel.
    if (Object.hasOwn(POLAR_GROUP, series)) return [`polar.${POLAR_GROUP[series as keyof typeof POLAR_GROUP]}`];
    return word.ending === ENDING.abstract ? [`force.${series}`, "force.soft"] : [`force.${series}`];
  }
  if (word.reading === "join") return word.plural ? [`join.${series}`, "join.plural"] : [`join.${series}`];
  return [];
}

/** Per-form features of a family whose forms are taught in different sections. */
function featureConstructions(word: LexWord): string[] {
  const { family } = word;
  if (word.hookCompound) return [`hook.${hookMemberName(extraNounMembers(word.hookCompound.hook))}`];
  if (family.kind === "number") {
    const ids = numberFeatures(family.stem);
    if (kinNumber(word)) ids.push("number.kin");
    else if (isGenerationCount(word)) ids.push("number.generation");
    if (family.writingEndingMark) ids.push(`number.writingMark.${family.writingEndingMark}`);
    if (word.pos && NUMBER_POS.has(word.pos)) ids.push(`number.pos.${word.pos}`);
    return ids;
  }
  if (family.kind === "x") return xFeatures(word, family);
  if (family.kind === "writingSpan") {
    const ids = family.marks.map((mark) => `span.mark.${mark}`);
    // A written `<…>` is the opaque / loan fence (spans.md#loans), the same lesson as a nested `<…>` payload.
    if (family.bracket === "<") ids.push("word.family.foreign");
    return ids;
  }
  // A hook's id names its member's job (`hook.add` for `al`, hook-members.ts `hookMemberName`), never its letters.
  if (family.kind === "hook") return [`hook.${hookMemberName(family.members)}`];
  if (family.kind === "hookCompound") return [`hook.${hookMemberName(extraNounMembers(family.hook))}`];
  if (family.kind === "joinMarker" && !word.overlay) return joinMarkerFeatures(word, family);
  return [];
}

function addToken(token: IToken, out: Set<string>): void {
  const payload = token.payload as TokenPayload | undefined;
  if (!payload || !isLexWordPayload(payload)) return;
  out.add(`token.${classifyTokenBranch(payload).branch}`);
  for (const id of wordConstructions(payload)) out.add(id);
}

/**
 * Noun-phrase rules come one per slot. Lists and their parts keep the slot in their trace names (`subjectCoord.subjectCoordPart`),
 * because each slot is taught in its own section; a noun package and a join close are one lesson at every slot.
 */
function traceRuleOf(name: string): string {
  if (/^(subject|object|extraNoun)(Package|Noun|NounTagged|StandIn|StandInTagged|Tag)$/.test(name) || name === "citation") return "npPackage";
  if (/^unit(After[A-Z](Free)?)?(Open|Shared|Bare)?$/.test(name) || /^(hookChain|unitAfterCross|unitNoGlue|unitAfterTurn)$/.test(name)) return "unit";
  if (/^clause(AfterCross|NoGlue|AfterTurn)$/.test(name)) return "clause";
  if (/^hookUnit(Plain|Open|Closed)$/.test(name)) return "hookUnit";
  if (/^clauseItem(AfterCross|NoGlue|AfterTurn)$/.test(name)) return "clauseItem";
  if (/^bodyClause(NoGlue|AfterTurn)$/.test(name)) return "bodyClause";
  if (/^leftEdge(Force|Turn|Other|Tag)$/.test(name)) return "leftEdge";
  if (name === "vpVerb" || name === "vpRun" || /^vpCoordPart/.test(name)) return "vpCoordPart";
  if (/^vpItemUnit/.test(name)) return "vpItemUnit";
  if (/^verbJoinClose(EndClosed|More)$/.test(name)) return "verbJoinClose";
  if (/^gSingle(Open|Closed)$/.test(name) || /^adjectiveCoordPart(Plain|Lead|Join)$/.test(name)) return "adjectiveCoordPart";
  if (/^adjectiveCoord(Plain|Join)?Lead$/.test(name)) return "adjectiveCoord";
  if (/^adjectiveJoinClose(Respectively|Hosted)$/.test(name)) return "adjectiveJoinClose";
  if (/^asOfWPair[A-Z]/.test(name)) return "asOfWPair";
  if (/^likenessWPair[A-Z]/.test(name)) return "likenessWPair";
  if (/^((adjectivePackage|gLone|gShared)(Open|Closed)|gListItem|gRespItem|gOnItem|glPackage(Z|D|B|Turn|Citation))$/.test(name)) return "adjectivePackage";
  if (/^hSingle(Open|Closed)?$/.test(name) || name === "hGrounds") return "adverbCoordPart";
  if (/^hUnit(Open|Closed)$/.test(name) || /^(hStandIn|hScale(Open|Closed)?|zoneUnit(Open|Closed)?|barUnit|fenceBarUnit|barStandIn)$/.test(name)) return "hUnitRule";
  if (/^(sharedAdj(Open|Closed)|sharedScale(Open)?)$/.test(name)) return "sharedAfterJoin";
  if (/^(subject|object|extraNoun)Coord(Part)?(Rest|Free)?(Grounds)?(Open|Closed|Shared|Bare|Tagged)$/.test(name)) return name.replace(/(Rest|Free)?(Grounds)?(Open|Closed|Shared|Bare|Tagged)$/, "");
  if (/^(subject|object|extraNoun)(Run|FloatRun(Open|Closed))$/.test(name)) return name.replace(/(Run|FloatRun(Open|Closed))$/, "CoordPart");
  if (/^(subject|object|extraNoun)JoinClose(Open|Closed|Shared|Bare)$/.test(name)) return "npJoinClose";
  return name;
}

// `traceRuleOf` by rule name: rule names come from the fixed grammar, so the map holds at most those.
const TRACE_RULES = new Map<string, string>();

/** A CST rule's trace name (`traceRuleOf`), memoized: it runs for every node of every traced sentence. */
function traceRule(name: string): string {
  const cached = TRACE_RULES.get(name);
  if (cached !== undefined) return cached;
  const rule = traceRuleOf(name);
  TRACE_RULES.set(name, rule);
  return rule;
}

/**
 * A `gl-` adjective's package: its head word traces as `word.gl` alone, never as the `/ɡ/` adjective
 * `sentence.adjectivePackage.G`, which is the plain one after its noun (clause.md#adjectives-ɡ).
 */
const GL_PACKAGE = /^glPackage(Z|D|B|Turn|Citation)$/;

/** Child keys of a noun list's part that are one lesson at every slot (`npCoordPart.itemHook`). */
const SLOTLESS_PART_KEYS = new Set(["itemHook", "itemHookBound", "groupTag"]);

/**
 * The rules of a word that hosts a `/b/`. A tag on its landmark is one lesson with a tag on a phrase or a list of any slot, and
 * the join of its landmark's adjectives with that of any adjectives.
 */
const HOST_RULES = new Set(["hUnitRule", "adjectivePackage"]);
const HOST_KEY_RULES: Record<string, string> = { tag: "npPackage", groupTag: "npCoordPart", adjectiveJoinClose: "adjectiveCoordPart" };

/** The registry id of a CST child key under a rule. */
function traceId(rule: string, key: string): string {
  const name = traceRule(rule);
  if (HOST_RULES.has(name) && Object.hasOwn(HOST_KEY_RULES, key)) return `sentence.${HOST_KEY_RULES[key]}.${key}`;
  return `sentence.${/^(subject|object|extraNoun)CoordPart$/.test(name) && SLOTLESS_PART_KEYS.has(key) ? "npCoordPart" : name}.${key}`;
}

/** A leading act word is one grammar label for several lessons; its trace name carries the stack (`ForceEcho`, `ForceAnswer`, …). */
const LEAD_FORCE_NAMES = { emphatic: "ForceEcho", rhetorical: "ForceAnswer", quiz: "ForceQuiz", stack: "ForceStack" } as const;

/**
 * A turn word is one grammar rule for two lessons: a call (speech-moves.md#vocative) traces as `turnWord`, and a
 * reaction, the one with an `Interjection` token, as `reaction` (speech-moves.md#interjections-reactions), so what
 * describes a reaction never traces as a call's.
 */
const REACTION = "reaction";

/** The trace name of a rule's node: `reaction` for a turn word that holds a reaction, else the rule's own name. */
function nodeRule(node: CstNode): string {
  return node.name === "turnWord" && node.children["Interjection"] ? REACTION : node.name;
}

/**
 * The ids of a turn word's child key in the grammar: the call's token under `turnWord`, the reaction's token and its
 * `/w/` under `reaction` (a call takes no `/w/`: `turnWordModifier`), and what both take under each.
 */
function turnWordKeys(key: string): string[] {
  if (key === "Vocative") return [traceId("turnWord", key)];
  if (key === "Interjection" || key === "W") return [traceId(REACTION, key)];
  return [traceId("turnWord", key), traceId(REACTION, key)];
}

function tokenWord(token: CstElement | undefined): LexWord | undefined {
  if (!token || isCstNode(token)) return undefined;
  const payload = token.payload as TokenPayload | undefined;
  return payload && isLexWordPayload(payload) ? payload : undefined;
}

function leadForceName(lead: CstElement, force: CstElement | undefined, inventory: FormInventory): string | undefined {
  const kind = stackKind(tokenWord(lead), tokenWord(force), { inventory });
  return kind && LEAD_FORCE_NAMES[kind];
}

/**
 * Rules that only reshape a run for the parser (a right-recursive run of adjectives): their children trace as the rule
 * that holds them, so a run adds no construction of its own.
 */
const TRANSPARENT_RULES = new Set(["clauseRest", "barsGrounds", "trailingAdjRun", "vpTailAfterEndClosed", "vpTailAfterMoreClosed", "vpItemsStart", "vpItemsAfterD", "vpItemsAfterB", "vpItemsAfterH", "vpItemsAfterHook"]);

/** Labels of a rule's right-recursive rest (a run of the rule itself, or a transparent rule): no construction of their own. */
const TRANSPARENT_KEYS = new Set(["leftEdgeRest", "clauseRest"]);

function cstTokens(element: CstElement, out: IToken[] = []): IToken[] {
  if (!isCstNode(element)) out.push(element);
  else for (const children of Object.values(element.children)) for (const child of children) cstTokens(child, out);
  return out;
}

function firstOffset(element: CstElement): number {
  return Math.min(...cstTokens(element).map((token) => token.startOffset));
}

/** The first `hUnitRule` node inside an `/h/` phrase, in word order. */
function firstHUnit(node: CstNode): CstNode | undefined {
  let best: CstNode | undefined;
  const visit = (current: CstNode): void => {
    for (const [key, elements] of Object.entries(current.children)) {
      for (const element of elements) {
        if (!isCstNode(element)) continue;
        if (key === "hUnitRule") {
          if (!best || firstOffset(element) < firstOffset(best)) best = element;
        } else visit(element);
      }
    }
  };
  visit(node);
  return best;
}

/**
 * The plain `/h/` units right after a verb list's last `/v/` join: `scopeVerbItems` makes each the join's SHARED adverb
 * (`joinAdverb` in verb-items.ts), so they trace as the join's shared slot (`verbJoinClose.sharedAfterJoin`,
 * `sharedAfterJoin.hUnitRule`), not as a phrase of their own.
 */
function joinAdverbUnits(root: CstNode): Set<CstNode> {
  const joins = new Set<number>();
  const starts: { unit: CstNode; offset: number }[] = [];
  const tokens = cstTokens(root).sort((a, b) => a.startOffset - b.startOffset);
  const visit = (node: CstNode): void => {
    for (const [key, elements] of Object.entries(node.children)) {
      for (const element of elements) {
        if (!isCstNode(element)) {
          if (key === "JoinV" && traceRule(node.name) === "verbJoinClose") joins.add(element.startOffset);
          continue;
        }
        if (key === "adverbCoord" && traceRule(node.name) === "unit") {
          const unit = firstHUnit(element);
          if (unit && firstOffset(unit) === firstOffset(element)) starts.push({ unit, offset: firstOffset(unit) });
        }
        visit(element);
      }
    }
  };
  visit(root);
  const moved = new Set<CstNode>();
  for (const { unit, offset } of starts) {
    const before = tokens[tokens.findIndex((token) => token.startOffset === offset) - 1];
    const word = tokenWord(unit.children["H"]?.[0]);
    if (before && joins.has(before.startOffset) && word && classifyToTokenType(word) === HPlain) moved.add(unit);
  }
  return moved;
}

/**
 * A lone `/ɡ/` join right after a plain adjective (`gonumul gelazem gal`): the grammar takes it as a standalone join
 * (the path of `zodozel gar`, *what kind?*), but it closes the adjectives before it, so it traces as their right close
 * (`adjectiveCoordPart.adjectiveJoinClose`). An `-r` join word stays a standalone join.
 */
function closingGJoins(root: CstNode): Set<CstNode> {
  const closes = new Set<CstNode>();
  const tokens = cstTokens(root).sort((a, b) => a.startOffset - b.startOffset);
  const visit = (node: CstNode): void => {
    for (const [key, elements] of Object.entries(node.children)) {
      for (const element of elements) {
        if (!isCstNode(element)) continue;
        if (key === "standaloneJoin" && traceRule(node.name) === "adjectiveCoordPart") {
          const join = tokenWord(element.children["JoinG"]?.[0]);
          const start = firstOffset(element);
          const before = tokenWord(tokens[tokens.findIndex((token) => token.startOffset === start) - 1]);
          if (join && join.ending !== ENDING.resume && before?.pos === ROLE.adjective && before.reading !== "join") closes.add(element);
        }
        visit(element);
      }
    }
  };
  visit(root);
  return closes;
}

/** Collect `sentence.*` / `token.*` / `word.*` IDs from one sentence CST. */
export function addCstConstructions(node: CstNode, out: Set<string>, inventory: FormInventory): void {
  addCstNode(node, out, node.name, { moved: joinAdverbUnits(node), closes: closingGJoins(node), inventory });
}

/** What every node of one trace reads: the moved adverbs, the closing `/ɡ/` joins, and the inventory its words are spelled in. */
type TraceSites = { moved: Set<CstNode>; closes: Set<CstNode>; inventory: FormInventory };

function addMovedAdverb(unit: CstNode, out: Set<string>, sites: TraceSites): void {
  out.add(traceId("verbJoinClose", "sharedAfterJoin"));
  out.add(traceId("sharedAfterJoin", "hUnitRule"));
  addCstNode(unit, out, unit.name, sites);
}

function addCstNode(node: CstNode, out: Set<string>, rule: string, sites: TraceSites): void {
  const { moved, closes } = sites;
  for (const [key, all] of Object.entries(node.children)) {
    if (TRANSPARENT_KEYS.has(key)) {
      // A right-recursive rest of the same rule: its words trace as the rule's own.
      for (const element of all) if (isCstNode(element)) addCstNode(element, out, rule, sites);
      continue;
    }
    // A phrase that is only a moved adverb traces as the join's shared slot alone.
    const elements = all.filter((element) => {
      if (!isCstNode(element)) return true;
      const unit = moved.has(element) ? element : key === "adverbCoord" ? firstHUnit(element) : undefined;
      if (!unit || !moved.has(unit) || cstTokens(element).length !== cstTokens(unit).length) return true;
      addMovedAdverb(unit, out, sites);
      return false;
    });
    if (elements.length === 0) continue;
    if (traceRule(rule) === "leftEdge" && key === "LeadForce") {
      for (const element of elements) {
        const name = leadForceName(element, node.children["Force"]?.[0], sites.inventory);
        if (name) out.add(`sentence.leftEdge.${name}`);
      }
    } else if (key === "standaloneJoin" && elements.every((element) => isCstNode(element) && closes.has(element))) {
      out.add(traceId(rule, "adjectiveJoinClose"));
    } else if (key === "adjectiveJoinClose" && HOST_RULES.has(traceRule(rule))) {
      // On **-r** the join of a landmark's adjectives is a standalone one, as after a noun ({@link closingGJoins}).
      for (const element of elements) {
        const join = isCstNode(element) ? tokenWord(element.children["JoinG"]?.[0]) : undefined;
        out.add(join?.ending === ENDING.resume ? "sentence.adjectiveCoordPart.standaloneJoin" : traceId(rule, key));
      }
    } else if (key === "turnWord") {
      for (const element of elements) out.add(traceId(rule, isCstNode(element) ? nodeRule(element) : key));
    } else if (!(key === "G" && GL_PACKAGE.test(rule))) out.add(traceId(rule, key));
    for (const element of elements) {
      if (isCstNode(element)) addCstNode(element, out, TRANSPARENT_RULES.has(element.name) ? rule : nodeRule(element), sites);
      else addToken(element, out);
    }
  }
}

/**
 * Collect `resolve.*` IDs: from anaphor binds; `resolve.carry.<kind>` for each frame a later bare statement keeps
 * (evidentiality.md#carry-forward); `resolve.supposition` for a question with its own NOTIONAL asked after a supposition
 * that is still in force (notional.md#notional-as-if-framing; the reader's `supposition` link).
 */
export function addResolveConstructions(info: ResolveInfo | undefined, out: Set<string>): void {
  for (const bind of info?.anaphors ?? []) {
    out.add(`resolve.${bind.kind}.${bind.antecedent ? "bound" : "unbound"}`);
    if (bind.each) out.add("resolve.tag.each");
  }
  for (const body of info?.carried ?? []) for (const frame of body.frames) out.add(`resolve.carry.${frame.kind}`);
  const first = info?.suppositions?.[0];
  if (!first) return;
  const asked = new Set((info?.asks ?? []).filter((ask) => ask.kind !== "none").map((ask) => ask.utteranceIndex));
  const notionalQuestion = (info?.scope ?? []).some(
    (scope) => scope.utteranceIndex > first.utteranceIndex && asked.has(scope.utteranceIndex) && scope.frames.some((frame) => frame.key === "overlay:notional:stance"),
  );
  if (notionalQuestion) out.add("resolve.supposition");
}

type GastNode = { constructor: { name: string }; label?: string; nonTerminalName?: string; terminalType?: { name: string }; definition?: GastNode[] };

/** Every `sentence.rule.childKey` the grammar can produce (the sentence-layer inventory). */
export function sentenceGrammarKeys(grammar: Record<string, { definition: unknown[] }>): Set<string> {
  const keys = new Set<string>();
  // A transparent rule's keys belong to each rule that holds it (`clauseRest` under `clause`), as `addCstConstructions` traces them.
  const walk = (rule: string, defs: GastNode[], inside: Set<string>): void => {
    for (const def of defs) {
      const kind = def.constructor.name;
      const add = (key: string): void => {
        if (traceRule(rule) === "leftEdge" && key === "LeadForce") {
          for (const name of Object.values(LEAD_FORCE_NAMES)) keys.add(`sentence.leftEdge.${name}`);
        } else if (rule === "turnWord") {
          for (const id of turnWordKeys(key)) keys.add(id);
        } else if (key === "turnWord") {
          for (const name of [key, REACTION]) keys.add(traceId(rule, name));
        } else keys.add(traceId(rule, key));
      };
      if (kind === "NonTerminal") {
        const target = def.nonTerminalName!;
        const key = def.label ?? target;
        if (TRANSPARENT_RULES.has(target) && !inside.has(target)) walk(rule, grammar[target]!.definition as GastNode[], new Set([...inside, target]));
        if (!TRANSPARENT_KEYS.has(key) && !(TRANSPARENT_RULES.has(target) && key === target)) add(key);
        continue; // otherwise its definition is the referenced rule, walked on its own
      }
      if (kind === "Terminal") add(def.label ?? def.terminalType!.name);
      if (def.definition) walk(rule, def.definition, inside);
    }
  };
  for (const [name, rule] of Object.entries(grammar)) if (!TRANSPARENT_RULES.has(name)) walk(name, rule.definition as GastNode[], new Set());
  // The adverb a verb list's join shares is an ordinary phrase in the grammar; it traces as the join's slot (joinAdverbUnits).
  keys.add(traceId("verbJoinClose", "sharedAfterJoin"));
  keys.add(traceId("sharedAfterJoin", "hUnitRule"));
  return keys;
}

/** Existence: a clause whose verb is `vuzuvem` (predication.md#existence). */
function isExistenceVerb(word: LexWord): boolean {
  return word.pos === ROLE.verb && word.ending === ENDING.abstract && word.family.kind === "content" && word.family.roots.join("") === "uzuve";
}

/** `gorem`, the open identity word: the root `ore` on `/ɡ/` and `-m` (label-reach.md#identity-endings). */
function isLooseIdentity(word: LexWord): boolean {
  return word.pos === ROLE.adjective && word.ending === ENDING.abstract && word.family.kind === "content" && word.family.roots.join("") === "ore";
}

/** Urges with no landmark: STAYING, HELD, UNPLACED. After one of these a `bl-` word is whose stake (how-you-feel.md#urge-landmark). */
const STAKE_URGES: ReadonlySet<VowelJob> = new Set([VOWEL.open, VOWEL.openFront, VOWEL.closeFront]);

/** A `bl-` after a feeling word: the urge's landmark, or whose stake when the urge has no landmark. */
export function addFeelingHost(words: LexWord[], hosted: Hosted | undefined, out: Set<string>): void {
  if (!hosted) return;
  for (const { family } of words) {
    if (family.kind !== "x" || family.xFamily !== "sake" || !family.horizon) continue;
    out.add(family.locus !== undefined && STAKE_URGES.has(family.locus) ? "reading.feelingStake" : "reading.feelingLandmark");
  }
}

/** A body that is `vul` alone: a plain `u` / `l` join with no members and no hook, and nothing else (fill-ask-jobs.md#short-replies). */
function isLoneDenial(body: BodyClause): boolean {
  const [unit, ...rest] = body.clause.units;
  if (rest.length || unit?.kind !== "vp" || unit.coord.parts.length !== 1) return false;
  const [part] = unit.coord.parts;
  const join = part?.join;
  return !part?.items.length && join?.family.kind === "joinMarker" && join.family.series === SERIES.not && !join.family.hook && join.ending === ENDING.concrete;
}

/** A clause's own digitless `gral`, `hral` and `bral` words: none inside a nested clause, an island, or a rank join's shared scale. */
function ownScaleWords(clause: Clause): LexWord[] {
  const out: LexWord[] = [];
  visitClause(clause, {
    enter(node) {
      if (node.kind === "clause") return node.clause === clause ? undefined : SKIP;
      if (node.kind === "island" || node.kind === "clauseCoord" || (node.kind === "shared" && isScaleShared(node.item))) return SKIP;
      return undefined;
    },
    word(word) {
      if (word.family.kind === "number" && isScaleStem(word.family.stem) && (word.pos === ROLE.adjective || word.pos === ROLE.adverb || word.pos === ROLE.extraNoun)) out.push(word);
    },
  });
  return out;
}

/**
 * *The more …, the more …* (comparative-arity.md#covarying): two clauses joined by `xoel` or `xuol` (series `oe` or `uo`, ending `-l`), each with
 * exactly one digitless `gral`, `hral` or `bral` of its own, which is that clause's scale. Returns the two scale words
 * in clause order, else undefined: a number with digits is an ordinary amount, and a clause with two digitless numbers,
 * or a list of three clauses, has no covarying reading.
 */
export function covaryingScales(coord: ClauseCoord): [LexWord, LexWord] | undefined {
  const link = coord.links[0];
  if (!coord.first || coord.links.length !== 1 || !link?.clause || link.join.family.kind !== "joinMarker") return undefined;
  if (link.join.family.series !== SERIES.equalRank && link.join.family.series !== SERIES.rankLess) return undefined;
  if (link.join.ending !== ENDING.concrete) return undefined; // the page teaches `xoel` / `xuol` only
  const [first, second] = [ownScaleWords(coord.first), ownScaleWords(link.clause)];
  return first.length === 1 && second.length === 1 ? [first[0]!, second[0]!] : undefined;
}

/**
 * Collect `reading.*` IDs from utterance and clause shapes and shared scales, and `rangeMember.*` from range hooks on -r.
 * `tables` name the act words.
 */
export function addReadingConstructions(result: ParseResult, tables: ClassifyTables, out: Set<string>, cite = false): void {
  const rangeMembers = new Map<string, HookMembers["extraNoun"]>();
  const otherHookForms = new Set<string>();
  const verbless: VerblessContext = { shared: result.resolve?.shared ?? [], goodbyes: result.resolve?.goodbyes ?? [] };
  result.utterances.forEach((utterance, utteranceIndex) => {
    const force = actWord(utterance.left);
    // An act word and a polar word with no body are a check-back, the act applied to that answer
    // (polar-inventory.md#check-backs); an asking act word first (`isAskingAct`: a question word, or *I wonder*) with
    // neither a body nor a polar word is a bare question.
    if (utterance.bodies.length === 0 && force && utterance.left.polars.length > 0) out.add("reading.checkBack");
    else if (utterance.bodies.length === 0 && isAskingAct(force)) out.add("reading.bareQuestion");
    // Two polar words side by side (questions.md#polar-particle): the same word twice insists, two different ones are
    // the answer and a qualifier. Enforce allows no third.
    const [answer, qualifier] = utterance.left.polars;
    if (answer && qualifier) out.add(answer.raw === qualifier.raw ? "polar.doubled" : "polar.pair");
    utterance.bodies.forEach((body, bodyIndex) => {
      // A citation that fills the blank of the question before is a blank answer, a name included (questions.md#fill-ask).
      const cited = bodyIndex === 0 && result.resolve?.answers?.some((answer) => answer.utteranceIndex === utteranceIndex && answer.form === "citation");
      if (cited) out.add("reading.blankAnswer");
      // A one-name reply after an act word is an answer, not a greeting (questions.md#fill-ask).
      else if (isGreeting(body.clause)) {
        if (greetingHead(utterance.left, body, cite)) out.add("reading.greeting");
        // A phrase (no end mark) is no sentence, so it replies to nothing.
      } else if (body.punct && verblessKind(result.utterances, verbless, utteranceIndex, bodyIndex) === "shortReply") {
        // A reply that fills the question's blank is a blank answer (questions.md#fill-ask); with no sentence before, no reading yet.
        const fills = bodyIndex === 0 && result.resolve?.answers?.some((answer) => answer.utteranceIndex === utteranceIndex && answer.form === "sameRole");
        if (fills) out.add("reading.blankAnswer");
        else if (sentenceBeforeReply(result.utterances, verbless.goodbyes, utteranceIndex, bodyIndex)) out.add("reading.shortReply");
      } else if (body.punct && isLoneDenial(body)) {
        // A lone `vul` denies the sentence before: its verb (or that of a short reply rebuilt with one), or the one
        // predicate a claim with no verb says, a `/ɡ/` word or a place's landmark (fill-ask-jobs.md#short-replies).
        const before = sentenceBeforeReply(result.utterances, verbless.goodbyes, utteranceIndex, bodyIndex);
        const kind = before && verblessKind(result.utterances, verbless, before.utteranceIndex, before.bodyIndex ?? 0);
        const claims = before && kind === "claim" && !!verblessClaim(result.utterances[before.utteranceIndex]!.bodies[before.bodyIndex ?? 0]!.clause, verbless.shared);
        if (before && (kind === undefined || kind === "shortReply" || claims)) out.add("reading.shortReply");
      }
    });
  });
  visitResult(result, {
    join(_join, site) {
      if (site.kind === "np" && isKindReference(site.coord.parts[site.index]!)) out.add("reading.kind");
    },
    // A `gral` / `hral` scale parses as an ordinary shared `/ɡ/` / `/h/`; `bral` has its own grammar label (`sharedAfterJoin.scale`).
    enter(node) {
      if (node.kind === "vp") {
        if (node.coord.parts.some((part) => part.items.some((item) => !isIslandItem(item) && isExistenceVerb(item)))) out.add("reading.existence");
        if (node.coord.parts[0]?.itemUnits?.some((e) => e.verb === node.coord.parts[0]!.items[0])) out.add("reading.verbFirstItem");
        if (node.coord.parts.some((part) => part.sharedUnits?.some((u) => u.kind === "np" || u.kind === ROLE.adverb))) out.add("reading.verbSharedNoun");
      }
      if (node.kind === "clause" || node.kind === "island" || node.kind === "vp") {
        const lists = node.kind === "clause" ? [node.clause.units] : node.kind === "island" ? [node.island.units] : vpUnitLists(node.coord);
        if (lists.some((units) => units.some((u) => u.kind === "hook" && u.fromTo))) out.add("reading.fromTo");
        for (const units of lists) {
          for (const u of units) {
            if (u.kind !== "hook" || u.word.family.kind !== "hook") continue;
            const { members } = u.word.family;
            if (u.job === "span" && u.word.ending === ENDING.resume) rangeMembers.set(hookMemberName(members), members.extraNoun);
            else otherHookForms.add(hookMemberName(members));
          }
        }
      }
      if (node.kind === "adjectivePackage") addFeelingHost([node.pkg.word, ...node.pkg.modifiers], node.pkg.hosted, out);
      if (node.kind === "adjectivePackage" && !node.pkg.hosted && isLooseIdentity(node.pkg.word)) out.add("reading.looseIdentityHostless");
      if (node.kind === "hUnit") addFeelingHost([node.unit.word], node.unit.hosted, out);
      // A degree word or a special number right before a restrictor grades it (very-and-slightly.md#grading-a-quality).
      const graded = (words: readonly LexWord[]) => words.some((w, i) => w.reading === "restrictor" && i > 0 && gradesRestrictor(words[i - 1]!, tables.inventory));
      if (node.kind === "hUnit" && graded([...node.unit.modifiers, node.unit.word])) out.add("restrictor.degree");
      if (node.kind === "adjectivePackage" && graded(node.pkg.modifiers)) out.add("restrictor.degree");
      // A time or event right after a restrictor with no hook (restrictors.md#time-after-restrictor).
      if (node.kind === "hUnit" && node.unit.hosted && node.unit.word.pos === ROLE.adverb && node.unit.word.reading === "restrictor" && !(node.unit.word.family.kind === "joinMarker" && node.unit.word.family.hook)) out.add("restrictor.period");
      if (node.kind === "clauseCoord" && covaryingScales(node.coord)) out.add("reading.covarying");
      if (node.kind !== "shared" || !isScaleShared(node.item)) return;
      if (node.item.word.pos === ROLE.adjective) out.add("reading.amountScale");
      if (node.item.word.pos === ROLE.adverb) out.add("reading.frequencyScale");
    },
  });
  // A range hook on -r between same-role words is a range member (ranges.md#ranges), not the point-back the
  // same spelling makes with nothing on its right; keep the form's own `hook.*` only when the sentence also uses it that way.
  // Both ids name the hook's member by job: `rangeMember.<job>` and `hook.<name>` (`towardThere` for `oer`).
  for (const [name, range] of rangeMembers) {
    invariant(range !== undefined && isMemberIn("parser.RANGE_MEMBER_CONSTRUCTIONS", "parser.HOOK_EXTRA_NOUN", range), `a range hook on -r in no range set: hook.${name}`);
    out.add(`rangeMember.${range}`);
    if (!otherHookForms.has(name)) out.delete(`hook.${name}`);
  }
}
