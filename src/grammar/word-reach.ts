// The verdicts of word-reach.md (the word-reach family): a synthesis page that anchors no id, so each sentence is
// backed by a cite on the row that states its rule, or is noise or pending here (filled in P2 of grammar-tables-close).
import type { GrammarFile } from "./types.js";

export const grammar = {
  file: "src/grammar/word-reach.ts",
  constructions: [],
  prose: {
    judged: [],
    noise: [],
    pending: [],
  },
} satisfies GrammarFile;
