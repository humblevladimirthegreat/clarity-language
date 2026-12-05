/**
 * Series and number facts the parser reads in several places, written once
 * (proposals: parser-rule-consolidation B7).
 */
import type { LexWord, NumberStem } from "./types.js";

/** Join series: `english` names the job in word cards, `job` in morph glosses ([joins.md](../../docs/grammar/joins.md)). */
export const JOIN_SERIES: Record<string, { english: string; job: string }> = {
  a: { english: "and", job: "and" },
  o: { english: "rank", job: "rank/more" },
  ao: { english: "route", job: "in-order" },
  u: { english: "not / none of", job: "not" },
  ua: { english: "everything but", job: "everything-but" },
  uo: { english: "rank reversal", job: "rank/less" },
  e: { english: "choice", job: "or-exactly-one" },
  ae: { english: "and/or", job: "and/or" },
  oe: { english: "equal rank", job: "equal-rank" },
  ue: { english: "anything but", job: "anything-but" },
};

/** Series whose shared item ranks (`o` / `uo` / `ao`) or equates (`oe`). */
export const RANK_SERIES = new Set(["o", "ao", "uo", "oe"]);
/** Rank fences whose comparee may be a `/th/` stance bar: `o` more, `uo` less, `oe` equal (comparatives.md § bars). */
export const BAR_SERIES = new Set(["o", "uo", "oe"]);
/** The rank series that order rather than equate (`oe` is the equative). */
export const SCALE_SERIES = new Set(["o", "ao", "uo"]);
export const KIND_SERIES = new Set(["ua", "ue"]);

/** A hooked join's hook, as its free form (`ol`, `om`, `or`; hooked-joins.md#hooked-joins); undefined on any other word. */
export function joinHook(word: LexWord | undefined): string | undefined {
  return word?.family.kind === "joinMarker" ? word.family.hook : undefined;
}

/** Hooks whose free **-r** points back (in-clause-hooks.md#hook-resume), so a hooked join may take `r` before its seam. */
export const POINT_BACK_HOOKS = new Set(["ar", "aor", "er", "ur", "uer", "or", "aer"]);

/** The hooks an `/h/` hooked join takes: a time reading on the landmark, or a point-back to a time (hooked-joins.md#hooked-joins-time). */
export const TIME_HOOKS = new Set(["al", "el", "ul", "oel", "uel", "em", "am", "oem", "ar", "er", "ur"]);

/** The bare restrictors an `/h/` hooked join bounds (restrictors.md): *never*, *always*, and the **-r** occasions. */
export const TIME_JOINS = new Set(["al", "am", "ual", "uam", "ar", "er", "ur", "or"]);

/** Join series whose list part binds a scope frame over its clause (`ua` every, `uo` any; joins.md#everything, rank-joins.md). */
export const BINDER_SERIES = new Set(["ua", "uo"]);

/** Sequence `-n` is on `xan` `xen` `xun` `xaen` `xuon` only; the other clause joins have no `-n` reading (clause-sequence.md#clause-sequence). */
export const SEQUENCE_SERIES = new Set(["a", "e", "u", "ae", "uo"]);

/** The role letters on which a stacked join's `-r` is rejected (`stackedJoinResume`, joins.md). */
export const STACKED_JOIN_R_POS = new Set(["z", "d", "b", "v", "x", "g", "h"]);

/** The endings of an and-list join that *respectively* (`wazem`) may sit on (list-structure.md#respectively). */
export const RESPECTIVELY_ENDINGS = new Set(["l", "m"]);

/** Stacked hook vowels whose `-r` is not held to a range between same-role words (the row `stackedHookResume` leaves them out of its slots, ranges.md#ranges). */
export const STACKED_R_EXEMPT_VOWELS = new Set(["ao", "ae", "ue"]);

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

function actSeries(word: LexWord | undefined): string | undefined {
  return word?.family.kind === "joinMarker" ? word.family.series : undefined;
}

/**
 * Two opening act words: the same word twice is emphasis; otherwise the outer word is the real act and the inner one how
 * the turn sounds. A statement over a question is the rhetorical question, a question over a statement the quiz
 * (questions.md § rhetorical, § quiz).
 */
export function stackKind(lead: LexWord | undefined, force: LexWord | undefined): StackKind | undefined {
  if (!lead || !force) return undefined;
  if (lead.raw === force.raw) return "emphatic";
  const outer = actSeries(lead);
  const inner = actSeries(force);
  if (outer === "a" && inner === "e") return "rhetorical";
  if (outer === "e" && inner === "a") return "quiz";
  return "stack";
}

/** The act a turn really does: the outer of two stacked act words, or the only one. */
export function actWord(left: { leadForce?: LexWord; force?: LexWord }): LexWord | undefined {
  return left.leadForce ?? left.force;
}
