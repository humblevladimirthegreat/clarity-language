/**
 * A scope island as a list member (scope-islands.md#scope-islands: `zazozon { zalazun zal } zam vowurol.`,
 * `[z-Azozon | SCOPE[z-Alazun | z-and] | z-and.open]`; `zodozel gerulol { gamezem gul } gal vowurol.`, its `/ɡ/` stack
 * `SCOPE[g-small | g-not]`): the one phrase it holds, under `SCOPE[…]`. An island with a binder, a verb, a frame or a
 * link as a term has no rule yet.
 */
import type { ClassifyTables } from "../parse/classify.js";
import { termEntry } from "./entries.js";
import type { ListStyle } from "./lists.js";
import type { MeaningReading, MeaningTerm } from "./meaning.js";
import { type RolePos, noRule, predicateTerm, roleTerm } from "./terms.js";
import type { Ending } from "./words.js";

/** A phrase under `SCOPE[…]`, the brackets of a phrase that is one bracketed unit dropped (`SCOPE[z-Alazun | z-and]`). */
function scoped(gloss: string): string {
  let depth = 0;
  const whole = gloss.startsWith("[") && gloss.endsWith("]") && [...gloss].every((c, i) => {
    depth += c === "[" ? 1 : c === "]" ? -1 : 0;
    return depth > 0 || i === gloss.length - 1;
  });
  return `SCOPE[${whole ? gloss.slice(1, -1) : gloss}]`;
}

/** The island's one plain claim: no frames, links, verb, details or clauses. */
function plainIsland(reading: MeaningReading): MeaningReading["claim"] {
  const { claim } = reading;
  if (reading.frames.length || reading.links.length || reading.stanceLists?.length || claim.verb || claim.details.length || claim.clauses) {
    throw noRule("a clause term with a binder, a verb, a frame or a link");
  }
  return claim;
}

/** A clause term in a role: the island's one phrase under the same role letter, on the role's ending. */
function clauseRoleWord(term: Extract<MeaningTerm, { kind: "clause" }>, pos: RolePos, ending: Ending | undefined, tables: ClassifyTables, style: ListStyle): string {
  // A clause a stand-in word hosts (a CLUES bar's grounds, stance-bars.md) is that word, its clause after the body.
  const standIn = style.clause?.(term);
  if (standIn !== undefined) return standIn;
  const claim = plainIsland(term.reading);
  const roles = Object.entries(claim.roles);
  const [entry, ...more] = roles;
  if (!entry || more.length || entry[0] !== pos || claim.predicate.length) throw noRule("a clause term that is not one phrase in its own role");
  return scoped(roleTerm(entry[1]!, pos, ending, tables, style));
}

export const CLAUSE_TERMS = termEntry(["clause"], clauseRoleWord);

/** A clause term as a predicate: the island's one `/ɡ/` stack, under `SCOPE[…]`. */
export function clausePredicate(term: Extract<MeaningTerm, { kind: "clause" }>, tables: ClassifyTables, style: ListStyle): string {
  const claim = plainIsland(term.reading);
  const [stack, ...more] = claim.predicate;
  if (!stack || more.length || Object.keys(claim.roles).length) throw noRule("a clause predicate that is not one /ɡ/ stack");
  return scoped(predicateTerm(stack, tables, style));
}
