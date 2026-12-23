/**
 * Which query answers a question (docs/meta/generic-ui.md#kinds) or finds what a sentence describes
 * (docs/meta/generic-ui.md#described): the claim is held to a query's yields line by verb root and role letter. A tag
 * there takes the claim's term as an input, the blank must sit in the site asked, and a kind the call names must fit. A
 * place is held to the line's hook, and a claim with no verb to a line with none.
 */
import type { ActionRole } from "../interpret/actions.js";
import { ROLE, SERIES } from "../grammar/jobs.generated.js";
import { CLAIM_ROLES } from "../interpret/claim-roles.js";
import { compoundHeads, throughAntecedent } from "../interpret/steps.js";
import type { Claim, Reading, Term } from "../interpret/types.js";
import type { ClassifyTables } from "../parse/classify.js";
import { slotAt, slotOf, type Slot, type UiFunction } from "./manifest.js";
import { onlyPlace, samePlace, sameVerb, sitesOf, termAt, type Site } from "./sites.js";

/** A query that fits a claim: the claim's site it fills, and the claim's site each input slot takes. */
export type QueryFit = { fn: UiFunction; site: Site; inputs: Map<Slot, Site> };

/** The placeholder tag a term is, or the one that names it right after it. */
export const tagOf = (term: Term, reading: Reading): string | undefined =>
  (term.kind === "pronoun" ? term.values?.["tag"] : undefined) ?? reading.links.find((l) => l.kind === "tag" && l.tagged === term)?.values?.["tag"];

/** Whether a term may be of the kind a role of the call takes: only a noun that names another kind is not. */
export function kindFits(slot: Pick<ActionRole, "kind"> | undefined, term: Term | undefined, tables: ClassifyTables): boolean {
  const t = term && throughAntecedent(term);
  return slot?.kind === undefined || t?.kind !== "thing" || t.named || [t.root, ...compoundHeads(t, tables)].includes(slot.kind);
}

/**
 * Whether the values that fill the line's blank answer a claim's blank: it asks what the line does, or for any one of
 * them (*anything?*). *What else?* and *which first?* ask what a list of values does not say
 * (fill-ask-roles.md#fill-ask-arity).
 */
function asksSame(asked: Term | undefined, blank: Term): boolean {
  if (asked?.kind !== "blank") return true;
  const series = asked.values?.["series"];
  return series === SERIES.orExactlyOne || (blank.kind === "blank" && series === blank.values?.["series"]);
}

/** The fit of one query to a claim with `site` as the unknown, or undefined. Every role of the claim, and its place, must be on the yields line. */
export function queryFit(fn: UiFunction, claim: Claim, site: Site, tables: ClassifyTables): QueryFit | undefined {
  if (!fn.query || !onlyPlace(claim) || claim.predicate.length || claim.clauses) return undefined;
  for (const { question, blanks } of fn.record.yields) {
    const line = question.claim;
    if (!sameVerb(line, claim) || !onlyPlace(line) || line.predicate.length || blanks.length !== 1 || termAt(line, site) !== blanks[0]) continue;
    if (termAt(claim, "place") && !samePlace(line, claim)) continue;
    if (!asksSame(termAt(claim, site), blanks[0]!)) continue;
    // The call's kind for the unknown is said of the same site only when the line has the call's own verb.
    const ownVerb = sameVerb(line, callOf(fn));
    const inputs = new Map<Slot, Site>();
    const fits = sitesOf(claim).every((s) => {
      const term = termAt(claim, s);
      if (s === site) return kindFits(ownVerb ? fn.record.roles.find((c) => slotOf(c) === slotAt(s)) : undefined, term, tables);
      const at = termAt(line, s);
      const tag = at && tagOf(at, question);
      const slot = tag && fn.record.roles.find((c) => c.tag === tag);
      if (slot) inputs.set(slotOf(slot), s);
      return !!slot && term?.kind !== "blank" && kindFits(slot, term, tables);
    });
    if (fits) return { fn, site, inputs };
  }
  return undefined;
}

const callOf = (fn: UiFunction): Claim => fn.record.calls[0]!.reading.claim;

/** The query's call with the claim's own term in each role of `among` that an input fills. */
function callWith({ fn, inputs }: QueryFit, claim: Claim, among: typeof CLAIM_ROLES): Claim {
  const { verb } = callOf(fn);
  const roles = Object.fromEntries(among.flatMap((r) => (inputs.has(slotAt(r)) ? [[r, termAt(claim, inputs.get(slotAt(r))!)!]] : [])));
  return { ...(verb ? { verb } : {}), roles, predicate: [], details: [] };
}

/** A claim in the words of the query's call, which its needs are said of: a line with another verb, or none, has its inputs elsewhere. */
export const claimAsCall = (fit: QueryFit, claim: Claim): Claim => (sameVerb(callOf(fit.fn), claim) ? claim : callWith(fit, claim, CLAIM_ROLES));

/**
 * The host's own call of a query for a claim, as the permissions check reads it: no blank and no doer, who is the host,
 * and each input by the claim's own noun, so a rule over a kind is held to it.
 */
export const queryCall = (fit: QueryFit, claim: Claim): Claim => callWith(fit, claim, CLAIM_ROLES.filter((r) => r !== ROLE.subject));
