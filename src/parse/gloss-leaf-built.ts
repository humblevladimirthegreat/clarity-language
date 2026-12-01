/** The built-word leaf family's entry (gloss-built.ts). */
import { builtCandidates } from "./gloss-built.js";
import { leafEntry, ofCore } from "./gloss-leaf-entry.js";

/** A built word: tried at order 100 among the leaf families (gloss-leaf.ts). */
export const BUILT_LEAVES = leafEntry(100, ofCore(builtCandidates));
