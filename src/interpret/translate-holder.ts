// The frames a row writes to the notes and never into the term, beside a holder or on your own claim: each has a slot in
// `Frames`, which frames it takes, and when the reading has a row with it (else the frame is the reading's `other`).
// Row 53: another channel inside a holder's view (holder.md#what-the-holder-covers). Row 54: an attitude or speech manner
// on your claim (feelings.md#speaker-attitude, tone-marks.md#speech-manner). Row 55: that attitude over a holder.
// An attitude about something still open (`theguyom`) claims nothing, so its frame wraps the term too ({@link openAttitude}).
// Row 71: MIRATIVE on your claim (mirative.md#mirative).
// Row 63's `uom` pair stands beside an attitude, MIRATIVE or your own intention (contrary-to.md#contrary-to-stance).
// Rows 56 and 57: the one intention slot, your plan, want or decision and a holder's; unlike the others its frame wraps
// the term (`wrapOf`), though it still goes to the notes. A second intention is the reading's `other`.
import { openAttitudeRoot } from "../parse/scope-profiles.js";
import { ZONE_INTENTIONS } from "./translate-helpers.js";
import { besidePair, readingPair } from "./translate-pairs.js";
import type { Frames } from "./translate-types.js";
import type { Frame, Reading } from "./types.js";

export type NoteSlot = "heldChannel" | "attitude" | "mirative" | "intention";

/** The root of an attitude about something still open (`theguyom` *hopefully*, `thevemem` *I doubt*), which claims nothing; undefined for any other frame. */
export function openAttitude(f: Frame | undefined): string | undefined {
  const { root, ending, built } = f?.values ?? {};
  return f?.key === "slot:stance" && built === undefined && openAttitudeRoot(root, ending) ? root : undefined;
}

type NoteRow = {
  slot: NoteSlot;
  /** Whether the frame goes to this slot; `holder` is whether the reading has a seam word. */
  takes: (f: Frame, holder: boolean) => boolean;
  /** Whether the reading has a row with the frame in this slot. */
  fits: (reading: Reading, frames: Frames, f: Frame) => boolean;
};

/** Whether every slot of `frames` is empty but the ones named. */
export function only(frames: Frames, keep: readonly (keyof Frames)[]): boolean {
  return Object.entries(frames).every(([k, v]) => keep.includes(k as keyof Frames) || (k === "standalone" ? !(v as Frame[]).length : !v));
}

const NOTE_ROWS: NoteRow[] = [
  {
    // Row 53: a channel that is not the seam word, with no grounds after its `blarl` (a hosted stand-in, as `groundsOf`
    // reads one): how the holder knows.
    slot: "heldChannel",
    takes: (f, holder) => holder && f.key === "overlay:evidential:stance" && !f.holderHost && !f.inner?.length && (!f.hosted || f.hosted.kind === "thing"),
    fits: (reading, frames, f) =>
      !!frames.holder &&
      !!frames.channel &&
      readingPair(reading, frames, frames.holder, f).rule === "composes" &&
      readingPair(reading, frames, frames.channel, f).rule === "data",
  },
  {
    // Rows 54 and 55: your attitude or speech manner, alone, beside row 63's `uom` pair, or over a holder whose seam
    // word is a channel.
    slot: "attitude",
    takes: (f) => f.key === "slot:stance",
    fits: (reading, frames, f) =>
      frames.holder
        ? !!frames.channel && only(frames, ["attitude", "holder", "channel"]) && readingPair(reading, frames, f, frames.holder).rule === "composes"
        : only(frames, ["attitude", "mirative", "motive", "zone"]) && besideRemarks(frames, f) && !reading.links.some((l) => l.kind === "carriedFrame"),
  },
  {
    // Row 71: MIRATIVE on your claim, alone, beside your own channel (stated, which `ownChannel` takes before the slots
    // are filled, or carried), or beside an attitude, a motive word or row 63's `uom` pair. With a holder the surprise
    // is the holder's, which has no row.
    slot: "mirative",
    takes: (f) => f.key === "overlay:mirative:stance",
    fits: (reading, frames, f) =>
      only(frames, ["mirative", "attitude", "motive", "zone"]) && besideRemarks(frames, f) && !reading.links.some((l) => l.kind === "carriedFrame" && l.key !== "carry:channel"),
  },
  {
    // Rows 56 and 57: PLAN, WANT or DECISION (attempt stays out), yours alone or beside row 63's `uom` pair, or a
    // holder's under a seam channel.
    slot: "intention",
    takes: (f) => !!ZONE_INTENTIONS[f.key],
    fits: (reading, frames, f) => {
      if (!frames.holder) return only(frames, ["intention", "zone"]) && besideRemarks(frames, f) && !reading.links.some((l) => l.kind === "carriedFrame");
      if (!frames.channel || !only(frames, ["intention", "holder", "channel"])) return false;
      const held = readingPair(reading, frames, frames.holder, f);
      return held.over === frames.holder && held.rule === "rules" && readingPair(reading, frames, frames.channel, f).rule === "data";
    },
  },
];

/**
 * Whether the rows give `f` a pair with each of the reading's other remarks (an attitude, MIRATIVE, a motive word) and
 * with its `uom` pair, which none of them covers or is covered by.
 */
function besideRemarks(frames: Frames, f: Frame): boolean {
  return [frames.attitude, frames.mirative, frames.motive, frames.zone].every((other) => !other || other === f || besidePair(frames, f, other) !== "noRow");
}

/**
 * Row 63 in a question (contrary-to.md#contrary-to-stance): the parts of a `uom` pair the asker keeps, the frame with
 * every frame inside it and each link on one of their words (a `-r` holder's anaphor).
 */
export function zoneParts(reading: Reading, zone: Frame): object[] {
  const frames: Frame[] = [];
  const within = (f: Frame): void => {
    frames.push(f);
    f.inner?.forEach(within);
  };
  within(zone);
  const links = reading.links.filter((l) => frames.some((f) => f.words.some((w) => l.words.includes(w))));
  return [...frames, ...links];
}

/** Put `f` in its note slot, if it has one free; true when it did. */
export function takeNoteSlot(frames: Frames, f: Frame, holder: boolean): boolean {
  const row = NOTE_ROWS.find((r) => r.takes(f, holder) && !frames[r.slot]);
  if (row) frames[row.slot] = f;
  return !!row;
}

/**
 * Empty each note slot whose row does not fit (each of them with `withNotes` false), its frame then the reading's
 * `other` when it comes first in the reading.
 */
export function settleNoteSlots(reading: Reading, frames: Frames, withNotes: boolean): void {
  for (const row of NOTE_ROWS) {
    const f = frames[row.slot];
    if (!f || (withNotes && row.fits(reading, frames, f))) continue;
    delete frames[row.slot];
    frames.other = reading.frames.find((x) => x === f || x === frames.other);
  }
}

/** The frames in note slots, for the notes and the used parts. */
export function noteFrames(frames: Frames): Frame[] {
  return NOTE_ROWS.map((r) => frames[r.slot]).filter((f): f is Frame => !!f);
}
