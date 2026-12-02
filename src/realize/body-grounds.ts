/**
 * A channel's grounds for the realizer (evidentiality.md#evidence-clause): a reasoned channel with `blarl` as its `/b/`
 * ends the body, since "the main sentence stops after `blarl`, and the next sentence is the grounds".
 */
import type { BodyContext } from "./body-order.js";
import { pieceEntry } from "./entries.js";

/** A channel with grounds and its `blarl`, last in the body, right before the clause (frames-stance.ts). */
export const GROUNDS_PIECE = pieceEntry("grounds", (context: BodyContext) => context.slots.grounds);
