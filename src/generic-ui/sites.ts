/**
 * Where a claim holds its terms, for matching a question to a query's yields line (docs/meta/generic-ui.md#manifests): a
 * role, or the landmark of its place detail. Reads readings only (interpreter.md#reader-rules).
 */
import type { ActionYield } from "../interpret/actions.js";
import type { ClaimRole } from "../interpret/claim-roles.js";
import { firstPlace } from "../interpret/host.js";
import { isExistenceVerb } from "../interpret/translate-helpers.js";
import type { Claim, Term } from "../interpret/types.js";

/** A role of a claim, or the landmark of its place detail. */
export type Site = ClaimRole | "place";

export const termAt = (claim: Claim, site: Site): Term | undefined => (site === "place" ? firstPlace(claim)?.hosted : claim.roles[site]);

export const sitesOf = (claim: Claim): Site[] => [...(Object.keys(claim.roles) as ClaimRole[]), ...(firstPlace(claim) ? (["place"] as const) : [])];

export const sameValues = (a: Record<string, string>, b: Record<string, string>): boolean => Object.keys({ ...a, ...b }).every((k) => a[k] === b[k]);

/** A claim's verb. *Exists at a place* says what *is at a place* says with no verb, so it counts as none. */
const verbOf = (claim: Claim): Term | undefined => (isExistenceVerb(claim.verb) && firstPlace(claim) ? undefined : claim.verb);

/** Whether two claims have one verb root, or both no verb at all. A denied verb or a blank one is the same as no other. */
export function sameVerb(a: Claim, b: Claim): boolean {
  const [x, y] = [verbOf(a), verbOf(b)];
  if (!x || !y) return !x && !y;
  return x.kind === "thing" && y.kind === "thing" && x.root === y.root;
}

/** Whether two claims have a place of one hook: *in what?* is not *where at?*. */
export function samePlace(a: Claim, b: Claim): boolean {
  const [x, y] = [firstPlace(a), firstPlace(b)];
  return !!x && !!y && x.key === y.key && sameValues(x.values, y.values);
}

/** Whether a claim's details are a plain place or none: any other one would be dropped in silence. */
export const onlyPlace = (claim: Claim): boolean => {
  const place = firstPlace(claim);
  return claim.details.every((d) => d === place && !d.details?.length && !d.frames?.length && !d.content?.length);
};

/** The site a yields line leaves blank; undefined when its blank is elsewhere, or it has several. */
export const askedSite = ({ question, blanks }: ActionYield): Site | undefined => (blanks.length === 1 ? sitesOf(question.claim).find((s) => termAt(question.claim, s) === blanks[0]) : undefined);

/**
 * Whether some question fits both yields lines: one with the blank that both have, or a yes / no question with a word in
 * the place of each one's blank. With no verb a question has a place, so its hook must be the same.
 */
export function oneQuestion(a: ActionYield, b: ActionYield): boolean {
  const [x, y] = [a.question.claim, b.question.claim];
  const asked = [askedSite(a), askedSite(b)];
  if (!sameVerb(x, y) || (!x.verb && !samePlace(x, y))) return false;
  return asked.every((s) => s && (s === "place" ? samePlace(x, y) : x.roles[s] && y.roles[s]));
}
