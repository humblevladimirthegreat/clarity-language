/**
 * Carried frames for the realizer (evidentiality.md#carry-forward, notional.md): a carried frame is the earlier
 * sentence's word, which a later statement with none keeps; reading the realized sentence after its realized source
 * carries it again, so it writes no word. A speaker attitude over it (`coveredBy`) is the reading's own frame, which
 * its frame realizer writes; the reader puts it over the carried frame again (interpreter.md: "on a statement with a
 * speaker attitude … the claim takes it and the link's `coveredBy` lists those frames").
 */
import { linkEntry } from "./entries.js";

/** A carried frame, with or without attitudes over it: no word of its own. */
export const CARRIED_FRAME_LINKS = linkEntry(["carriedFrame"], () => true);
