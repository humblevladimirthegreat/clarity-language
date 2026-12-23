/**
 * The unpicked marker for the realizer (knowing.md#when-unsure): `wohevem` right before a `/th/`, `/h/`, `/ɡ/` or `/w/`
 * word on `-m` leaves that word's ending choice unclaimed. The reader (`unpick`, read-context.ts) moves the marker into
 * the host frame's `details` as an `unpicked` detail and the host's `values.ending` to `values.unpicked`. A word
 * writer reads the host as its bare frame (`withoutUnpicked`) and puts the marker's word right before the word it
 * writes (`unpickedPieces`), so each writer takes the marker once, whatever the overlay. Before the tie `zoem` or a
 * hooked join on `-m`, the reader puts the marker in the list part's `details` instead, and the list writer (lists.ts)
 * writes it right before the join word (`unpickedJoin`).
 */
import type { MeaningDetail, MeaningFrame } from "./meaning.js";
import { Unrealized } from "./gaps.js";
import { ROLE } from "../grammar/jobs.generated.js";
import { frontLeaf } from "../parse/leaf-front.js";

const isMarker = (detail: MeaningDetail): boolean => detail.kind === "unpicked";

/** True when the frame carries the unpicked marker: an `unpicked` detail and its ending moved to `values.unpicked`. */
export function isUnpicked(frame: MeaningFrame): boolean {
  return !!frame.details?.some(isMarker);
}

/**
 * The frame as the word it marks reads without the marker: its ending back on `values.ending`, the marker's detail
 * gone, and an emptied `inner` or `details` left out. The frame itself when it carries no marker.
 */
export function withoutUnpicked(frame: MeaningFrame): MeaningFrame {
  if (!isUnpicked(frame)) return frame;
  const { unpicked, ...values } = frame.values;
  const { inner, details, ...rest } = frame;
  const own = details!.filter((detail) => !isMarker(detail));
  return {
    ...rest,
    values: unpicked === undefined ? values : { ...values, ending: unpicked },
    ...(inner?.length ? { inner } : {}),
    ...(own.length ? { details: own } : {}),
  };
}

/**
 * The marker's word (`w-UNPICKED`) from a host's details, or none when it carries no marker; `key` names the host in
 * the gap when the marker is not one plain word.
 */
function markerWords(details: MeaningDetail[] | undefined, key: string): string[] {
  const markers = (details ?? []).filter(isMarker);
  if (!markers.length) return [];
  const gloss = markers[0]!.values["gloss"];
  if (markers.length > 1 || !gloss || markers[0]!.content || markers[0]!.details?.length || markers[0]!.frames?.length) {
    throw new Unrealized("noRule", `an unpicked marker on ${key} that is not one plain word`);
  }
  return [frontLeaf(ROLE.nextDescriber, gloss)];
}

/**
 * The marker's word (`w-UNPICKED`), then the word `write` writes for the bare frame; the word alone when the frame
 * carries no marker; the caller puts them in one unit (`[w-UNPICKED | th-MAY]`), as the reader brackets them.
 */
export function unpickedPieces(frame: MeaningFrame, write: (own: MeaningFrame) => string): string[] {
  const word = write(withoutUnpicked(frame));
  return [...markerWords(frame.details, frame.key), word];
}

/**
 * A join the marker stands before (knowing.md#when-unsure): the tie `zoem` or a hooked join on `-m`, whose list part
 * holds the marker in `details` and its ending in `values.unpicked`. Returns the join's values with the ending back on
 * `values.ending`, and the marker's word to write right before the join word (none when the part carries no marker).
 */
export function unpickedJoin(details: MeaningDetail[] | undefined, values: Record<string, string>): { values: Record<string, string>; marker: string[] } {
  const marker = markerWords(details, `the join ${values["series"] ?? "?"}`);
  const { unpicked, ...rest } = values;
  return { values: unpicked === undefined ? values : { ...rest, ending: unpicked }, marker };
}
