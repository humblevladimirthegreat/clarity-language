/**
 * Rows 84 and 85 (cause.md#mechanism, cause.md#make): CAUSE, the stance word `thewom`. Right
 * before a hinge on the same `/b/` (`thewom thahum blerulal`, `thewom thohem blarl …`), the reading is that hinge's
 * own: *if*, *only if*, *iff* (rows 5 to 7), *because* (row 10) and a `bl-` noun or name as its condition (row 21).
 * With its own `bl-` word and no hinge (*make*, `zalazun vezuyol thewom blazozon.`), the outcome is the plain claim.
 * The mechanism and the causer are marks beside the claim (row 100, translate-marks.ts). CAUSE beside any other
 * frame, after a hinge, before any other hinge, or over a clause with no hinge has no row.
 */
import type { Frame, Reading } from "./types.js";
import type { Frames, Why } from "./translate-types.js";
import { over } from "./translate-helpers.js";

/** Rows 84 and 85: the hinge CAUSE stands right before, or none for *make*; why CAUSE has no row, if it has none. */
export function causeOf(reading: Reading, frames: Frames): { host?: Frame } | Why | undefined {
  const c = frames.cause;
  if (!c) return undefined;
  const bad = { construction: c.construction, key: c.key, reason: "noRow" };
  const host = frames.because ?? frames.hinge;
  const rest = reading.frames.filter((f) => f !== c && f !== host && f.key !== "slot:newMember");
  if (rest.length || reading.stanceLists?.length || (frames.because && frames.hinge)) return bad;
  if (!host) return c.hosted?.kind === "thing" ? {} : bad;
  if (frames.because && frames.because.values["gloss"] !== "because") return bad;
  return host.hosted && host.hosted === c.hosted && over(reading, c, host) ? { host } : bad;
}
