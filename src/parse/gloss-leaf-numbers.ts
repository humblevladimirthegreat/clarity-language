/** The number leaf families' entries (gloss-numbers.ts): a digit number, and a compound of number stems. */
import { leafEntry, ofCore } from "./gloss-leaf-entry.js";
import { compoundCandidates, numberCandidates } from "./gloss-numbers.js";

/** A number: tried at order 40 among the leaf families (gloss-leaf.ts). */
export const NUMBER_LEAVES = leafEntry(40, ofCore(numberCandidates));

/** A compound of number stems: tried at order 90 among the leaf families (gloss-leaf.ts). */
export const COMPOUND_LEAVES = leafEntry(90, ofCore(compoundCandidates));
