/**
 * Series and number facts the parser reads in several places, written once
 * (proposals: parser-rule-consolidation B7).
 */
import { invariant } from "../assert.js";
import { formsOf, memberForm } from "../forms/tables.js";
import { BAR_SERIES_FORMS } from "../grammar/forms/bar-series.js";
import { BINDER_SERIES_FORMS } from "../grammar/forms/binder-series.js";
import { JOIN_SERIES_FORMS } from "../grammar/forms/join-series.js";
import { KIND_SERIES_FORMS } from "../grammar/forms/kind-series.js";
import { POINT_BACK_HOOKS_FORMS } from "../grammar/forms/point-back-hooks.js";
import { RANK_SERIES_FORMS } from "../grammar/forms/rank-series.js";
import { RESPECTIVELY_ENDINGS_FORMS } from "../grammar/forms/respectively-endings.js";
import { SCALE_SERIES_FORMS } from "../grammar/forms/scale-series.js";
import { SEQUENCE_SERIES_FORMS } from "../grammar/forms/sequence-series.js";
import { STACKED_JOIN_R_POS_FORMS } from "../grammar/forms/stacked-join-r-pos.js";
import { STACKED_R_EXEMPT_VOWELS_FORMS } from "../grammar/forms/stacked-r-exempt-vowels.js";
import { TIME_HOOKS_FORMS } from "../grammar/forms/time-hooks.js";
import { TIME_JOINS_FORMS } from "../grammar/forms/time-joins.js";
import type { ParserJoinSeriesJob } from "../grammar/sets.generated.js";
import type { LexWord, NumberStem } from "./types.js";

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

/** Join series: `english` names the job in word cards, `job` in morph glosses ([joins.md](../../docs/grammar/joins.md)). */
export const JOIN_SERIES: Record<string, { english: string; job: string }> = Object.fromEntries(
  JOIN_SERIES_FORMS.members.map((member) => {
    const english = (JOIN_SERIES_ENGLISH as Readonly<Record<string, string>>)[member.job];
    invariant(english, `JOIN_SERIES: no English name for job ${member.job}`);
    return [memberForm(member), { english, job: member.job }];
  }),
);

/** Series whose shared item ranks (`o` / `uo` / `ao`) or equates (`oe`). */
export const RANK_SERIES = new Set(formsOf(RANK_SERIES_FORMS));
/** Rank fences whose comparee may be a `/th/` stance bar: `o` more, `uo` less, `oe` equal (comparatives.md § bars). */
export const BAR_SERIES = new Set(formsOf(BAR_SERIES_FORMS));
/** The rank series that order rather than equate (`oe` is the equative). */
export const SCALE_SERIES = new Set(formsOf(SCALE_SERIES_FORMS));
/** Series whose shared `/ɡ/` names a kind or domain: `ua` everything but, `ue` anything but (list-structure.md#a-word-for-the-whole-list). */
export const KIND_SERIES = new Set(formsOf(KIND_SERIES_FORMS));

/** A hooked join's hook, as its free form (`ol`, `om`, `or`; hooked-joins.md#hooked-joins); undefined on any other word. */
export function joinHook(word: LexWord | undefined): string | undefined {
  return word?.family.kind === "joinMarker" ? word.family.hook : undefined;
}

/** Hooks whose free **-r** points back (in-clause-hooks.md#hook-resume), so a hooked join may take `r` before its seam. */
export const POINT_BACK_HOOKS = new Set(formsOf(POINT_BACK_HOOKS_FORMS));

/** The hooks an `/h/` hooked join takes: a time reading on the landmark, or a point-back to a time (hooked-joins.md#hooked-joins-time). */
export const TIME_HOOKS = new Set(formsOf(TIME_HOOKS_FORMS));

/** The bare restrictors an `/h/` hooked join bounds (restrictors.md): *never*, *always*, and the **-r** occasions. */
export const TIME_JOINS = new Set(formsOf(TIME_JOINS_FORMS));

/** Join series whose list part binds a scope frame over its clause (`ua` every, `uo` any; joins.md#everything, rank-joins.md). */
export const BINDER_SERIES = new Set(formsOf(BINDER_SERIES_FORMS));

/** Sequence `-n` is on `xan` `xen` `xun` `xaen` `xuon` only; the other clause joins have no `-n` reading (clause-sequence.md#clause-sequence). */
export const SEQUENCE_SERIES = new Set(formsOf(SEQUENCE_SERIES_FORMS));

/** The role letters on which a stacked join's `-r` is rejected (`stackedJoinResume`, joins.md). */
export const STACKED_JOIN_R_POS = new Set(formsOf(STACKED_JOIN_R_POS_FORMS));

/** The endings of an and-list join that *respectively* (`wazem`) may sit on (list-structure.md#respectively). */
export const RESPECTIVELY_ENDINGS = new Set(formsOf(RESPECTIVELY_ENDINGS_FORMS));

/** Stacked hook vowels whose `-r` is not held to a range between same-role words (the row `stackedHookResume` leaves them out of its slots, ranges.md#ranges). */
export const STACKED_R_EXEMPT_VOWELS = new Set(formsOf(STACKED_R_EXEMPT_VOWELS_FORMS));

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
