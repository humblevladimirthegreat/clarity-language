/**
 * The id inventories of the parser: the members of each construction group, under the group's own name and in its
 * order, as lists of id strings. The series maps of the join-marker words read their keys from these lists.
 */

export const WORD_FAMILY_CONSTRUCTIONS = [
  "content", "number", "x", "hook", "hookCompound", "joinMarker", "writingSpan", "foreign", "tag", "say",
] as const;

export const WORD_XFAMILY_CONSTRUCTIONS = [
  "role", "pointer", "sake", "scope", "hookPrefix", "lateral", "holder", "ability", "numeric", "compound",
] as const;

export const WORD_READING_CONSTRUCTIONS = [
  "ordinary", "sake", "ability", "greeting", "restrictor", "join", "standIn", "standInNamed", "standInBack", "number",
  "unknown",
] as const;

export const WORD_ENDING_CONSTRUCTIONS = ["l", "m", "n", "ln", "r", "rl", "rm", "rn", "rth"] as const;

export const WORD_PLURAL_CONSTRUCTIONS = ["z", "d", "b", "y", "v", "g"] as const;

export const NUMBER_FEATURE_CONSTRUCTIONS = [
  "marker.scalarPos", "marker.scalarNeg", "marker.ordinalFwd", "marker.ordinalEnd", "marker.label",
  "marker.negativeLabel", "marker.errorBound", "digitless", "exponent", "exp.landmark", "exp.bareOom", "exp.zero",
  "exp.hyperbole", "exp.shortfall", "percent", "decimal", "groups", "code", "calendar", "writingMark.~",
  "writingMark.@", "writingMark.=", "pos.v", "pos.h", "pos.th", "pos.y", "pos.x",
] as const;

export const SAKE_FEATURE_CONSTRUCTIONS = [
  "stance.a", "stance.u", "stance.e", "stance.o", "ending.a.l", "ending.a.m", "ending.a.r", "ending.u.l", "ending.u.m",
  "ending.u.r", "ending.e.l", "ending.e.m", "ending.e.r", "ending.o.l", "ending.o.m", "ending.o.r", "emotion",
] as const;

export const JOIN_SERIES_CONSTRUCTIONS = ["a", "o", "ao", "u", "ua", "uo", "e", "ae", "oe", "ue"] as const;

export const JOIN_PLURAL_CONSTRUCTIONS = ["plural"] as const;

export const FORCE_CONSTRUCTIONS = ["a", "o", "e", "u", "soft"] as const;

export const POLAR_CONSTRUCTIONS = ["starter", "fuller"] as const;

export const RESTRICTOR_CONSTRUCTIONS = ["onlyWhen", "always", "sometimes", "set", "ranked"] as const;

export const STAND_IN_CONSTRUCTIONS = ["a", "o", "e", "u"] as const;

export const HOOK_FORM_CONSTRUCTIONS = [
  "ar", "er", "or", "ur", "aor", "aer", "uer", "al", "am", "el", "em", "ol", "om", "ul", "um", "aol", "aom", "ael",
  "aem", "oel", "oem", "ual", "uam", "uol", "uom", "uel", "uem",
] as const;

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

/** Restrictor series → {@link RESTRICTOR_CONSTRUCTIONS} key. */
export const RESTRICTOR_GROUP: Record<JoinSeries, (typeof RESTRICTOR_CONSTRUCTIONS)[number]> = {
  a: "onlyWhen",
  ua: "always",
  u: "sometimes",
  e: "set",
  ae: "set",
  ue: "set",
  o: "ranked",
  ao: "ranked",
  oe: "ranked",
  uo: "ranked",
};
