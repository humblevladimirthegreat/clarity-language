/**
 * A forecast channel's grounds for the realizer (evidentiality.md#evidence-clause: "For a forecast, keep the offset
 * `blral` and put `blarl` after it"): the reader keeps the offset as the channel's hosted phrase and the grounds clause
 * as a dependent detail of the claim, tied to the channel by a `grounds` link; the channel writes both, its offset
 * then the clause's stand-in word (`[th-PATTERN.strong | [bl-later | bl-that-clause]]`).
 */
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
export function offsetGroundsDetail(view: MeaningReading): MeaningDetail | undefined {
  const grounds = groundsDetail(view);
  return grounds && view.frames.some((frame) => frame.hosted && frame.hosted.kind !== "clause" && JSON.stringify(frame) === grounds.frame) ? grounds.detail : undefined;
}
