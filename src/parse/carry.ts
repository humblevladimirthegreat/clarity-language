/**
 * Carried frames (evidentiality.md#carry-forward): a channel, a holder or NOTIONAL on one of your statements goes on
 * over your later statements that have none of their own, until a new frame, a written statement word, *by the way*,
 * or a goodbye ends it.
 *
 * Read off the resolve stage's scope records ({@link clauseScopes}); never re-derived. The record names, for each later
 * bare statement, the word that set each frame; the reader turns each into a `carriedFrame` link.
 *
 * What the pages settle, and this file follows:
 * - Starts: a whole-clause channel, NOTIONAL or holder seam on a statement's main clause, never one in a dependent or on
 *   one clause-join member, which neither starts nor ends a frame (evidentiality.md#carry-forward,
 *   notional.md#notional-as-if-framing, holder.md#naming-a-holder). The boundary table's `carryStart` and `carryEnd`
 *   cells say so. A holder seam carries with the channel or NOTIONAL it sits on.
 *   A dated channel keeps its offset (dated-channel.md#counting-from-now).
 * - Takes it: a statement with no such frame of its own, including one after a call, a reaction or an answer word, one
 *   with a linker or a topic word, and one with MAY or MIRATIVE (evidentiality.md#carry-forward, mirative.md#mirative).
 * - Neither takes nor ends: a question, a command, a request (the act word that is the real act, more-turn-words.md#stacked-acts);
 *   a hello, or a statement that only wants, plans or decides (WANT, PLAN, DECISION): neither claims anything
 *   (evidentiality.md#carry-forward, intention.md#plan, want-and-decide.md#want, #decision-revisability).
 * - Under your own stance: a frame carried onto a statement with a speaker attitude or a feeling word on `/th/` sits under
 *   it; the claim takes the frame and the feeling stays yours (evidentiality.md#carry-forward, feelings.md#speaker-attitude,
 *   how-you-feel.md#feeling-word). A carried NOTIONAL covers a feeling word instead: the feeling is part of the imagined
 *   scene (notional.md#follow-up-endings-notional, the member's `insideCarried`). `BodyCarry.coveredBy` names those
 *   words by the carried frame's kind.
 * - Ends: a new channel, NOTIONAL or holder (it replaces the frame); a written statement word as the real act;
 *   *by the way* (`xavedam`); a goodbye (word-endings.md#greeting, as the resolve stage tells it from a hello).
 *   The end events and the per-speaker rule are the discourse slot table's `carriedFrame` row.
 */
import type { FormInventory } from "../forms/inventory.js";
import { fillsStandIn } from "./classify.js";
import { offsetSign } from "./enforce-structure.js";
import { boundaryCell, todayOf, type BoundaryColumn, type NestedKind } from "./boundaries.js";
import { endsAt, goodbyeEndsEveryone, perSpeaker } from "./discourse-slots.js";
import { linkerEnglish } from "./linkers.js";
import type { ClauseScope, FrameFamily, ScopeFrame } from "./scope.js";
import { membersWhere, openAttitudeRoot, type MemberProfile } from "./scope-profiles.js";
import { actWord } from "./series.js";
import { ROLE, SERIES } from "../grammar/jobs.generated.js";
import type { BodyCarry, BodyClause, CarriedFrame, CarryKind, Clause, HUnit, LexWord, Utterance } from "./types.js";

/** The scope-frame keys that start a carry, and the kind each starts. */
const CARRY_KEYS: Readonly<Record<string, CarryKind>> = {
  "overlay:evidential:stance": "channel",
  "overlay:notional:stance": "notional",
  "xFamily:holder": "holder",
};

/**
 * The keys of a frame that leaves no claim: a greeting, and a stance whose content is not asserted (evidentiality.md#carry-forward,
 * intention.md#plan, want-and-decide.md#want, #decision-revisability). The family profiles' members with `claims: false`;
 * one that lists its roots is told by its word ({@link leavesNoClaim}).
 */
const NO_CLAIM_KEYS: ReadonlySet<string> = new Set(membersWhere((m) => m.claims === false && !m.roots).flatMap(({ member }) => member.keys ?? []));

/** Whether a frame leaves no claim: by its key, or as an attitude about something still open (`theguyom`, feelings.md#speaker-attitude). */
const leavesNoClaim = ({ key, word }: ScopeFrame): boolean =>
  NO_CLAIM_KEYS.has(key) || (key === "slot:stance" && word.family.kind === "content" && openAttitudeRoot(word.family.roots.join(""), word.ending));

/**
 * The members a carried frame sits under: a speaker attitude, an ordinary root on `/th/` (feelings.md#speaker-attitude),
 * and a feeling word. The family profiles' members that escape `carried`.
 */
const UNDER_OWN = membersWhere((m) => m.escapes?.includes("carried") ?? false);

/** A feeling word: a sake word with its horizon moved mid-word and an urge (how-you-feel.md#feeling-word). Plain sake words are not. */
function isFeelingWord(word: LexWord): boolean {
  return word.family.kind === "x" && word.family.xFamily === "sake" && word.family.horizon !== undefined;
}

/** Whether a frame is a member: of its family, with one of its keys if it names any, and a feeling word if it is one. */
function isMember(frame: ScopeFrame, family: FrameFamily, member: MemberProfile): boolean {
  if (frame.family !== family) return false;
  if (member.keys && !member.keys.includes(frame.key)) return false;
  return !member.feeling || isFeelingWord(frame.word);
}

/**
 * The words of a body's own whole-clause stances that a carried frame of `kind` sits under (evidentiality.md#carry-forward):
 * a member that stays inside that kind (`insideCarried`, a feeling word under NOTIONAL) is covered by it instead.
 */
function ownStanceWords(scope: ClauseScope | undefined, kind: CarryKind): LexWord[] {
  return (scope?.frames ?? [])
    .filter((frame) => !frame.tone && UNDER_OWN.some((own) => !own.member.insideCarried?.includes(kind) && isMember(frame, own.family, own.member)))
    .map((frame) => frame.word);
}

/** The real act is a statement: no written act word, or a statement word (`yal`, `yam`, `yar`) as the outer one. */
function writtenAct(utterance: Utterance): "statement" | "other" | undefined {
  const act = actWord(utterance.left);
  if (!act) return undefined;
  return act.family.kind === "joinMarker" && act.family.series === SERIES.and ? "statement" : "other";
}

function hUnitOf(clause: Clause, word: LexWord): HUnit | undefined {
  for (const unit of clause.units) if (unit.kind === ROLE.adverb && unit.unit.word === word) return unit.unit;
  return undefined;
}

function offsetOf(unit: HUnit | undefined): CarriedFrame["offset"] {
  const hosted = unit?.hosted;
  if (!hosted || !offsetSign(hosted)) return undefined;
  return { bound: hosted.bound, ...(hosted.amount ? { amount: hosted.amount } : {}) };
}

/**
 * The carried frames a body sets: each channel, NOTIONAL and holder among its own clause's whole-clause frames. A MAY
 * under a holder seam carries nothing of its own (MAY does not carry, evidentiality.md#carry-forward); its holder does.
 */
function ownCarry(scope: ClauseScope | undefined, clause: Clause, utteranceIndex: number, bodyIndex: number): CarriedFrame[] {
  const out: CarriedFrame[] = [];
  for (const frame of scope?.frames ?? []) {
    const kind = CARRY_KEYS[frame.key];
    if (!kind || (kind === "channel" && frame.member !== "channel")) continue;
    const offset = kind === "channel" ? offsetOf(hUnitOf(clause, frame.word)) : undefined;
    out.push({ kind, word: frame.word, utteranceIndex, bodyIndex, ...(offset ? { offset } : {}) });
  }
  return out;
}

/** A clause's clause-join members and dependents, nested ones included, each with its boundary kind (interpreter.md#boundaries). */
function nestedClauses(clause: Clause, out: { clause: Clause; kind: NestedKind }[] = []): { clause: Clause; kind: NestedKind }[] {
  for (const unit of clause.units) {
    if (unit.kind !== "clauseCoord") continue;
    for (const member of [unit.coord.first, ...unit.coord.links.map((link) => link.clause)]) {
      if (!member) continue;
      out.push({ clause: member, kind: "member" });
      nestedClauses(member, out);
    }
  }
  const dependent = clause.dependent;
  if (dependent) {
    out.push({ clause: dependent.clause, kind: fillsStandIn(dependent.orodo) ? "standInDependent" : "slotDependent" });
    nestedClauses(dependent.clause, out);
  }
  return out;
}

/**
 * The frames a body's nested clauses set, where the boundary table lets `column` (carry start or end) pass out of them
 * (interpreter.md#boundaries). Today every such cell blocks: a channel starts or ends a frame only on the main clause.
 */
function nestedCarry(
  column: BoundaryColumn,
  body: BodyClause,
  byClause: ReadonlyMap<Clause, ClauseScope>,
  utteranceIndex: number,
  bodyIndex: number,
): CarriedFrame[] {
  return nestedClauses(body.clause)
    .filter(({ kind }) => todayOf(boundaryCell(kind, column)) === "passes")
    .flatMap(({ clause }) => ownCarry(byClause.get(clause), clause, utteranceIndex, bodyIndex));
}

/**
 * For each sentence body that inherits a frame, the frames it inherits. `scopes` are the resolve stage's scope records;
 * `goodbyes` the utterances and bodies the resolve stage reads as a goodbye.
 *
 * `speakers` names who says each sentence, in text order (one per body, or per bodiless utterance). Each speaker keeps
 * a frame of their own: another speaker's reply neither takes nor ends it, and it is still in force when its speaker
 * goes on (evidentiality.md#carry-forward). A goodbye ends the conversation, so it ends every speaker's frame. Unset:
 * one speaker.
 *
 * `suppositions` are the NOTIONAL frames still in force at the end of the text, one per speaker at most, in the order
 * they were set: the suppositions a later NOTIONAL question can ask inside. Another speaker can ask inside one, and only
 * its owner's events end it, so it ends with its owner's frame (notional.md#notional-as-if-framing; the `supposition` row).
 */
export function carriedFrames(
  utterances: readonly Utterance[],
  scopes: readonly ClauseScope[],
  goodbyes: ReadonlySet<object>,
  inventory: FormInventory,
  speakers?: readonly string[],
): { carried: BodyCarry[]; suppositions: CarriedFrame[] } {
  const byClause = new Map(scopes.filter((s) => !s.bodiless).map((s) => [s.clause, s]));
  const out: BodyCarry[] = [];
  const carries = new Map<string, CarriedFrame[]>();
  let sentence = 0;
  const speakerAt = (index: number): string => (perSpeaker("carriedFrame") ? (speakers?.[index] ?? "") : "");
  // A goodbye ends every speaker's frame, or only its own speaker's (interpreter.md#discourse-slots).
  const goodbye = (speaker: string): void => {
    if (!endsAt("carriedFrame", "goodbye")) return;
    if (goodbyeEndsEveryone("carriedFrame")) carries.clear();
    else carries.delete(speaker);
  };
  utterances.forEach((utterance, utteranceIndex) => {
    const first = sentence;
    sentence += Math.max(utterance.bodies.length, 1);
    const act = writtenAct(utterance);
    if (goodbyes.has(utterance)) goodbye(speakerAt(first));
    // A written statement word as the real act: back in your own voice (evidentiality.md#carry-forward).
    else if (act === "statement" && endsAt("carriedFrame", "statementWord")) carries.delete(speakerAt(first));
    // A question, command or request neither takes the frame nor ends it.
    if (act === "other") return;
    utterance.bodies.forEach((body, bodyIndex) => {
      const speaker = speakerAt(first + bodyIndex);
      const scope = byClause.get(body.clause);
      if (goodbyes.has(body)) {
        goodbye(speaker);
        return;
      }
      if (body.linker && linkerEnglish(body.linker, inventory) === "by-the-way" && endsAt("carriedFrame", "byTheWay")) carries.delete(speaker);
      const own = [...ownCarry(scope, body.clause, utteranceIndex, bodyIndex), ...nestedCarry("carryStart", body, byClause, utteranceIndex, bodyIndex)];
      const nestedEnd = endsAt("carriedFrame", "newValue") && nestedCarry("carryEnd", body, byClause, utteranceIndex, bodyIndex).length > 0;
      if (own.length === 0 && nestedEnd) carries.delete(speaker);
      if (own.length > 0) {
        carries.set(speaker, own);
        return;
      }
      // A greeting, or only hoping, wanting, planning or deciding, claims nothing: the frame skips it (evidentiality.md#carry-forward).
      if ((scope?.frames ?? []).some(leavesNoClaim)) return;
      const carry = carries.get(speaker) ?? [];
      if (carry.length > 0) {
        const coveredBy: NonNullable<BodyCarry["coveredBy"]> = {};
        for (const kind of new Set(carry.map((frame) => frame.kind))) {
          const words = ownStanceWords(scope, kind);
          if (words.length > 0) coveredBy[kind] = words;
        }
        out.push({ utteranceIndex, bodyIndex, frames: carry, ...(Object.keys(coveredBy).length > 0 ? { coveredBy } : {}) });
      }
    });
  });
  const suppositions = [...carries.values()]
    .flatMap((frames) => frames.filter((frame) => frame.kind === "notional"))
    .sort((a, b) => a.utteranceIndex - b.utteranceIndex || a.bodyIndex - b.bodyIndex);
  return { carried: out, suppositions };
}
