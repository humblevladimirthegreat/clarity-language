/**
 * The body pieces the claim's details fill (body-order.ts, details.ts): the first of two extra-noun hooks, the adverbs
 * and relations before the verb, the extra-noun hooks after it, and the time hinges.
 */
import type { BodyContext } from "./body-order.js";
import { pieceEntry } from "./entries.js";

/** The first of two extra-noun hooks (ranges.md#ranges). */
export const DETAILS_LEAD_PIECE = pieceEntry("detailsLead", (context: BodyContext) => context.details.lead);

/** Adverbs and hosted relations, right before the verb (clause.md#adverbs-h). */
export const DETAILS_BEFORE_PIECE = pieceEntry("detailsBefore", (context: BodyContext) => context.details.before);

/** Extra-noun hooks, after the plain extra nouns (clause.md#extra-nouns). */
export const DETAILS_AFTER_PIECE = pieceEntry("detailsAfter", (context: BodyContext) => context.details.after);

/** Time hinges, before the frame hinges (dependents.md#time-hinges). */
export const DETAIL_HINGES_PIECE = pieceEntry("detailHinges", (context: BodyContext) => context.details.hinges);
