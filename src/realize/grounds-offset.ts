/**
 * A forecast channel's grounds for the realizer (evidentiality.md#evidence-clause: "For a forecast, keep the offset
 * `blral` and put `blarl` after it"): the reader keeps the offset as the channel's hosted phrase and the grounds clause
 * as a dependent detail of the claim, tied to the channel by a `grounds` link; the channel writes both, its offset
 * then the clause's stand-in word (`[th-PATTERN.strong | [bl-later | bl-that-clause]]`).
 *
 * A date on a channel (dated-channel.md#counting-from-now: "`bl_#22,7` dates the event on 22 July, as `h_#22,7` does")
 * is the same kind of claim detail: the reader gives the claim the detail `h_#22,7` gives and keeps the label as the
 * channel's hosted term, so the channel writes the label and the claim leaves the detail out. PLAN, MAY and NOTIONAL
 * take the date the same way, and so does a holder's seam word, whose host channel holds the label.
 */
import { DATED_STANCE_KEYS } from "../interpret/read.js";
import type { MeaningDetail, MeaningFrame, MeaningReading } from "./meaning.js";
import type { ClauseTerm } from "./frames-hinge.js";

/** The claim's dependent detail that is a channel's grounds clause, with its one reading as the stand-in's clause. */
function groundsDetail(view: MeaningReading): { detail: MeaningDetail; term: ClauseTerm; frame: string } | undefined {
  const link = view.links.find((one) => one.kind === "grounds" && one.frame);
  if (!link) return undefined;
  const dependents = view.claim.details.filter((detail) => detail.key === "slot:dependent" && detail.content?.length === 1);
  if (dependents.length !== 1) return undefined;
  const reading = dependents[0]!.content![0]!;
  if (!view.links.some((one) => one.kind === "standIn" && one.to === reading.id)) return undefined;
  return { detail: dependents[0]!, term: { kind: "clause", reading }, frame: JSON.stringify(link.frame) };
}

/** The grounds clause a channel that already hosts its offset writes after it, or undefined. */
export function offsetGroundsOf(view: MeaningReading, frame: MeaningFrame): ClauseTerm | undefined {
  if (!frame.hosted || frame.hosted.kind === "clause") return undefined;
  const grounds = groundsDetail(view);
  return grounds && grounds.frame === JSON.stringify(frame) ? grounds.term : undefined;
}

/** The claim detail a channel writes as its grounds, which the claim's details leave out. */
function groundsClaimDetail(view: MeaningReading): MeaningDetail | undefined {
  const grounds = groundsDetail(view);
  return grounds && view.frames.some((frame) => frame.hosted && frame.hosted.kind !== "clause" && JSON.stringify(frame) === grounds.frame) ? grounds.detail : undefined;
}

/**
 * The frames that may hold a date label: the reading's own, and the stance words a contrary-to zone holds, a held one on
 * its holder's seam (`uom thevum bl_#22,7`: the date still dates the event, dated-channel.md#counting-from-now).
 */
function datedFrames(view: MeaningReading): MeaningFrame[] {
  const zoned = (frame: MeaningFrame): MeaningFrame[] => (frame.key === "hookJob:zone" ? (frame.inner ?? []).flatMap((inner) => [inner, ...(inner.inner ?? [])]) : []);
  return view.frames.flatMap((frame) => [frame, ...zoned(frame)]);
}

/**
 * The claim's date details that channels, PLAN, MAY and NOTIONAL (the reader's {@link DATED_STANCE_KEYS}) write as their
 * hosted labels (`thebam bl_#22,7`, `thagom bl_#22,7`, `thomam bl_#22,7`, `theyum bl_#22,7`):
 * one detail for each label, so two dated words (`thebam bl_#22,7 thagom bl_#23,7`) each write their own.
 */
function channelDateDetails(view: MeaningReading): MeaningDetail[] {
  const dated = (frame: MeaningFrame): boolean => frame.member === "channel" || frame.key === "overlay:evidential:stance" || DATED_STANCE_KEYS.has(frame.key);
  const labels = datedFrames(view).flatMap((frame) => (dated(frame) && frame.hosted?.kind === "number" && frame.hosted.stem.marker === "_" ? [JSON.stringify(frame.hosted.values ?? {})] : []));
  const dates = view.claim.details.filter((detail) => detail.kind === "adverb" && detail.key === "lexReading:number" && !detail.hosted && !detail.details?.length);
  return labels.flatMap((label) => {
    const at = dates.findIndex((detail) => JSON.stringify(detail.values) === label);
    return at < 0 ? [] : dates.splice(at, 1);
  });
}

/**
 * The claim details a channel writes, its grounds and its date, which the claim's details leave out: a forecast channel
 * can carry both (`verulal thubol blrel blarl zugalal gagulel.`, a label then the grounds' stand-in word).
 */
export function offsetGroundsDetails(view: MeaningReading): MeaningDetail[] {
  const grounds = groundsClaimDetail(view);
  return [...(grounds ? [grounds] : []), ...channelDateDetails(view)];
}
