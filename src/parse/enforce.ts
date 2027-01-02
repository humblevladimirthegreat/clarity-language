/**
 * Rejections the grammar docs decide (`parser-strictness.md`, phase 2).
 *
 * The grammar productions already refuse shapes no rule licenses; these checks
 * narrow the productions that do license a shape, where the condition depends on
 * the lexicon (hinges, needs), on the clause as a whole, or on resolve. Each one
 * throws a {@link ConstructionError} that names the rule and the page teaching it.
 *
 * This file is the entry point: `enforceTokens` runs the word-shape checks (enforce-word.ts) before the grammar,
 * `enforceResult` the structure checks on the tree (enforce-structure.ts) and the binding checks on resolve
 * (enforce-binding.ts); retired shapes are one table (enforce-retired.ts). `diagnoseParseError` names a grammar failure.
 */
import { tokenMatcher, type IToken, type TokenType } from "chevrotain";

import type { ClassifyTables } from "./classify.js";
import type { FormInventory } from "../forms/inventory.js";
import type { RejectionId } from "../grammar/ids.generated.js";
import { REJECTIONS } from "../grammar/registry.js";
import { isSequenceLinker, topicEffect } from "./linkers.js";
import { isVerbListAt, markContext } from "./mark-context.js";
import { SentenceParseError } from "./sentence-shapes.js";
import { isAgebenRootShape, isPlaceRootShape } from "../root-shape.js";
import { spanInside } from "../forms/span-scan.js";
import { segmentUtterance } from "../forms/tokenize.js";
import { unlessRejected } from "./try-parse.js";
import { parseWord } from "../forms/word.js";
import {
  B,
  Bang,
  classifyTokenBranch,
  D,
  Amount,
  G,
  GGl,
  GPlain,
  GOnItem,
  Citation,
  Force,
  Interjection,
  Vocative,
  HostedB,
  HostedTag,
  isLexWordPayload,
  IslandOpen,
  JoinB,
  JoinD,
  JoinG,
  JoinV,
  JoinX,
  JoinZ,
  Linker,
  OdoB,
  OdoBList,
  OdoD,
  OdoDList,
  OdoZ,
  OdoZList,
  Period,
  Polar,
  SameRolePair,
  QMark,
  TagB,
  TagD,
  TagZ,
  Tone,
  type TokenPayload,
  V,
  VPlainEnd,
  W,
  WPairing,
  WritingSpanB,
  WritingSpanD,
  WritingSpanZ,
  Z,
} from "./tokens.js";
import { islandSlot, visitResult, visitUnit, verbsOf } from "./ast-walk.js";
import { actWord } from "./series.js";
import { ENDING, ROLE, SERIES } from "../grammar/jobs.generated.js";
import { turnEnded } from "./scope.js";
import type { AnaphorBind, LexWord, NpLevel, ParseResult, Unit } from "./types.js";
import type { AsideContext } from "./resolve.js";
import { enforceAt, enforceWordRow } from "./enforce-rows.js";
import { failureRow, segmentBraceFault } from "./enforce-failure.js";
import { enforceErrorBound, enforceHookedRestrictorModifier, enforceWord, enforceUnpicked, enforceUnpickedJoinAt, enforceSameRoleEndings, enforceLocks } from "./enforce-word.js";
import { enforceBindings } from "./enforce-binding.js";
import { isDirectiveAct, enforceOffsets, enforceForcePair, enforceTurnWordMods, structureVisitor, citesOneWord, restrictorVisitor, enforceTagHost, enforceFenceTag, enforceSaySpeaker, enforceDirectiveRemarks, enforceVerbPredicate, enforceLeadingPredicate, enforceVerbless } from "./enforce-structure.js";

/**
 * A sentence error that names the grammar rule it breaks: a rejection id with a row in the grammar registry, whose
 * summary and anchor make the message. Throws a plain `Error` when the id has no row.
 */
export class ConstructionError extends SentenceParseError {
  /** The registry id of the broken rule. */
  readonly rejection: RejectionId;
  /** The grammar section that states the rule (`page.md#id`). */
  readonly anchor: string;

  /** `anchor` is the section for this word, where a rule is stated word by word; without it, the rejection's own. */
  constructor(rejection: RejectionId, detail: string, anchor?: string) {
    const entry = REJECTIONS[rejection];
    if (!entry) throw new Error(`rejection ${rejection} has no row in the grammar registry (src/grammar/registry.ts)`);
    super(`${detail}: ${entry.summary} — ${anchor ?? entry.anchor}`);
    this.name = "ConstructionError";
    this.rejection = rejection;
    this.anchor = anchor ?? entry.anchor;
  }
}

/**
 * A closing bracket closes one open span, and a close-all `|` every cite and aside still open, so a closing bracket that opens
 * a word has no span to close: none was open (`d[ azozon ] ]`), or a close-all before it closed them all
 * (span-nesting.md#close-forms-complete-editorial-close-all). A span's own closer ends its word and never opens one.
 * With both close marks, `#` goes first (`d[…#|]`), so `|#` just inside a cite's or aside's closing bracket is
 * rejected here, before the cite's inside could be kept as unread wording; an opaque payload (`<…>`) keeps its spelling.
 * Runs on the text, before its words are read.
 */
export function enforceSpanClosers(text: string, inventory: FormInventory): void {
  if (!/[\])>]/.test(text)) return;
  for (const segment of segmentUtterance(text, inventory)) {
    if (segment.kind !== "word") continue;
    if (REVERSED_CLOSE_MARKS.test(segment.text.replace(/<[^>]*>/g, "<>"))) throw new ConstructionError("closeMarkOrder", `"${segment.text}"`);
    if (/^[\])>]/.test(segment.text)) throw new ConstructionError("closedSpanBracket", `"${segment.text}"`);
  }
}

/** A close-all `|` written before the editorial `#` just inside a closing bracket (`d[…|#]`), as the whole mark. */
const REVERSED_CLOSE_MARKS = /(?<![#|])\|#[\])]/;

/**
 * A cite's and an aside's close marks are `#`, `|` or `#|`, once, just inside the closing bracket, so a word inside
 * either that the word grammar refuses and that holds a `#` or a `|` is a doubled or stray mark (`d[abezum##]`,
 * `d[abe|zum]`), with `#` or without. A cite's or an aside's words are Ageben unless its close carries `#`: each word
 * the word grammar refuses is a bare spelling of a well-formed root (`d[odoze]`, phonotactics.md#phonotactics), or the
 * span is no Ageben (`d[tree]`, `th(tree)`; span-nesting.md#close-forms-complete-editorial-close-all,
 * spans.md#asides-th). The island braces among the words pair up within one sentence, as they do outside
 * (`d[{ dodozel]`, `d[dodozel }]`), unless the close carries `#`; a close-all `|` closes an island still open at the
 * end (`spanInside`). Words that are Ageben but no sentence stay the reader's in a cite (`fragmentParts`,
 * read-terms.ts), and in an aside are its own text's to refuse ({@link enforceAsides}). Runs on the text, before its
 * words are read, at every depth; an opaque payload (`<…>`) keeps its spelling.
 */
export function enforceCiteInsides(text: string, tables: ClassifyTables): void {
  if (!/[[(]/.test(text)) return;
  for (const segment of segmentUtterance(text, tables.inventory)) {
    if (segment.kind === "word") enforceSpanInside(segment.text, tables);
  }
}

/** {@link enforceCiteInsides} on one word: when it is a cite or an aside, on each word inside it. */
function enforceSpanInside(text: string, tables: ClassifyTables): void {
  const word = unlessRejected(() => parseWord(text, tables.wordParser));
  const family = word?.family;
  if (family?.kind !== "writingSpan" || family.bracket === "<") return;
  const { text: inside, close } = spanInside(family.payload);
  const refused: string[] = [];
  const segments = segmentUtterance(inside, tables.inventory);
  for (const segment of segments) {
    if (segment.kind !== "word") continue;
    if (unlessRejected(() => parseWord(segment.text, tables.wordParser))) enforceSpanInside(segment.text, tables);
    else if (/[#|]/.test(segment.text)) throw new ConstructionError("closeMarkStray", `"${text}"`);
    else refused.push(segment.text);
  }
  if (close.includes("#")) return;
  // A bare `>` is wording `<…>` cannot hold, so a cite takes it as written; the foreign words beside it keep their own
  // `<…>` (say-people-places.md#literal-content: `d[ d<count> > d<1> ]`).
  const cite = family.bracket === "[";
  const foreign = refused.find((spelling) => !(cite && spelling === ">") && !isAgebenRootShape(spelling) && !isPlaceRootShape(spelling));
  if (foreign !== undefined) throw new ConstructionError(cite ? "citeNotAgeben" : "asideNotAgeben", `"${foreign}" in "${text}"`);
  const fault = segmentBraceFault(segments);
  if (fault) throw fault.depth === "below" ? new ConstructionError("islandStrayClose", `"}" in "${text}"`) : new ConstructionError("islandUnclosed", `"{" in "${text}"`);
}

/** Word- and slot-level checks over the token stream, before the sentence grammar runs. */
export function enforceTokens(tokens: IToken[], tables: ClassifyTables): void {
  tokens.forEach((token, i) => {
    if (token.tokenType === QMark || token.tokenType === Bang) {
      throw new ConstructionError("sentenceEndMark", `"${token.image}"`);
    }
    if (token.tokenType === Linker && i > 0 && tokens[i - 1]!.tokenType !== Linker) {
      const prev = tokens[i - 1]!;
      const prevWord = prev.payload as TokenPayload | undefined;
      // A linker opens a body: after a sentence end, or right after the turn cluster.
      const branch = prevWord && isLexWordPayload(prevWord) ? classifyTokenBranch(prevWord).branch : undefined;
      const opensBody =
        prev.image === "." ||
        branch === "force" ||
        branch === "polar" ||
        branch === "yVocative" ||
        branch === "yInterjection" ||
        // A call that says how much time you have (`yalazuxan`) is a `/y/` word still; the offer on your own name is not.
        (branch === "greeting" && prevWord && isLexWordPayload(prevWord) && prevWord.pos === ROLE.act) ||
        branch === "hook" ||
        (prevWord && isLexWordPayload(prevWord) && prevWord.reading === "mention");
      if (!opensBody) throw new ConstructionError("linkerMidSentence", token.image);
    }
    const payload = token.payload as TokenPayload | undefined;
    if (!payload || !isLexWordPayload(payload)) return;
    const prevPayload = tokens[i - 1]?.payload as TokenPayload | undefined;
    enforceWord(payload, tables, Boolean(prevPayload && isLexWordPayload(prevPayload) && prevPayload.family.kind === "hook"));
    // A join-relation is a `/ɡ/` or `/h/` word; on `/w/` it has no reading (join-relations.md#join-relations).
    enforceWordRow("reserved.wJoinRelation", payload, tables);
    enforceUnpicked(payload, tokens, i, tables);
    enforceHookedRestrictorModifier(payload, tokens, i);
    enforceErrorBound(payload, tokens, i, tables);
  });
  enforceSameRoleEndings(tokens, tables);
  enforceLocks(markContext(tokens, tables.inventory), tables);
}

/**
 * An island's braces take no role letter (scope-islands.md#scope-islands): a letter written against one (`z{ … }`,
 * `{ … }z`) is no word of its own. Runs on the text, before its words are read.
 */
export function enforceIslandEdges(text: string, inventory: FormInventory): void {
  if (!/[{}]/.test(text)) return;
  for (const segment of segmentUtterance(text, inventory)) {
    if (segment.kind === "islandEdge" && segment.letter) {
      throw new ConstructionError("islandEdgeLetter", segment.open ? `${segment.letter}{` : `}${segment.letter}`);
    }
  }
}

/**
 * Whether a body's opening `/x/` word sets a topic: an introduce, or a return to anything but a sentence linker, which
 * is only that linker again (topic.md#topic; `considerLinker`, resolve.ts). *Next* and *by the way* clear the topic and
 * set none.
 */
function setsTopic(linker: LexWord, binds: readonly AnaphorBind[], linkerReturns: ReadonlySet<LexWord>, inventory: FormInventory): boolean {
  const effect = topicEffect(linker, inventory);
  if (effect !== "return") return effect === "introduce";
  const antecedent = binds.find((bind) => bind.pronoun === linker)?.antecedent;
  if (!antecedent || antecedent.pos !== ROLE.joiner) return true;
  return !linkerReturns.has(antecedent) && setsTopic(antecedent, binds, linkerReturns, inventory);
}

/**
 * An aside holds ordinary Ageben, a sentence or a fragment (spans.md#asides-th), so what is refused as a text of its own
 * is refused inside one (`th(yul)`, as `yul.`), unless `#` marks its wording as cut off or faulty (`th(yul#)`). It starts
 * with the speaker's topic and takes no topic word of its own (quote-contents.md#topic-quotes). The outer parse reads a
 * span as one word, so this reads each aside's words as the reader does, with what passes into the aside
 * (`ResolveInfo.asides`), through `parseInside`, whose rejection fails the sentence. It gives `undefined` for a bare root
 * (`th(odoze)`, which {@link enforceCiteInsides} lets by) and for marked wording it refuses: both stay the reader's to
 * report, as does a foreign word or name on its own, which has no letter (`th(<tree>)`, spans.md#loans) and so no
 * sentence. A sentence linker, *next* or *by the way* inside an aside sets no topic and stays allowed.
 */
export function enforceAsides(
  result: ParseResult,
  parseInside: (text: string, aside: AsideContext, faulty: boolean) => ParseResult | undefined,
  tables: ClassifyTables,
): void {
  for (const [word, passing] of result.resolve?.asides ?? []) {
    if (word.family.kind !== "writingSpan") continue;
    const { text, close } = spanInside(word.family.payload);
    const alone = unlessRejected(() => parseWord(text, tables.wordParser));
    if (alone && !alone.pos && alone.family.kind === "writingSpan") continue;
    const inside = text ? parseInside(text, passing, close.includes("#")) : undefined;
    if (!inside) continue;
    const binds = inside.resolve?.anaphors ?? [];
    for (const { bodies } of inside.utterances) {
      for (const { linker } of bodies) {
        if (linker && setsTopic(linker, binds, passing.linkerReturns, tables.inventory)) throw new ConstructionError("asideTopic", linker.raw);
      }
    }
  }
}

/** Clause- and discourse-level checks on a parsed and resolved result. */
/**
 * `cite`: the text is a cite's words, whose topic pronoun may stay unbound (`ParseOptions.cite`). `afterSentence`: a
 * sentence stands right before the text (`ParseOptions.afterSentence`). `spanClosed`: the text is a cite's or an aside's
 * words, whose close ends the last sentence.
 */
export function enforceResult(result: ParseResult, tables: ClassifyTables, cite = false, afterSentence = false, spanClosed = cite): void {
  for (const { left, bodies } of result.utterances) {
    // A command, request or prohibition may name a time without a channel (dated-channel.md#counting-from-now).
    const act = actWord(left);
    const directive = act !== undefined && isDirectiveAct(act);
    for (const body of bodies) {
      // A linker joins the sentence before it to the one it starts, so a clause follows it (sentence-linkers.md#sentence-linkers).
      if (body.linker && !body.wReply && body.clause.units.length === 0 && (topicEffect(body.linker, tables.inventory) === "none" || isSequenceLinker(body.linker))) {
        throw new ConstructionError("linkerAlone", body.linker.raw);
      }
      // On the body's linker, and on a clause join right after it (`xahom xen …`), which joins the sentence before as one
      // that opens the sentence does:
      for (const word of [body.linker, body.joinAfterLinker]) {
        if (!word) continue;
        // the rows at `sentenceStart` (`choiceJoinOpens`: an `e` clause join or `xaen` doesn't open a sentence), with the
        // body's clause units after the word;
        enforceAt("sentenceStart", { word, unit: { kind: "linker", word }, later: body.clause.units }, tables);
        // the row `clauseJoinSeries`, whose slots pick out join words only: a join to the sentence before is never `ua`, `ue`
        // or `-r`.
        enforceWordRow("clauseJoinSeries", word, tables);
      }
      // A turn of one citation opens with a statement word (`yal azozon.`, a reply), a question word (`yel azozon.`, a guess
      // or an echo) or a prohibition word (`yul azozon.`, *not Azozon!*); a command needs an action a bare noun does not
      // name (questions.md#fill-ask).
      const act = actWord(left);
      const series = act?.family.kind === "joinMarker" ? act.family.series : undefined;
      const citable = series === SERIES.and || series === SERIES.orExactlyOne || series === SERIES.not;
      if (body.fragment && act && !citable) throw new ConstructionError("citationTurn", act.raw);
      enforceOffsets(body.clause.units, directive, tables);
    }
    enforceForcePair(left, tables);
    enforceTurnWordMods(left, tables);
    // Act words with no body and no polar word, the first (the act) a statement, command or prohibition word, state, order
    // or forbid nothing (the row `actNoBody`); a question word first asks about what was just said, a second word saying
    // how it sounds (`reading.bareQuestion`, questions.md#question).
    const real = actWord(left);
    if (real && !bodies.length && !left.polars.length && real.family.kind === "joinMarker" && real.family.series !== SERIES.orExactlyOne) {
      throw new ConstructionError("actNoBody", real.raw);
    }
  }
  // Only a text of one sentence may leave its final period off (the row `finalPeriod`, speech-moves.md#turn-y); a cite's
  // or an aside's close ends its last turn.
  const last = result.utterances.at(-1);
  const sentences = result.utterances.reduce((count, { bodies }) => count + Math.max(1, bodies.length), 0);
  if (last && sentences > 1 && !turnEnded(last, spanClosed)) throw new ConstructionError("finalPeriod", `the last of ${sentences} sentences`);
  const places = { seen: new Set<LexWord>(), shaped: new Set<LexWord>() };
  visitResult(result, structureVisitor(tables, places));
  // A short reply whose hook is not its blank's, held by the resolve stage (`fillAnswers`), comes after the structure
  // rows, so a fault of the reply's own hook word (`hookResumeNoun`, `hookStandIn`) is named first.
  const held = result.resolve?.heldRejection;
  if (held) throw new ConstructionError(held.rejection, held.detail);
  visitResult(result, {
    enter(node) {
      enforceTagHost(node);
      enforceFenceTag(node);
      if (node.kind === "clause") enforceLeadingPredicate(node.clause.units, tables);
    },
  });
  enforceSaySpeaker(result);
  enforceDirectiveRemarks(result);
  for (const word of places.seen) if (!places.shaped.has(word)) throw new ConstructionError("degreePlaceShape", word.raw);
  visitResult(result, {
    enter(node) {
      if (node.kind === "clause") enforceVerbPredicate(node.clause.units, tables);
    },
  });
  enforceBindings(result.resolve?.anaphors ?? [], tables, cite);
  enforceVerbless(result, tables, afterSentence);
  // Last, so a narrower rule names the sentence first.
  visitResult(result, {
    enter(node) {
      if (node.kind === "clause") enforceOnePerRole(node.clause.units, node.clause.dependent?.orodo);
      if (node.kind === "island") enforceOnePerRole(node.island.units);
      if (node.kind === "vp") for (const part of node.coord.parts) for (const item of part.itemUnits ?? []) enforceOnePerRole(item.units);
    },
  });
  // After every other rule: a restrictor that needs an occasion and has none (more-occasions.md#more-occasions).
  visitResult(result, restrictorVisitor(citesOneWord(result)));
}

/**
 * A unit list (a clause's, a scope island's, a verb-list item's) fills each of the roles `/z/`, `/d/` and `/b/` once and
 * holds one verb phrase (joins.md#right-close). The grammar already refuses a second one right beside the first; this
 * refuses one with other words between the two: a list with no join, or a new clause with no period or `/x/` join. A
 * phrase right after a hook belongs to its hook, so it is not counted (`zazozon ol balazun vezuyol ol bahelan.`), unless
 * the hook takes none: after a point-back `-r`, a discourse hook, or `uom` with its stance, it is the clause's own
 * (`zazozon vowurol er veruvol.`, `zazozon vowurol uom thagom zel thomam.`).
 * An island fills the slot of the phrase it holds (scope-islands.md#scope-islands), so it is one of the two as a word is.
 * A `/v/` join with words between it and its verb closes no list, and the first of those words is named (`verbJoinApart`).
 * `standIn` is the word the clause's dependent hangs on: the sentence after a speech-act verb is that verb's `/d/`, so
 * a `/d/` phrase beside the verb is a second one (stand-in-roles.md#speech-act-verbs).
 */
export function enforceOnePerRole(units: Unit[], standIn?: LexWord): void {
  const filled = new Map<string, Unit>();
  const holder = standIn?.pos === ROLE.verb ? standIn : undefined;
  units.forEach((unit, i) => {
    const slot = slotOf(unit);
    const before = units[i - 1];
    if (!slot || (before?.kind === "hook" && before.job !== "resume" && before.job !== "discourse" && !before.zone)) return;
    const first = filled.get(slot);
    const run = unit.kind === "vp" && !unit.coord.parts.at(-1)!.join && unit.coord.parts.at(-1)!.items.length > 1;
    if (slot === ROLE.verb && (first || run)) refusePartedJoin(units, i);
    if (first) throw new ConstructionError("joinlessRun", `${unitText(first)} … ${unitText(unit)}`);
    // Two nouns and an island after them, with no join of their role after it (`subjectRun`, np-rules.ts).
    // Two verbs and an island after them, with no `/v/` join after it (`vpRun`, vp-rules.ts).
    if (run) throw new ConstructionError("joinlessRun", verbsOf(unit.coord).slice(0, 2).map((verb) => verb.raw).join(" "));
    const last = unit.kind === "np" && units[i + 1]?.kind === "island" ? unit.coord.parts.at(-1) : undefined;
    if (last && !last.join && last.items.length > 1) throw new ConstructionError("joinlessRun", `${firstWord(unit)} … { … }`);
    if (slot === ROLE.object && holder) throw new ConstructionError("joinlessRun", `${firstWord(unit)} … ${holder.raw}`);
    filled.set(slot, unit);
  });
}

/** The role a unit fills: its own, or that of the phrase an island holds. */
function slotOf(unit: Unit): NpLevel | typeof ROLE.verb | undefined {
  if (unit.kind === "np") return unit.coord.level;
  if (unit.kind === "vp") return ROLE.verb;
  return unit.kind === "island" ? islandSlot(unit.island) : undefined;
}

/** From the verb phrase at `from` on, a `/v/` join of no items that other words part from the verb before it: the first of those words is named. */
function refusePartedJoin(units: Unit[], from: number): void {
  const join = units.findIndex((unit, i) => i >= from && unit.kind === "vp" && unit.coord.parts[0]!.items.length === 0);
  if (join < 0) return;
  let verb = join - 1;
  while (verb >= 0 && slotOf(units[verb]!) !== ROLE.verb) verb -= 1;
  if (verb >= 0 && verb < join - 1) throw new ConstructionError("verbJoinApart", unitText(units[verb + 1]!));
}

/** A unit as a message names it: its first word, or the braces of an island. */
const unitText = (unit: Unit): string => (unit.kind === "island" ? "{ … }" : firstWord(unit));

/** The first word of a unit, as written. */
export function firstWord(unit: Unit): string {
  let first: LexWord | undefined;
  const see = (word: LexWord): void => {
    if (first === undefined || (word.at ?? Infinity) < (first.at ?? Infinity)) first = word;
  };
  visitUnit(unit, { word: see, join: see });
  return (first as LexWord | undefined)?.raw ?? "";
}

/** The words that head a phrase of each slot, and the join that closes a list of them. */
const PHRASE_SLOTS: { heads: TokenType[]; join: TokenType }[] = [
  { heads: [Z, OdoZ, OdoZList, WritingSpanZ, TagZ], join: JoinZ },
  { heads: [D, OdoD, OdoDList, WritingSpanD, TagD], join: JoinD },
  { heads: [B, OdoB, OdoBList, WritingSpanB, TagB], join: JoinB },
  { heads: [V], join: JoinV },
];

/** What a `gl-` adjective may lean on: a noun-phrase head, a word with no role letter, or a call or reaction. */
const LEAN_HEADS = [...PHRASE_SLOTS.slice(0, 3).flatMap((slot) => slot.heads), Citation, Vocative, Interjection];

/** True when the token matches any of the token types. */
export const isAny = (token: IToken, types: TokenType[]): boolean => types.some((type) => tokenMatcher(token, type));
/** Words that describe the phrase before them, so they sit between its head and the next phrase. */
const DESCRIBING = [G, W, HostedB];

/** The join tokens *respectively* (`wubam`) may sit right before (list-structure.md#respectively). */
export const PAIRING_JOINS = [JoinZ, JoinD, JoinB, JoinG, JoinV];

/**
 * Throws the `ConstructionError` that names the rule behind a sentence parse failure, when one does; otherwise returns
 * and the caller keeps the parser's own error. The rules: a `/b/` after a word with no `/b/` slot
 * (measures-and-percent.md#measure-phrases), a `gl-` adjective with nothing to lean on
 * (left-bound-adjectives.md#left-bound-adjectives), respectively `wubam` away from a join word, or a noun or verb right
 * after a phrase of the same slot (joins.md#right-close): a join word before its conjuncts, or two nouns of one role
 * (or two verbs) with no join after them. `enforceOnePerRole` names the same rule on a sentence that parses, when
 * other words stand between the two.
 */
export function diagnoseParseError(input: IToken[], error: unknown, inventory: FormInventory): void {
  if (!(error instanceof SentenceParseError)) return;
  const failed = (error.parserErrors[0] as { token?: IToken } | undefined)?.token;
  const tokens = markContext(input, inventory);
  const at = tokens.findIndex((token) => failed && token.payload === failed.payload);
  // Braces pair up within one sentence (scope-islands.md#scope-islands): the first fault in text order.
  raiseFailure(["islandStrayClose", "islandUnclosed"], tokens, at);
  enforceCitationSentences(tokens);
  // A same-role word opens a body only with the blank it asks for (`yel abam zar …`), so no A comes before it.
  const opening = tokens.findIndex(
    (token, i) => (token.payload as LexWord | undefined)?.reading === "sameRole" && !tokenMatcher(token, SameRolePair) && (i === 0 || isAny(tokens[i - 1]!, [Period, Force, Polar, Vocative, Interjection])),
  );
  if (opening >= 0) throw new ConstructionError("sameRoleSides", tokens.slice(opening, opening + 2).map((token) => token.image).join(" "));
  // Every other host takes the `/b/` or stand-in right after it, so a failure there is an amount or a factor; a
  // check-back (`yel yaol.`) is a turn of its own: nothing follows its polar word (polar-inventory.md#check-backs).
  // After a verb list with no join the parser goes on to look for an island ({@link openVerbList}), so there the list is
  // the fault.
  const openList = openVerbList(tokens, at);
  if (openList < 0 || openList >= at) raiseFailure(["slotlessHost", "checkBackBody"], tokens, at);
  // *Respectively* (`wubam`) sits only right before a join word (list-structure.md#respectively), one that closes a
  // list: the parser stops at a `wubam` whose adjective join has no items (`wubam glal zalazun vowurol.`).
  const pairing = tokens.findIndex((token, i) => tokenMatcher(token, WPairing) && (i === at || !isAny(tokens[i + 1] ?? token, PAIRING_JOINS)));
  if (pairing >= 0) throw new ConstructionError("joinDetail", tokens[pairing]!.image);
  // A `gl-` adjective leans on the noun or call after its hosted `/b/` (left-bound-adjectives.md#left-bound-adjectives). The parser
  // stops at the adjective (or a `/w/` before it) when no unit can start there, or at the word after it.
  let gl = -1;
  for (let i = at; i >= 0 && i < tokens.length && isAny(tokens[i]!, [W, GGl]); i += 1) if (tokenMatcher(tokens[i]!, GGl)) gl = i;
  if (gl < 0) for (gl = (at < 0 ? tokens.length : at) - 1; gl >= 0 && isAny(tokens[gl]!, [HostedB, Amount, JoinB, GOnItem, HostedTag, B]); ) gl -= 1;
  let failAt = at;
  if (gl >= 0 && tokenMatcher(tokens[gl]!, GGl)) {
    let head = gl + 1;
    while (head < tokens.length && isAny(tokens[head]!, [HostedB, Amount, JoinB, B, W, GPlain, GOnItem, HostedTag])) head += 1;
    if (!tokens[head] || !isAny(tokens[head]!, LEAN_HEADS)) throw new ConstructionError("glNoNoun", tokens[gl]!.image);
    // A `/w/` right before the noun grades nothing (`glonumul welazem zodozel`, clause.md#adjective-detail-w): the row's
    // pattern picks it out.
    for (let w = gl + 1; w < head; w += 1) raiseFailure(["wNoHost"], tokens, w);
    // With a noun to lean on, the phrase is what failed.
    if (at <= gl) failAt = head;
  }
  const previous = (from: number): number => {
    let i = from;
    while (i >= 0 && isAny(tokens[i]!, DESCRIBING)) i -= 1;
    return i;
  };
  /** A phrase head right after a join of its slot with no item before the join, or after a phrase of its slot. */
  const sideBySide = (at: number, slot: (typeof PHRASE_SLOTS)[number]): void => {
    const i = previous(at - 1);
    const before = tokens[i];
    if (!before) return;
    const run = `${before.image} ${tokens[at]!.image}`;
    if (tokenMatcher(before, slot.join)) {
      const item = tokens[previous(i - 1)];
      if (!item || !isAny(item, [...slot.heads, slot.join])) throw new ConstructionError("leftFence", before.image);
      throw new ConstructionError("joinlessRun", run);
    }
    // A plural tag right after a phrase is that phrase's tag, which takes no `-x` (tag-pronouns.md#naming-with-a-tag).
    const word = tokens[at]!.payload as LexWord | undefined;
    if (isAny(before, slot.heads) && word?.family?.kind === "tag" && word.plural && (word.ending === ENDING.named || word.ending === ENDING.concrete)) throw new ConstructionError("tagPlural", run);
    if (isAny(before, slot.heads)) throw new ConstructionError("joinlessRun", run);
  };
  const slot = PHRASE_SLOTS.find((s) => s.join !== JoinV && failAt > 0 && isAny(tokens[failAt]!, s.heads));
  if (slot) sideBySide(failAt, slot);
  // A verb list must close with a join right after its last verb (joins.md#right-close).
  if (openList >= 0) {
    const apart = joinPartedFrom(tokens, openList);
    if (apart) throw new ConstructionError("verbJoinApart", apart.image);
    let verb = openList - 1;
    while (verb > 0 && !isAny(tokens[verb]!, [V, JoinV])) verb -= 1;
    if (verb === openList - 1 && tokenMatcher(tokens[verb]!, JoinV)) sideBySide(openList, PHRASE_SLOTS.find((s) => s.join === JoinV)!);
    throw new ConstructionError("joinlessRun", `${tokens[verb]!.image}${verb === openList - 1 ? "" : " …"} ${tokens[openList]!.image}`);
  }
  // The unpicked marker before a join that is no tie of a phrase list (`wohevem thoem`, knowing.md#when-unsure).
  for (const i of [at, at - 1]) if (i >= 0) enforceUnpickedJoinAt(tokens, i);
  // Last, the broad shapes where the parse stopped; the checks above name the narrower rules first.
  // A `/w/` word with nothing it can grade after it (clause.md#adjective-detail-w); a `/y/` word after a body word
  // starts the next turn, which needs a period first (speech-moves.md#turn-y), a `/w/` before it among them; a third
  // act word right after a stack's two (more-turn-words.md#stacked-acts); a call or a reaction right after the act word
  // (speech-moves.md#turn-edge); an `/x/` word right after another at a sentence's start
  // (sentence-linkers.md#sentence-linkers).
  raiseFailure(["wNoHost", "reserved.wOnActOrPolar", "actStackThird", "callAfterAct", "turnMidSentence", "linkerSecond"], tokens, at);
  // `/w/` words that open a sentence before a noun parse as a reply's words, and the parse stops after them
  // (`welazem zodozel vowurol.`): the last of them grades the word it stopped on.
  if (at > 0) raiseFailure(["wNoHost"], tokens, at - 1);
}

/** How each rejection a failure row raises words its detail, from the tokens the row matched (the failed token last). */
const FAILURE_DETAIL: Partial<Record<RejectionId, (matched: IToken[]) => string>> = {
  islandStrayClose: (matched) => matched[0]!.image,
  islandUnclosed: () => "{",
  slotlessHost: (matched) => matched.map((token) => token.image).join(" "),
  checkBackBody: (matched) => matched.slice(0, -1).map((token) => token.image).join(" "),
  wNoHost: (matched) => matched[matched.length - 1]!.image,
  turnMidSentence: (matched) => matched.map((token) => token.image).join(" "),
  actStackThird: (matched) => matched.map((token) => token.image).join(" "),
  callAfterAct: (matched) => matched.map((token) => token.image).join(" "),
  linkerMidSentence: (matched) => matched.map((token) => token.image).join(" "),
};

/** Raise the rejection of the first of the rows `ids` whose `onFailure` matches the failed parse (enforce-failure.ts). */
function raiseFailure(ids: readonly string[], tokens: IToken[], at: number): void {
  const match = failureRow(ids, tokens, at);
  if (!match) return;
  const detail = FAILURE_DETAIL[match.row.rejection];
  if (!detail) throw new Error(`grammar row ${match.row.id}: diagnoseParseError words no detail for ${match.row.rejection}`);
  throw new ConstructionError(match.row.rejection, detail(match.tokens));
}

/**
 * A word with no role letter fills no slot, so it stands only as a whole sentence of one phrase: the citation and what
 * describes it (questions.md#fill-ask). More than one bare phrase, or a bare word among lettered ones, has no reading.
 */
export function enforceCitationSentences(tokens: IToken[]): void {
  const describing = [G, W, HostedB, Tone];
  let start = 0;
  for (let end = 0; end <= tokens.length; end += 1) {
    if (end < tokens.length && !tokenMatcher(tokens[end]!, Period)) continue;
    const sentence = tokens.slice(start, end);
    start = end + 1;
    const citations = sentence.filter((token) => tokenMatcher(token, Citation));
    if (citations.length === 0) continue;
    // An act word or a call may open a turn of one citation (`yal azozon.`, `yel azozon.`, `yalazun azozon.`).
    while (sentence[0] && isAny(sentence[0], [Force, Tone, Vocative])) sentence.shift();
    const run = sentence.map((token) => token.image).join(" ");
    if (citations.length > 1) throw new ConstructionError("citationFragmentOnePhrase", run);
    if (!sentence.every((token) => isAny(token, [Citation, ...describing]))) throw new ConstructionError("citationInClause", run);
  }
}

/** From a verb on a list, the place right after the list's last verb (the first one marked `End`) and the `/b/` it hosts. */
function afterLastVerb(tokens: IToken[], from: number): number {
  let at = from;
  while (tokens[at] && !tokenMatcher(tokens[at]!, VPlainEnd)) at += 1;
  at += 1;
  return tokens[at] && tokenMatcher(tokens[at]!, HostedB) ? at + 1 : at;
}

/**
 * The first verb that goes on a list no join closes, or -1. The parser may stop anywhere from the list's first verb on.
 * A list whose next item is an island the parser read past (`at`, where it stopped) is no fault of the parse: with no
 * join after the island, `enforceOnePerRole` refuses it (scope-islands.md#scope-islands).
 */
function openVerbList(tokens: IToken[], at: number): number {
  const stop = at < 0 ? tokens.length : at;
  return tokens.findIndex((token, c) => {
    if (!tokenMatcher(token, V) || !isVerbListAt(tokens.slice(0, c)) || verbListCloses(tokens, c)) return false;
    let island = afterLastVerb(tokens, c);
    while (tokens[island] && !isAny(tokens[island]!, [IslandOpen, V, JoinV, Period])) island += 1;
    return !(island < stop && tokenMatcher(tokens[island]!, IslandOpen));
  });
}

/** From a verb on a list, the list's last verb has a `/v/` join right after it. */
function verbListCloses(tokens: IToken[], from: number): boolean {
  let at = afterLastVerb(tokens, from);
  while (tokens[at] && tokenMatcher(tokens[at]!, W)) at += 1;
  return !!tokens[at] && tokenMatcher(tokens[at]!, JoinV);
}

/** The first word between a list's last verb and the `/v/` join that comes later in the clause, or none with no such join. */
function joinPartedFrom(tokens: IToken[], from: number): IToken | undefined {
  const after = afterLastVerb(tokens, from);
  for (let at = after; tokens[at] && !isAny(tokens[at]!, [V, Period, QMark, Bang, Force, JoinX]); at += 1) {
    if (tokenMatcher(tokens[at]!, JoinV)) return at > after ? tokens[after] : undefined;
  }
  return undefined;
}
