/**
 * An open *and* list in a hinge's condition (row 98: *if A and B walk*, a pair of tags `zwaor` too): the condition is
 * each member's claim, all of them held, so the claim over the whole list is a term that its items' slots give or deny.
 */
import { ENDING, SERIES } from "../grammar/jobs.generated.js";
import { claimMemberLists, isPerson, listedAction, throughAntecedent, type ListTerm } from "./steps.js";
import { isNamed } from "./translate-closed.js";
import { claimTerms, deniableTerms, denied, deniedClaim, held, placeOf, replaceTerm, termFrames } from "./translate-helpers.js";
import { excepted } from "./translate-links.js";
import type { Ctx, HingeSet } from "./translate-types.js";
import type { Head, Translator } from "./translate.js";
import type { Claim, Reading, Term } from "./types.js";

/** A list of the condition: the word in its role (the list, or a pronoun that resumes it), and the list. */
export type ConditionList = { word: Term; list: ListTerm };

/**
 * The condition's lists (two when *respectively* pairs them), and the condition with each member in the list's place. Of
 * two joined clauses, `joined` is the join and `sites` the clause that each claim is, without its denial, whose list is in
 * `denials`. Of one denial over several ({@link deniedItems}), `whole` is what it denies with the members' list in place.
 */
export type ConditionItems = { lists: readonly ConditionList[]; claims: readonly Claim[]; joined?: ListTerm; sites?: readonly Reading[]; denials?: readonly (ListTerm | undefined)[]; whole?: readonly Claim[] };

/** The endings of a list whose members' claims are its own: an open list's, and in a claimed condition a closed one's too. */
const OPEN: readonly (string | undefined)[] = [ENDING.abstract];
const CLAIMED: readonly (string | undefined)[] = [...OPEN, ENDING.concrete];

/**
 * The items of a condition, when its one *and* list, or the lists *respectively* pairs, are open. A closed list
 * (`zal`: *and nobody else*) is left whole, since its members' claims don't say that nobody else does it, but for the
 * condition of a *because*, which is claimed as a statement is (`claimed`). So is one
 * with a member that a hook leaves out or a SHARED word, but the adjective a verbless condition says of each. Two
 * clauses under one *and* join (`… xam …`) are its items the same way ({@link joinedClauses}).
 */
export function conditionItems(tr: Translator, cond: Reading, claimed = false): ConditionItems | undefined {
  if (cond.claim.clauses) return joinedClauses(tr, cond, claimed);
  const groups = claimMemberLists(cond.claim, cond);
  const lists = claimTerms(cond.claim, false).flatMap((word): ConditionList[] => {
    const list = throughAntecedent(word);
    return list.kind === "list" && groups.has(list) ? [{ word, list }] : [];
  });
  const paired = new Set(groups.values()).size === 1;
  if (!lists.length || lists.length !== groups.size || !paired) return undefined;
  if (lists.some(({ list }) => !(claimed ? CLAIMED : OPEN).includes(list.values["ending"]) || list.sharedDetails?.some((d) => !tr.wrote.has(d)) || excepted(tr, cond.id, list).length)) return undefined;
  const claims = lists[0]!.list.members.map((_, k) => lists.reduce((claim, { word, list }) => replaceTerm(claim, word, list.members[k]!), cond.claim));
  return { lists, claims };
}

/**
 * The clauses of a condition that is two or more under one open *and* join (*if Azozon walks and Alazun sings*), each a
 * plain claim with no list or frame of its own; undefined for any other joined sentence. In a claimed condition one may be
 * denied (*because Azozon walks and Alazun doesn't sing*), since "each clause in a join is a claim of its own"
 * (joins.md#clause-joins).
 */
export function joinedClauses(tr: Translator, cond: Reading, claimed = false): ConditionItems | undefined {
  const { clauses, verb, roles, predicate, details } = cond.claim;
  if (clauses?.kind !== "list" || clauses.values["series"] !== SERIES.and || clauses.sharedDetails?.length || clauses.parts.some((p) => p.join && p.join.raw !== clauses.join?.raw)) return undefined;
  if (verb || Object.keys(roles).length || predicate.length || details.length || cond.frames.length || cond.stanceLists?.length) return undefined;
  if (!(claimed ? CLAIMED : OPEN).includes(clauses.values["ending"])) return undefined;
  const sites = clauses.members.map((m) => (m.kind === "clause" ? m.reading : undefined));
  const split = sites.map((m) => (claimed && m ? deniedClaim(m.claim) : undefined));
  const plain = (m: Reading | undefined, k: number): m is Reading =>
    !!m && !m.claim.clauses && !tr.unrowed(m) && !m.stanceLists?.length && m.frames.every((f) => f.key === "slot:newMember") && claimTerms(split[k]?.claim ?? m.claim).every((t) => t.kind !== "list" && !termFrames(t).length);
  if (!sites.every(plain)) return undefined;
  return { lists: [], claims: sites.map((m, k) => split[k]?.claim ?? m.claim), joined: clauses, sites, denials: split.map((no) => no?.list) };
}

/**
 * The items of a claim that one `u` list denies, when it is of several (*Azozon and Alazun don't walk*, *neither Azozon nor
 * Alazun walks*): each denied item with each member, every one of them denied, since the denial "reaches only the items in
 * its list, and the rest of the sentence stands" (joins.md#negation-u) and *not both* has a form of its own, `zal zul`.
 * Undefined for one plain denial ({@link deniedClaim}), and where {@link deniedMembers} has no claims.
 */
export function deniedItems(tr: Translator, cond: Reading, ctx: Ctx): ConditionItems | undefined {
  if (cond.claim.clauses) return undefined;
  const [no, ...others] = deniableTerms(cond.claim).filter((t): t is ListTerm => t.kind === "list" && !!t.frames?.some((f) => f.key === "joinSeries:not"));
  if (!no || others.length || no.parts.length !== 1) return undefined;
  const each = no.members.map((m) => {
    const item = no === cond.claim.verb ? listedAction(m) : m;
    return item && deniedMembers(tr, cond, replaceTerm(cond.claim, no, item), ctx);
  });
  if (!each.every((e): e is NonNullable<typeof e> => !!e)) return undefined;
  const claims = each.flatMap((e) => e.claims);
  if (claims.length < 2 || (no !== cond.claim.verb && !no.members.every(known))) return undefined;
  return { lists: each[0]!.lists, claims, denials: claims.map(() => no), whole: each.map((e) => e.claim) };
}

/**
 * The claims a denied `claim` denies, its denial taken off: one for each member of its *and* list, or the claim itself when
 * it has no list. Undefined when its list has no such claims, or has a member that is not {@link known}, and for a closed
 * list (*and nobody else*) with one that no name tells apart, since anyone may be that one.
 */
export function deniedMembers(tr: Translator, reading: Reading, claim: Claim, ctx: Ctx): { claim: Claim; lists: readonly ConditionList[]; claims: readonly Claim[] } | undefined {
  if (!claimTerms(claim).some((t) => t.kind === "list")) return { claim, lists: [], claims: [claim] };
  const items = conditionItems(tr, { ...reading, claim }, true);
  const named = ({ word, list }: ConditionList): boolean => list.values["ending"] !== ENDING.concrete || list.members.every((m) => isNamed(tr, tr.term(m, placeOf(claim, word), { ...ctx, asserted: false })));
  return items?.lists.every((l) => l.list.members.every(known) && named(l)) ? { claim, lists: items.lists, claims: items.claims } : undefined;
}

/**
 * The heads of a plain denial over the members of its claim's *and* list (*Azozon and Alazun don't walk*): each denied head
 * with each member in the list's place, and the lists read so. Undefined where the claim has no such list, or is left out
 * with it ({@link deniedMembers}).
 */
export function deniedEach(tr: Translator, reading: Reading, heads: readonly Head[], ctx: Ctx): { heads: Head[]; lists: readonly Term[] } | undefined {
  const each = heads.map((h) => deniedMembers(tr, reading, h.claim, ctx));
  if (!each.length || !each.every((e): e is NonNullable<typeof e> => !!e?.lists.length)) return undefined;
  useItems(tr, reading, each[0]!);
  return { heads: heads.flatMap((h, i) => each[i]!.claims.map((claim) => ({ ...h, text: tr.claim(claim, { ...ctx, asserted: false }), claim }))), lists: each[0]!.lists.map(({ list }) => list) };
}

/** Whether a member is someone the sentence can deny a claim of: a name, a person of the turn, or a noun said before. What a new noun is under a denial, no row says of a list. */
const known = (m: Term): boolean => m !== throughAntecedent(m) || (m.kind === "thing" ? m.named : isPerson(m));

/**
 * The condition's own term: its claim's, or for joined clauses and for what one denial says of several (`items`)
 * `both(T1, .., Tn)`, which their items' slots give or deny, a denied one's `neg(..)`.
 */
export function conditionText(tr: Translator, cond: Reading, ctx: Ctx, items = joinedClauses(tr, cond, true)): string {
  if (!items) return tr.claim(cond.claim, ctx);
  return `both(${itemTexts(tr, items, ctx).map((t, k) => (items.denials?.[k] ? `neg(${t})` : t)).join(",")})`;
}

/** Each item's own term, without its denial; a joined clause's as that clause says it. */
export const itemTexts = (tr: Translator, { claims, sites }: ConditionItems, ctx: Ctx): string[] => claims.map((claim, k) => tr.claim(claim, sites ? { ...ctx, reading: sites[k]! } : ctx));

/** The slot of item `k` (from 0) of the condition whose own slot is `c`. */
export const itemSlot = (c: string, k: number): string => `i(${c},${k + 1})`;

/**
 * Each list of the condition as the term a set's member (`X`, `Y`) keeps apart: `ls(Id, z, X, Y)`, since the list of one
 * pair's two members is not another pair's.
 */
export function listTerms(tr: Translator, cond: Reading, { lists }: ConditionItems, ctx: Ctx, sets: readonly HingeSet[]): [Term, { text: string }][] {
  return lists.map(({ list, word }) => [list, { text: `${tr.term(list, placeOf(cond.claim, word), ctx).slice(0, -1)},${sets.map((s) => s.variable).join(",")})` }]);
}

/** A condition's claim with `to` in place of each of its words, a list's members among them. */
export function conditionWith(claim: Claim, items: ConditionItems | undefined, to: (word: Term) => Term | undefined): Claim {
  const own = claimTerms(claim, false).reduce((c, word) => replaceTerm(c, word, to(word) ?? word), claim);
  return (items?.lists ?? []).reduce((c, { word, list }) => replaceTerm(c, word, { ...list, members: list.members.map((m) => to(m) ?? m) }), own);
}

/**
 * Row 98's rules: the whole condition held when each item is, and denied when one is. `w` wraps a condition's term, and
 * `body` starts with the hinge's conditional, so a question asks no more than its conditional (solve-questions.ts `brought`).
 */
export function itemRules(tr: Translator, ctx: Ctx, whole: string, slots: readonly { slot: string }[], w: (t: string) => string, body: Parameters<Translator["rule"]>[2]): void {
  tr.rule(ctx, w(whole), [...body, ...slots.flatMap((_, k) => held(slots, k, w))]);
  slots.forEach((_, k) => tr.rule(ctx, w(`neg(${whole})`), [...body, ...denied(slots, k, w)]));
}

/** Marks the lists read by their members, with the *respectively* that pairs them. */
export function useItems(tr: Translator, cond: Reading, { lists, joined, sites, denials }: ConditionItems): void {
  if (joined) tr.use(joined);
  for (const list of denials ?? []) if (list) tr.write(list);
  for (const m of sites ?? []) if (!tr.visited.includes(m)) tr.visited.push(m);
  tr.write(...lists.map(({ list }) => list));
  tr.use(...cond.links.filter((l) => l.kind === "pairing" && lists.some(({ list }) => list.join && l.words.includes(list.join))));
}
