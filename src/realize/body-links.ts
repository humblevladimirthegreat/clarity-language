/** The body pieces the claim's links fill (body-order.ts): the point-back hooks, extra nouns after the verb. */
import type { BodyContext } from "./body-order.js";
import { pieceEntry } from "./entries.js";

/** Point-back hooks (in-clause-hooks.md#hook-resume). */
export const RESUMES_PIECE = pieceEntry("resumes", (context: BodyContext) => context.said.resumes);
