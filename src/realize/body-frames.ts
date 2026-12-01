/**
 * The body pieces the frame stage fills (body-order.ts): the frames first in the body, the stance words after the roles,
 * a restrictor, the hinges, the say words, a contrary-to zone and the stance list, each placed by its frame family
 * before the body is joined.
 */
import type { BodyContext } from "./body-order.js";
import { pieceEntry } from "./entries.js";

/** The frames that cover a frame whose own place is later, first in the body (clause.md#which-covers-which). */
export const EARLY_PIECE = pieceEntry("early", (context: BodyContext) => context.early);

/** The stance words after the framed nouns that cover them, right before the verb (clause.md#stance-th). */
export const LATE_PIECE = pieceEntry("late", (context: BodyContext) => context.late);

/** A restrictor and its occasions (restrictors.md#only-when-never-hal). */
export const RESTRICTORS_PIECE = pieceEntry("restrictors", (context: BodyContext) => context.slots.restrictors);

/** The hinges, after the outcome (causation.md#if). */
export const HINGES_PIECE = pieceEntry("hinges", (context: BodyContext) => context.hinges);

/** The say words (permission-consent.md#say-words). */
export const SAYS_PIECE = pieceEntry("says", (context: BodyContext) => context.says);

/** A contrary-to zone (contrary-to.md#contrary-to-stance). */
export const ZONES_PIECE = pieceEntry("zones", (context: BodyContext) => context.slots.zones);

/** The stance list, last in the body (verb-and-stance-joins.md#stance-joins). */
export const STANCE_LIST_PIECE = pieceEntry("stanceList", (context: BodyContext) => context.slots.stanceList);
