/**
 * Carried frames for the realizer (evidentiality.md#carry-forward, notional.md): a carried frame is the earlier
 * sentence's word, which a later statement with none keeps; reading the realized sentence after its realized source
 * carries it again, so it writes no word. A carried frame with the reading's own attitudes over it is not written this
 * way, so it is a gap.
 */
import { linkEntry } from "./entries.js";

/** A carried frame no attitude of the reading covers: no word of its own. */
export const CARRIED_FRAME_LINKS = linkEntry(["carriedFrame"], (link) => !link.coveredBy?.length);
