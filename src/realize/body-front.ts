/**
 * The body piece before the subject (body-order.ts, verb-and-stance-joins.md#vp-clause-forms): a claim's adverbs and
 * hosted relations on a verb list, which cover every joined verb there (`h_15,30 zazozon vowurol veruvol val`).
 */
import type { BodyContext } from "./body-order.js";
import { pieceEntry } from "./entries.js";

/** Adverbs and hosted relations on a verb list, before the subject (verb-and-stance-joins.md#vp-clause-forms). */
export const DETAILS_FRONT_PIECE = pieceEntry("detailsFront", (context: BodyContext) => context.front);
