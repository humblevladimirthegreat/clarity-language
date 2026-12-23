/**
 * Which query answers a question (docs/meta/generic-ui.md#kinds) or finds what a sentence describes
 * (docs/meta/generic-ui.md#described): the claim is held to a query's yields line by verb root and role letter. A tag
 * there takes the claim's term as an input, the blank must sit in the role asked, and a kind the call names must fit.
 */
import type { ActionRole } from "../interpret/actions.js";
import type { ClaimRole } from "../interpret/claim-roles.js";
import { compoundHeads, throughAntecedent } from "../interpret/steps.js";
import type { Claim, Reading, Term } from "../interpret/types.js";
import type { ClassifyTables } from "../parse/classify.js";
import { slotOf, type Slot, type UiFunction } from "./manifest.js";

/** A query that fits a claim: the claim's role it fills, and the claim's role each input slot takes. */
export type QueryFit = { fn: UiFunction; role: ClaimRole; inputs: Map<Slot, ClaimRole> };

const verbRoot = (claim: Claim): string | undefined => (claim.verb?.kind === "thing" ? claim.verb.root : undefined);

/** The placeholder tag a term is, or the one that names it right after it. */
export const tagOf = (term: Term, reading: Reading): string | undefined =>
  (term.kind === "pronoun" ? term.values?.["tag"] : undefined) ?? reading.links.find((l) => l.kind === "tag" && l.tagged === term)?.values?.["tag"];

/** Whether a term may be of the kind a role of the call takes: only a noun that names another kind is not. */
export function kindFits(slot: Pick<ActionRole, "kind"> | undefined, term: Term | undefined, tables: ClassifyTables): boolean {
  const t = term && throughAntecedent(term);
  return slot?.kind === undefined || t?.kind !== "thing" || t.named || [t.root, ...compoundHeads(t, tables)].includes(slot.kind);
}

/** The fit of one query to a claim with `role` as the unknown, or undefined. Every role of the claim must be on the yields line. */
export function queryFit(fn: UiFunction, claim: Claim, role: ClaimRole, tables: ClassifyTables): QueryFit | undefined {
  if (!fn.query || claim.details.length || claim.predicate.length || claim.clauses) return undefined;
  for (const { question, blanks } of fn.record.yields) {
    const line = question.claim;
    if (verbRoot(line) !== verbRoot(claim) || line.details.length || line.predicate.length || blanks.length !== 1 || line.roles[role] !== blanks[0]) continue;
    const inputs = new Map<Slot, ClaimRole>();
    const fits = (Object.keys(claim.roles) as ClaimRole[]).every((r) => {
      if (r === role) return kindFits(fn.record.roles.find((c) => "role" in c.place && c.place.role === r), claim.roles[r], tables);
      const tag = line.roles[r] && tagOf(line.roles[r], question);
      const slot = tag && fn.record.roles.find((c) => c.tag === tag);
      if (slot) inputs.set(slotOf(slot), r);
      return !!slot && kindFits(slot, claim.roles[r], tables);
    });
    if (fits) return { fn, role, inputs };
  }
  return undefined;
}
