/**
 * Series and number facts the parser reads in several places, written once
 * (proposals: parser-rule-consolidation B7).
 */
import { jobOfCodeIn } from "../forms/inventory.js";
import type { ParserJoinSeriesJob } from "../grammar/sets.generated.js";
import { isMemberJob, memberCode } from "../forms/set-jobs.js";
import type { LexWord, NumberStem, Series } from "./types.js";
import type { HookMembers } from "../forms/hook-members.js";

/** Each join series job's name in word cards. */
const JOIN_SERIES_ENGLISH: Readonly<Record<ParserJoinSeriesJob, string>> = {
  and: "and",
  "rank/more": "rank",
  "in-order": "route",
  not: "not / none of",
  "everything-but": "everything but",
  "rank/less": "rank reversal",
  "or-exactly-one": "choice",
  "and/or": "and/or",
  "equal-rank": "equal rank",
  "anything-but": "anything but",
};

/** A join series' names ([joins.md](../../docs/grammar/joins.md)): `english` in word cards, `job` in morph glosses; undefined for a value that is no series. */
export function joinSeriesNames(series: Series): { english: string; job: string } | undefined {
  const job = isMemberJob("parser.JOIN_SERIES_CONSTRUCTIONS", series) ? jobOfCodeIn("parser.JOIN_SERIES", memberCode("parser.JOIN_SERIES_CONSTRUCTIONS", series)) : undefined;
  return job === undefined ? undefined : { english: JOIN_SERIES_ENGLISH[job as ParserJoinSeriesJob], job };
}

/** A hooked join's hook, as its members (hook-members.ts; hooked-joins.md#hooked-joins); undefined on any other word. */
export function joinHook(word: LexWord | undefined): HookMembers | undefined {
  return word?.family.kind === "joinMarker" ? word.family.hook : undefined;
}

/** Digitless number stem: no digit groups and no exponent shorthand (digitless-exponents.md § digitless). */
export function isDigitless(stem: NumberStem): boolean {
  return stem.groups.length === 0 && !stem.digitlessExp;
}

/** Digitless `+` stem: the scale after a rank join (comparatives.md § amount / frequency / time scale). */
export function isScaleStem(stem: NumberStem): boolean {
  return stem.marker === "+" && isDigitless(stem);
}

/** The kinds of two stacked act words (speech-moves.md § stacked acts, § doubled act). */
export type StackKind = "emphatic" | "rhetorical" | "quiz" | "stack";

/** The act a turn really does: the outer of two stacked act words, or the only one. */
export function actWord(left: { leadForce?: LexWord; force?: LexWord }): LexWord | undefined {
  return left.leadForce ?? left.force;
}
