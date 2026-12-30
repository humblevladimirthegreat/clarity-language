// A list inside a list (`zedudal zogudal zel zowulal zal`, *tea or coffee, and water*; list-structure.md#fence-nesting):
// each join closes the list before it, so the list is written join by join, as a clause list is (row 62), with the claim
// of each member in place of a clause.
import { ENDING, SERIES } from "../grammar/jobs.generated.js";
import type { ListTerm } from "./steps.js";
import { closedLists } from "./translate-closed.js";
import { bareFrames, claimTerms, replaceTerm, str } from "./translate-helpers.js";
import { type ClauseNode, type ListNode, clauseJob, excepted, writeClauses } from "./translate-links.js";
import { bareClaims } from "./translate-margin.js";
import { memberClaimsOf } from "./translate-members.js";
import { recastRows } from "./translate-recast.js";
import { reciprocalOf } from "./translate-reciprocal.js";
import { isSoft } from "./translate-soft-we.js";
import { noJoinRow } from "./translate-steps.js";
import type { Ctx, Frames, Why } from "./translate-types.js";
import type { Translator } from "./translate.js";
import type { Claim, Reading, Term } from "./types.js";

const isList = (t: Term): t is ListTerm => t.kind === "list";

/** Whether a list has a list inside it: more joins than one, or an island. A list denied as a whole has rows of its own (3, 4 and 21). */
function isNested(list: ListTerm): boolean {
  if (list.members.some(isList)) return true;
  const last = list.parts.at(-1);
  return list.parts.length > 1 && !(list.parts.length === 2 && !last!.members.length && last!.values?.["series"] === SERIES.not);
}

/** Whether every join of a nested list is *and*, so that each member holds whichever join closes it (row 11). */
const allAnd = (list: ListTerm): boolean => list.parts.every((p) => p.values?.["series"] === SERIES.and) && list.members.filter(isList).every(allAnd);

/**
 * The list as the row for clause lists reads it, each part a list that holds the parts before it; undefined when a join has
 * no row there. A closed list of one inside an *or* list or a denial says *just X*, which no group says, so it has no row.
 * Beside another item of an *and* list it claims X, and only the outer join closes the list.
 */
function nestedNode(reading: Reading, whole: ListTerm, list: ListTerm): ListNode | undefined {
  if (list.bound || list.shared.length || list.sharedDetails?.length || !list.parts.length) return undefined;
  const leaf = (member: Term): ClauseNode | undefined => {
    if (isList(member)) return nestedNode(reading, whole, member);
    return member.kind === "clause" ? undefined : { kind: "clause", reading, item: { list: whole, member } };
  };
  let node: ListNode | undefined;
  for (const part of list.parts) {
    const { join, values } = part;
    if (!join || !values || part.shared?.length || part.details?.length) return undefined;
    const own: ListTerm = { kind: "list", join, members: part.members, shared: [], values, parts: [part] };
    const job = clauseJob(own);
    const members = [...(node ? [node] : []), ...part.members.map(leaf)];
    if (!job || job === "seq" || job === "thenNot" || !members.length || !members.every((m): m is ClauseNode => !!m)) return undefined;
    if ((job !== "and" || members.length < 2) && members.some(justOne)) return undefined;
    node = { kind: "list", list: own, job, members };
  }
  return node;
}

/** Whether a list of `node` is a closed list of one, *just X*. */
function justOne(node: ClauseNode): boolean {
  if (node.kind === "clause") return false;
  return (node.job === "and" && node.members.length === 1 && node.list.values["ending"] === ENDING.concrete) || node.members.some(justOne);
}

/** The terms at the leaves of `node`, in order. */
const leaves = (node: ClauseNode): Term[] => (node.kind === "clause" ? (node.item ? [node.item.member] : []) : node.members.flatMap(leaves));

/**
 * The rules of a claim with a list inside a list: true when they are written, why it has no row beside a frame or another
 * list, or undefined when it has no such list. Lists joined by *and* alone are read as one list where this has no row.
 */
export function nestedLists(tr: Translator, reading: Reading, claim: Claim, frames: Frames, ctx: Ctx): true | Why | undefined {
  const lists = claimTerms(claim, false).filter(isList);
  const list = lists.find(isNested);
  if (!list) return undefined;
  const why = allAnd(list) ? undefined : noJoinRow(`joinSeries:${list.values["series"]}`);
  if (lists.length > 1 || !bareFrames(frames, ctx) || ctx.choice || ctx.gate || excepted(tr, reading.id, list).length) return why;
  if (memberClaimsOf(claim) || reciprocalOf(claim) || bareClaims(claim).length || claimTerms(claim).some(isSoft) || recastRows(tr, reading, claim, undefined, ctx, false) !== true) return why;
  const node = nestedNode(reading, list, list);
  if (!node) return why;
  tr.write(list, ...list.members.filter(isList));
  tr.nested.add(list);
  const written = writeClauses(tr, node, ctx, new Set(), new Map([[node.list, str(reading.id)]]));
  if (written !== true) return written;
  if (node.job === "deny") return true;
  // The outermost join closes the list to whoever none of its lists names (joins.md#join-endings).
  const flat: ListTerm = { ...node.list, members: leaves(node), parts: [{ ...node.list.parts[0]!, members: leaves(node) }] };
  closedLists(tr, reading, replaceTerm(claim, list, flat), ctx, claim.verb === list ? flat : undefined);
  if (tr.closed.has(flat)) tr.closed.add(list);
  return true;
}
