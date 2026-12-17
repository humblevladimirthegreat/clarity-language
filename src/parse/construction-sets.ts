/**
 * The id inventories of the parser: the members of each construction group, under the group's own name and in its
 * order, as lists of id strings. The series maps of the join-marker words read their keys from these lists.
 */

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
export const WORD_ENDING_CONSTRUCTIONS = ["l", "m", "n", "ln", "r", "rl", "rm", "rn", "rth"] as const;

/** The PoS letters that take the plural: the members of the `word.plural.*` construction ids. */
export const WORD_PLURAL_CONSTRUCTIONS = ["z", "d", "b", "y", "v", "g", "x", "th"] as const;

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
  "stance.a", "stance.u", "stance.e", "stance.o", "ending.a.l", "ending.a.m", "ending.a.r", "ending.u.l", "ending.u.m",
  "ending.u.r", "ending.e.l", "ending.e.m", "ending.e.r", "ending.o.l", "ending.o.m", "ending.o.r", "emotion",
] as const;

/** The join series vowels: the members of the `join.*` ids, and the keys of {@link JoinSeries}. */
export const JOIN_SERIES_CONSTRUCTIONS = ["a", "o", "ao", "u", "ua", "uo", "e", "ae", "oe", "ue"] as const;

/** The plural join: `join.plural`, which a join word with the plural carries besides its series. */
export const JOIN_PLURAL_CONSTRUCTIONS = ["plural"] as const;

/** The single-vowel `/y/` join words and the soft `-m` form: the `force.*` ids. */
export const FORCE_CONSTRUCTIONS = ["a", "o", "e", "u", "soft"] as const;

/** The two groups of two-vowel `/y/` join words, keyed by {@link POLAR_GROUP}: the `polar.*` ids. */
export const POLAR_CONSTRUCTIONS = ["starter", "fuller"] as const;

/** The restrictor groups each join series falls in, keyed by {@link RESTRICTOR_GROUP}: the `restrictor.*` ids. */
export const RESTRICTOR_CONSTRUCTIONS = ["onlyWhen", "always", "sometimes", "set", "ranked"] as const;

/** The stand-in series, the four single vowels: the `standIn.*` ids. */
export const STAND_IN_CONSTRUCTIONS = ["a", "o", "e", "u"] as const;

/** The hook forms: the members of the `hook.*` ids. */
export const HOOK_FORM_CONSTRUCTIONS = [
  "ar", "er", "or", "ur", "aor", "aer", "uer", "al", "am", "el", "em", "ol", "om", "ul", "um", "aol", "aom", "ael",
  "aem", "oel", "oem", "ual", "uam", "uol", "uom", "uel", "uem",
] as const;

/**
 * The hook forms that on `-r` between same-role words mark a range member (ranges.md#ranges): the `rangeMember.*` ids.
 */
export const RANGE_MEMBER_CONSTRUCTIONS = ["oer", "uer", "uar", "uor", "aor"] as const;

/** Join fence series vowel (joins.md, comparatives.md). */
export type JoinSeries = (typeof JOIN_SERIES_CONSTRUCTIONS)[number];

/** The four single vowels: the stand-in series. */
type Vowel = (typeof STAND_IN_CONSTRUCTIONS)[number];

/** Polar series → {@link POLAR_CONSTRUCTIONS} key. */
export const POLAR_GROUP: Record<Exclude<JoinSeries, Vowel>, (typeof POLAR_CONSTRUCTIONS)[number]> = {
  ae: "starter",
  ue: "fuller",
  ao: "starter",
  uo: "starter",
  ua: "fuller",
  oe: "fuller",
};

/** Restrictor series → {@link RESTRICTOR_CONSTRUCTIONS} key, for a restrictor on `-l` or `-m`. */
export const RESTRICTOR_GROUP: Record<JoinSeries, (typeof RESTRICTOR_CONSTRUCTIONS)[number]> = {
  a: "onlyWhen",
  ua: "always",
  u: "set",
  e: "set",
  ae: "set",
  ue: "set",
  o: "ranked",
  ao: "ranked",
  oe: "ranked",
  uo: "ranked",
};

/** The same for a restrictor on `-r`, which names no occasion: `har`, `her` and `hur` share one job, and `hor` ranks. */
export const RESTRICTOR_BLANK_GROUP: Partial<Record<JoinSeries, (typeof RESTRICTOR_CONSTRUCTIONS)[number]>> = {
  a: "sometimes",
  e: "sometimes",
  u: "sometimes",
  o: "ranked",
};
