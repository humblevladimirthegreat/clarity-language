/** Morph-gloss label builders: hooks, joins, numbers, content words ([glosses.md](../../docs/meta/glosses.md)). */

import { hookCompoundGloss, SAME_ROLE_POS, STAND_IN_SERIES, type ClassifyTables } from "./classify.js";
import { type PublishedRow } from "../lexicon-search.js";
import { CLOSED } from "../closed-roots.js";
import { pronounRoot } from "./pronoun-parts.js";
import { assertNever, invariant } from "../assert.js";
import { linkerEnglish } from "./linkers.js";
import { degreeJob, senseKey } from "../forms/word-reads.js";
import { stripFlagSuffix } from "../flag-label.js";
import { ENDING, ROLE, SERIES } from "../grammar/jobs.generated.js";
import { isSingleVowel } from "../forms/vowel-parts.js";
import type { Ending, LexOverlay, LexWord, NumberStem, Pos, Series } from "./types.js";
import { sensePieces } from "./morph-gloss.js";
import { jobOfCodeIn, type FormInventory } from "../forms/inventory.js";
import type { ParserHookInClauseJob } from "../grammar/sets.generated.js";
import { nameLabel, writtenNameRoot } from "../forms/name-labels.js";
import { writtenMarkerJob } from "../forms/number-marker.js";
import { houseCast, NUMBER_MARK_SUFFIX, specialPronoun, markedPronoun, STANCE_FILL_ASK, LIST_VERB, JOIN_RELATION, DISCOURSE_HOOK_GLOSS, DISCOURSE_ADD_NAMED, HOOK_IN_CLAUSE_GLOSS, EXTRA_NOUN_LABEL, TURN_JOB_GLOSS, STANCE_JOB_GLOSS, POLAR_JOB_GLOSS, degreeLabel, ABILITY_STANCE, ABIL_ABSTRACT, REACH_VOWEL, SAKE_STANCE, SAKE_GRAIN, EMOTION_URGE, EMOTION_DURATION, GREETING_STANCE, roleFront, POINTER_ENDING, POINTER_VOWEL, labelOf, GlossLabelError, UnknownWordError, type MorphGlossContext, formatNumberGroup, cardinalEnglish, ordinalEnglish, HOOK_EXTRA_NOUN_GLOSS, standaloneJoinGloss } from "./morph-gloss-tables.js";
import { firstMemberText, isMemberJob, memberCode, type MemberJob, memberSpelling, memberText } from "../forms/set-jobs.js";
import { HOOK_MEMBER_SETS, type HookLabels, hookMemberOfParts, type HookMembers, hookParts, type HookParts, spanJobOfColumn } from "../forms/hook-members.js";
import { actPartsJob, hostKey, sensePartsOf } from "../forms/word-codes.js";
import { joinSeriesNames } from "./series.js";

/** English / TAG body of one word (no PoS prefix). Overlay chips use this. */
export function senseLabel(
  word: LexWord,
  tables: ClassifyTables,
  ctx: MorphGlossContext = {},
): string {
  if (word.family.kind === "x" && word.family.xFamily === "holder") {
    const body = sensePieces(word, tables, ctx).join("-");
    return word.plural ? `${body}-x` : body;
  }
  const joiner =
    word.family.kind === "x" && (word.family.xFamily === "sake" || word.family.xFamily === "scope" || word.family.xFamily === "lateral")
      ? "-th-"
      : "-x-";
  let body = sensePieces(word, tables, ctx).join(joiner);
  // **-ln**: one thing the name applies to (proper-names.md#name-instance--ln).
  if (word.ending === ENDING.nameInstance) body += ".instance";
  if (word.plural) return body ? `${body}-x` : "-x";
  return body;
}

/** **-n** names; **-ln** is one thing that name applies to, glossed as the name plus `.instance`. */
function isNameEnding(ending: Ending | undefined): boolean {
  return ending === ENDING.named || ending === ENDING.nameInstance;
}

/** Written span bracket → its gloss label: `[` cite, `(` aside, `<` opaque ([spans.md](../../docs/grammar/beginner/spans.md#writing)). */
export const WRITTEN_SPAN: Record<string, string> = { "[": "CITE", "(": "ASIDE", "<": "OPAQUE" };

/** A range hook's gloss by its `parser.SPAN_VOWELS` job (ranges.md#ranges). */
const SPAN_GLOSS: Readonly<Record<string, string>> = {
  bothEndsIn: "through",
  secondEndOut: "through-excluding",
  outsideOnly: "outside",
  bothEndsOut: "strictly-between",
  inOrder: "taking-turns",
};

/**
 * A range hook's gloss (ranges.md#ranges) by its member's column and ending (hook-members.ts `hookParts`): -m `.approx`,
 * -n `.named`, -r `some.`.
 */
export function spanHookLabel({ column, ending }: HookParts): string {
  // A column no range hook has is a gloss label error.
  const gloss = labelOf(SPAN_GLOSS, spanJobOfColumn(column) ?? column, "range hook job");
  switch (ending) {
    case ENDING.concrete:
      return gloss;
    case ENDING.abstract:
      return `${gloss}.approx`;
    case ENDING.named:
      return `${gloss}.named`;
    case ENDING.resume:
      return `some.${gloss}`;
    default:
      throw new Error(`a range hook on the ending ${ending}`);
  }
}

/** Each table a hook's gloss is read from, by the hook's members: its label there, or undefined when the table has no row for it. */
const HOOK_TABLES = {
  span: (members: HookMembers): string | undefined => {
    const found = hookParts(members);
    return spanJobOfColumn(found.column) === undefined ? undefined : spanHookLabel(found);
  },
  extraNoun: ({ extraNoun }: HookMembers): string | undefined => (extraNoun === undefined ? undefined : HOOK_EXTRA_NOUN_GLOSS[extraNoun]),
  discourse: ({ discourseHook, extraNoun }: HookMembers): string | undefined =>
    discourseHook !== undefined ? DISCOURSE_HOOK_GLOSS[discourseHook] : extraNoun === DISCOURSE_ADD_NAMED.hook ? DISCOURSE_ADD_NAMED.label : undefined,
  inClause: ({ extraNoun }: HookMembers): string | undefined => {
    const job = extraNoun === undefined ? undefined : jobOfCodeIn("parser.HOOK_IN_CLAUSE", memberCode("parser.HOOK_EXTRA_NOUN", extraNoun));
    return job === undefined ? undefined : HOOK_IN_CLAUSE_GLOSS[job as ParserHookInClauseJob];
  },
};

/** A hook's label in one of {@link HOOK_TABLES}; a hook the table has no row for is a gloss label error. */
function hookLabelIn(table: keyof typeof HOOK_TABLES, members: HookMembers, what: string): string {
  const label = HOOK_TABLES[table](members);
  if (label === undefined) throw new GlossLabelError(`no ${what} gloss label for ${JSON.stringify(firstMemberText(HOOK_MEMBER_SETS, members))}`);
  return label;
}

/** An in-clause hook's label by its column and ending, as a reading holds a hook: the glosser's own (`HOOK_IN_CLAUSE_GLOSS`). */
export const inClauseHookLabel: HookLabels = (found) => {
  const extraNoun = hookMemberOfParts("extraNoun", found);
  return extraNoun === undefined ? undefined : HOOK_TABLES.inClause({ extraNoun });
};

/** An extra-noun hook's label by its column and ending, as a reading holds a hook; undefined for a point-back (`EXTRA_NOUN_LABEL`). */
export const extraNounHookLabel: HookLabels = (found) => {
  const extraNoun = hookMemberOfParts("extraNoun", found);
  return extraNoun === undefined ? undefined : EXTRA_NOUN_LABEL[extraNoun];
};

/** A hook's gloss by its members and the job the parser gave it: a range, the extra-noun grid, a discourse hook, or else an in-clause hook (hooks.md). */
export function hookLabel(members: HookMembers, ctx: MorphGlossContext): string {
  const job = ctx.hookJob;
  switch (job) {
    case "span":
      return hookLabelIn("span", members, "range hook");
    case "resume":
    case "extraNoun":
    case "genitive":
    case "zone":
      return hookLabelIn("extraNoun", members, "extra-noun hook");
    case "discourse":
      return hookLabelIn("discourse", members, "discourse hook");
    case "clause":
    case "stray":
    case "plainLandmark":
      return HOOK_TABLES.inClause(members) ?? hookLabelIn("discourse", members, "hook");
    case undefined:
      // No job: a word glossed alone (the inspector's word cards, a rejected sentence) reads the hook as in a clause
      // where it has that reading, else by its first other job.
      return HOOK_TABLES.inClause(members) ?? HOOK_TABLES.discourse(members) ?? HOOK_TABLES.extraNoun(members) ?? hookLabelIn("span", members, "hook");
    default:
      return assertNever(job, "hook job");
  }
}

/** On `/h/`, a hooked join's point-back names a time, by its `parser.HOOK_EXTRA_NOUN` job (hooked-joins.md#hooked-joins-time). */
const HOOKED_JOIN_TIME_RESUME: Readonly<Record<string, string>> = { inThere: "within.then", there: "at.then", fromThere: "since.then" };

/** A hooked join's hook by its `parser.HOOK_EXTRA_NOUN` job (`at`, `near`, `there`; hooked-joins.md#hooked-joins); a hook the grid has no job for is a gloss label error. */
export function hookedJoinHookLabel(hook: MemberJob<"parser.HOOK_EXTRA_NOUN"> | undefined, pos: Pos | undefined): string {
  if (hook === undefined) throw new GlossLabelError("no hooked-join hook gloss label for a hook off the extra-noun grid");
  if (pos === ROLE.adverb && Object.hasOwn(HOOKED_JOIN_TIME_RESUME, hook)) return HOOKED_JOIN_TIME_RESUME[hook]!;
  return labelOf(HOOK_EXTRA_NOUN_GLOSS, hook, "hooked-join hook");
}

/** A series as a message shows it: its letters, or the value itself when it is no series. */
const seriesShown = (series: Series): string => (isMemberJob("parser.JOIN_SERIES", series) ? memberText("parser.JOIN_SERIES", series) : String(series));

/** A list verb's gloss by its join series (list-verbs.md#list-verbs). */
export function listVerbLabel(series: Series): string {
  return labelOf(LIST_VERB, series, "list verb");
}

/**
 * A join word's gloss by its reading: a sentence stand-in, list verb, join-relation, act or polar word, restrictor, or
 * plain join (glosses.md § Underspecification and joins). An act or polar word glosses by its job
 * ({@link actWordLabel}), a plain join by its series'.
 */
export function joinMarkerLabel(word: LexWord, ctx: MorphGlossContext): string {
  const family = word.family;
  invariant(family.kind === "joinMarker", () => `joinMarkerLabel on a ${family.kind} word: ${word.raw}`);
  const { series } = family;
  const ending = word.ending;

  if ((word.reading === "standInNamed" || ctx.dependentVerb) && word.pos === ROLE.verb) {
    const verbalDependent: Record<string, [string, string]> = {
      [SERIES.and]: ["state", "offer-as-view"],
      [SERIES.rankMore]: ["command", "request"],
      [SERIES.orExactlyOne]: ["question", "invite-answer"],
      [SERIES.not]: ["prohibit", "caution-against"],
      [SERIES.andOr]: ["agree", "tentatively-agree"],
      [SERIES.anythingBut]: ["decline-to", "hesitate-to"],
      [SERIES.inOrder]: ["confirm", "tentatively-confirm"],
      [SERIES.rankLess]: ["deny", "express-doubt"],
      [SERIES.everythingBut]: ["reject-premise", "question-framing"],
    };
    const action = verbalDependent[series];
    if (!action) throw new GlossLabelError(`no verbal dependent gloss label for "${seriesShown(series)}"`);
    return action[0];
  }

  if (word.reading === "standInNamed") {
    const namedContent: Record<string, string> = {
      [SERIES.and]: "statement",
      [SERIES.rankMore]: "command",
      [SERIES.orExactlyOne]: "question",
      [SERIES.not]: "prohibition",
      [SERIES.andOr]: "agreement-to",
      [SERIES.anythingBut]: "refusal-to",
      [SERIES.inOrder]: "confirmation",
      [SERIES.rankLess]: "denial-that",
      [SERIES.everythingBut]: "premise-rejection",
    };
    return labelOf(namedContent, series, "named stand-in");
  }

  if (word.reading === "standInBack") {
    const backContent: Record<string, string> = {
      [SERIES.and]: "that-same-claim",
      [SERIES.rankMore]: "that-same-instruction",
      [SERIES.orExactlyOne]: "that-same-question",
      [SERIES.not]: "that-same-prohibition",
    };
    return labelOf(backContent, series, "stand-in back");
  }

  if (word.reading === "listVerb") return listVerbLabel(series);
  if (word.reading === "joinRelation") {
    if (word.pos === ROLE.adverb && series === SERIES.not) return "refusing";
    return labelOf(JOIN_RELATION, series, "join-relation");
  }

  if (word.pos === ROLE.act) {
    const act = actWordLabel(word);
    if (act !== undefined) return act;
  }

  if (word.reading === "restrictor") {
    return restrictorLabel(series, ending, ctx.restrictorListed, ctx.fillAsk);
  }

  return fenceJoinLabel(series, ending, word.pos, ctx);
}

/** The label tables of the act word sets, each with what its miss is called. */
const ACT_WORD_TABLES: Readonly<Record<string, { table: Readonly<Record<string, string>>; what: string }>> = {
  "closed.turn": { table: TURN_JOB_GLOSS, what: "turn word" },
  "closed.stance": { table: STANCE_JOB_GLOSS, what: "stance act word" },
  "closed.polar": { table: POLAR_JOB_GLOSS, what: "polar word" },
};

/**
 * An act or polar word's gloss by its job (firm-soft.md#firm-or-soft-act, polar-inventory.md#the-six-polar-words),
 * which its series and ending name: a `closed.turn` word the firm act, a `closed.stance` word the soft act or the act
 * held for now, a `closed.polar` word its answer. `undefined` for a word in none of the three sets.
 */
function actWordLabel(word: LexWord): string | undefined {
  const { family } = word;
  if (family.kind !== "joinMarker" || family.hook || word.plural || !isMemberJob("parser.JOIN_SERIES", family.series) || word.ending === undefined) return undefined;
  const found = actPartsJob(family.series, word.ending);
  const labels = found && ACT_WORD_TABLES[found.set];
  return labels && labelOf(labels.table, found.job, labels.what);
}

/**
 * A plain join word's gloss by its series, ending and role letter (glosses.md § Underspecification and joins): a stand-in
 * clause on **-rl** / **-rm**, the member a join on **-r** stands for (or asks for, under a fill-ask question), a clause
 * sequence on `/x/`, the standalone job of a join with no items (`none`, `no-options`), else its series' job, `.open`
 * on **-m** and `.named` on **-n**. The glosser and the realizer both write a join's label with it.
 */
export function fenceJoinLabel(
  series: Series,
  ending: Ending | undefined,
  pos: Pos | undefined,
  ctx: MorphGlossContext,
): string {
  if (ending === ENDING.standInLocked || ending === ENDING.standInOpen) {
    const open = ending === ENDING.standInOpen ? ".open" : "";
    if (series === SERIES.orExactlyOne) return `whether-clause${open}`;
    if (series === SERIES.rankMore) return `to-clause${open}`;
    if (series === SERIES.not) return `lest-clause${open}`;
    if (series === SERIES.and) return `that-clause${open}`;
    // Two vowels are no stand-in vowel (`reserved.standInSeries`), so no such word opens a clause.
    throw new GlossLabelError(`no stand-in gloss label for "${seriesShown(series)}-${memberText("parser.WORD_ENDING_CONSTRUCTIONS", ending)}"`);
  }
  // Nor does one point back on `-rth` (`reserved.standInSeries`); a one-vowel `-rth` stand-in is `standInBack`'s, above.
  if (ending === ENDING.standInBack && !STAND_IN_SERIES.has(series)) throw new GlossLabelError(`no stand-in gloss label for "${seriesShown(series)}-${memberText("parser.WORD_ENDING_CONSTRUCTIONS", ending)}"`);

  if (ending === ENDING.resume) {
    if (ctx.fillAsk) {
      // Stance fill-ask asks for grounds, not a person: each series its own question.
      const stanceAsk = pos === ROLE.stance ? STANCE_FILL_ASK[series] : undefined;
      if (stanceAsk) return stanceAsk;
      if (series === SERIES.not) return "wh-else";
      if (series === SERIES.orExactlyOne) return "any";
      if (series === SERIES.rankMore) return "which-rank";
      return "wh";
    }
    if (series === SERIES.not) return "something-else";
    if (series === SERIES.orExactlyOne) return "anything";
    if (series === SERIES.rankMore) return "whatever-ranks";
    return "something";
  }

  if (ending === ENDING.named && pos === ROLE.joiner) {
    const sequence: Record<string, string> = {
      [SERIES.and]: "and-then",
      [SERIES.orExactlyOne]: "or-else",
      [SERIES.not]: "and-then-not",
      [SERIES.andOr]: "and-or-else",
      [SERIES.rankLess]: "and-before-that",
    };
    if (sequence[series]) return sequence[series];
  }

  if (ctx.kindReference && series === SERIES.everythingBut && ending === ENDING.named) return "the-kind";
  // Open **e** leaves the pick optional, so it is no longer *exactly one*.
  if (series === SERIES.orExactlyOne && ending === ENDING.abstract) return "or.open";
  // Open **ue** alone is *anything offered*, not *anything, as far as I know* (set-joins.md#set-joins-with-one-item-or-none).
  if (ctx.standaloneJoin && series === SERIES.anythingBut && ending === ENDING.abstract) return "anything-offered";
  const job = (ctx.standaloneJoin ? standaloneJoinGloss(series) : undefined) ?? joinSeriesNames(series)?.label;
  if (job === undefined) throw new GlossLabelError(`no join series gloss label for "${seriesShown(series)}"`);
  if (ending === ENDING.abstract) return `${job}.open`;
  if (ending === ENDING.named) return `${job}.named`;
  return job;
}

function restrictorLabel(
  series: Series,
  ending: Ending | undefined,
  listed: boolean | undefined,
  fillAsk: boolean | undefined,
): string {
  if (ending === ENDING.resume) {
    if (series === SERIES.and) return fillAsk ? "when" : "sometimes";
    if (series === SERIES.orExactlyOne) return "anytime";
    if (series === SERIES.not) return "some-other-time";
    if (series === SERIES.rankMore) return fillAsk ? "when-best" : "preferred-time";
    if (series === SERIES.equalRank) return "equally-often";
    throw new GlossLabelError(`no restrictor gloss label for "${seriesShown(series)}-r"`);
  }
  const open = ending === ENDING.abstract ? ".open" : "";
  if (series === SERIES.and) {
    if (!listed) return `never${open}`;
    if (ending === ENDING.abstract) return "when.open";
    return "only-when";
  }
  if (series === SERIES.everythingBut) return `${listed ? "always-except" : "always"}${open}`;
  if (series === SERIES.not) return `not-when${open}`;
  if (series === SERIES.orExactlyOne) return `when-one${open}`;
  if (series === SERIES.rankMore) return `when-ranked${open}`;
  if (series === SERIES.equalRank) return `equally-when${open}`;
  if (series === SERIES.andOr) return `when-any-of${open}`;
  if (series === SERIES.anythingBut) return `anytime-except${open}`;
  if (series === SERIES.inOrder) return `when-in-order${open}`;
  if (series === SERIES.rankLess) return `when-last${open}`;
  throw new GlossLabelError(`no restrictor gloss label for "${seriesShown(series)}"`);
}

/** A numeric prefix's speech marker as its shorthand symbol (number-markers.md#writing-preferred-shorthand). */
const PREFIX_MARKER: Record<string, string> = { ra: "+", ru: "-", ro: "#", re: "_", ruo: "#-", rue: "_-", rua: "+-" };

/** A numeric prefix's zero × exponent body (numeric-derivation.md#zero-exponent-derivation) and its wiped rank, by marker and exponent. */
const ZERO_EXPONENT_KIND: Record<string, string> = {
  "+0e": "total-null",
  "+0e-": "null-grain",
  "-0e": "absolute-residue",
  "-0e-": "micro-residue",
  "#0e": "disqualified",
};

/**
 * Digits as a prefix label counts them: a cardinal up to twelve, else the digits as written (`3` → `three`, `20` →
 * `20`, `05` → `05`, `1.10` → `1.10`).
 */
const countWord = (digits: string): string => (/^(?:0|[1-9]\d*)$/.test(digits) ? cardinalEnglish(Number(digits)) : digits);

/**
 * A comic body (numeric-derivation.md#hyperbole-sense): an amount is a gazillion (`wa`) or a gazillionth (`wu`), a rank
 * the umpteenth toward the end (`wa`) or the start (`wu`, `-first`); a mantissa other than `1` counts them.
 */
function hyperboleLabel(marker: string, mantissa: string, tiny: boolean): string | undefined {
  const count = mantissa === "1" ? "" : `${countWord(mantissa)}-`;
  if (marker === "#") return `${count}umpteenth${tiny ? "-first" : ""}`;
  if (marker !== "+" && marker !== "-") return undefined;
  return `${marker === "-" ? "minus-" : ""}${count}gazillion${tiny ? "th" : ""}`;
}

/**
 * A numeric prefix body with a digit or an exponent, by its kind (numeric-derivation.md): quasi-N (`quasi-two`), a
 * wipe or residue (`total-null`), the wiped rank (`disqualified`), a comic body (`gazillion`), a bare order of
 * magnitude (`magnitude-three`), a digit with an exponent (`five-e-minus-one`), a percent (`three-percent`).
 */
function numericBodyLabel(stem: NumberStem): string | undefined {
  const marker = PREFIX_MARKER[stem.marker] ?? stem.marker;
  const exp = stem.digitlessExp;
  const sign = marker === "-" ? "minus-" : "";
  const signed = marker === "+" || marker === "-";
  if (stem.groups.length === 0) {
    if (!exp) return undefined;
    const zero = ZERO_EXPONENT_KIND[`${marker}${exp}`];
    if (zero) return zero;
    const quasi = marker === "-" ? exp.match(/^e-(\d+)$/) : null;
    if (quasi) return `quasi-${countWord(quasi[1]!)}`;
    const band = exp.match(/^e(-?)(\d+)$/);
    if (band && signed) return `${sign}magnitude-${band[1] ? "minus-" : ""}${countWord(band[2]!)}`;
    const comic = exp.match(/^(\d+)e(-?)$/);
    return comic ? hyperboleLabel(marker, comic[1]!, !!comic[2]) : undefined;
  }
  const only = stem.groups[0]!;
  if (stem.groups.length > 1 || only.code || only.decimal || only.mantissa === undefined) return undefined;
  if ((exp === "e" || exp === "e-") && !only.exponentDigits && !only.percent) return hyperboleLabel(marker, only.mantissa, exp === "e-");
  if (exp || !signed) return undefined;
  const count = countWord(only.mantissa);
  if (only.exponentDigits && !only.percent) {
    return `${sign}${count}-e-${only.exponentSign === "wu" ? "minus-" : ""}${countWord(only.exponentDigits)}`;
  }
  if (only.percent === "yo" && !only.exponentDigits) return `${sign}${count}-percent`;
  return undefined;
}

/**
 * A numeric prefix's number (numeric-derivation.md): a digitless limit body by its kind (`infinity`), a body with a
 * digit or an exponent by its kind ({@link numericBodyLabel}), else the free number's label on no role letter, so the
 * prefix reads the same on every role letter (`three`, `1st`, `_1`).
 */
export function numericKindLabel(stem: NumberStem): string {
  const exp = stem.digitlessExp;
  const noMantissa = stem.groups.every((g) => !g.mantissa && !g.exponentDigits);
  if (noMantissa) {
    if (stem.marker === "+" && exp === "e") return "infinity";
    if (stem.marker === "+" && (exp === "e-" || exp === "-")) return "grain";
    if (stem.marker === "-" && exp === "e") return "void";
    if (stem.marker === "-" && (exp === "e-" || exp === "-e-" || exp === "-")) return "quasi";
    if (stem.marker === "#" && (exp === "e-" || exp === "-")) return "origin";
    if (stem.marker === "#" && exp === "e") return "telos";
    if (stem.marker === "+" && !exp) return "poly";
    if (stem.marker === "-" && !exp) return "de";
  }
  return numericBodyLabel(stem) ?? numberLabel(stem, undefined);
}

/** Stance `/th/` numbers (numbers.md § Number as stance): likelihood, virtually, source. */
function stanceNumberLabel(stem: NumberStem): string | null {
  const exp = stem.digitlessExp;
  const groups = stem.groups;
  if (groups.length === 0) {
    if (!exp) {
      if (stem.marker === "+") return "likely";
      if (stem.marker === "-") return "unlikely";
      if (stem.marker === "_") return "per-a-source";
      return null;
    }
    if (stem.marker === "+" && exp === "e") return "certain";
    if (stem.marker === "+" && exp === "0e") return "no-chance";
    if (stem.marker === "+" && exp === "1e") return "gazillion-percent-sure";
    if (stem.marker === "-" && exp === "e-") return "virtually";
    return null;
  }
  const body = groups.map(formatNumberGroup).filter(Boolean).join(",");
  if (stem.marker === "_" && !exp) return `per-source-${body}`;
  const only = groups[0]!;
  if (stem.marker === "#" && !exp && groups.length === 1 && only.mantissa !== undefined && !only.exponentDigits && !only.decimal && !only.percent) {
    return `${ordinalEnglish(Number(only.mantissa))}-hand`;
  }
  if (
    stem.marker === "+" &&
    !exp &&
    groups.length === 1 &&
    only.mantissa !== undefined &&
    !only.exponentDigits &&
    !only.percent
  ) {
    return `${only.mantissa}-percent-likely`;
  }
  return null;
}

/** A digitless number with an exponent: start and last place, the infinities, a comic hyperbole; null when none fits. */
function digitlessExpLabel(stem: NumberStem, exp: string, pos: Pos | undefined): string | null {
  if (stem.marker === "#" && (exp === "e-" || exp === "-")) {
    return pos === ROLE.joiner ? "starting-with" : "start-place";
  }
  if (stem.marker === "#" && exp === "e") {
    return pos === ROLE.joiner ? "finally" : "last-place";
  }
  if (stem.marker === "+" && exp === "e") return "plus-infinity";
  if (stem.marker === "-" && exp === "e") return "minus-infinity";
  // A hyperbole whose mantissa is not `0` or `1` reads as a prefix's comic body (special-values.md#hyperbole: `g+3e`
  // *three gazillion*, `g#3e-` *the three-gazillionth-first*); `g+1e` keeps `+-1e`.
  const comic = exp.match(/^(\d*(?:\.\d+)?)e(-?)$/);
  const count = comic?.[1];
  if (count && count !== "0" && count !== "1") {
    const label = hyperboleLabel(String(stem.marker), count, !!comic[2]);
    if (label) return label;
  }
  return null;
}

/** A number with neither digits nor exponent: an offset, some amount, rank or label; null for a calendar ordinal that fits none. */
function digitlessLabel(stem: NumberStem, pos: Pos | undefined): string | null {
  // Digitless signed amount on /b/ is an unmeasured offset (evidentiality.md#forecast).
  if (pos === ROLE.extraNoun && stem.marker === "+") return "later";
  if (pos === ROLE.extraNoun && stem.marker === "-") return "earlier";
  if (stem.marker === "+") return "more-than-one";
  if (stem.marker === "-") return "negative-unspecified";
  if (stem.marker === "#") return "some-rank";
  // `re` is some code or label, `ruo` some rank from the end (digitless-exponents.md#a-number-with-no-digits); a date keeps `_#`.
  const job = writtenMarkerJob(stem.marker);
  if (job === "label" && !stem.calendarOrdinal) return "some-label";
  if (job === "rankFromEnd") return "some-rank-from-end";
  if (!stem.calendarOrdinal) return String(stem.marker);
  return null;
}

/**
 * A hyperbole whose mantissa is a run of thousands groups (special-values.md#hyperbole, digitless-exponents.md#group-separator):
 * `g+1,234e` is `1,234-gazillion`, as `g+1234e` is `1234-gazillion`. Null for a rank, whose comma opens a place within a
 * place (`g#2,3e`), and for a group with an exponent, a percent or a code of its own.
 */
function groupedHyperboleLabel(stem: NumberStem, exp: string | undefined): string | null {
  if (stem.groups.length < 2 || (exp !== "e" && exp !== "e-") || (stem.marker !== "+" && stem.marker !== "-")) return null;
  if (stem.groups.some((g) => g.mantissa === undefined || g.exponentDigits || g.exponentSign || g.percent || g.code)) return null;
  return hyperboleLabel(stem.marker, stem.groups.map(formatNumberGroup).join(","), exp === "e-") ?? null;
}

/** One plain mantissa group: a spelled cardinal or ordinal by marker; null when the stem is not one or its marker spells none. */
function simpleMantissaLabel(stem: NumberStem, exp: string | undefined, pos: Pos | undefined): string | null {
  const first = stem.groups[0];
  const simpleMantissa =
    first?.mantissa !== undefined &&
    stem.groups.length === 1 &&
    !first.exponentDigits &&
    !first.percent &&
    !first.decimal &&
    !exp;
  if (!simpleMantissa) return null;
  const value = Number(first.mantissa);
  if (stem.marker === "#-") return `${ordinalEnglish(value)}-from-end`;
  if (stem.marker === "#") return ordinalEnglish(value);
  if (stem.marker === "+") return cardinalEnglish(value);
  // `/h/` inverse is a partition (÷N, *half as*), not a negative (numbers.md § number as adverb).
  if (stem.marker === "-") return pos === ROLE.adverb ? `divided-by-${cardinalEnglish(value)}` : `minus-${cardinalEnglish(value)}`;
  return null;
}

/** The digit groups after their marker's label (`#2,3`, `#-2,3`, `#2,3e`), else marker, exponent and digits joined. */
function markedBodyLabel(stem: NumberStem, exp: string | undefined, pos: Pos | undefined): string {
  const body = stem.groups.map(formatNumberGroup).filter(Boolean).join(",");
  // A digitless `rue` / `rua` with an exponent keeps it, in the fallback's shape below (`+--e-`).
  const job = writtenMarkerJob(stem.marker);
  if (job === "negativeLabel" && (body || !exp)) {
    return body ? `negative-label-${body}` : "negative-label";
  }
  if (job === "errorBound" && (body || !exp)) {
    return body ? `plus-minus-${body}` : "plus-minus-bound";
  }
  if (job === "label") {
    return body ? `_${body}` : "_";
  }
  if (job === "plus" && !exp) return body;
  if (job === "minus" && !exp) {
    if (pos === ROLE.adverb) return body ? `divided-by-${body}` : "divided-by";
    return body ? `minus-${body}` : "minus";
  }
  // A rank the ordinals do not spell keeps its marker, with no hyphen, so it never reads as one from the end (`#2,3`,
  // seat 3 of row 2; `#-2,3`), and a digitless exponent after its body, as written (`#2,3e`, `#-2,3e-`).
  if (job === "rank" && body) return `#${body}${exp ?? ""}`;
  if (job === "rankFromEnd" && body) return `#-${body}${exp ?? ""}`;
  return [String(stem.marker), exp, body].filter(Boolean).join("-");
}

/**
 * A number word's gloss body from its stem and part letter: spelled cardinals and ordinals for a plain digit, else
 * marker, exponent and digits (glosses.md § Round trip). The realizer writes a number leaf with it too.
 */
export function numberLabel(stem: NumberStem, pos: Pos | undefined): string {
  const exp = stem.digitlessExp;
  if (pos === ROLE.stance) {
    const stance = stanceNumberLabel(stem);
    if (stance) return stance;
  }
  if (exp && stem.groups.length === 0) {
    const label = digitlessExpLabel(stem, exp, pos);
    if (label !== null) return label;
  }

  if (stem.groups.length === 0 && !exp) {
    const label = digitlessLabel(stem, pos);
    if (label !== null) return label;
  }

  // A calendar date keeps its `#`, so it never reads as a clock time (digit-strings.md#time: `h_#9` vs `h_9`).
  if (stem.calendarOrdinal) return `_#${stem.groups.map(formatNumberGroup).filter(Boolean).join(",")}`;

  return simpleMantissaLabel(stem, exp, pos) ?? groupedHyperboleLabel(stem, exp) ?? markedBodyLabel(stem, exp, pos);
}

type XFamily = Extract<LexWord["family"], { kind: "x" }>;

/** A role compound: reach, part, then the stem, and any ability. */
function rolePieces(word: LexWord, family: XFamily, tables: ClassifyTables): string[] {
  // Reach, part, then the stem; a stem compound keeps its `-x-` (`episode-agent-dog-x-walk`). `-n` names no one: like
  // `-l` it is any such participant, so its stem glosses as on `-l` (`ywozebebun` → `y-role-agent-pill`;
  // roles.md#the-extra-b-party-b).
  const host = roleStemPieces(family.rightRoots ?? [], word.ending === ENDING.named ? ENDING.concrete : word.ending, tables, {
    named: word.ending === ENDING.nameInstance,
    pos: word.pos,
  });
  const ability = family.stanceVowel ? `-${labelOf(ABILITY_STANCE, family.stanceVowel, "ability stance")}` : "";
  return [`${roleFront(family.reachVowel, family.part)}-${host.join("-x-")}${ability}`];
}

/** A hook prefix: the hook, the seam, then the stem, and any label reach. */
function hookPrefixPieces(word: LexWord, family: XFamily, tables: ClassifyTables): string[] {
  // The hook, the seam, then the stem; a stem compound keeps its `-x-` (`against-x-house-x-walk`), and label reach
  // keeps its `-th-` joiner (`against-x-fight-th-role`; hook-compounds.md#hook-prefixes).
  const roots = family.rightRoots ?? [];
  const stem = family.stemHook
    ? hookCompoundGloss(
        { leftRoot: roots[0]!, leftEnding: family.stemHook.leftEnding, hook: family.stemHook.hook, stem: `${roots[0]}${memberText("parser.WORD_ENDING_CONSTRUCTIONS", family.stemHook.leftEnding)}${memberSpelling("parser.HOOK_EXTRA_NOUN", family.stemHook.hook, tables.inventory)}` },
        word.pos,
        tables,
      ).concrete
    : roots.map((root) => rootSense(root, word.ending, tables, { named: isNameEnding(word.ending), pos: word.pos })).join("-x-");
  const reach = family.reachVowel ? `-th-${labelOf(REACH_VOWEL, family.reachVowel, "label reach")}` : "";
  return [`${labelOf(HOOK_EXTRA_NOUN_GLOSS, family.hook, "hook prefix")}-x-${stem}${reach}`];
}

/** A sake word's host, stance and grain, or with an emotion horizon its urge and duration too. */
function sakeReadingPieces(word: LexWord, family: XFamily, host: string): string[] {
  const stance = labelOf(SAKE_STANCE, family.stanceVowel, "sake stance");
  const horizon = family.horizon ?? word.ending;
  const grain =
    horizon && isSingleVowel(family.stanceVowel)
      ? SAKE_GRAIN[family.stanceVowel][horizon]
      : undefined;
  if (family.horizon) {
    const urge = family.locus ? labelOf(EMOTION_URGE, family.locus, "emotion urge") : undefined;
    const duration = labelOf(EMOTION_DURATION, word.ending, "emotion duration");
    return [[host, stance, grain, urge, duration].filter(Boolean).join("-")];
  }
  return grain ? [`${host}-${stance}-${grain}`] : [host, stance];
}

/** An ability word's host and stance, with a resumed host's arrow. */
function abilityReadingPieces(word: LexWord, family: XFamily, host: string, tables: ClassifyTables, antecedent?: LexWord): string[] {
  const stance = labelOf(ABILITY_STANCE, family.stanceVowel, "ability stance");
  // Ability resume (`vowoxar`): the resumed host keeps the ability (can-and-cant.md#ability).
  if (word.ending === ENDING.resume && antecedent) {
    const antecedentFamily = antecedent.family;
    const antecedentHost = antecedentFamily.kind === "x" && antecedentFamily.xFamily === "ability" ? antecedentFamily.leftRoots[0] : undefined;
    // The hostless ability root names no sense, resumed or not (`hodaxol. … hodaxor.` → `h-←ABIL-unable-temporary`).
    const resumed =
      antecedentHost === undefined
        ? senseLabel(antecedent, tables, {})
        : antecedentHost === tables.hostlessAbilityRoot
          ? "ABIL"
          : seamedRoots(antecedentFamily.kind === "x" ? antecedentFamily.leftRoots : [], antecedent.ending, tables, { pos: antecedent.pos });
    return [`←${resumed}-${stance}`];
  }
  // With no antecedent, a resumed host keeps its arrow, as a plain resume does (`vowuroxar` → `v-←walk-able`), and
  // so does the hostless ability root, which takes the ending as a verb does (can-and-cant.md#ability-fallback:
  // `hodaxor` → `h-←ABIL-unable-temporary`).
  if (word.ending === ENDING.resume) return [`←${host}-${stance}`];
  // The hostless ability root names no sense, so its abstract **-m** is marked (`wodaxam` → `w-ABIL-able.abstract`,
  // can-and-cant.md#ability-fallback; `hodaxal` → `h-ABIL-able`).
  if (host === "ABIL" && word.ending === ENDING.abstract) return [`${host}-${stance}${ABIL_ABSTRACT}`];
  return [`${host}-${stance}`];
}

/** A host's roots, each as the word's ending has it, a compound host's joined by its seam (`sleep-x-walk`; glosses.md § Mid-word `x` families). */
function seamedRoots(roots: readonly string[], ending: Ending | undefined, tables: ClassifyTables, opts: { named?: boolean; sake?: boolean; pos?: Pos | undefined }): string {
  return roots.map((root, i) => rootSense(root, ending, tables, { ...opts, nameLast: Boolean(opts.named) && i === roots.length - 1 })).join("-x-");
}

/** A sake or ability family: its host's sense, then the greeting, sake or ability reading. */
function sakeOrAbilityPieces(word: LexWord, family: XFamily, tables: ClassifyTables, antecedent?: LexWord): string[] {
  const hostRoot = family.leftRoots[0];
  invariant(hostRoot !== undefined, () => `${family.xFamily} word with no host root: ${word.raw}`);
  const host =
    tables.hostlessAbilityRoot && hostRoot === tables.hostlessAbilityRoot
      ? "ABIL"
      : seamedRoots(family.leftRoots, word.ending, tables, {
          named: word.reading === "greeting" || isNameEnding(word.ending),
          sake: word.reading === "sake",
          pos: word.pos,
        });
  // Ability / greeting bids: one hyphenated english slot (`walking-unable-temporary`,
  // `Name-minutes`). Values keep a visible `-th-` joiner (`competence-th-motive`).
  if (word.reading === "greeting") {
    const stance = labelOf(GREETING_STANCE, family.stanceVowel, "greeting stance");
    return [`${host}-${stance}`];
  }
  if (word.reading === "sake") return sakeReadingPieces(word, family, host);
  return abilityReadingPieces(word, family, host, tables, antecedent);
}

/** A holder: its host overlay's gloss, then the holder's stem or, on **-r**, the resumed person. */
function holderPieces(word: LexWord, family: XFamily, tables: ClassifyTables, antecedent?: LexWord): string[] {
  // Classify builds a holder only when its host's overlay row exists (holder.md#naming-a-holder).
  const grade = family.grade ?? ENDING.abstract;
  const host = tables.overlays.get(hostKey(family.leftRoots[0]!, grade, tables.inventory))?.gloss;
  invariant(host !== undefined, () => `no holder overlay row for th ${family.leftRoots[0]} (${grade}): ${word.raw}`);
  // Holder -r resumes the person whose view it is (holder.md#naming-a-holder).
  if (word.ending === ENDING.resume) {
    const { overlay: _overlay, ...bare } = word;
    const resumed: LexWord = { ...bare, family: { kind: "content", roots: family.rightRoots ?? [] } };
    return [host,...sensePieces(resumed, tables, { antecedent })];
  }
  const holder = (family.rightRoots ?? []).map((root, i, all) =>
    rootSense(root, word.ending, tables, {
      named: isNameEnding(word.ending),
      nameLast: isNameEnding(word.ending) && i === all.length - 1,
      pos: word.pos,
      holder: true,
    }),
  );
  return [host, holder.join("-x-")];
}

/** A lateral: its direction, then the facing anchor, a landmark or, on **-r**, the resumed anchor. */
function lateralPieces(word: LexWord, family: XFamily, tables: ClassifyTables, antecedent?: LexWord): string[] {
  const dir = rootSense(family.leftRoots[0]!, ENDING.concrete, tables, { named: false, pos: word.pos });
  // **-r** resumes the facing anchor (`howuhethuzozer`, viewpoint.md#a-side-of-a-facing-person).
  if (word.ending === ENDING.resume && !family.landmark) {
    const { overlay: _overlay, ...bare } = word;
    const resumed: LexWord = { ...bare, family: { kind: "content", roots: family.rightRoots ?? [] } };
    return [dir, ...sensePieces(resumed, tables, { antecedent })];
  }
  const anchors = (family.rightRoots ?? []).map((root, i, all) =>
    rootSense(root, word.ending, tables, {
      named: isNameEnding(word.ending),
      nameLast: isNameEnding(word.ending) && i === all.length - 1,
      pos: word.pos,
    }),
  );
  return [dir, family.landmark ? "landmark" : anchors.join("-x-")];
}

/** The gloss pieces of a mid-word `x` word, by family: role, hook prefix, sake, ability, greeting, scope, numeric, holder, lateral (glosses.md § Mid-word `x` families). */
export function xPieces(word: LexWord, tables: ClassifyTables, antecedent?: LexWord): string[] {
  const family = word.family;
  invariant(family.kind === "x", () => `xPieces on a ${family.kind} word: ${word.raw}`);

  if (family.xFamily === "role") return rolePieces(word, family, tables);

  if (family.xFamily === "hookPrefix") return hookPrefixPieces(word, family, tables);

  if (family.xFamily === "sake" || family.xFamily === "ability") return sakeOrAbilityPieces(word, family, tables, antecedent);

  if (family.xFamily === "scope") {
    const reach = labelOf(REACH_VOWEL, family.stanceVowel, "scope reach");
    // The host reads as it does with no seam: an overlay word keeps its label (`hewem` *like*, `hewethum` → `h-like-th-episode`).
    const overlay = family.leftRoots.length === 1 && word.pos && word.ending ? tables.overlays.get(senseKey(word.pos, family.leftRoots[0]!, word.ending, tables.inventory)) : undefined;
    const host = overlay ? overlay.gloss : seamedRoots(family.leftRoots, word.ending, tables, { named: isNameEnding(word.ending), pos: word.pos });
    return [host, reach];
  }

  if (family.xFamily === "numeric") {
    // The number, the seam, then the stem (`infinity-x-love`, `three.about-x-speech`; numeric-derivation.md).
    const stem = (family.rightRoots ?? []).map((root) =>
      rootSense(root, word.ending, tables, { named: isNameEnding(word.ending), pos: word.pos }),
    );
    invariant(family.numberStem, () => `numeric prefix with no number stem: ${word.raw}`);
    const num = numericKindLabel(family.numberStem);
    return [`${num}${family.approx ? ".about" : ""}`, ...stem];
  }

  if (family.xFamily === "holder") return holderPieces(word, family, tables, antecedent);

  if (family.xFamily === "lateral") return lateralPieces(word, family, tables, antecedent);

  const named = isNameEnding(word.ending);
  const unpackCitation = word.ending === ENDING.named && !word.pos;
  const all = [...family.leftRoots, ...(family.rightRoots ?? [])];
  return all.map((root, i) =>
    rootSense(root, word.ending, tables, {
      named: named && !unpackCitation,
      nameLast: named && !unpackCitation && i === all.length - 1,
      citationEtymology: unpackCitation,
      pos: word.pos,
    }),
  );
}

/** A written span's payload as its gloss, or the given name when the payload is a house-cast root (glosses.md § House-cast given names). */
export function writingSpanLabel(
  word: LexWord,
  tables: ClassifyTables,
  ctx: MorphGlossContext,
): string {
  const family = word.family;
  invariant(family.kind === "writingSpan", () => `writingSpanLabel on a ${family.kind} word: ${word.raw}`);
  const payload = family.payload;
  const root = writtenNameRoot(payload, tables.inventory);
  if (root !== undefined && houseCast()[root]) return nameLabel(root, tables.inventory);
  if (houseCast()[payload]) return nameLabel(payload, tables.inventory);
  return payload;
}

/** A content word's gloss body: its overlay, compound, linker or root senses, several roots joined by `-x-`. */
export function contentBody(word: LexWord, roots: string[], tables: ClassifyTables): string {
  if (word.overlay) return overlayLabel(word.overlay);
  if (word.dictionaryCompound) {
    const root = roots[0];
    invariant(root !== undefined, () => `dictionary compound with no root: ${word.raw}`);
    if (isNameEnding(word.ending)) return titleAgebenName(root, true, tables.inventory);
    const lemma = (word.ending === ENDING.abstract ? word.rootGloss?.abstract : word.rootGloss?.concrete) || word.rootGloss?.concrete;
    invariant(lemma, () => `dictionary compound ${root} has no English`);
    return hyphenEnglish(lemma);
  }
  if (word.hookCompound) {
    const lemma = word.rootGloss?.concrete || word.rootGloss?.abstract;
    invariant(lemma, () => `hook compound ${word.hookCompound!.stem} has no English`);
    return hyphenEnglish(lemma);
  }
  const linker = linkerEnglish(word, tables.inventory);
  if (linker) return linker;
  // A degree word glosses by its job, not by the root it is spelled on (very-and-slightly.md#grading-a-quality).
  const degree = degreeJob(word, tables.inventory);
  if (degree) return degreeLabel(degree);
  if (word.pos === ROLE.act && word.ending === ENDING.concrete && roots.length === 1 && roots[0] === CLOSED.wave) return "greeting";
  if (roots.length === 1) {
    return rootSense(roots[0]!, word.ending, tables, {
      named: isNameEnding(word.ending),
      sake: word.reading === "sake",
      pos: word.pos,
    });
  }
  return roots
    .map((root) =>
      rootSense(root, word.ending, tables, {
        named: isNameEnding(word.ending),
        sake: word.reading === "sake",
        pos: word.pos,
      }),
    )
    .join("-x-");
}

function overlayLabel(overlay: LexOverlay): string {
  return overlay.pos === SAME_ROLE_POS ? sameRoleLabel(overlay) : overlay.gloss;
}

/**
 * A leaf right inside a `NAME[…]` package, whose `.named` the package carries (glosses.md § Round trip: `NAME[z-Azozon |
 * through | z-Ahelan]`); a hook bracketed with its degree words keeps its own. The glosser and the realizer both use it.
 */
export function namedInPackage(gloss: string): string {
  return gloss.replace(/\.named$/, "");
}

/** A same-role word glosses its ending like a hook's: open on **-m**, closed on **-l** (`before.open`, `like.closed`). */
export function sameRoleLabel(row: { gloss: string; kind: string; job?: string | undefined }): string {
  return `${row.gloss}.${sensePartsOf(row).ending === ENDING.concrete ? "closed" : "open"}`;
}

function packedRoleLemma(
  row: PublishedRow,
  ending: Ending | undefined,
  pos: Pos | undefined,
): string | undefined {
  if (!pos) return undefined;
  const bank = ending === ENDING.abstract ? row.posEnglish.abstract : row.posEnglish.concrete;
  return bank[pos];
}

/**
 * A role compound's stem roots, glossed: the stem is an event, so its head (the last root) takes the root's verb sense
 * when the root has one (`zwudayebel` → `episode-patient-see`, not `-eye`; glosses.md#round-trip), and an earlier
 * root of a stem compound keeps the sense the role letter picks (`episode-agent-dog-x-walk`).
 */
export function roleStemPieces(
  roots: readonly string[],
  ending: Ending | undefined,
  tables: ClassifyTables,
  opts: { named?: boolean; pos?: Pos | undefined } = {},
): string[] {
  return roots.map((root, i) => {
    const row = i === roots.length - 1 ? tables.published.get(root) : undefined;
    const verb = row && !opts.named && ending !== ENDING.named ? packedRoleLemma(row, ending, ROLE.verb) : undefined;
    return rootSense(root, ending, tables, { ...opts, pos: verb ? ROLE.verb : opts.pos });
  });
}

/** One root's English for the gloss, picked by ending, part letter and options: name, pronoun, sake, packed role English, or lexicon sense (glosses.md § Senses are separate roots). */
export function rootSense(
  root: string,
  ending: Ending | undefined,
  tables: ClassifyTables,
  opts: {
    named?: boolean;
    nameLast?: boolean;
    sake?: boolean;
    citationEtymology?: boolean;
    pos?: Pos | undefined;
    /** A holder seam's name: a noun for that person, so a marked pronoun glosses as one. */
    holder?: boolean;
  } = {},
): string {
  if (opts.citationEtymology) {
    return hyphenEnglish(rowEnglish(root, tables, ENDING.abstract));
  }

  if (opts.sake && tables.sakeGloss.has(root)) return tables.sakeGloss.get(root)!;

  const compound = tables.compounds.get(root);
  if (compound && ending !== ENDING.named && !opts.named) {
    const lemma =
      ending === ENDING.abstract
        ? compound.abstract || compound.concrete
        : compound.concrete || compound.abstract;
    if (lemma) return hyphenEnglish(lemma);
  }

  if (root === CLOSED.microphone && ending === ENDING.concrete) return "microphone";
  if (root === pronounRoot("speaker") && ending !== ENDING.concrete && ending !== ENDING.abstract) return "speaker";

  const nounSlot = opts.holder || opts.pos === undefined || opts.pos === ROLE.subject || opts.pos === ROLE.object || opts.pos === ROLE.extraNoun;
  if (ending === ENDING.named && nounSlot && markedPronoun()[root]) return markedPronoun()[root]!;

  if (ending === ENDING.named || opts.named) {
    if (houseCast()[root]) return nameLabel(root, tables.inventory);
    if (specialPronoun()[root]) return specialPronoun()[root]!;
    if (opts.named) return titleAgebenName(root, opts.nameLast !== false, tables.inventory);
  }

  if (tables.sakeGloss.has(root) && opts.sake) {
    return tables.sakeGloss.get(root)!;
  }

  const row = tables.published.get(root);
  const packed = row ? packedRoleLemma(row, ending, opts.pos) : undefined;
  if (packed) return hyphenEnglish(packed);
  const english = rowEnglish(root, tables, ending === ENDING.abstract ? ENDING.abstract : ENDING.concrete);
  return hyphenEnglish(ending === ENDING.named && row?.concrete ? stripFlagSuffix(english) : english);
}

/** A published root's English, abstract first on **-m** and concrete first otherwise; a root with no row or no English throws. */
function rowEnglish(root: string, tables: ClassifyTables, first: typeof ENDING.abstract | typeof ENDING.concrete): string {
  const row = tables.published.get(root);
  const english = first === ENDING.abstract ? row?.abstract || row?.concrete : row?.concrete || row?.abstract;
  // A root with no row is a word the lexicon cannot gloss (a rejection); a row with no English is a data bug.
  if (!row) throw new UnknownWordError(root);
  if (!english) throw new Error(`lexicon row ${root} has no English`);
  return english;
}

function titleAgebenName(root: string, withN: boolean, inventory: FormInventory): string {
  return withN ? nameLabel(root, inventory) : root.charAt(0).toUpperCase() + root.slice(1);
}

/** A lexicon English label as a gloss writes it: lower case, words joined by `-`, no parentheses. */
export function hyphenEnglish(text: string): string {
  return text.trim().toLowerCase().replace(/\s+/g, "-").replace(/[()]/g, "");
}

/**
 * Whether a number word is preferred in shorthand ([numbers § Style](../../docs/grammar/number-markers.md#writing-style-numeric-vs-spelled)):
 * more than one digit in total (mantissa and exponent), or a digit-string label.
 * Zero or one digit is preferred spelled (`gral`, `gragel`, `grawamol`).
 */
export function prefersNumberShorthand(stem: NumberStem): boolean {
  if (stem.marker === "_" || stem.calendarOrdinal) return true;
  let digits = (stem.digitlessExp ?? "").replace(/[^0-9]/g, "").length;
  for (const g of stem.groups) digits += `${g.mantissa ?? ""}${g.exponentDigits ?? ""}`.replace(/[^0-9]/g, "").length;
  return digits > 1;
}

/** Side-by-side number words (a range, a list of values) share one surface: shorthand if any needs it. */
export function markShorthandRuns(words: LexWord[], ctxByIndex: MorphGlossContext[]): void {
  let start = 0;
  while (start < words.length) {
    let end = start;
    while (end < words.length && words[end]!.family.kind === "number") end++;
    if (end - start > 1) {
      const run = words.slice(start, end);
      if (run.some((w) => w.family.kind === "number" && prefersNumberShorthand(w.family.stem))) {
        for (let i = start; i < end; i++) ctxByIndex[i]!.shorthandRun = true;
      }
    }
    start = Math.max(end, start + 1);
  }
}

/**
 * Marks a number word written in its non-preferred surface, letters (`spelled`) or digits: `.spelled` on a spelled word
 * that prefers shorthand (`grababal` for `g+11`), `.short` on shorthand that prefers
 * spelling (`g+`, `g+3`). The preferred surface is unmarked.
 */
export function numberSurfaceSuffix(spelled: boolean, stem: NumberStem, ctx: MorphGlossContext): string {
  const short = ctx.shorthandRun || prefersNumberShorthand(stem);
  if (spelled) return short ? ".spelled" : "";
  return short ? "" : ".short";
}

/**
 * SMALLCAPS labels the morph line prints from its own tables (overlay glosses add the
 * rest). terminology.md must list each one (src/lint/terminology-docs.ts).
 */
export const MORPH_GLOSS_LABELS: readonly string[] = [
  ...new Set([
    ...Object.values(EMOTION_URGE),
    ...Object.values(EMOTION_DURATION),
    ...Object.values(WRITTEN_SPAN),
    "MENTION",
    "ABIL",
    "SCOPE",
    "NAME",
  ]),
];

/**
 * Form suffixes the morph line appends to a sense label ([glosses.md § Round trip](../../docs/meta/glosses.md#round-trip)).
 * The translation prompt explains each one (llm-prompt.ts `GLOSS_READER`).
 */
export const MORPH_FORM_SUFFIXES: readonly string[] = [
  ...new Set([
    ".open",
    ".instance",
    ".spelled",
    ".short",
    ".name",
    ...Object.values(NUMBER_MARK_SUFFIX),
    ...Object.values(POINTER_ENDING),
    ...Object.values(POINTER_VOWEL).map((vowel) => `.${vowel}`),
  ]),
];
