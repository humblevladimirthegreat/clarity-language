/**
 * Row 72, the phase frame (already-still-yet.md#stage-of-change): the four words that say how far a change has come.
 * - *Already* (`zazozon havem vowurol.`) and *still* (`zazozon hawum vowurol.`): the claim is yours, as row 1 writes
 *   it, and beside it `already(T)` or `still(T)`. The claim keeps no wrap, so a question without the word is answered
 *   by the claim. What is so has come, so *already* asks for no more than the claim ({@link impliedStage}); *still* says
 *   it was so before too, which only the word and *always* do.
 * - *No longer* (`zazozon huvum vowurol.`): the state held and has stopped, so it is not so now, `neg(T)` as row 2
 *   writes it, and `nolonger(T)` beside it. A claim of an earlier turn was so then: it lapses, and does not clash
 *   ({@link stageSection}). *Never* leaves nothing to stop, so the two clash, as *never* and FORMER do.
 * - *Not yet* (`zazozon thelom vowurol.`): the change has not come, so the claim is denied, `neg(T)` as row 2 writes
 *   it, and `notyet(T)` beside it.
 * - On `/w/` before one adjective (`zazozon dogozel wawum guzemel vayebel.`) the stage grades that adjective's detail,
 *   `still(Adj)`, as row 61's `able(V, Adj)` does.
 * The ending grades how settled the stage is: a mark beside the claim (row 100, translate-marks.ts), no part of the term. A channel of your own that covers the word
 * stays row 30's, in the notes. Any other frame beside the word (a say word under it is row 6's), a carried holder or
 * supposition, an ability vowel and a list claim stay left, but for a denied verb under *already* or *still*: the stage is
 * then the denial's, `already(neg(T))`.
 */
import { ENDING, SERIES } from "../grammar/jobs.generated.js";
import { predicateAbility, verbAbility } from "./translate-ability.js";
import { PHASE_KEYS, over, ownChannel, str } from "./translate-helpers.js";
import { only } from "./translate-holder.js";
import { pool as poolClaim } from "./translate-conditions.js";
import { ruleText, rowRules } from "./translate-rows.js";
import { claimIds, type Ctx, type Frames, type Literal, type PhaseName, type Why, type Wrap } from "./translate-types.js";
import type { Head, Translator } from "./translate.js";
import type { Detail, Frame, Reading } from "./types.js";
import { phraseHookOf } from "./value.js";

export type PhaseWrap = Extract<Wrap, { kind: "phase" }>;

/** A stage's term name by the first part of its word's gloss (`no-longer.for-now` is *no longer*). */
const STAGES: Readonly<Record<string, PhaseName>> = { already: "already", still: "still", "no-longer": "nolonger", "not-yet": "notyet" };

/** The stage a phase word names, or undefined for a gloss the row does not read. */
export function stageOf(f: Frame): PhaseName | undefined {
  return STAGES[(f.values["gloss"] ?? "").split(".")[0]!];
}

/**
 * Whether a frame is the plain *already* (`havem`), which says no more than its claim does, since what is so has come.
 * After a denied verb it is inside the denial, and *hasn't already walked* (`vowurol vul havem`) is the plain denial.
 */
export const plainAlready = (f: Frame): boolean => f.key === "overlay:phasal:adverb" && stageOf(f) === "already" && f.values["ending"] === ENDING.abstract && !f.hosted && !f.details?.length;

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
  // The phrase *instead* puts in a role's place is the one the word is about (hooks.md#instead-el), a list no less.
  const inPlace = claim.details.flatMap((d) => (phraseHookOf(d) === "instead" ? [d.hosted] : []));
  // *Already doesn't walk* (`zahelan havem vowurol vul.`): the word is about each denied claim. What has stopped or is yet to come denies its claim itself.
  const denied = claim.verb?.kind === "list" && claim.verb.values["series"] === SERIES.not && claim.verb.parts.length === 1 && !lapsed(name);
  if ([...(denied ? [] : [claim.verb]), claim.roles.subject, claim.roles.object, claim.roles.extraNoun, ...claim.predicate, ...inPlace].some((t) => t?.kind === "list")) return bad;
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

/** Whether a stage asks for nothing beside the claim: *already* in a question, since what is so has come. */
export const impliedStage = (tr: Translator, reading: Reading, stage: PhaseName): boolean => stage === "already" && tr.options.asked === reading.id;

/** What each translator's phase words named: whether one is *still*, and each stated *no longer*, its reading's id with the claim it stops. */
const STAGED = new WeakMap<Translator, { still: boolean; stopped: { id: string; act: string }[] }>();

/** Record a phase word's stage over the claim `h`, for {@link stageSection}. `id` is the reading's as the program writes it. */
function noteStage(tr: Translator, reading: Reading, stage: PhaseName, h: Head, id: string): void {
  const noted = STAGED.get(tr) ?? { still: false, stopped: [] };
  if (stage === "still") noted.still = true;
  // A question's *no longer* is about the time the log's claims are, so it lapses none.
  if (stage === "nolonger" && tr.options.asked !== reading.id) noted.stopped.push({ id, act: h.text });
  // *Never* covers a narrower claim that has stopped too, which `fits` gives for a claim.
  if (stage === "nolonger") poolClaim(tr, reading, h.text, h.claim, 1);
  STAGED.set(tr, noted);
}

/** Row 72: the reading's phase word, where it has one and no wrap, writes its stage beside the claim or the denial `h`. */
export function stageRows(tr: Translator, reading: Reading, frames: Frames, ctx: Ctx, h: Head, body: Literal[]): void {
  const stage = frames.phase && !ctx.wrap ? stageOf(frames.phase) : undefined;
  if (!stage) return;
  const T = h.sign < 0 && !lapsed(stage) ? `neg(${h.text})` : h.text;
  if (!impliedStage(tr, reading, stage)) tr.fromRow(ctx, 72, { when: stage, values: { T }, lead: body });
  noteStage(tr, reading, stage, h, ctx.id);
}

/** Whether the program holds the rules by which an earlier turn's claim lapses, `lapsed(P)` ({@link stageSection}). */
export const lapses = (tr: Translator): boolean => !!STAGED.get(tr)?.stopped.length;

export const STAGE_TITLE = "Stages of change (row 72): what always and never say of one, and a claim that no longer holds.";

/**
 * Row 72's section, each part only where the program needs it: *always* gives *still*, and *never* clashes with what
 * stopped or used to be so (FORMER), each with its `fired` / `used` twins (trace `stage`); and where the log says *no
 * longer*, the rules by which an earlier turn's claim lapses, over the turn of each reading. A claim said in the same
 * turn, or again later, does not lapse, and clashes.
 */
export function stageSection(tr: Translator): string[] {
  const noted = STAGED.get(tr) ?? { still: false, stopped: [] };
  const has = (atom: string): boolean => tr.lines.some((l) => l.startsWith(atom));
  const twins = [...(noted.still && has("always(") ? rowRules(72, "goesOn") : []), ...(noted.still && has("never(") ? rowRules(72, "stillNot") : []), ...(has("never(") && (has("holds(nolonger(") || has("holds(former(")) ? rowRules(72, "neverWas") : [])];
  const lines = twins.flatMap((r) => {
    const body = r.body.join(", ");
    const c = r.head.replace(/^(?:holds|clash)\((.*)\)$/, "$1");
    const premises = r.body.flatMap((l) => (l.startsWith("fits(") ? [] : [l.replace(/^holds\((.*)\)$/, "$1")]));
    return [ruleText(r), `fired(stage, ${c}) :- ${body}.`, ...premises.filter((p) => p !== c).map((p) => `used(stage, ${c}, ${p}) :- ${body}.`)];
  });
  if (!lapses(tr)) return lines;
  const next = Math.max(-1, ...[...tr.turnOf.values()].map((t) => t.turn)) + 1;
  const turns = tr.readings.flatMap(claimIds).flatMap((id) => {
    const turn = tr.turnOf.get(id)?.turn ?? (tr.options.asked === id ? next : undefined);
    return turn === undefined ? [] : [`turn(${str(id)}, ${turn}).`];
  });
  return [...lines, ...rowRules(72, "lapse").map(ruleText), ...noted.stopped.map(({ id, act }) => `stopped(${id}, ${act}) :- on(${id}).`), ...turns];
}
