/**
 * A clause as a verb (dependents.md#dependent-clauses): a verb list's member that is a clause of its own
 * (`zazozon vowurol dahelan vayebel val.`, `z-Azozon | [v-walk | [d-Ahelan | v-see] | v-and]`) is written as one
 * bracket of its claim, as a dependent clause is, ending at its verb (verb-and-stance-joins.md#vp-clause-forms:
 * `[b-Ahelan | v-tell]`). An item is one verb with its words, so a member whose verb is a list is a scope island
 * (`zazozon vowurol { vehohel val } vam.`, `z-Azozon | [v-walk | SCOPE[v-sit | v-and] | v-and.open]`, scope-islands.md#scope-islands).
 */
import type { ClassifyTables } from "../parse/classify.js";
import type { MeaningTerm } from "./meaning.js";
import { claimGloss } from "./claim.js";
import { scoped } from "./terms-clause.js";

/** A clause in the verb's place: its claim's words in one bracket. */
export function clauseVerb(term: Extract<MeaningTerm, { kind: "clause" }>, tables: ClassifyTables): string {
  const gloss = claimGloss(term.reading, tables, { standalone: true, item: true });
  return term.reading.claim.verb?.kind === "list" ? scoped(gloss) : `[${gloss}]`;
}
