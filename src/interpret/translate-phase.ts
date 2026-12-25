/**
 * Row 72, the phase frame (already-still-yet.md#stage-of-change): the four words that say how far a change has come.
 * - *Already* (`zazozon havem vowurol.`) and *still* (`zazozon hawum vowurol.`): the claim is yours, as row 1 writes
 *   it, and beside it `already(T)` or `still(T)`. The claim keeps no wrap, so a question without the word is answered
 *   by the claim and one with it only by its stage.
 * - *No longer* (`zazozon huvum vowurol.`): `nolonger(T)` and no `holds(T)`, as FORMER's `former(T)` is: the state
 *   held and has stopped, so nothing denies an earlier claim of it.
 * - *Not yet* (`zazozon thelom vowurol.`): the change has not come, so the claim is denied, `neg(T)` as row 2 writes
 *   it, and `notyet(T)` beside it.
 * - On `/w/` before one adjective (`zazozon dogozel wawum guzemel vayebel.`) the stage grades that adjective's detail,
 *   `still(Adj)`, as row 61's `able(V, Adj)` does.
 * The ending grades how settled the stage is: a mark beside the claim (row 100, translate-marks.ts), no part of the term. A channel of your own that covers the word
 * stays row 30's, in the notes. Any other frame beside the word (a say word under it is row 6's), a carried holder or
 * supposition, an ability vowel and a list claim stay left.
 */
import { predicateAbility, verbAbility } from "./translate-ability.js";
import { PHASE_KEYS, over, ownChannel } from "./translate-helpers.js";
import { only } from "./translate-holder.js";
import type { Frames, PhaseName, Why, Wrap } from "./translate-types.js";
import type { Translator } from "./translate.js";
import type { Detail, Frame, Reading } from "./types.js";

export type PhaseWrap = Extract<Wrap, { kind: "phase" }>;

/** A stage's term name by the first part of its word's gloss (`no-longer.for-now` is *no longer*). */
const STAGES: Readonly<Record<string, PhaseName>> = { already: "already", still: "still", "no-longer": "nolonger", "not-yet": "notyet" };

/** The stage a phase word names, or undefined for a gloss the row does not read. */
export function stageOf(f: Frame): PhaseName | undefined {
  return STAGES[(f.values["gloss"] ?? "").split(".")[0]!];
}

/** Whether a stage says the claim or adjective under it is not so now: *no longer* and *not yet*. */
export const lapsed = (stage: PhaseName | undefined): boolean => stage === "nolonger" || stage === "notyet";

/**
 * Row 72: the reading's phase word (`frames.phase`) as a wrap, when it is the reading's one frame (a channel of your
 * own over it); a `Why` when the reading has one with anything else, and undefined when it has none.
 */
export function phaseOf(tr: Translator, reading: Reading, frames: Frames): PhaseWrap | Why | undefined {
  const f = frames.phase;
  if (!f) return undefined;
  const bad: Why = { construction: f.construction, key: f.key, reason: "noRow" };
  const name = PHASE_KEYS.has(f.key) ? stageOf(f) : undefined;
  if (!name || !only(frames, ["phase"])) return bad;
  if (f.hosted || f.inner?.length || f.content?.length || reading.stanceLists?.length) return bad;
  // Row 30: a channel of your own covers the word; its grounds after `blarl` have no row beside it.
  const channel = ownChannel(reading)?.channel;
  if (channel && (!over(reading, channel, f) || (channel.hosted && channel.hosted.kind !== "thing"))) return bad;
  if (reading.links.some((l) => l.kind === "carriedFrame" && l.key !== "carry:channel")) return bad;
  const claim = reading.claim;
  if (verbAbility(claim) || predicateAbility(claim)) return bad;
  if ([claim.verb, claim.roles.subject, claim.roles.object, claim.roles.extraNoun, ...claim.predicate].some((t) => t?.kind === "list")) return bad;
  tr.use(f);
  return { kind: "phase", name };
}

/**
 * Row 72 on `/w/`: the stage word before an adjective (`wawum guzemel`), when it is the detail's one frame; undefined
 * for any other detail.
 */
export function detailPhase(d: Detail): PhaseName | undefined {
  const f = d.frames?.length === 1 ? d.frames[0]! : undefined;
  return f?.key === "overlay:phasal:nextDescriber" && d.key === "slot:adj" && !f.hosted && !f.inner?.length && !f.content?.length ? stageOf(f) : undefined;
}
