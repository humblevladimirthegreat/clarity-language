/**
 * Morph-gloss serializer — [docs/meta/glosses.md](../../docs/meta/glosses.md).
 *
 * Canonical freeze (parser reading wins; dual teaching labels pick one):
 *
 * | Surface | Canonical | Notes |
 * |---------|-----------|--------|
 * | `zar` fill-ask | `z-wh` | `resolve.asks` fill-ask |
 * | `zar` join `-r` | `z-something` | unspecified member |
 * | `zur` fill-ask | `z-wh-else` | |
 * | `thar` / `thur` / `thuor` fill-ask | `th-why` / `th-why-else` / `th-what-objection` | stance grounds, one label per series (`STANCE_FILL_ASK`) |
 * | `yol` | `y-command` | `-l` act word |
 * | `yom` / `yam` / `yem` / `yum` | `y-request` / `y-soft-statement` / `y-soft-question` / `y-soft-prohibition` | `-m` act words |
 * | `yar` / `yor` / `yer` / `yur` | `y-provisional-statement` / `y-command-for-now` / `y-working-question` / `y-hold-off` | `-r` act words |
 * | `zam` / `zal` | `z-and.open` / `z-and` | open vs closed |
 * | `al` left-edge | `additionally` | isolated word too |
 * | `al` in-clause | `including` | |
 * | `hal` listed / bare | `h-only-when` / `h-never` | listed = preceding `/h/`, or an `/h/` with its `/b/` |
 * | `ham` listed | `h-when.open` | open listed; not exclusive |
 * | `an` in-clause | `including.named` | proper-name phrase |
 * | `har` statement / fill-ask | `h-sometimes` / `h-when` | `-r` is unspecified occasion, not `hal` |
 * | `hor` statement / fill-ask | `h-preferred-time` / `h-when-best` | `-r` on rank **o**: the first-ranked occasion |
 * | `hual` bare | `h-always` | |
 * | `themabam` | `th-plan-itinerary` | overlay grain `-m` |
 * | mid-word `x` | always `-x-` segments | never a fused English name |
 * | named `-n` (house cast included) | the root capitalised + `n` | |
 * | mention `{…}` / spoken TYPE **o** interior | pass through the surface (`z-odogo`, `odogol`) | not the English lemma |
 * | `zuwen` / `zawan` / `zayan` | `z-speaker` / `z-listener` / `z-interlocutors` | [glosses.md](../../docs/meta/glosses.md) special pronouns |
 * | ordinary lexicon (`vejel`, `vajul`, …) | packed `english_by_pos` when present for this role + sense, else literal / metaphor | [glosses.md](../../docs/meta/glosses.md#role-english) |
 */

import { writtenInLetters } from "../forms/word-reads.js";
import { isKindReference, isScaleShared, visitResult } from "./ast-walk.js";
import { hookJobsByPosition, type HookJob } from "./hook-jobs.js";
import { classifyAll, isAsOfOverlay, type ClassifyTables } from "./classify.js";
import { withLexiconClosedRoots } from "../closed-roots.js";
import { buildGlossTree, renderGlossNodes, tokenGlossTree, unwrapLoneBracket, bracketsByWord, type GlossNode, type WordBrackets } from "./gloss-structure.js";
import { scanChunks, spanInside, toneMarkLength } from "../forms/span-scan.js";
import { parseWithTables } from "./parse-core.js";
import { ConstructionError } from "./enforce.js";
import { isDigitlessNumberBlank } from "./resolve.js";
import { isAside, restrictorOccasions, unlistedAfterFrameWord } from "./scope.js";
import { gradesRestrictor } from "./mark-context.js";
import { parseWords } from "../forms/word.js";
import { isParseRejection, unlessRejected } from "./try-parse.js";
import { assertNever } from "../assert.js";
import { type AnaphorBind, type AskRecord, type LexWord, type ParseResult, type ResolveInfo } from "./types.js";
import { nameLabel } from "../forms/name-labels.js";
import { houseCast, numberBlankLabel, numberMarkSuffix, REACH_VOWEL, SAY_PART, SAY_ANSWER, SAY_ENDING, TAG_NAME, roleFront, pointerFront, POINTER_ENDING, POINTER_VOWEL, UnknownWordError, labelOf, type MorphGlossContext, fractionLabel, scaleLabel } from "./morph-gloss-tables.js";
import { normalizeAgeben } from "./morph-gloss-blocks.js";
import { senseLabel, WRITTEN_SPAN, hookLabel, hookedJoinHookLabel, joinMarkerLabel, numberLabel, xPieces, writingSpanLabel, contentBody, roleStemPieces, markShorthandRuns, numberSurfaceSuffix, namedInPackage } from "./morph-gloss-labels.js";
import { ENDING, ROLE } from "../grammar/jobs.generated.js";
import { frontLeaf, frontOf } from "../forms/leaf-front.js";

/** One morph-gloss word: `{PoS}-{english}(-x-…)*[-x]`, or prefix-less English. */
export function morphGlossFor(
  word: LexWord,
  tables: ClassifyTables,
  ctx: MorphGlossContext = {},
): string {
  // A short resume's stem is not a lexicon root; its antecedent supplies the sense.
  if (word.reading === "unknown" && !word.overlay && word.family.kind === "content" && !ctx.antecedent) {
    throw new UnknownWordError(word.raw);
  }
  const body = senseLabel(word, tables, ctx);
  if (word.family.kind === "hook") return body;
  const front = frontOf(word);
  return front === undefined ? body : frontLeaf(front, body);
}

/** Options for `morphGlossLine`. */
export type MorphGlossOptions = {
  /** Throw when the sentence does not parse, instead of glossing word by word (lint uses this). */
  strict?: boolean;
  /** The parse of `text`, already made (`engine-diff` parses each sentence first): used instead of parsing again. */
  parsed?: ParseResult;
};

/** Morph line for an Ageben string: words joined by ` | `, units in `[ … ]` (glosses.md § Phrase brackets). */
export function morphGlossLine(text: string, tables: ClassifyTables, options: MorphGlossOptions = {}): string {
  return withLexiconClosedRoots(tables.published, () => morphGlossLineIn(text, tables, options));
}

function morphGlossLineIn(text: string, tables: ClassifyTables, options: MorphGlossOptions): string {
  const normalized = normalizeAgeben(text);
  const finalMark = text.trim().match(/[?!]$/)?.[0];
  const { words, ctxByIndex, parsed } = analyzeLine(normalized, tables, options, text);
  const braces: number[] = [];
  /** Sentence mark after word index (`.` / `?` / `!`). */
  const marks = new Map<number, string>();
  /** Tone mark before word index: attached (`!`) or free-standing (its own `! | ` slot). */
  const tones = new Map<number, string>();
  /** Tone mark before an island's opening `{`, by the island's first word index: colors the `SCOPE[…]`. */
  const islandTones = new Map<number, string>();
  let wordIdx = 0;
  for (let { text: chunk } of scanChunks(normalized, tables.inventory)) {
    const tone = toneMarkLength(chunk, 0);
    if (tone) {
      tones.set(wordIdx, chunk.length === tone ? `${chunk} | ` : chunk.slice(0, tone));
      chunk = chunk.slice(tone);
      if (!chunk) continue;
    }
    if (chunk === "{" || chunk === "}") {
      if (chunk === "{" && tones.has(wordIdx)) {
        islandTones.set(wordIdx, tones.get(wordIdx)!);
        tones.delete(wordIdx);
      }
      braces.push(wordIdx);
      continue;
    }
    const mark = chunk.match(/[.?!]$/)?.[0];
    const peeled = mark ? chunk.slice(0, -1) : chunk;
    if (peeled) wordIdx += 1;
    if (mark && wordIdx > 0) marks.set(wordIdx - 1, mark);
  }
  const tree = (parsed && buildGlossTree(parsed, words)) || tokenGlossTree(words, braces);
  markIslandTones(tree, islandTones);
  const leaf = (node: { i: number; named?: boolean }) => {
    const gloss = (tones.get(node.i) ?? "") + wordGloss(words[node.i]!, tables, ctxByIndex[node.i] ?? {});
    return node.named ? namedInPackage(gloss) : gloss;
  };
  // Sentences: internal marks sit between them (` . `); a final `?` / `!` trails; a final `.` is implicit.
  const sentences: { nodes: GlossNode[]; mark?: string }[] = [{ nodes: [] }];
  for (const node of tree) {
    sentences[sentences.length - 1]!.nodes.push(node);
    const last = lastLeafIndex(node);
    const mark = last === undefined ? undefined : marks.get(last);
    if (mark) {
      sentences[sentences.length - 1]!.mark = mark;
      sentences.push({ nodes: [] });
    }
  }
  if (sentences.length > 1 && sentences[sentences.length - 1]!.nodes.length === 0) sentences.pop();
  let out = "";
  sentences.forEach((sentence, k) => {
    out += renderGlossNodes(sentence.nodes, leaf);
    const final = k === sentences.length - 1;
    if (!final) out += ` ${sentence.mark ?? "."} `;
  });
  if (finalMark) out += ` ${finalMark}`;
  return out;
}

/** Put each island's tone mark on its `SCOPE[…]` group. */
function markIslandTones(nodes: GlossNode[], islandTones: Map<number, string>): void {
  for (const node of nodes) {
    if (node.t !== "group") continue;
    const first = firstLeafIndex(node);
    const tone = first === undefined ? undefined : islandTones.get(first);
    if (node.label === "SCOPE" && tone !== undefined) node.tone = tone;
    markIslandTones(node.kids, islandTones);
  }
}

function firstLeafIndex(node: GlossNode): number | undefined {
  if (node.t === "leaf") return node.i;
  if (node.t !== "group") return undefined;
  for (const kid of node.kids) {
    const i = firstLeafIndex(kid);
    if (i !== undefined) return i;
  }
  return undefined;
}

/** Last word index a node covers, including a spoken span's folded close word. */
function lastLeafIndex(node: GlossNode): number | undefined {
  if (node.t === "leaf") return node.i;
  if (node.t !== "group") return undefined;
  for (let k = node.kids.length - 1; k >= 0; k--) {
    const found = lastLeafIndex(node.kids[k]!);
    if (found !== undefined) return found;
  }
  return undefined;
}

/** Each word's leaf gloss in its line context (inverse index input); `parsed`, the parse of `text`, saves parsing it again. */
export function morphGlossWords(text: string, tables: ClassifyTables, parsed?: ParseResult): { raw: string; gloss: string }[] {
  const { words, ctxByIndex } = analyzeLine(normalizeAgeben(text), tables, parsed ? { parsed } : {}, text);
  return words.map((word, i) => ({ raw: word.raw, gloss: wordGloss(word, tables, ctxByIndex[i] ?? {}) }));
}

/**
 * Each word's context on the morph line, by word index (`word.at`): what the line's labels are read with. With `parsed`
 * (the parse of `text`), it is used instead of parsing again. The mind map glosses its nodes with these.
 */
export function morphGlossContexts(text: string, tables: ClassifyTables, parsed?: ParseResult): MorphGlossContext[] {
  return withLexiconClosedRoots(tables.published, () => analyzeLine(normalizeAgeben(text), tables, parsed ? { parsed } : {}, text).ctxByIndex);
}

/** Per-word bracket marks for the gloss overlay (same tree as {@link morphGlossLine}). */
export function morphGlossBrackets(text: string, tables: ClassifyTables): WordBrackets[] {
  const normalized = normalizeAgeben(text);
  const { words, parsed } = analyzeLine(normalized, tables, {}, text);
  const braces: number[] = [];
  let wordIdx = 0;
  for (const { text: raw } of scanChunks(normalized, tables.inventory)) {
    const chunk = raw.slice(toneMarkLength(raw, 0));
    if (chunk === "{" || chunk === "}") braces.push(wordIdx);
    else if (chunk.replace(/[.?!]$/, "")) wordIdx += 1;
  }
  const tree = (parsed && buildGlossTree(parsed, words)) || tokenGlossTree(words, braces);
  return bracketsByWord(tree, words.length);
}

/** Quoted pass-through payload (`"…"`, inner `"` doubled). */
export function quotePayload(payload: string): string {
  return `"${payload.replace(/"/g, '""')}"`;
}

/** One leaf of the morph line; written spans render as a labeled bracket. */
/** Word indexes of scale numbers: a digitless `+` right after a rank join ([comparatives § Amount scale](../../docs/grammar/comparative-arity.md#amount-scale)). */
function scaleIndexes(parsed: ParseResult | undefined): Set<number> {
  const out = new Set<number>();
  if (!parsed) return out;
  visitResult(parsed, {
    enter(node) {
      if (node.kind === "shared" && isScaleShared(node.item) && node.item.word.at !== undefined) out.add(node.item.word.at);
    },
  });
  return out;
}

/** `/ɡ/` `g-N` (whole N ≥ 2) right after a plain **-l** noun ([numbers-applied § Fractions](../../docs/grammar/measures-and-percent.md#fractions)). */
function isFraction(word: LexWord, prev: LexWord | undefined): boolean {
  const family = word.family;
  if (family.kind !== "number" || word.pos !== ROLE.adjective || family.stem.marker !== "-" || family.stem.digitlessExp) return false;
  const [group, ...rest] = family.stem.groups;
  if (!group?.mantissa || rest.length || group.exponentDigits || group.decimal || group.percent) return false;
  if (Number(group.mantissa) < 2) return false;
  if (isCountBefore(prev)) return true;
  return prev?.family.kind === "content" && (prev.ending === ENDING.concrete || prev.ending === ENDING.nameInstance) && (prev.pos === ROLE.subject || prev.pos === ROLE.object || prev.pos === ROLE.extraNoun);
}

/** A plain `/ɡ/` count (`g+N`) right before `g-M`: the numerator of *two thirds*, in any slot, after a unit too. */
function isCountBefore(prev: LexWord | undefined): boolean {
  if (prev?.family.kind !== "number" || prev.pos !== ROLE.adjective || prev.ending !== ENDING.concrete) return false;
  const { marker, groups, digitlessExp } = prev.family.stem;
  const only = groups[0];
  return (
    marker === "+" &&
    !digitlessExp &&
    groups.length === 1 &&
    !!only?.mantissa &&
    !only.exponentDigits &&
    !only.decimal &&
    !only.percent
  );
}

function fractionGloss(word: LexWord): string {
  const family = word.family as Extract<LexWord["family"], { kind: "number" }>;
  const n = Number(family.stem.groups[0]!.mantissa);
  return fractionLabel(n);
}

function wordGloss(word: LexWord, tables: ClassifyTables, ctx: MorphGlossContext): string {
  if (ctx.fraction) return fractionGloss(word);
  const scale = ctx.scale && word.family.kind === "number" && word.pos ? scaleLabel(word.pos, word.family.writingEndingMark === "~" || word.ending === ENDING.abstract) : undefined;
  if (scale) return scale;
  const family = word.family;
  if (family.kind !== "writingSpan") return morphGlossFor(word, tables, ctx);
  // Written editorial `#]` / close-all `|]` / both `#|]`; a close-all closes what is still open inside before the
  // inside is read, and an opaque span has no close mark (span-nesting.md#close-forms-complete-editorial-close-all).
  const { text: payload, close } = family.bracket === "<" ? { text: family.payload.trim(), close: "" } : spanInside(family.payload);
  const instance = family.marks.includes("^@");
  const named = instance || family.marks.includes("@") ? "NAME." : "";
  const about = family.marks.includes("~") ? ".about" : "";
  const label = `${named}${WRITTEN_SPAN[family.bracket]}${instance ? ".instance" : ""}${about}`;
  const front = frontOf(word);
  let inner = "";
  if (payload) {
    if (family.bracket === "<") inner = quotePayload(payload);
    else {
      try {
        inner = unwrapLoneBracket(morphGlossLine(payload, tables));
      } catch (error) {
        // A payload that is no Ageben (a resume, a fragment) is cited as written; any other throw is a bug.
        if (!isParseRejection(error)) throw error;
        inner = quotePayload(payload);
      }
    }
  }
  const span = `${label}[${inner}]${close}`;
  return front === undefined ? span : frontLeaf(front, span);
}

/** `text` parsed, or `full` (it with its final mark) when `text` lacks the period its last sentence needs. */
function parseLine(text: string, full: string | undefined, tables: ClassifyTables): ParseResult {
  try {
    return parseWithTables(text, tables);
  } catch (error) {
    const mark = full?.normalize("NFC").trim();
    if (error instanceof ConstructionError && error.rejection === "finalPeriod" && mark && mark !== text) return parseWithTables(mark, tables);
    throw error;
  }
}

/**
 * The words of `text` (a line with its final mark taken off) and their contexts, from its parse. A text of two or more
 * sentences ends its last with a period (speech-moves.md#turn-y), so when `text` is refused for the mark it lacks, the
 * parse reads `full`, the line with its mark.
 */
function analyzeLine(
  text: string,
  tables: ClassifyTables,
  options: MorphGlossOptions = {},
  full?: string,
): { words: LexWord[]; ctxByIndex: MorphGlossContext[]; parsed?: ParseResult | undefined } {
  const morphWords = parseWords(text, tables.wordParser, tables.inventory);
  const words = classifyAll(morphWords, tables);

  // A rejected sentence is glossed word by word unless `strict`; any other throw in the parse is a bug and rethrows.
  const parsed: ParseResult | undefined =
    options.parsed ?? (options.strict ? parseLine(text, full, tables) : unlessRejected(() => parseLine(text, full, tables)));
  // A listed citation is a same-role word only in a clause, which the parse knows (same-role-words.md).
  if (parsed) {
    visitResult(parsed, {
      word(word) {
        if (word.reading === "sameRole" && word.at !== undefined && words[word.at]) words[word.at] = word;
      },
    });
  }

  const dependentVerbIndexes = new Set<number>();
  const collectClause = (clause: ParseResult["utterances"][number]["bodies"][number]["clause"]): void => {
    const dependent = clause.dependent;
    if (!dependent) return;
    if (dependent.orodo.pos === ROLE.verb && dependent.orodo.at !== undefined) dependentVerbIndexes.add(dependent.orodo.at);
    collectClause(dependent.clause);
  };
  parsed?.utterances.forEach((utterance) => utterance.bodies.forEach((body) => collectClause(body.clause)));

  // A lone join word is a form citation (`zam` = z-and.open), not a standalone join; a lone clause join is a clause of its
  // own all the same (joins.md#clause-joins: `xal.` *nothing happened*), as it has no other reading alone.
  const citation = words.length === 1;
  const standaloneIndexes = standaloneJoinIndexes(words, parsed, citation);
  const kindIndexes = citation ? new Set<number>() : kindReferenceIndexes(parsed);
  const scaleWords = scaleIndexes(parsed);
  const hookJobs = parsed ? hookJobsByPosition(parsed) : new Map<number, HookJob>();
  const listedRestrictors = listedRestrictorIndexes(parsed);
  const ctxByIndex = words.map((word, index) => {
    const ctx = contextFor(word, index, words, parsed?.resolve, hookJobs, dependentVerbIndexes.has(index));
    const listed = listedRestrictors.get(index);
    if (listed !== undefined) ctx.restrictorListed = listed;
    // A degree word or a special number right before a restrictor grades it and lists nothing (`restrictor.degree`:
    // `welazem hual` *always*, very much so), so the restrictor reads bare, as the reader reads it.
    const prev = wordBefore(words, index);
    if (word.reading === "restrictor" && prev && gradesRestrictor(prev, tables.inventory)) ctx.restrictorListed = false;
    if (standaloneIndexes.has(index)) ctx.standaloneJoin = true;
    if (kindIndexes.has(index)) ctx.kindReference = true;
    if (scaleWords.has(index)) ctx.scale = true;
    if (isFraction(word, words[index - 1])) ctx.fraction = true;
    return ctx;
  });
  markShorthandRuns(words, ctxByIndex);
  return { words, ctxByIndex, parsed };
}

/**
 * Word indexes of restrictors whose occasion list the reader finds (scope.ts `restrictorOccasions`), so `hal` after an
 * `/h/` word with its `/b/` glosses `h-only-when` as after a bare `/h/` (more-occasions.md#occasions-vs-a-dependent-when),
 * mapped to true; and of those right after an `/h/` frame word, which have no list (`helam hual`, *always*), mapped to false.
 */
function listedRestrictorIndexes(parsed: ParseResult | undefined): Map<number, boolean> {
  const out = new Map<number, boolean>();
  if (!parsed) return out;
  visitResult(parsed, {
    enter(node) {
      const units = node.kind === "clause" ? node.clause.units : node.kind === "island" ? node.island.units : undefined;
      if (!units) return;
      for (const word of restrictorOccasions(units).keys()) if (word.at !== undefined) out.set(word.at, true);
      for (const word of unlistedAfterFrameWord(units)) if (word.at !== undefined) out.set(word.at, false);
    },
  });
  return out;
}

/** Word indexes of join closes whose coord part has no items; with `clauseOnly`, of clause joins alone. */
function standaloneJoinIndexes(words: LexWord[], parsed: ParseResult | undefined, clauseOnly = false): Set<number> {
  const out = new Set<number>();
  if (!parsed) return out;
  visitResult(parsed, {
    join(join, site) {
      // Clause chain: only a lone link with no clause on either side stands alone (`xal.` / stand-in `xal`).
      // A part with no items after an earlier part closes over that part (`vawalal vurunul val vul`), so only a first part can stand alone.
      if (clauseOnly && site.kind !== "clauseCoord") return;
      const standalone =
        site.kind === "clauseCoord"
          ? !site.coord.first && site.coord.links.length === 1 && !site.coord.links[site.index]!.clause
          : site.index === 0 && site.coord.parts[0]!.items.length === 0;
      const word = join.at === undefined ? undefined : words[join.at];
      if (standalone && word && closesAlone(word)) out.add(join.at!);
    },
    // A join that is the whole hosted `/b/` (`hewom blal` *like nothing*), or a hooked join's whole landmark, has no items either.
    word(word, slot) {
      if (clauseOnly) return;
      if ((slot === "bound" || slot === "joinLandmark") && word.at !== undefined && closesAlone(word)) out.add(word.at);
    },
  });
  return out;
}

function closesAlone(word: LexWord): boolean {
  return word.family.kind === "joinMarker" && word.reading === "join";
}

/** Word indexes of kind-reference joins (`zuan` + kind). */
function kindReferenceIndexes(parsed: ParseResult | undefined): Set<number> {
  const out = new Set<number>();
  if (!parsed) return out;
  visitResult(parsed, {
    join(join, site) {
      if (site.kind === "np" && join.at !== undefined && isKindReference(site.coord.parts[site.index]!)) out.add(join.at);
    },
  });
  return out;
}

function contextFor(
  word: LexWord,
  index: number,
  words: LexWord[],
  resolve: ResolveInfo | undefined,
  hookJobs: Map<number, HookJob>,
  dependentVerb = false,
): MorphGlossContext {
  const ctx: MorphGlossContext = {};
  if (dependentVerb) ctx.dependentVerb = true;
  if (resolve) {
    const bind = bindFor(word, resolve.anaphors);
    if (bind?.antecedent) ctx.antecedent = rootAntecedent(bind.antecedent, resolve.anaphors);
    ctx.fillAsk = isFillAsk(word, resolve.asks);
  }
  if (word.family.kind === "hook") ctx.hookJob = hookJobs.get(word.at ?? -1);
  if (word.reading === "restrictor") {
    // An occasion has its restrictor's own letter (restrictors.md#listed-occasions-open), so the gloss agrees with the
    // reader (scope.ts `restrictorOccasions`): `hual` after a motive word is bare *always* (for-a-sake.md#sake-preference).
    ctx.restrictorListed = wordBefore(words, index)?.pos === word.pos;
  }
  return ctx;
}

/** The word before `index`, past any aside, which is a remark apart from the sentence (spans.md#asides-th). */
function wordBefore(words: readonly LexWord[], index: number): LexWord | undefined {
  let at = index - 1;
  while (words[at] && isAside(words[at]!)) at--;
  return words[at];
}

function bindFor(word: LexWord, binds: AnaphorBind[]): AnaphorBind | undefined {
  if (word.ending !== ENDING.resume || word.family.kind === "joinMarker" || word.at === undefined) return undefined;
  return binds.find((bind) => bind.pronoun.at === word.at);
}

/** A resume of a resume (`zazawar … zazawar`) glosses the original referent, not `←←`. */
function rootAntecedent(antecedent: LexWord, binds: AnaphorBind[]): LexWord {
  let current = antecedent;
  const seen = new Set<LexWord>();
  while (current.ending === ENDING.resume && !seen.has(current)) {
    seen.add(current);
    const next = binds.find((bind) => bind.pronoun === current)?.antecedent;
    if (!next) break;
    current = next;
  }
  return current;
}

/**
 * A resume pinned to one sense (**-rl** / **-rm**, resume-sense.md#resume-sense) marks its pin after the label
 * (`d-←dog.pinned`), so it glosses apart from a plain **-r** that resumes the same word.
 */
function pinMark(word: LexWord): string {
  return word.resumeSense ? ".pinned" : "";
}

function isFillAsk(word: LexWord, asks: AskRecord[]): boolean {
  if (word.at === undefined) return false;
  return asks.some(
    (ask) =>
      ((ask.kind === "fillAsk" || ask.kind === "rhetorical") && ask.gaps.some((gap) => gap.at === word.at)) ||
      (ask.inner?.some((gap) => gap.at === word.at) ?? false),
  );
}

/** Whether a word glosses as a resume: an **-r** or a role pointer, but no holder, lateral, sake, ability or join marker. */
function isResumeWord(word: LexWord): boolean {
  const family = word.family;
  return (
    (word.ending === ENDING.resume || (family.kind === "x" && family.xFamily === "pointer")) &&
    // A holder or lateral keeps its host or direction; its anchor glosses inside xPieces.
    !(family.kind === "x" && (family.xFamily === "holder" || family.xFamily === "lateral")) &&
    word.reading !== "sake" &&
    word.reading !== "ability" &&
    family.kind !== "joinMarker"
  );
}

/**
 * What a resume says of the word it resumes, with no arrow, pin mark or role front: the resumed word's own label, or for
 * a role compound the event stem after its reach and part.
 */
function resumedStemLabel(word: LexWord, antecedentWord: LexWord, tables: ClassifyTables): string {
  // The antecedent's own stem gloss, never its plural `-x`: the resume adds only its own marking (`v-←sing-x`; glosses.md § Anaphors).
  const antecedent: LexWord = { ...antecedentWord, plural: false };
  // After an earlier role compound of the same event, only its stem (`←episode-agent-walk`).
  const prior = antecedent.family;
  return isRoleWord(word) && prior.kind === "x" && prior.xFamily === "role"
    ? roleStemPieces(prior.rightRoots ?? [], antecedent.ending, tables, { pos: antecedent.pos }).join("-x-")
    : senseLabel(antecedent, tables, {});
}

const isRoleWord = (word: LexWord): boolean => word.family.kind === "x" && word.family.xFamily === "role" && !word.overlay;

/**
 * The label a resume takes from the word it resumes (`first`, a resume of a resume followed to the first word), as the
 * morph line writes it after the arrow ({@link resumedStemLabel}), a holder's for the person it names
 * (`theyomazozor`, `th-CLUES-←Azozon`); undefined for a word that glosses by its own form: a tag, a role pointer, an
 * as-of word, and each word that is no resume.
 */
export function resumedLabel(word: LexWord, first: LexWord, tables: ClassifyTables): string | undefined {
  const family = word.family;
  const holder = family.kind === "x" && family.xFamily === "holder" && word.ending === ENDING.resume;
  if (!(holder || isResumeWord(word)) || family.kind === "tag" || family.kind === "say") return undefined;
  if ((family.kind === "x" && family.xFamily === "pointer") || (family.kind === "content" && isAsOfOverlay(word))) return undefined;
  return resumedStemLabel(word, first, tables);
}

/** A resume with an antecedent: its stem gloss behind the arrow, a role compound keeping its reach and part. */
function antecedentResumePieces(word: LexWord, antecedent: LexWord, tables: ClassifyTables): string[] {
  const family = word.family;
  const label = resumedStemLabel(word, antecedent, tables);
  // A role-compound resume keeps its reach and part, so the doer and undergoer of one event stay apart (glosses.md § Round trip).
  if (isRoleWord(word) && family.kind === "x") return [`←${roleFront(family.reachVowel, family.part)}-${label}`];
  return [`←${label}${pinMark(word)}`];
}

/** The `x` families whose **-r** resumes the whole word, seam and all, as a plain noun's does. */
const WHOLE_STEM_RESUMES: ReadonlySet<string> = new Set(["hookPrefix", "compound", "scope", "numeric"]);

/** A resume's gloss: a role pointer, an as-of word, the antecedent's stem, or with none the stem's own sense; undefined when none fits. */
function resumePieces(word: LexWord, tables: ClassifyTables, ctx: MorphGlossContext): string[] | undefined {
  const family = word.family;
  // A role pointer glosses its reach, part, and which event, never the referent (glosses.md § Anaphors).
  if (family.kind === "x" && family.xFamily === "pointer") {
    // **-r** is the participant itself and adds no suffix (pronouns.md#role-pointers).
    const suffix = word.ending === ENDING.resume ? "" : labelOf(POINTER_ENDING, word.ending, "pointer ending");
    return [`←${pointerFront(family.reachVowel, family.part)}.${labelOf(POINTER_VOWEL, family.pointerVowel, "pointer vowel")}${suffix}`];
  }
  // A resumed as-of word (`henar`, as-of.md#as-of: `-r` resumes that ledger, with no `/b/`) glosses its own word, ledger
  // or bookmark, with the arrow (`h-←as-of.ledger`), never the snapshot it takes; a hosted `henam` is not a resume.
  if (family.kind === "content" && isAsOfOverlay(word)) return [`←${word.overlay!.gloss}`];
  if (ctx.antecedent) return antecedentResumePieces(word, ctx.antecedent, tables);
  // No antecedent: a role compound keeps its arrow as a plain noun does, so the inverse spells **-r**
  // (`zwuzoguyor` → `z-←episode-agent-construct`; glosses.md § Round trip).
  if (family.kind === "x" && family.xFamily === "role" && !word.overlay) return [`←${xPieces(word, tables)[0]}`];
  // So does any other word built with `x`, the one you both know by its whole word (pronouns.md#resume-r,
  // hook-compounds.md#hook-prefixes: `zuoxuvuvur` → `z-←against-x-fight`), so it never shares a gloss with **-l**.
  if (family.kind === "x" && WHOLE_STEM_RESUMES.has(family.xFamily) && !word.overlay) {
    // A name of two given names stays a name (`zazozoxalazur` → `z-←Azozon-x-Alazun`), as one name does.
    const roots = [...family.leftRoots, ...(family.rightRoots ?? [])];
    if (family.xFamily === "compound" && roots.every((root) => houseCast()[root])) return [`←${roots.map((root) => nameLabel(root, tables.inventory)).join("-x-")}`];
    const [first, ...rest] = xPieces(word, tables);
    return [`←${first}`, ...rest];
  }
  if (family.kind === "content") {
    const house = family.roots.find((root) => houseCast()[root]);
    if (house) return [`←${nameLabel(house, tables.inventory)}`];
    // No antecedent: the stem's own sense, or the stem itself (glosses.md § Anaphors).
    // Overlay -r (map resolution, changeability, …) is an ending, not a resume.
    if (!word.overlay) {
      const stem = family.roots.join("");
      // A pinned resume (**-rl** / **-rm**) with no antecedent of that sense glosses the root in the pinned sense (`z-←loyalty`).
      const body = contentBody(word.resumeSense ? { ...word, ending: word.resumeSense } : word, family.roots, tables);
      if (body === stem) return [`←${quotePayload(stem)}${pinMark(word)}`];
      return [`←${body}${pinMark(word)}`];
    }
  }
  return undefined;
}

/** A word's gloss body as pieces, with no part letter prefix; `senseLabel` joins them with `-x-`, `-th-` or `-` by family. */
export function sensePieces(
  word: LexWord,
  tables: ClassifyTables,
  ctx: MorphGlossContext,
): string[] {
  const family = word.family;
  // A tag glosses its letter name, never the referent: `tag.A` assigns, `←tag.A` recalls, `←tag.A.part` shares;
  // a pseudonym is a name, so `tag.A.name` takes no arrow whether it assigns or recalls; a pair is `←tag.A+E` (glosses.md § Anaphors).
  if (family.kind === "tag") {
    const name = `tag.${family.vowels.map((vowel) => TAG_NAME[vowel]).join("+")}`;
    if (word.ending === ENDING.named) return [`${name}.name`];
    return [word.ending === ENDING.concrete ? name : `←${name}${word.ending === ENDING.abstract ? ".part" : ""}`];
  }
  // A say word: reach, whose say, the answer, and how it stands (`h-episode-patient-ALLOW-said`; glosses.md § Round trip, *Say words*).
  if (family.kind === "say") {
    return [[labelOf(REACH_VOWEL, family.reach, "say reach"), SAY_PART[family.part], labelOf(SAY_ANSWER, family.answer, "say answer"), labelOf(SAY_ENDING, word.ending, "say ending")].join("-")];
  }
  if (isResumeWord(word)) {
    const pieces = resumePieces(word, tables, ctx);
    if (pieces) return pieces;
  }
  switch (family.kind) {
    case "hook":
      return [hookLabel(family.members, ctx)];
    case "joinMarker": {
      const label = joinMarkerLabel(word, ctx);
      return [family.hook ? `${hookedJoinHookLabel(family.hook.extraNoun, word.pos)}-x-${label}` : label];
    }
    case "number":
      if (isDigitlessNumberBlank(word)) {
        const blank = numberBlankLabel(family.stem.marker, ctx.fillAsk);
        if (blank) return [blank];
      }
      return [
        `${numberLabel(family.stem, word.pos)}${numberMarkSuffix(word, ctx)}${numberSurfaceSuffix(writtenInLetters(word), family.stem, ctx)}`,
      ];
    case "x":
      return xPieces(word, tables, ctx.antecedent);
    case "writingSpan":
      return [writingSpanLabel(word, tables, ctx)];
    case "foreign":
      return [family.payload];
    case "content":
      return [contentBody(word, family.roots, tables)];
    case "hookCompound":
      return [contentBody(word, [family.leftRoot], tables)];
    default:
      return assertNever(family, "word family");
  }
}
