/**
 * Which query answers a question (docs/meta/generic-ui.md#kinds): the question is held to a query's yields line by verb
 * root and role letter. A tag there takes the question's term as an input; the blank must sit in the role asked.
 */
import type { ClaimRole } from "../interpret/claim-roles.js";
import type { Claim, Reading, Term } from "../interpret/types.js";
import { slotOf, type Slot, type UiFunction } from "./manifest.js";

/** A query that answers a question: the role it fills, and the question's role each input slot takes. */
export type QueryFit = { fn: UiFunction; role: ClaimRole; inputs: Map<Slot, ClaimRole> };

const verbRoot = (claim: Claim): string | undefined => (claim.verb?.kind === "thing" ? claim.verb.root : undefined);

/** The placeholder tag a term is, or the one that names it right after it. */
const tagOf = (term: Term, reading: Reading): string | undefined =>
  (term.kind === "pronoun" ? term.values?.["tag"] : undefined) ?? reading.links.find((l) => l.kind === "tag" && l.tagged === term)?.values?.["tag"];

/** The fit of one query to a claim with `role` as the unknown, or undefined. Every role of the claim must be on the yields line. */
export function queryFit(fn: UiFunction, claim: Claim, role: ClaimRole): QueryFit | undefined {
  if (!fn.query || claim.details.length || claim.predicate.length || claim.clauses) return undefined;
  for (const { question, blanks } of fn.record.yields) {
    const line = question.claim;
    if (verbRoot(line) !== verbRoot(claim) || line.details.length || line.predicate.length || blanks.length !== 1 || line.roles[role] !== blanks[0]) continue;
    const inputs = new Map<Slot, ClaimRole>();
    const fits = (Object.keys(claim.roles) as ClaimRole[]).every((r) => {
      if (r === role) return true;
      const tag = line.roles[r] && tagOf(line.roles[r], question);
      const slot = tag && fn.record.roles.find((c) => c.tag === tag);
      if (slot) inputs.set(slotOf(slot), r);
      return !!slot;
    });
    if (fits) return { fn, role, inputs };
  }
  return undefined;
}
