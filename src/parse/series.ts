/**
 * Series and number facts the parser reads in several places, written once
 * (proposals: parser-rule-consolidation B7).
 */
import { isMemberJob } from "../forms/set-jobs.js";
import type { LexWord, NumberStem, Series } from "./types.js";
import type { HookMembers } from "../forms/hook-members.js";
import { SERIES } from "../grammar/jobs.generated.js";

/** Each join series' names: `english` in word cards, `label` in morph glosses. */
const JOIN_SERIES_NAMES: Readonly<Record<Series, { english: string; label: string }>> = {
  and: { english: "and", label: "and" },
  rankMore: { english: "rank", label: "rank/more" },
  inOrder: { english: "route", label: "in-order" },
  not: { english: "not / none of", label: "not" },
  everythingBut: { english: "everything but", label: "everything-but" },
  rankLess: { english: "rank reversal", label: "rank/less" },
  orExactlyOne: { english: "choice", label: "or-exactly-one" },
  andOr: { english: "and/or", label: "and/or" },
  equalRank: { english: "equal rank", label: "equal-rank" },
  anythingBut: { english: "anything but", label: "anything-but" },
};

/** A join series' names ([joins.md](../../docs/grammar/joins.md)): `english` in word cards, `label` in morph glosses; undefined for a value that is no series. */
export function joinSeriesNames(series: Series): { english: string; label: string } | undefined {
  return isMemberJob("parser.JOIN_SERIES", series) ? JOIN_SERIES_NAMES[series] : undefined;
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

/** Whether an act word commands or forbids (`yol`, `yul`, on any ending). */
export const isCommandAct = (word: LexWord | undefined): boolean =>
  word?.family.kind === "joinMarker" && (word.family.series === SERIES.rankMore || word.family.series === SERIES.not);
