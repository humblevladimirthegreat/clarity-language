/**
 * The body piece of the early frames a framed noun covers (body-order.ts `framedEarly`): written right after the framed
 * nouns that cover them and before the later frames they cover (clause.md#which-covers-which).
 */
import type { BodyContext } from "./body-order.js";
import { pieceEntry } from "./entries.js";

/** The frames a framed noun covers that cover a frame whose own place is later (`zual godozel hwuvam vowurol thomam.`). */
export const FRAMED_EARLY_PIECE = pieceEntry("framedEarly", (context: BodyContext) => context.framedEarly);
