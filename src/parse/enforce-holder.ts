import type { ClassifyTables } from "./classify.js";
import { enforceClausePartnerRow } from "./enforce-rows.js";
import type { Clause, LexWord } from "./types.js";

/**
 * The clause's own stance words: each `/h/` unit's word, not the words of a dependent sentence inside it, which has a
 * holder of its own (holder.md#what-the-holder-covers).
 */
function stanceWords(clause: Clause): LexWord[] {
  return clause.units.flatMap((unit) => (unit.kind === "h" ? [unit.unit.word] : []));
}

/** Holder checks on one clause (holder.md#what-the-holder-covers): a clause has one holder (`holderTwice`). */
export function enforceHolderClause(clause: Clause, _tables: ClassifyTables): void {
  enforceClausePartnerRow("holderTwice", stanceWords(clause));
}
