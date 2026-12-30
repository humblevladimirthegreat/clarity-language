/**
 * A scope island as a list member (scope-islands.md#scope-islands: `zazozon { zalazun zal } zam vowurol.`,
 * `[z-Azozon | SCOPE[z-Alazun | z-and] | z-and.open]`; `zodozel gerulol { gamezem gul } gal vowurol.`, its `/ɡ/` stack
 * `SCOPE[g-small | g-not]`): the one phrase it holds, under `SCOPE[…]`, after its `/h/` binders when it has any
 * (`{ hogugem zazozon } zalazun zal vowurol.`, `[SCOPE[h-possibility | z-Azozon] | z-Alazun | z-and]`), as an island
 * beside the verb is (`islandGloss`). An island with a verb or a link as a term, or with a frame and no `/h/` binder, has
 * no rule yet.
 */
import type { ClassifyTables } from "../parse/classify.js";
import { bracketInside } from "./brackets.js";
import { islandGloss } from "./details-island.js";
import { termEntry } from "./entries.js";
import type { ListStyle } from "./lists.js";
import type { MeaningReading, MeaningTerm } from "./meaning.js";
import { adverb, noRule, predicateTerm, roleTerm } from "./terms.js";
import type { Ending } from "./words.js";
import type { ClaimRole } from "../interpret/claim-roles.js";

/** A phrase under `SCOPE[…]`, the brackets of a phrase that is one bracketed unit dropped (`SCOPE[z-Alazun | z-and]`). */
export function scoped(gloss: string): string {
  return `SCOPE[${bracketInside(gloss) ?? gloss}]`;
}

/** The island's one plain claim: no frames, links, verb, `/h/` binders or clauses. */
function plainIsland(reading: MeaningReading): MeaningReading["claim"] {
  const { claim } = reading;
  if (reading.frames.length || reading.links.length || reading.stanceLists?.length || claim.verb || claim.details.length || claim.clauses) {
    throw noRule("a clause term with a binder, a verb, a frame or a link");
  }
  return claim;
}

/** A clause term in a role: the island's one phrase under the same role letter, on the role's ending. */
function clauseRoleWord(term: Extract<MeaningTerm, { kind: "clause" }>, pos: ClaimRole, ending: Ending | undefined, tables: ClassifyTables, style: ListStyle): string {
  // A clause a stand-in word hosts (a CLUES bar's grounds, stance-bars.md) is that word, its clause after the body.
  const standIn = style.clause?.(term);
  if (standIn !== undefined) return standIn;
  const { claim } = term.reading;
  const [entry, ...more] = Object.entries(claim.roles);
  if (!entry || more.length || entry[0] !== pos || claim.predicate.length) throw noRule("a clause term that is not one phrase in its own role");
  if (claim.details.length) {
    return islandGloss(term.reading, { adverb: (detail) => adverb(detail, tables, style), phrase: (phrase, role, own) => roleTerm(phrase, role, own, tables, style) });
  }
  plainIsland(term.reading);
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
