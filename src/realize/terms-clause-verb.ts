/**
 * A clause as a verb (dependents.md#dependent-clauses): a verb list's member that is a clause of its own
 * (`zazozon vowurol dahelan vayebel val.`, `z-Azozon | [v-walk | [d-Ahelan | v-see] | v-and]`) is written as one
 * bracket of its claim, as a dependent clause is, ending at its verb (verb-and-stance-joins.md#vp-clause-forms:
 * `[b-Ahelan | v-tell]`).
 */
import type { ClassifyTables } from "../parse/classify.js";
import type { MeaningTerm } from "./meaning.js";
import { claimGloss } from "./claim.js";

/** A clause in the verb's place: its claim's words in one bracket. */
export function clauseVerb(term: Extract<MeaningTerm, { kind: "clause" }>, tables: ClassifyTables): string {
  return `[${claimGloss(term.reading, tables, { standalone: true, item: true }, true)}]`;
}
