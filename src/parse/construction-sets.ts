/**
 * The id inventories of the parser: the members of each construction group, under the group's own name and in its
 * order, as lists of id strings. A group whose members are a form table's (the endings, the plurals, the series, the
 * stand-ins, the hooks, the range members) has no list here: its row ids take each member's job (`join.rankMore`).
 */
import { membersIn } from "../forms/set-jobs.js";
import type { Series } from "./types.js";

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

/**
 * The number features taught in separate lessons (marker, exponent class, groups, writing mark, PoS): the `number.*` ids.
 */
export const NUMBER_FEATURE_CONSTRUCTIONS = [
  "marker.scalarPos", "marker.scalarNeg", "marker.ordinalFwd", "marker.ordinalEnd", "marker.label",
  "marker.negativeLabel", "marker.errorBound", "digitless", "exponent", "generation", "kin", "exp.landmark", "exp.bareOom", "exp.zero",
  "exp.hyperbole", "exp.shortfall", "percent", "decimal", "groups", "code", "calendar", "writingMark.~",
  "writingMark.@", "writingMark.=", "pos.verb", "pos.adverb", "pos.stance", "pos.act", "pos.joiner",
] as const;

/** The sake stances, each stance's endings, and the emotion reading: the `sake.*` ids. */
export const SAKE_FEATURE_CONSTRUCTIONS = [
  "stance.open", "stance.close", "stance.front", "stance.back", "ending.open.concrete", "ending.open.abstract", "ending.open.resume",
  "ending.close.concrete", "ending.close.abstract", "ending.close.resume", "ending.front.concrete", "ending.front.abstract", "ending.front.resume",
  "ending.back.concrete", "ending.back.abstract", "ending.back.resume", "emotion",
] as const;

/** The plural join: `join.plural`, which a join word with the plural carries besides its series. */
export const JOIN_PLURAL_CONSTRUCTIONS = ["plural"] as const;

/** The single-vowel `/y/` join words, by their series job, and the soft `-m` form: the `force.*` ids. */
export const FORCE_CONSTRUCTIONS = [...membersIn("form.forceVowel", "parser.JOIN_SERIES"), "soft"] as const;

/** The two groups of two-vowel `/y/` join words, keyed by {@link POLAR_GROUP}: the `polar.*` ids. */
export const POLAR_CONSTRUCTIONS = ["starter", "fuller"] as const;

/** The restrictor groups each join series falls in, keyed by {@link RESTRICTOR_GROUP}: the `restrictor.*` ids. */
export const RESTRICTOR_CONSTRUCTIONS = ["onlyWhen", "always", "sometimes", "set", "ranked"] as const;

type PolarSeries = "inOrder" | "everythingBut" | "rankLess" | "andOr" | "equalRank" | "anythingBut";

/** Polar series job → {@link POLAR_CONSTRUCTIONS} key: the six two-vowel series. */
export const POLAR_GROUP: Readonly<Record<PolarSeries, (typeof POLAR_CONSTRUCTIONS)[number]>> = {
  andOr: "starter",
  anythingBut: "fuller",
  inOrder: "starter",
  rankLess: "starter",
  everythingBut: "fuller",
  equalRank: "fuller",
};

/** Restrictor series job → {@link RESTRICTOR_CONSTRUCTIONS} key, for a restrictor on `-l` or `-m`. */
export const RESTRICTOR_GROUP: Readonly<Record<Series, (typeof RESTRICTOR_CONSTRUCTIONS)[number]>> = {
  and: "onlyWhen",
  everythingBut: "always",
  not: "set",
  orExactlyOne: "set",
  andOr: "set",
  anythingBut: "set",
  rankMore: "ranked",
  inOrder: "ranked",
  equalRank: "ranked",
  rankLess: "ranked",
};

/** The same for a restrictor on `-r`, which names no occasion: `har`, `her` and `hur` share one job, and `hor` ranks. */
export const RESTRICTOR_BLANK_GROUP: Readonly<Partial<Record<Series, (typeof RESTRICTOR_CONSTRUCTIONS)[number]>>> = {
  and: "sometimes",
  orExactlyOne: "sometimes",
  not: "sometimes",
  rankMore: "ranked",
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
  JOIN_SERIES: "join",
  JOIN_PLURAL_CONSTRUCTIONS: "join",
  FORCE_CONSTRUCTIONS: "force",
  POLAR_CONSTRUCTIONS: "polar",
  RESTRICTOR_CONSTRUCTIONS: "restrictor",
  STAND_IN_CONSTRUCTIONS: "standIn",
  HOOK_FORM_CONSTRUCTIONS: "hook",
  RANGE_MEMBER_CONSTRUCTIONS: "rangeMember",
} as const;
