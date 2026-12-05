// The verdicts of the three level reviews (review.md, review-intermediate.md, review-advanced.md; the reviews family):
// a review adds no form and anchors no id (filled in P2 of grammar-tables-close).
import type { GrammarFile } from "./types.js";

export const grammar = {
  file: "src/grammar/reviews.ts",
  constructions: [],
  prose: {
    judged: [],
    noise: [],
    pending: [],
  },
} satisfies GrammarFile;
