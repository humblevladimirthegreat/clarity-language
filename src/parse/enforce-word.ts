/** Word-shape checks, run on the token stream before the sentence grammar: each word's slot, ending and plural, tone marks, and `bl-` hosts. */
import { withoutOneEndingLetter, withoutSecondEnding, writeInstead, writtenBeside } from "../forms/word-reads.js";
import { parseWord } from "../forms/word.js";
import type { IToken } from "chevrotain";
import { pronounRoot } from "./pronoun-parts.js";
import { classify, type ClassifyTables, clauseSentences, isSameRoleRoot, isStandIn, lacksPinnedAbstract } from "./classify.js";
import { enforceAfterRow, enforceWordRow, wordRuleAllows } from "./enforce-rows.js";
import { ConstructionError, isAny } from "./enforce.js";
import { series } from "./enforce-structure.js";
import { isTopicCompound, linkerEnglish } from "./linkers.js";
import { rolePronounRoots } from "./resolve.js";
import { degreeJob } from "../forms/word-reads.js";
import { joinHook } from "./series.js";
import { isUnitWord } from "./stock-units.js";
import { hostedListCloses, hostedListSlip } from "./mark-context.js";
import { unlessRejected } from "./try-parse.js";
import { Tone, Period, QMark, Bang, IslandOpen, IslandClose, type TokenPayload, isLexWordPayload, HostedB, HostedOdo, LateOdo, HostedBJoined, HostedBShared, HostedBJoinedTagged, HostedTag, TagB, W, GPlain, GOnItem } from "./tokens.js";
import type { LexWord, RolePart, ToneRecord, ToneScope, NumberStem, NumberMarker } from "./types.js";
import { ENDING, ROLE, SERIES, VOWEL } from "../grammar/jobs.generated.js";

/** Slot-rule parts: the participant that sat in that slot (roles.md#role-compounds). */
const SLOT_PARTS: ReadonlySet<RolePart> = new Set([ROLE.subject, ROLE.object, ROLE.extraNoun]);

/**
 * A hooked join's word rows (hooked-joins.md): where it goes, and on `/h/` its join part and its hook
 * part. Each row's slots say what the word may be. `afterHook`: the word right before is a hook, whose landmark a `bl-`
 * hooked join is (`al blaexar bledohel`); no slot field says what stands before the word.
 */
function enforceHookedJoinWord(word: LexWord, tables: ClassifyTables, afterHook: boolean): void {
  if (!joinHook(word)) return;
  if (!(word.bl && afterHook)) enforceWordRow("hookedJoinSlot", word, tables);
  if (word.pos !== ROLE.adverb) return;
  enforceWordRow("hookedJoinRestrictor", word, tables);
  enforceWordRow("hookedJoinTime", word, tables);
}

/**
 * The marks, in the order a stack is read in whatever order it is written in ("their order doesn't matter: `?!` and
 * `!?` sound the same", tone-marks.md#showing-your-tone): the order of the page's own stacks, `?!`, `%;` and `&!`.
 */
const TONE_MARKS: Record<string, string> = {
  "?": "unsure",
  "%": "joking",
  "&": "contrast",
  ";": "warm",
  "!": "strong",
};

/**
 * A stack is `! ? % & ;` in any order, each at most twice. Returns the stack in the one order it is read in
 * (`TONE_MARKS`) with its mark names in that order, or undefined.
 */
function toneStack(mark: string): { mark: string; names: string[] } | undefined {
  const counts = new Map<string, number>();
  for (const char of mark) counts.set(char, (counts.get(char) ?? 0) + 1);
  if ([...counts].some(([char, count]) => !TONE_MARKS[char] || count > 2)) return undefined;
  const chars = Object.keys(TONE_MARKS).filter((char) => counts.has(char));
  return {
    mark: chars.map((char) => char.repeat(counts.get(char)!)).join(""),
    names: chars.map((char) => (counts.get(char) === 2 ? `${TONE_MARKS[char]}2` : TONE_MARKS[char]!)),
  };
}

/**
 * Tone-mark placement (speech-moves.md § tone marks). A mark is a valid mark
 * attached to a word, an island's opening `{`, or a span, or free-standing
 * before words of the same sentence. Returns the tokens without tone marks, the
 * `tone.*` constructions they used, and a record of each mark: what it colors.
 */
export function enforceTones(tokens: IToken[]): { tokens: IToken[]; constructions: string[]; tones: ToneRecord[] } {
  const kept: IToken[] = [];
  const constructions = new Set<string>();
  const tones: ToneRecord[] = [];
  tokens.forEach((token, i) => {
    if (token.tokenType !== Tone) {
      kept.push(token);
      return;
    }
    const { mark, attached } = token.payload as { mark: string; attached: boolean };
    const stack = toneStack(mark);
    if (!stack) throw new ConstructionError("toneStack", `"${mark}"`);
    const { names } = stack;
    const next = tokens[i + 1];
    let scope: ToneScope;
    if (!next || next.tokenType === Period || next.tokenType === QMark || next.tokenType === Bang) {
      throw new ConstructionError("toneTarget", `"${mark}" before ${next ? `"${next.image}"` : "the end"}`);
    } else if (!attached) {
      // Marks in a row are a stack even when spaced (`! ! zazawan`, `! !zazawan`).
      if (next.tokenType === Tone) throw new ConstructionError("toneStack", `"${mark} ${next.image}"`);
      scope = "rest";
    } else if (next.tokenType === IslandOpen) {
      scope = "island";
    } else if (next.tokenType === IslandClose) {
      throw new ConstructionError("toneTarget", `"${mark}" on a closing }`);
    } else if (isWritingSpan(next)) {
      scope = "span";
    } else if (next.tokenType === Tone) {
      throw new ConstructionError("toneStack", `"${mark}${next.image}"`);
    } else {
      scope = "word";
    }
    for (const name of names) constructions.add(`tone.mark.${name}`);
    if (names.length > 1) constructions.add("tone.mark.stack");
    constructions.add(`tone.scope.${scope}`);
    const words = tonedWords(tokens, i + 1, scope);
    const at = words[0]?.at;
    const initial = scope === "rest" && startsBody(tokens, i) && !cutShort(tokens, i + 1);
    if (at !== undefined) tones.push({ mark: stack.mark, names, scope, at, words, ...(initial ? { initial: true as const } : {}) });
  });
  // A mark attached to a word or span replaces a free-standing mark on that word, so a start mark that loses a word colors
  // only the words it keeps, as a later free-standing mark does (tone-marks.md#showing-your-tone).
  const own = new Set(tones.filter((tone) => tone.scope === "word" || tone.scope === "span").map((tone) => tone.words[0]));
  for (const tone of tones) {
    if (tone.scope !== "rest" || !tone.words.some((word) => own.has(word))) continue;
    tone.words = tone.words.filter((word) => !own.has(word));
    delete tone.initial;
  }
  return { tokens: kept, constructions: [...constructions], tones };
}

/**
 * Is a free-standing mark at the start of its sentence, or after nothing in it but `/y/` turn words (an act word, a
 * call)? Those words sit on the turn's left edge, never in the body, so the mark colors the whole body, "the words
 * after it, up to the period" (tone-marks.md#showing-your-tone), as a mark before them does: `yal ? zazozon vowurol.`
 * reads as `? zazozon vowurol.`.
 */
function startsBody(tokens: IToken[], at: number): boolean {
  for (let i = at - 1; i >= 0; i--) {
    const token = tokens[i]!;
    if (token.tokenType === Period || token.tokenType === QMark || token.tokenType === Bang) return true;
    const payload = token.payload as TokenPayload | undefined;
    if (!payload || !isLexWordPayload(payload) || payload.pos !== ROLE.act) return false;
  }
  return true;
}

/** Does a free-standing mark come after this one before the period, cutting its reach short? */
function cutShort(tokens: IToken[], from: number): boolean {
  for (let i = from; i < tokens.length && tokens[i]!.tokenType !== Period; i++) {
    if (tokens[i]!.tokenType === Tone && !(tokens[i]!.payload as { attached: boolean }).attached) return true;
  }
  return false;
}

/**
 * The words a tone colors, from the token after the mark: that word or span, the island up to its `}`, or, for a
 * free-standing mark, the words up to the period or the next free-standing mark, which takes over from its place on.
 */
function tonedWords(tokens: IToken[], from: number, scope: ToneScope): LexWord[] {
  const wordOf = (token: IToken | undefined): LexWord | undefined => {
    const payload = token?.payload as TokenPayload | undefined;
    return payload && isLexWordPayload(payload) ? payload : undefined;
  };
  if (scope === "word" || scope === "span") {
    const word = wordOf(tokens[from]);
    return word ? [word] : [];
  }
  const words: LexWord[] = [];
  let depth = 0;
  for (let i = from; i < tokens.length; i++) {
    const token = tokens[i]!;
    if (scope === "rest" && token.tokenType === Period) break;
    if (scope === "rest" && token.tokenType === Tone && !(token.payload as { attached: boolean }).attached) break;
    if (scope === "island" && token.tokenType === IslandOpen) depth++;
    if (scope === "island" && token.tokenType === IslandClose && --depth === 0) break;
    const word = wordOf(token);
    if (word) words.push(word);
  }
  return words;
}

/** A written span fence (`d[…]`, `th(…)`, `@<Sam>`), one token. */
function isWritingSpan(token: IToken): boolean {
  return /[[({<]/.test(token.image);
}

/** In a clause, a bare word on a same-role root ends in **-m** or **-l**; **-n** and **-r** have no reading (same-role-words.md). */
export function enforceSameRoleEndings(tokens: IToken[], tables: ClassifyTables): void {
  const words: LexWord[] = [];
  const sentenceOf: number[] = [];
  let sentence = 0;
  for (const token of tokens) {
    if (isAny(token, [Period, QMark, Bang])) sentence += 1;
    const payload = token.payload as TokenPayload | undefined;
    if (!payload || !isLexWordPayload(payload)) continue;
    words.push(payload);
    sentenceOf.push(sentence);
  }
  const clauses = clauseSentences(words, sentenceOf);
  words.forEach((word, i) => {
    if (!clauses.has(sentenceOf[i]!) || word.reading === "sameRole" || (word.ending !== ENDING.named && word.ending !== ENDING.resume)) return;
    if (isSameRoleRoot(word, tables)) throw new ConstructionError("sameRoleEnding", word.raw);
  });
}

/**
 * A `bl-` word completes the `/ɡ/`, `/h/` or `/th/` word, the hook, the likeness `/w/` word or the hooked join right
 * before it, so it needs that host; a plain `/b/` there is the recipient. In a hosted list, a hook's landmark list
 * included, every `/b/` item takes `bl-`, and the join word needs none (clause.md#extra-nouns). Only an `/h/` hooked join
 * takes a clause (hooked-joins.md#hooked-joins-clause). A `bl-` `u` join right after a landmark list's bare join is
 * hosted by that list (`blohahal blezahol bal blul`, set-joins.md#and-or-and-denying-a-whole-list). A list that a word
 * between its items and its join keeps open is named by that word ({@link hostedListSlip}).
 */
export function enforceLocks(tokens: IToken[], tables: ClassifyTables): void {
  let list = false;
  let landmarkList = false;
  let closedLandmarkList = false;
  let prev: LexWord | undefined;
  for (const [i, token] of tokens.entries()) {
    const before = prev;
    const word = tokenWord(token);
    prev = word;
    if (!word) continue;
    const afterLandmarkList = closedLandmarkList;
    closedLandmarkList = false;
    if (isAny(token, [HostedB, HostedOdo, LateOdo])) {
      if (isAny(token, [HostedB])) enforceUnitAmountHost(tokens, i);
      const joined = isAny(token, [HostedBJoined, HostedBShared, HostedBJoinedTagged]);
      if (joined) enforceListCloses(tokens, i + 1);
      // The parse marks a list at its second `bl-` word; it is one only if a `/b/` join closes it.
      list = joined && hostedListCloses(tokens, i + 1);
      landmarkList = false;
      continue;
    }
    if (list && word.pos === ROLE.extraNoun && word.family.kind !== "hook") {
      if (word.family.kind === "joinMarker" && !word.bl) {
        closedLandmarkList = landmarkList;
        list = false;
        continue;
      }
      // A plain tag names the item before it; a `bl-` one is an item (tag-pronouns.md#naming-with-a-tag).
      if (!word.bl && !isAny(token, [TagB, HostedTag])) throw new ConstructionError("blListItem", word.raw);
      continue;
    }
    if (list && !isAny(token, [W, GPlain, GOnItem])) list = false;
    if (word.bl && before) enforceAfterRow("hookedJoinClause", { word: before, after: word }, tables);
    // A hook's landmark list: `/b/` words, then a `/b/` join, after the first `bl-` member.
    if (word.bl && before && hostsLandmark(before)) {
      if (before.family.kind === "hook") enforceListCloses(tokens, i + 1);
      list = before.family.kind === "hook" && hostedListCloses(tokens, i + 1);
      landmarkList = list;
      continue;
    }
    if (afterLandmarkList && word.bl && word.family.kind === "joinMarker" && word.family.series === SERIES.not) continue;
    if (word.bl && before && word.family.kind === "joinMarker" && isAny(tokens[i - 1]!, [W])) throw new ConstructionError("joinDetail", `${before.raw} ${word.raw}`);
    if (word.bl) throw new ConstructionError("blNoHost", word.raw);
  }
}

/** The items of a hosted list from `from` on close with their join, and no word there keeps them from it. */
function enforceListCloses(tokens: IToken[], from: number): void {
  const slip = hostedListSlip(tokens, from);
  if (slip?.kind === "joinDetail") throw new ConstructionError("joinDetail", `${tokens[slip.at]!.image} ${tokens[slip.at + 1]!.image}`);
  if (slip) throw new ConstructionError("hostedItemRelation", tokens[slip.at]!.image);
}

/**
 * A stock unit's amount hosts nothing (measures-and-percent.md#measure-phrases): a `bl-` word right after the `ra` or
 * `ru` number on a unit noun, or after the fraction that follows it, has no host there. Any other `/ɡ/` number hosts
 * one, so this parse would not fail. On a hosted unit the amount is the token `Amount`, the parse stops on the `bl-`
 * word, and the row `slotlessHost`'s `onFailure` names it (`diagnoseParseError`, enforce.ts).
 */
function enforceUnitAmountHost(tokens: IToken[], at: number): void {
  const amount = (i: number): boolean => {
    const word = tokenWord(tokens[i]);
    return word?.pos === ROLE.adjective && word.family.kind === "number" && isCountMarker(word.family.stem.marker);
  };
  let i = at - 1;
  while (amount(i)) i -= 1;
  const unit = i < at - 1 && tokens[i] && !isAny(tokens[i]!, [HostedB]) ? tokenWord(tokens[i]!) : undefined;
  if (unit && isUnitWord(unit)) throw new ConstructionError("slotlessHost", `${tokens[at - 1]!.image} ${tokens[at]!.image}`);
}

/** A hook, or the likeness `/w/` word (`wewem`), takes its landmark as a `bl-` word (hooks.md#extra-noun). */
function hostsLandmark(word: LexWord): boolean {
  return word.family.kind === "hook" || (word.pos === ROLE.nextDescriber && word.overlay?.kind === "likeness");
}

function tokenWord(token: IToken | undefined): LexWord | undefined {
  const payload = token?.payload as TokenPayload | undefined;
  return payload && isLexWordPayload(payload) ? payload : undefined;
}

/** **-ln** and span `^@` name one thing a name applies to: a noun slot, an `/x/` topic, a `/y/` call, or a citation only (proper-names.md#name-instance--ln). */
function enforceNameInstance(word: LexWord): void {
  if (word.ending !== ENDING.nameInstance) return;
  if (word.gl || (word.pos && !wordRuleAllows("nameInstanceSlot", word.pos))) throw new ConstructionError("nameInstanceSlot", word.raw);
  const roots = word.family.kind === "content" ? word.family.roots : [];
  if (roots.some((root) => rolePronounRoots().has(root) || root === pronounRoot("topic") || root === pronounRoot("generic"))) {
    throw new ConstructionError("nameInstanceSlot", word.raw);
  }
}

/**
 * A stand-in fills a `/z/` `/d/` `/b/` slot, never `/ɡ/` `/h/` `/w/` `/th/` (row `standInRole` and its open half
 * `reserved.standInRole.hwth`), and `/v/` takes only the named `-rn` (`reserved.standInRole.verb`); `/x/` marks no role, so it takes no `-rl` / `-rm` stand-in (row `standInClause`,
 * stand-in-vowels.md#stand-in), and no `-rth` or `-rn` one, as `/y/` takes no stand-in ending at all (row
 * `reserved.standInRole.yx`, stand-in-vowels.md#stand-in-back). A hooked `/x/` join is no stand-in, which the rows' slots do not say.
 * The vowels `oe` name no content type, so no letter takes them with `-rn` (`reserved.standInNamed.oe`), and two vowels
 * are no stand-in vowel, so no letter takes them with `-rl`, `-rm` or `-rth` (`reserved.standInSeries`).
 */
function enforceStandIn(word: LexWord, tables: ClassifyTables): void {
  enforceWordRow("standInRole", word, tables);
  enforceWordRow("reserved.standInRole.hwth", word, tables);
  enforceWordRow("reserved.standInRole.verb", word, tables);
  enforceWordRow("reserved.standInNamed.oe", word, tables);
  enforceWordRow("reserved.standInSeries", word, tables);
  if (word.family.kind === "joinMarker" && word.family.hook) return;
  enforceWordRow("standInClause", word, tables);
  enforceWordRow("reserved.standInRole.yx", word, tables);
}

/**
 * The unpicked marker `wohevem` goes right before the word it marks, a `/th/`, `/h/`, `/ɡ/` or `/w/` word on `-m` whose
 * ending picks from a set, and says that pick is not claimed (knowing.md#when-unsure). Never before a `/y/` act word, a word
 * on another ending, or an ordinary noun or adjective, whose ending picks a sense. Before a join word it goes only on the
 * tie of a phrase list (`zoem`) or a hooked join on `-m` (comparatives.md#equatives-oe-shared-scale, hooked-joins.md#hooked-joins-endings). On a stand-in on
 * `-rm` the marker is `/ɡ/`: `gohevem` right after it, `glohevem` right before it (stand-in-vowels.md#stand-in).
 */
export function enforceUnpicked(word: LexWord, tokens: IToken[], i: number, tables: ClassifyTables): void {
  if (word.overlay?.kind !== "unpicked") return;
  if (word.pos === ROLE.adjective) return enforceUnpickedStandIn(word, tokenWord(tokens[word.gl ? i + 1 : i - 1]));
  if (word.pos !== ROLE.nextDescriber) return;
  const next = tokenWord(tokens[i + 1]);
  if (!next?.pos) return;
  // An act word (`yel`) is a join word by its letters, and the rule for its letter holds.
  if (next.family.kind === "joinMarker" && next.pos !== ROLE.act) return enforceUnpickedJoin(word, next);
  if (!wordRuleAllows("unpickedHost", next.pos)) throw new ConstructionError("unpickedHost", `${word.raw} ${next.raw}`);
  // A degree word is an ordinary adjective's degree whatever ending spells it (`welazem`, `wohalal`;
  // very-and-slightly.md#grading-a-quality), so it fails as an ordinary word before its ending is read.
  if (degreeJob(next, tables.inventory)) enforceAfterRow("unpickedContent", { word, after: next }, tables);
  enforceAfterRow("unpickedEnding", { word, after: next }, tables);
  enforceAfterRow("unpickedContent", { word, after: next }, tables);
}

/**
 * Right before a hooked join on `/h/` (`hexam`) no `/w/` word goes but the unpicked marker (list-structure.md#respectively),
 * though a degree word grades a plain restrictor there (`welazem hual`). The hooked joins of the other letters are join
 * words of a list, whose `/w/` slot `enforceRespectively` reads.
 */
export function enforceHookedRestrictorModifier(word: LexWord, tokens: IToken[], i: number): void {
  if (word.pos !== ROLE.nextDescriber || word.overlay?.kind === "unpicked") return;
  const next = tokenWord(tokens[i + 1]);
  if (next?.pos === ROLE.adverb && joinHook(next)) throw new ConstructionError("joinDetail", `${word.raw} ${next.raw}`);
}

/**
 * The plus-or-minus bound `w+-N` (`wruabal`) goes right before the number word it bounds, a `ra` or `ru` number with
 * digits on `/ɡ/` or `/h/`, and a bound in points (`yu`) before a figure in percent or points
 * (stacked-markers.md#stacked-markers). Run on every `/w/` number: each row picks out the bound itself.
 */
export function enforceErrorBound(word: LexWord, tokens: IToken[], i: number, tables: ClassifyTables): void {
  if (word.pos !== ROLE.nextDescriber || word.family.kind !== "number") return;
  const placed = { word, after: tokenWord(tokens[i + 1]) };
  enforceAfterRow("number.errorBoundHost", placed, tables);
  enforceAfterRow("number.errorBoundPoints", placed, tables);
}

/** Letters whose `oe` word is no tie of a phrase list: a stance join, a restrictor (`thoem`, `hoem`). */
const NO_TIE_LETTERS: ReadonlySet<string | undefined> = new Set([ROLE.stance, ROLE.adverb]);

/** The tie of a phrase list (`zoem`, `doem`, `boem`, `voem`, `goem`), whatever its ending. */
function isPhraseTie(join: LexWord): boolean {
  return series(join) === SERIES.equalRank && !NO_TIE_LETTERS.has(join.pos);
}

/** A join word whose ending the unpicked marker may leave open: the tie `zoem` or a hooked join (`zexam`), on `-m`. */
export function isUnpickedJoinHost(join: LexWord | undefined): boolean {
  if (join?.family.kind !== "joinMarker" || join.ending !== ENDING.abstract) return false;
  return Boolean(join.family.hook) || isPhraseTie(join);
}

/**
 * The unpicked marker before a join word, whose place the sentence grammar has no rule for on some letters (`wohevem thoem`),
 * so `diagnoseParseError` (enforce.ts) asks too, on the word where the parse stopped.
 */
export function enforceUnpickedJoinAt(tokens: IToken[], i: number): void {
  const word = tokenWord(tokens[i]);
  const join = tokenWord(tokens[i + 1]);
  if (word?.overlay?.kind !== "unpicked" || word.pos !== ROLE.nextDescriber || join?.family.kind !== "joinMarker" || joinHook(join)) return;
  enforceUnpickedJoin(word, join);
}

function enforceUnpickedJoin(word: LexWord, join: LexWord): void {
  if (isStandIn(join)) throw new ConstructionError("unpickedStandIn", `${word.raw} ${join.raw}`);
  if (!joinHook(join) && !isPhraseTie(join)) throw new ConstructionError("unpickedJoin", `${word.raw} ${join.raw}`);
  if (!isUnpickedJoinHost(join)) throw new ConstructionError("unpickedEnding", `${word.raw} ${join.raw}`);
}

/** `gohevem` right after, or `glohevem` right before, a stand-in (`dorm gohevem`); the stand-in ends in `-rm`. */
function enforceUnpickedStandIn(word: LexWord, standIn: LexWord | undefined): void {
  const pair = !standIn ? word.raw : word.gl ? writtenBeside(word, standIn) : writtenBeside(standIn, word);
  if (!standIn || !isStandIn(standIn)) throw new ConstructionError("unpickedStandIn", pair);
  if (standIn.ending !== ENDING.standInOpen) throw new ConstructionError("unpickedEnding", pair);
}

// The words that passed `enforceWord` under one set of tables, by all it depends on: the spelling, the reading, which a
// word's place can change (`mention`, `sameRole`), and `afterHook`. Cleared past the cap, as the parsed words are.
const passed = new WeakMap<ClassifyTables, Set<string>>();
const PASSED_CAP = 50_000;

/**
 * Runs the checks one word takes on its own, whatever its place: plural, holder, tag, retired roots, number, span,
 * stand-in, sake, label-reach, role and ability rows. Throws a `ConstructionError` at the first rule it breaks.
 * `afterHook`: the word right before it is a hook. A word that passed is not checked again: most words of a run come back
 * in every sentence.
 */
export function enforceWord(word: LexWord, tables: ClassifyTables, afterHook = false): void {
  let words = passed.get(tables);
  if (!words) passed.set(tables, (words = new Set()));
  const key = `${afterHook ? "hook " : ""}${word.reading} ${word.raw}`;
  if (words.has(key)) return;
  checkWord(word, tables, afterHook);
  if (words.size >= PASSED_CAP) words.clear();
  words.add(key);
}

/** The checks of {@link enforceWord}. */
function checkWord(word: LexWord, tables: ClassifyTables, afterHook: boolean): void {
  enforceHookedJoinWord(word, tables, afterHook);
  // A holder names people, so it takes -x like any noun (`thodumazawanx`, holder.md#naming-a-holder).
  const holder = word.family.kind === "x" && word.family.xFamily === "holder";
  // A topic word is a noun, so it takes -x like one (`xazawanx`, topic.md#topic-groups); a published linker does not.
  const topic = word.pos === ROLE.joiner && (word.family.kind === "content" || isTopicCompound(word)) && !linkerEnglish(word, tables.inventory);
  // The two exceptions no slot field holds stay here; the row `pluralOnPos` gives the letters that take -x, and
  // `reserved.pluralOnPos` the words that take none (`/h/`, `/w/`, a published linker), with the same rejection.
  if (word.plural && word.pos && !holder && !topic) {
    enforceWordRow("reserved.pluralOnPos", word, tables);
    enforceWordRow("pluralOnPos", word, tables);
  }
  enforceWordRow("topicOfTopic", word, tables);
  if (word.family.kind === "tag") enforceTag(word, tables);
  enforceWordRow("holderSeamW", word, tables);
  enforceWordRow("holderHost", word, tables);
  // The speaker is never a holder: your own view needs no seam (D-68, holder.md#what-the-holder-covers). The microphone as
  // the first root of a hyphenated name (`theyomuwexazozon`) is part of that name.
  if (holder && word.family.kind === "x" && word.family.rightRoots?.length === 1 && word.family.rightRoots[0] === pronounRoot("speaker")) throw new ConstructionError("holderSeamSpeaker", word.raw);
  enforceWordRow("joinPlural", word, tables);
  enforceWordRow("retiredSomeone", word, tables);
  enforceWordRow("retiredChannelRoot", word, tables);
  enforceWordRow("retiredNotYet", word, tables);
  enforceWordRow("retiredIntentionRoot", word, tables);
  enforceWordRow("retiredDeonticRoot", word, tables);
  enforceWordRow("retiredPurposeHinge", word, tables);
  // `wewel` has no closed reading (relations.md#like-nothing-else); raised here, before `enforceLocks` calls its `bl-` model hostless.
  enforceWordRow("likenessDegreeClosed", word, tables);
  // `/th/` + number (number-roles.md#number-as-stance-by-marker): `+` likelihood, `_` source, `#N` Nth-hand from 2.
  if (word.pos === ROLE.stance && word.family.kind === "number") for (const id of STANCE_NUMBER_ROWS) enforceWordRow(id, word, tables);
  if (word.pos === ROLE.nextDescriber && word.family.kind === "number") {
    enforceWordRow("number.reserved.degreeRank", word, tables);
    // The rest of `/w/` + number (number-roles.md#number-as-degree): a rank, the *how much?* blank, or *barely* / *almost*;
    // and the plus-or-minus bound (stacked-markers.md#stacked-markers), whose place `enforceErrorBound` checks.
    enforceWordRow("number.reserved.degreeCount", word, tables);
  }
  if (word.family.kind === "number") enforceThousandsGroups(word, word.family.stem);
  // A plus-or-minus number on `/ɡ/` (D-99): the bound is a `/w/` word before its figure. Before the percent row, so
  // `g+-2%` gets the advice that names the `/w/` form.
  enforceWordRow("number.reserved.boundOnG", word, tables);
  // Percent (measures-and-percent.md#percent-and-percentage-points): only a `ra` or `ru` number takes `yo` or `yu`, the
  // bound on `/w/` aside (stacked-markers.md#stacked-markers), and a word with either takes no exponent. The rows name no letter, so they read a numeric prefix's body too.
  enforceWordRow("number.percentMarker", word, tables);
  enforceWordRow("number.percentExponent", word, tables);
  // No exponent takes a zero in front of its digits (`g+e03`), a numeric prefix's included (D-106).
  enforceWordRow("number.reserved.exponentZeroInFront", word, tables);
  // Nor a second `yo` or `yu` group (`g+2%,300%`).
  enforceWordRow("number.percentGroups", word, tables);
  // Nor `yo` or `yu` on a digit group before the last (`g+2%,300`).
  enforceWordRow("number.percentNotLast", word, tables);
  if (word.family.kind === "x" && word.family.xFamily === "numeric" && word.family.numberStem) {
    enforceThousandsGroups(word, word.family.numberStem);
    // A numeric prefix's `ruo` body takes no digitless exponent at all, with digits before it (`#-1e`, `#-12e`) or not.
    enforceWordRow("numeric.reserved.rankFromEndSpecial", word, tables);
    // Nor does its `rue` body take any exponent (D-61), as the free label below zero takes none.
    enforceWordRow("numeric.reserved.negativeLabelSpecial", word, tables);
  }
  // A special value comes from `ra`, `ru` or `ro`, never `ruo` (special-values.md#special-values). The row names no
  // letter, so it also covers the `/x/` words of `number.reserved.discourseFromEnd`, with the same rejection.
  if (word.family.kind === "number") enforceWordRow("number.reserved.fromEndSpecial", word, tables);
  // A kin number (generations.md#kin-generations) has no count from the end, since no relative is the farthest, and no
  // zero, since none is closer than the closest. Off the noun letters both still count members (`x#-1e2`, `x#0e0`).
  enforceWordRow("number.reserved.kinFromEnd", word, tables);
  enforceWordRow("number.reserved.kinZero", word, tables);
  // Nor from `rue`, the label below zero, which takes no exponent at all, with digits or not: a label has no magnitude
  // (D-61, special-values.md#special-values).
  if (word.family.kind === "number") enforceWordRow("number.reserved.negativeLabelSpecial", word, tables);
  // Nor does a date, `roe`, take a digitless exponent, with digits before it or not: the special values come from
  // three markers, and a date has no end to name (special-values.md#special-values).
  if (word.family.kind === "number") enforceWordRow("number.reserved.dateSpecial", word, tables);
  // Nor an exponent with digits (`h_#22,7e3`): no page says which of a date's fields it would scale (special-values.md#special-values).
  if (word.family.kind === "number") enforceWordRow("number.reserved.dateExponent", word, tables);
  // A date has at most three fields, and its year is one digit group (D-101, digit-strings.md#time): `h_#22,7,2,026`.
  if (word.family.kind === "number") enforceWordRow("number.reserved.dateFields", word, tables);
  // Under `/x/` a wiped amount numbers no point (D-96, special-values.md#ordinal-rank-annihilated-0e); the struck point is `xromowal`.
  if (word.family.kind === "number") enforceWordRow("number.reserved.discourseZeroAmount", word, tables);
  // Nor does an unbounded or hair-over amount (D-97, special-values.md#special-number-as-discourse); `xruwul` stays.
  if (word.family.kind === "number") enforceWordRow("number.reserved.discourseAmountLandmark", word, tables);
  // The generic pronoun (`zeyen`) takes no -x, as a noun or a holder's right root (pronouns.md#generic-pronoun).
  enforceWordRow("genericPlural", word, tables);
  // Only a digit-string label with digits takes -x on a number: `z_90x` *the ’90s* (digit-strings.md#plural-labels).
  if (word.plural && word.family.kind === "number") enforceWordRow("numberPlural", word, tables);
  // After `joinPlural` and `numberPlural`, which raise first on a plural `/y/` force, polar or number word.
  enforceWordRow("pluralInterjection", word, tables);
  const family = word.family;
  // Under `/y/` only an opaque or cite span calls or reacts (spans.md#y-spans).
  enforceWordRow("ySpanType", word, tables);
  // Which slots a span fills (spans.md#pos): an aside not under `/z/ /d/ /b/ /v/` or `/x/`, a cite, mention or
  // opaque not under `/th/`. The rows' slots name the bracket, so they pick out span words only.
  enforceWordRow("reserved.spanSlot", word, tables);
  enforceWordRow("reserved.spanSlotTopicAside", word, tables);
  // `-ln` on a join word has no one thing to name (proper-names.md#name-instance--ln), whatever its letter.
  enforceWordRow("reserved.joinNameInstance", word, tables);
  enforceNameInstance(word);
  // A stacked join `-r` on `z d b v x g h` (joins.md#unspecified-member-r-phrase); on `/th/`, `pushGap` (resolve.ts).
  enforceWordRow("stackedJoinResume", word, tables);
  enforceStandIn(word, tables);
  enforceWordRow("sequenceSeries", word, tables);
  enforceWordRow("stanceJoinNamed", word, tables);
  // A sake word (sakes.md#word-shape): its letter, one stance vowel, prescription `the` on `/th/` only, no `-n`.
  if (family.kind === "x" && family.xFamily === "sake") {
    if (word.pos) enforceWordRow("sakeSlot", word, tables);
    enforceWordRow("sakeStackedVowel", word, tables);
    enforceWordRow("emotionTail", word, tables);
    if (family.stanceVowel === VOWEL.front && word.pos) enforceWordRow("prescriptionSlot", word, tables);
    enforceWordRow("sakeEnding", word, tables);
  }
  // A sake root + `th` + vowel + **-n** + tail is not a lateral; a sake word never takes **-n** (sakes.md#word-shape).
  if (family.kind === "x" && family.xFamily === "lateral" && family.leftRoots.some((root) => tables.sakeRoots.has(root))) {
    throw new ConstructionError("sakeEnding", word.raw);
  }
  if (family.kind === "x" && family.landmark && word.pos) enforceWordRow("landmarkLateralSlot", word, tables);
  if (family.kind === "x" && family.xFamily === "scope") {
    // Label reach on /w/ /th/ /x/ /y/ (label-seams.md#reach-vowels).
    if (word.pos) enforceWordRow("labelReachSlot", word, tables);
    enforceWordRow("labelReachArrow", word, tables);
    enforceWordRow("labelReachGravity", word, tables);
    enforceWordRow("reserved.labelReachStem", word, tables);
  }
  // A role compound (roles.md#saying-someone-does-it): an overlay word skips the check. The row `roleCompoundSlot` gives
  // its slots; on `/h/` only a slot part `z d b` acts as one, which no slot field holds, so that test stays code.
  if (family.kind === "x" && family.xFamily === "role" && !word.overlay) {
    if (word.pos) enforceWordRow("roleCompoundSlot", word, tables);
    if (word.pos === ROLE.adverb && !(family.part && SLOT_PARTS.has(family.part))) throw new ConstructionError("roleCompoundSlot", word.raw);
    enforceWordRow("roleCompoundStem", word, tables);
  }
  if (family.kind === "x" && family.xFamily === "hookPrefix" && word.pos) enforceWordRow("hookPrefixSlot", word, tables);
  // An ability word on the row `abilitySlot`'s letters (can-and-cant.md#can-xa); the hostless ability root `oda` on the
  // row `odaSlot`'s, never as a name (`odaxon.`, a bid's shape; can-and-cant.md#ability-fallback), and on the row
  // `odaEnding`'s endings.
  if (family.kind === "x" && family.xFamily === "ability") {
    const hostless = tables.hostlessAbilityRoot !== null && family.leftRoots[0] === tables.hostlessAbilityRoot;
    if (hostless) {
      enforceWordRow("odaSlot", word, tables);
      enforceWordRow("odaEnding", word, tables);
    } else if (word.reading === "ability" && word.pos) enforceWordRow("abilitySlot", word, tables);
  }
  enforceEndingLetters(word, tables);
  // The bound on any other letter but `/w/`, after the rows whose message fits `d+-25%` (percent) and `z~rual` (a mark and an ending).
  enforceWordRow("number.errorBoundLetter", word, tables);
  // `-rm` resumes the abstract sense, so a root with none has no such word, as it has no `-m` word (word-endings.md#abstract-m).
  if (lacksPinnedAbstract(word, tables)) throw new ConstructionError("noAbstractSense", word.raw);
}

/**
 * An ending whose letters the word has no reading for, last, so that a word's own rows speak first: `-rn` off a stand-in
 * (`zodozern`), `-rl` / `-rm` where `-r` resumes no root (`thomarl`, `growubarl`), and a number's ending letter beside its
 * mark (`g~+3l`). The error names the word to write.
 */
function enforceEndingLetters(word: LexWord, tables: ClassifyTables): void {
  const detail = (): string => writeInstead(word, withoutOneEndingLetter(word, tables.inventory).filter((text) => isWord(text, tables)));
  enforceWordRow("reserved.standInEnding", word, tables, undefined, detail);
  enforceWordRow("reserved.pinnedEnding", word, tables, undefined, detail);
  enforceWordRow("number.reserved.markAndEnding", word, tables, undefined, () => writeInstead(word, [withoutSecondEnding(word, tables.inventory)!]));
}

/** Whether `text` is one word that its own rows accept. */
function isWord(text: string, tables: ClassifyTables): boolean {
  return unlessRejected(() => {
    enforceWord(classify(parseWord(text, tables.wordParser), tables), tables);
    return true;
  }) ?? false;
}

const isMinus = (m: NumberMarker) => m === "-";

/** True for the rank marker of a number, `ro` or its shorthand `#` (a rank from the start). */
export const isRankMarker = (m: NumberMarker) => m === "#";

/**
 * The rows a `/th/` number runs, in the order the parser raises them: `th#-` first, then a minus with digits, a likelihood
 * out of range, then the hand depth.
 */
const STANCE_NUMBER_ROWS = ["number.reserved.stanceFromEnd", "number.reserved.stanceMinus", "number.reserved.stanceLikelihoodRange", "handDepth", "handDepth.digitless"];

const isCountMarker = (m: NumberMarker) => m === "+" || isMinus(m);

/**
 * A count's groups with no exponent count in thousands, as English commas do (`g+5,860`), so in a run of
 * such groups each one after the first has three digits and the first at most three (`g+1234,567` is not split
 * where English writes its commas, though one run `g+1234567` is); `g+1,5` reads as a decimal comma (*1.5* is `g+1.5`).
 * A rank's comma (a place within a place) and a code's fields are not counts (digitless-exponents.md#group-separator).
 */
export function enforceThousandsGroups(word: LexWord, stem: NumberStem): void {
  if (!isCountMarker(stem.marker)) return;
  const whole = (group: NumberStem["groups"][number]) => (group.mantissa ?? "").split(".")[0]!.length;
  stem.groups.forEach((group, i) => {
    const prev = stem.groups[i - 1];
    if (!prev || prev.exponentDigits || group.exponentDigits || group.code !== undefined) return;
    if (whole(group) !== 3 || (i === 1 && whole(prev) > 3)) throw new ConstructionError("thousandsGroup", word.raw);
  });
}

/**
 * Tag pronouns (tag-pronouns.md#naming-with-a-tag): `/z/` `/d/` `/b/` only (`/y/` `/x/` closed by D-24, the rest open),
 * gl- never; **-l** / **-r** / **-m** / **-n**; no **-x** on **-m** (a share); a pair (`zwaor`) recalls or shares only.
 */
function enforceTag(word: LexWord, tables: ClassifyTables): void {
  enforceWordRow("tagSlot", word, tables);
  enforceWordRow("tagEnding", word, tables);
  enforceWordRow("tagPairAssign", word, tables);
  enforceWordRow("tagPlural", word, tables);
}
