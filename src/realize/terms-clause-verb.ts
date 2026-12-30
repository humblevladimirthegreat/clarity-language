/**
 * A clause as a verb (dependents.md#dependent-clauses): a verb list's member that is a clause of its own
 * (`zazozon vowurol dahelan vayebel val.`, `z-Azozon | [v-walk | [d-Ahelan | v-see] | v-and]`) is written as one
 * bracket of its claim, as a dependent clause is, ending at its verb (verb-and-stance-joins.md#vp-clause-forms:
 * `[b-Ahelan | v-tell]`). An item is one verb with its words, so a member whose verb is a list is a scope island
 * (`zazozon vowurol { vehohel val } vam.`, `z-Azozon | [v-walk | SCOPE[v-sit | v-and] | v-and.open]`, scope-islands.md#scope-islands),
 * and so is a clause in the verb's place of an item (`zazozon vowurol dahelan { hogugem vayebel } val.`,
 * `[d-Ahelan | SCOPE[h-possibility | v-see]]`): without its braces its words would be the item's own.
 */
import type { ClassifyTables } from "../parse/classify.js";
import type { MeaningTerm } from "./meaning.js";
import { claimGloss } from "./claim.js";
import type { ListStyle } from "./lists.js";
import { scoped } from "./terms-clause.js";

/** A clause in the verb's place: its claim's words in one bracket; `style.item`, the clause it is the verb of is a verb list's item. */
export function clauseVerb(term: Extract<MeaningTerm, { kind: "clause" }>, tables: ClassifyTables, style: ListStyle): string {
  const gloss = claimGloss(term.reading, tables, { standalone: true, item: true });
  return style.item || term.reading.claim.verb?.kind === "list" ? scoped(gloss) : `[${gloss}]`;
}
