/**
 * Series and number facts the parser reads in several places, written once
 * (proposals: parser-rule-consolidation B7).
 */
import { invariant } from "../assert.js";
import { type FormInventory, jobOfCodeIn, membersByJob, perInventory } from "../forms/inventory.js";
import type { ParserJoinSeriesJob } from "../grammar/sets.generated.js";
import type { LexWord, NumberStem } from "./types.js";
import type { HookMembers } from "./hook-members.js";
import { isSeries, type Series, seriesCode } from "./series-jobs.js";
import type { Spelling } from "../forms/spelling.js";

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

/**
 * Join series by spelling, in the given inventory: `english` names the job in word cards, `job` in morph glosses
 * ([joins.md](../../docs/grammar/joins.md)).
 */
export const joinSeriesOf = perInventory((inventory): Readonly<Record<Spelling, { english: string; job: string }>> =>
  Object.fromEntries(
    Object.entries(membersByJob(inventory, "parser.JOIN_SERIES")).map(([job, form]) => {
      const english = (JOIN_SERIES_ENGLISH as Readonly<Record<string, string>>)[job];
      invariant(english, `JOIN_SERIES: no English name for job ${job}`);
      return [form, { english, job }];
    }),
  ),
);

/** A join series' names (`joinSeriesOf`), by the series itself; undefined for a value that is no series. */
export function joinSeriesNames(series: Series): { english: string; job: string } | undefined {
  const job = isSeries(series) ? jobOfCodeIn("parser.JOIN_SERIES", seriesCode(series)) : undefined;
  return job === undefined ? undefined : { english: JOIN_SERIES_ENGLISH[job as ParserJoinSeriesJob], job };
}

/** A form table's spellings as a set, in the given inventory: what a module-level set of a table's forms becomes. */
export const formSet = (set: string): ((inventory: FormInventory) => ReadonlySet<Spelling>) =>
  perInventory((inventory) => new Set(Object.values(membersByJob(inventory, set))));

/** Series whose shared item ranks (`o` / `uo` / `ao`) or equates (`oe`). */
export const rankSeries = formSet("parser.RANK_SERIES");
/** Rank fences whose comparee may be a `/th/` stance bar: `o` more, `uo` less, `oe` equal (comparatives.md § bars). */
export const barSeries = formSet("parser.BAR_SERIES");
/** The rank series that order rather than equate (`oe` is the equative). */
export const scaleSeries = formSet("parser.SCALE_SERIES");
/** Series whose shared `/ɡ/` names a kind or domain: `ua` everything but, `ue` anything but (list-structure.md#a-word-for-the-whole-list). */
export const kindSeries = formSet("parser.KIND_SERIES");

/** A hooked join's hook, as its members (hook-members.ts; hooked-joins.md#hooked-joins); undefined on any other word. */
export function joinHook(word: LexWord | undefined): HookMembers | undefined {
  return word?.family.kind === "joinMarker" ? word.family.hook : undefined;
}

/** Hooks whose free **-r** points back (in-clause-hooks.md#hook-resume), so a hooked join may take `r` before its seam. */
export const pointBackHooks = formSet("parser.POINT_BACK_HOOKS");

/** The hooks an `/h/` hooked join takes: a time reading on the landmark, or a point-back to a time (hooked-joins.md#hooked-joins-time). */
export const timeHooks = formSet("parser.TIME_HOOKS");

/** The bare restrictors an `/h/` hooked join bounds (restrictors.md): *never*, *always*, and the **-r** occasions. */
export const timeJoins = formSet("parser.TIME_JOINS");

/** Join series whose list part binds a scope frame over its clause (`ua` every, `uo` any; joins.md#everything, rank-joins.md). */
export const binderSeries = formSet("parser.BINDER_SERIES");

/** Sequence `-n` is on `xan` `xen` `xun` `xaen` `xuon` only; the other clause joins have no `-n` reading (clause-sequence.md#clause-sequence). */
export const sequenceSeries = formSet("parser.SEQUENCE_SERIES");

/** The role letters on which a stacked join's `-r` is rejected (`stackedJoinResume`, joins.md). */
export const stackedJoinRPos = formSet("parser.STACKED_JOIN_R_POS");

/** The endings of an and-list join that *respectively* (`wazem`) may sit on (list-structure.md#respectively). */
export const respectivelyEndings = formSet("parser.RESPECTIVELY_ENDINGS");

/** Stacked hook vowels whose `-r` is not held to a range between same-role words (the row `stackedHookResume` leaves them out of its slots, ranges.md#ranges). */
export const stackedRExemptVowels = formSet("parser.STACKED_R_EXEMPT_VOWELS");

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
