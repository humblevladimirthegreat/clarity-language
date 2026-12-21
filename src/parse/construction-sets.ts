/**
 * The id inventories of the parser: the members of each construction group, under the group's own name and in its
 * order, as lists of id strings. The series maps of the join-marker words read their keys from these lists.
 */
import { formsOf } from "../forms/tables.js";
import { SERIES, type Series } from "./series-jobs.js";
import { FORCE_VOWEL_FORMS } from "../grammar/forms/force-vowel.js";
import { HOOK_FORM_CONSTRUCTIONS_FORMS } from "../grammar/forms/hook-form-constructions.js";
import { JOIN_SERIES_CONSTRUCTIONS_FORMS } from "../grammar/forms/join-series-constructions.js";
import { RANGE_MEMBER_CONSTRUCTIONS_FORMS } from "../grammar/forms/range-member-constructions.js";
import { STAND_IN_CONSTRUCTIONS_FORMS } from "../grammar/forms/stand-in-constructions.js";
import { WORD_ENDING_CONSTRUCTIONS_FORMS } from "../grammar/forms/word-ending-constructions.js";
import { WORD_PLURAL_CONSTRUCTIONS_FORMS } from "../grammar/forms/word-plural-constructions.js";
import type {
  ParserForceConstructionsMember,
  ParserHookFormConstructionsMember,
  ParserJoinSeriesConstructionsMember,
  ParserRangeMemberConstructionsMember,
  ParserStandInConstructionsMember,
  ParserWordEndingConstructionsMember,
  ParserWordPluralConstructionsMember,
} from "../grammar/sets.generated.js";

/** The word family kinds: the members of the `word.family.*` construction ids. */
export const WORD_FAMILY_CONSTRUCTIONS = [
  "content", "number", "x", "hook", "hookCompound", "joinMarker", "writingSpan", "foreign", "tag", "say",
] as const;

/** The mid-word `x` families: the members of the `word.xFamily.*` construction ids. */
export const WORD_XFAMILY_CONSTRUCTIONS = [
  "role", "pointer", "sake", "scope", "hookPrefix", "lateral", "holder", "ability", "numeric", "compound",
] as const;

/** The word readings classify gives: the members of the `word.reading.*` construction ids. */
export const WORD_READING_CONSTRUCTIONS = [
  "ordinary", "sake", "ability", "greeting", "restrictor", "join", "standIn", "standInNamed", "standInBack", "number",
  "unknown",
] as const;

/** The word endings: the members of the `word.ending.*` construction ids. */
export const WORD_ENDING_CONSTRUCTIONS = formsOf(WORD_ENDING_CONSTRUCTIONS_FORMS) as readonly ParserWordEndingConstructionsMember[];

/** The PoS letters that take the plural: the members of the `word.plural.*` construction ids. */
export const WORD_PLURAL_CONSTRUCTIONS = formsOf(WORD_PLURAL_CONSTRUCTIONS_FORMS) as readonly ParserWordPluralConstructionsMember[];

/**
 * The number features taught in separate lessons (marker, exponent class, groups, writing mark, PoS): the `number.*` ids.
 */
export const NUMBER_FEATURE_CONSTRUCTIONS = [
  "marker.scalarPos", "marker.scalarNeg", "marker.ordinalFwd", "marker.ordinalEnd", "marker.label",
  "marker.negativeLabel", "marker.errorBound", "digitless", "exponent", "exp.landmark", "exp.bareOom", "exp.zero",
  "exp.hyperbole", "exp.shortfall", "percent", "decimal", "groups", "code", "calendar", "writingMark.~",
  "writingMark.@", "writingMark.=", "pos.v", "pos.h", "pos.th", "pos.y", "pos.x",
] as const;

/** The sake stances, each stance's endings, and the emotion reading: the `sake.*` ids. */
export const SAKE_FEATURE_CONSTRUCTIONS = [
  "stance.a", "stance.u", "stance.e", "stance.o", "ending.a.concrete", "ending.a.abstract", "ending.a.resume",
  "ending.u.concrete", "ending.u.abstract", "ending.u.resume", "ending.e.concrete", "ending.e.abstract", "ending.e.resume",
  "ending.o.concrete", "ending.o.abstract", "ending.o.resume", "emotion",
] as const;

/** The join series vowels: the members of the `join.*` ids, and the keys of {@link JoinSeries}. */
export const JOIN_SERIES_CONSTRUCTIONS = formsOf(JOIN_SERIES_CONSTRUCTIONS_FORMS) as readonly ParserJoinSeriesConstructionsMember[];

/** The plural join: `join.plural`, which a join word with the plural carries besides its series. */
export const JOIN_PLURAL_CONSTRUCTIONS = ["plural"] as const;

/** The single-vowel `/y/` join words and the soft `-m` form: the `force.*` ids. */
export const FORCE_CONSTRUCTIONS = [...formsOf(FORCE_VOWEL_FORMS), "soft"] as readonly ParserForceConstructionsMember[];

/** The two groups of two-vowel `/y/` join words, keyed by {@link POLAR_GROUP}: the `polar.*` ids. */
export const POLAR_CONSTRUCTIONS = ["starter", "fuller"] as const;

/** The restrictor groups each join series falls in, keyed by {@link RESTRICTOR_GROUP}: the `restrictor.*` ids. */
export const RESTRICTOR_CONSTRUCTIONS = ["onlyWhen", "always", "sometimes", "set", "ranked"] as const;

/** The stand-in series, the four single vowels: the `standIn.*` ids. */
export const STAND_IN_CONSTRUCTIONS = formsOf(STAND_IN_CONSTRUCTIONS_FORMS) as readonly ParserStandInConstructionsMember[];

/** The hook forms: the members of the `hook.*` ids. */
export const HOOK_FORM_CONSTRUCTIONS = formsOf(HOOK_FORM_CONSTRUCTIONS_FORMS) as readonly ParserHookFormConstructionsMember[];

/**
 * The hook forms that on `-r` between same-role words mark a range member (ranges.md#ranges): the `rangeMember.*` ids.
 */
export const RANGE_MEMBER_CONSTRUCTIONS = formsOf(RANGE_MEMBER_CONSTRUCTIONS_FORMS) as readonly ParserRangeMemberConstructionsMember[];

/** Join fence series vowel (joins.md, comparatives.md). */
export type JoinSeries = (typeof JOIN_SERIES_CONSTRUCTIONS)[number];

/** The four single vowels: the stand-in series. */
type Vowel = (typeof STAND_IN_CONSTRUCTIONS)[number];

/**
 * Polar series → {@link POLAR_CONSTRUCTIONS} key. Keyed by series (`SERIES.andOr`), which the compiler sees as a string,
 * so the record is asserted to its letter-keyed type; the test `maps each series to a member of its group` checks it.
 */
export const POLAR_GROUP = {
  [SERIES.andOr]: "starter",
  [SERIES.anythingBut]: "fuller",
  [SERIES.inOrder]: "starter",
  [SERIES.rankLess]: "starter",
  [SERIES.everythingBut]: "fuller",
  [SERIES.equalRank]: "fuller",
} satisfies Partial<Record<Series, (typeof POLAR_CONSTRUCTIONS)[number]>> as Record<Exclude<JoinSeries, Vowel>, (typeof POLAR_CONSTRUCTIONS)[number]>;

/** Restrictor series → {@link RESTRICTOR_CONSTRUCTIONS} key, for a restrictor on `-l` or `-m`; asserted as {@link POLAR_GROUP} is. */
export const RESTRICTOR_GROUP = {
  [SERIES.and]: "onlyWhen",
  [SERIES.everythingBut]: "always",
  [SERIES.not]: "set",
  [SERIES.orExactlyOne]: "set",
  [SERIES.andOr]: "set",
  [SERIES.anythingBut]: "set",
  [SERIES.rankMore]: "ranked",
  [SERIES.inOrder]: "ranked",
  [SERIES.equalRank]: "ranked",
  [SERIES.rankLess]: "ranked",
} satisfies Record<Series, (typeof RESTRICTOR_CONSTRUCTIONS)[number]> as Record<JoinSeries, (typeof RESTRICTOR_CONSTRUCTIONS)[number]>;

/** The same for a restrictor on `-r`, which names no occasion: `har`, `her` and `hur` share one job, and `hor` ranks. */
export const RESTRICTOR_BLANK_GROUP: Partial<Record<JoinSeries, (typeof RESTRICTOR_CONSTRUCTIONS)[number]>> = {
  [SERIES.and]: "sometimes",
  [SERIES.orExactlyOne]: "sometimes",
  [SERIES.not]: "sometimes",
  [SERIES.rankMore]: "ranked",
};

/**
 * The prefix each group's members take in the row registry's construction ids (`number` for `number.exp.landmark`): a
 * slot that names a group names these ids, which the construction trace holds, not spellings.
 */
export const CONSTRUCTION_ID_PREFIXES = {
  WORD_FAMILY_CONSTRUCTIONS: "word.family",
  WORD_XFAMILY_CONSTRUCTIONS: "word.xFamily",
  WORD_READING_CONSTRUCTIONS: "word.reading",
  WORD_ENDING_CONSTRUCTIONS: "word.ending",
  WORD_PLURAL_CONSTRUCTIONS: "word.plural",
  NUMBER_FEATURE_CONSTRUCTIONS: "number",
  SAKE_FEATURE_CONSTRUCTIONS: "sake",
  JOIN_SERIES_CONSTRUCTIONS: "join",
  JOIN_PLURAL_CONSTRUCTIONS: "join",
  FORCE_CONSTRUCTIONS: "force",
  POLAR_CONSTRUCTIONS: "polar",
  RESTRICTOR_CONSTRUCTIONS: "restrictor",
  STAND_IN_CONSTRUCTIONS: "standIn",
  HOOK_FORM_CONSTRUCTIONS: "hook",
  RANGE_MEMBER_CONSTRUCTIONS: "rangeMember",
} as const;
