/** A reading's frames sorted into the slots the solver's rows read (`Frames`), and what a say word covers by that sort. */

import { ROLE } from "../grammar/jobs.generated.js";
import { CLIMATES, CONDITIONAL, HINGE_KEYS, mayDenied, ownChannel, PHASE_KEYS, statementAct } from "./translate-helpers.js";
import { only, settleNoteSlots, takeNoteSlot } from "./translate-holder.js";
import { rankTurned } from "./translate-rank.js";
import { resultHinge } from "./translate-result.js";
import { standaloneJoin } from "./translate-speech-acts.js";
import { sayDataOver } from "./translate-steps.js";
import type { Frames } from "./translate-types.js";
import type { Frame, Reading } from "./types.js";

/**
 * A reading's frames by slot, the first frame no slot takes in `other`; `skip` leaves out the ones the caller reads
 * itself, and `withNotes` keeps the ones that only go to the notes.
 */
export function readingFrames(reading: Reading, skip?: ReadonlySet<Frame>, withNotes = false): Frames {
  const out: Frames = { standalone: [] };
  const holder = reading.frames.some((f) => f.key === "xFamily:holder");
  const say = reading.frames.some((f) => f.key === "wordFamily:say");
  const denied = mayDenied(reading);
  for (const f of reading.frames) {
    // Row 52: a written statement act word (`yal`, `yam`, `yar`) is skipped as a call is.
    if (f.key === "slot:newMember" || f.key === "edge:vocative" || statementAct(f) || skip?.has(f)) continue;
    // Rows 17 and 23: `uo`, which the body reads with the claim.
    if (rankTurned(reading, f)) continue;
    // R3-1 row 3: MAY denied (`thomam thul`) is a plain claim; the frame goes to the notes.
    if (f === denied) continue;
    // Rows 53 to 55 and 71: a frame the row writes to the notes (translate-holder.ts).
    if (takeNoteSlot(out, f, holder)) continue;
    // R2-1 row 1: a holder on a channel; R3-1 row 4: a holder on MAY.
    if (f.key === "xFamily:holder" && !out.holder) out.holder = f;
    else if (holder && f.holderHost && f.key === "overlay:evidential:stance" && !out.channel) out.channel = f;
    else if (holder && f.holderHost && f.key === "overlay:may:stance" && !out.mayHost) out.mayHost = f;
    else if (f.key === "overlay:may:stance" && !f.holderHost && !out.may) out.may = f;
    else if (f.key === "lexReading:number:stance" && !out.likely) out.likely = f;
    else if (f.key === "wordFamily:say" && !out.say) out.say = f;
    // Rules 6 and 7 (permission-consent.md#say-reach): a further say word is a say on the same act.
    else if (f.key === "wordFamily:say") (out.says ??= []).push(f);
    // R2-1 rows 5 to 8: *because* and its fault and share endings; row 9: contrary to.
    else if (HINGE_KEYS.has(f.key) && /^because(\.|$)/.test(f.values["gloss"] ?? "") && !out.because) out.because = f;
    // Row 59: *although* (dependents.md#hinges).
    else if (HINGE_KEYS.has(f.key) && f.values["gloss"] === "although" && !out.although) out.although = f;
    // Rows 84 and 85: CAUSE on `/th/` (cause.md#mechanism, #make; translate-cause.ts).
    else if (f.key === "overlay:cause:stance" && !out.cause) out.cause = f;
    // Row 79: the result hinge `hahom` (more-hinges.md#result-hinge).
    else if (resultHinge(f) && !out.result) out.result = f;
    else if (f.key === "hookJob:zone" && !out.zone) out.zone = f;
    // R4d decision O-6: NOTIONAL wraps the claim (notional.md#notional-as-if-framing).
    else if (f.key === "overlay:notional:stance" && !out.notional) out.notional = f;
    // Row 61: `oda` on `/h/` (can-and-cant.md#ability-fallback).
    else if (f.key === "overlay:ability:adverb" && !out.ability) out.ability = f;
    // Rows 67 and 68: RESIDUE and FORMER on `/h/` (residue-and-former.md#residue, #former-climate).
    else if (CLIMATES[f.key] && !out.climate) out.climate = f;
    // Row 72: a phase word on `/h/` or `/th/` (already-still-yet.md#stage-of-change); beside a say word it stays
    // `other`, which row 6 reads (*no longer* over a say word).
    else if (PHASE_KEYS.has(f.key) && !say && !out.phase) out.phase = f;
    else
    if (HINGE_KEYS.has(f.key) && CONDITIONAL[f.values["gloss"] ?? ""] && !out.hinge) out.hinge = f;
    else if ((f.key === "joinSeries:everythingBut" || f.key === "joinSeries:not:kind") && !out.universal) out.universal = f;
    else if (f.key === "joinSeries:everythingBut" && out.universal?.key === f.key && !out.universalToo) out.universalToo = f;
    else if (f.key === "lexReading:restrictor" && !out.restrictor) out.restrictor = f;
    // R1-9: a standalone `/th/` join leaves the claim untouched (verb-and-stance-joins.md#standalone-stance-joins).
    else if (standaloneJoin(f)) out.standalone.push(f);
    // Row 58: a motive word on `/th/`, which only `reading()` reads (translate-sake.ts).
    else if (withNotes && f.key === "lexReading:sake" && f.values["pos"] === ROLE.stance && !out.motive) out.motive = f;
    // A further one is about the same act, "one sake each" (for-a-sake.md#attachment-sites).
    else if (withNotes && f.key === "lexReading:sake" && f.values["pos"] === ROLE.stance) (out.sakes ??= []).push(f);
    else out.other ??= f;
  }
  settleNoteSlots(reading, out, withNotes);
  // Rows 8 and 88: a second closed `zual` on a plain claim, under a say word or under a hinge (row 22), and beside no
  // other frame.
  if (out.universalToo && !only(out, ["universal", "universalToo", "say", "hinge", "standalone"])) {
    out.other ??= out.universalToo;
    delete out.universalToo;
  }
  return out;
}

/**
 * The hinge, *because*, *although*, MAY or contrary zone a reading's say word covers, which the solver keeps as data
 * ({@link sayDataOver}): the sentence then allows or bans no act by itself (permission-consent.md#say-words).
 */
export function saidAsData(reading: Reading): Frame | undefined {
  return sayDataOver(reading, readingFrames(reading, new Set(ownChannel(reading)?.frames ?? []), true));
}
