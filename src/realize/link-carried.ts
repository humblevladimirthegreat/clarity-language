/**
 * Carried frames for the realizer (evidentiality.md#carry-forward, notional.md): a carried frame is the earlier
 * sentence's word, which a later statement with none keeps; reading the realized sentence after its realized source
 * carries it again, so it writes no word. A speaker attitude over it (`coveredBy`) is the reading's own frame, which
 * its frame realizer writes; the reader puts it over the carried frame again.
 */
import { linkEntry } from "./entries.js";
import { preferOf } from "./rows.js";

/**
 * The grammar row whose `implied: "carried"` leaves each carried frame unwritten, by the link's key (one row read for
 * each set: the first channel, `overlay.intuitionStrong.stance`, and the first notional word, `overlay.notionalRehearse.stance`).
 */
const CARRIED_ROWS: Readonly<Record<string, string>> = {
  "carry:channel": "overlay.intuitionStrong.stance",
  "carry:notional": "overlay.notionalRehearse.stance",
  "carry:holder": "word.xFamily.holder",
};

/** Whether the row of a carried frame's link leaves the frame unwritten (`implied: "carried"`). */
function leftCarried(key: string): boolean {
  const row = CARRIED_ROWS[key];
  return row !== undefined && preferOf(row).implied === "carried";
}

/** A carried frame, with or without attitudes over it: no word of its own. */
export const CARRIED_FRAME_LINKS = linkEntry(["carriedFrame"], (link) => leftCarried(link.key));
