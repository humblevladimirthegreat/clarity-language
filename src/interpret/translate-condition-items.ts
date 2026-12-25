/**
 * An open *and* list in a hinge's condition (row 98: *if A and B walk*, a pair of tags `zwaor` too): the condition is
 * each member's claim, all of them held, so the claim over the whole list is a term that its items' slots give or deny.
 */
import { ENDING } from "../grammar/jobs.generated.js";
import { claimMemberLists, throughAntecedent, type ListTerm } from "./steps.js";
import { claimTerms, denied, held, placeOf, replaceTerm } from "./translate-helpers.js";
import { excepted } from "./translate-links.js";
import type { Ctx, HingeSet } from "./translate-types.js";
import type { Translator } from "./translate.js";
import type { Claim, Reading, Term } from "./types.js";

/** A list of the condition: the word in its role (the list, or a pronoun that resumes it), and the list. */
export type ConditionList = { word: Term; list: ListTerm };

/** The condition's lists (two when *respectively* pairs them), and the condition with each member in the list's place. */
export type ConditionItems = { lists: readonly ConditionList[]; claims: readonly Claim[] };

/** The endings of a list whose members' claims are its own: an open list's, and in a claimed condition a closed one's too. */
const OPEN: readonly (string | undefined)[] = [ENDING.abstract];
const CLAIMED: readonly (string | undefined)[] = [...OPEN, ENDING.concrete];

/**
 * The items of a condition, when its one *and* list, or the lists *respectively* pairs, are open. A closed list
 * (`zal`: *and nobody else*) is left whole, since its members' claims don't say that nobody else does it, but for the
 * condition of a *because*, which is claimed as a statement is (`claimed`). So is one
 * with a member that a hook leaves out or a SHARED word, but the adjective a verbless condition says of each.
 */
export function conditionItems(tr: Translator, cond: Reading, claimed = false): ConditionItems | undefined {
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
export function useItems(tr: Translator, cond: Reading, { lists }: ConditionItems): void {
  tr.write(...lists.map(({ list }) => list));
  tr.use(...cond.links.filter((l) => l.kind === "pairing" && lists.some(({ list }) => list.join && l.words.includes(list.join))));
}
