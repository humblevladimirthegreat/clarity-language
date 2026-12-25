// The facts `Translator.finish` writes after the readings (src/interpret/translate.ts): the `fits` lines of match(),
// the conditional pairs, the universal templates and hinge members they read, and the `head` and number order lines.
import { elseTerm } from "./translate-closed.js";
import { match } from "./match.js";
import { compoundHeads } from "./steps.js";
import { itemSlot } from "./translate-condition-items.js";
import { pool as poolClaim } from "./translate-conditions.js";
import { replaceTerm, name } from "./translate-helpers.js";
import { pairFits, pairSlots, setMembers, sites } from "./translate-hinge-members.js";
import { excepted } from "./translate-links.js";
import { prefixHeads } from "./translate-numeric.js";
import type { Conditional, Subst, TermSource } from "./translate-types.js";
import type { Translator } from "./translate.js";
import { compareValues, inRange } from "./value.js";

/**
 * Universal templates with each individual but the excepted and the list's own leftovers, for fits. With a second set,
 * only the pairs whose members the log puts in their kinds (`isa(M, K)` in the pool), as a hinge's
 * members are: every pair of individuals would be a square of the log.
 */
export function templateClaims(tr: Translator): void {
  for (const t of tr.templates) {
    if (t.too) {
      const second = setMembers(tr, t.ctx.reading.id, t.too);
      for (const [text, term] of setMembers(tr, t.ctx.reading.id, t)) {
        for (const [other, otherTerm] of second) {
          const subst: Subst = new Map(t.ctx.subst).set(t.list, { text, term }).set(t.too.list, { text: other, term: otherTerm });
          poolClaim(tr, t.ctx.reading, tr.claim(t.claim, { ...t.ctx, subst, out: [] }), replaceTerm(replaceTerm(t.matched ?? t.claim, t.list, term), t.too.list, otherTerm), t.sign);
        }
      }
      continue;
    }
    const except = [...excepted(tr, t.ctx.reading.id, t.list), ...(t.leftovers ?? [])];
    // A set of a kind, a role or a place is the log's; *everyone* and *nobody else* reach whoever it does not name.
    const all = t.named || !t.kind ? [...tr.individuals, ...elseTerm(tr)] : tr.individuals;
    for (const [text, term] of all) {
      if (except.includes(text) || (t.named && /^(nm|kind)\(/.test(text))) continue;
      const subst: Subst = new Map(t.ctx.subst);
      subst.set(t.list, { text, term });
      poolClaim(tr, t.ctx.reading, tr.claim(t.claim, { ...t.ctx, subst, out: [] }), replaceTerm(t.matched ?? t.claim, t.list, term), t.sign);
    }
  }
}

/**
 * The `fits` facts from match(): each slot against each pooled term both ways, each denied term, each conditional pair.
 * A group's slot (row 62) fits its own `grp` term and nothing else, both ways, since no claim says a group, and so does
 * the condition of a pair that its items give (row 98). A pair's
 * slots meet the claims that name it ({@link pairFits}).
 */
export function fitLines(tr: Translator): string[] {
  const fits: string[] = [];
  const pool = [...tr.terms];
  const pairs = pairSlots(tr);
  for (const [slot, s] of tr.slots) {
    if (pairs.has(slot)) continue;
    for (const [text, p] of pool) {
      if (match(s.claim, p.claim, sites(tr, s.reading, p.reading))) fits.push(`fits(${slot},${text}).`);
      if (match(p.claim, s.claim, sites(tr, p.reading, s.reading))) fits.push(`fits(${text},${slot}).`);
    }
  }
  for (const q of tr.denied) {
    const source = tr.terms.get(q)!;
    for (const [text, p] of pool) if (text !== q && match(source.claim, p.claim, sites(tr, source.reading, p.reading))) fits.push(`fits(${q},${text}).`);
  }
  for (const [slot, text] of tr.groups) fits.push(`fits(${slot},${text}).`, `fits(${text},${slot}).`);
  fits.push(...pairFits(tr), ...conditionalPairs(tr));
  return fits;
}

/** The `head` facts: each kind's compound heads, when a lexicon is given, then the prefix heads. */
export function headLines(tr: Translator): string[] {
  const heads: string[] = [];
  if (tr.options.lexicon) {
    for (const [k, term] of tr.kinds) {
      let from = k;
      for (const h of compoundHeads(term, tr.options.lexicon)) {
        heads.push(`head(${from},${name(h)}).`);
        from = name(h);
      }
    }
  }
  heads.push(...prefixHeads(tr));
  return heads;
}

/** The number order facts from compareValues(): `less`, `same`, and `within` a range. */
export function numberLines(tr: Translator): string[] {
  const numbers: string[] = [];
  const values = [...tr.values];
  for (const [a, va] of values) {
    for (const [b, vb] of values) {
      const order = a === b ? undefined : compareValues(va, vb);
      if (order !== undefined && order < 0) numbers.push(`less(${a},${b}).`);
      if (order === 0 && a < b) numbers.push(`same(${a},${b}).`);
    }
    for (const [r, range] of tr.ranges) if (inRange(va, range)) numbers.push(`within(${a},${r}).`);
  }
  return numbers;
}

/** The slots of the items of the condition whose own slot is `c` (row 98), none for a condition with no list. */
function itemsOf(tr: Translator, c: string): TermSource[] {
  const out: TermSource[] = [];
  for (let s = tr.slots.get(itemSlot(c, 0)); s; s = tr.slots.get(itemSlot(c, out.length))) out.push(s);
  return out;
}

/**
 * R4e-2: `fits(B, A)` for each ordered pair of conditionals where A says at least B, matched by their slots, never by
 * their texts: the same name, or A an *iff*; the same outcome sign; *if* needs B's condition to say at least A's and
 * A's outcome at least B's (reversed for a denied outcome), *only if* the converse, *iff* both. *Unless*
 * (`if(neg(c(Id)), o(Id))`) pairs only with *unless*, its conditions matched the other way round. A condition over an
 * *and* list (row 98) says at least another when each item of the other is met by one of its own, in any order. A universal's template
 * pairs only with a template over the same kinds that leaves out the same members, never with a member's conditional; the
 * conditional of one pair of members only with another's of the same pair, since its outcome names both.
 */
function conditionalPairs(tr: Translator): string[] {
  const out: string[] = [];
  const m = (a: TermSource | undefined, b: TermSource | undefined): boolean => !!a && !!b && !!match(a.claim, b.claim, sites(tr, a.reading, b.reading));
  /** A conditional's condition, whole and by its items; a condition with no list is its own one item. */
  const condOf = (c: Conditional): { whole: TermSource | undefined; items: readonly (TermSource | undefined)[] } => {
    const whole = c.every?.cond ?? tr.slots.get(`c(${c.id})`);
    const items = c.every?.items ?? itemsOf(tr, `c(${c.id})`);
    return { whole, items: items.length ? items : [whole] };
  };
  const met = (a: ReturnType<typeof condOf>, b: ReturnType<typeof condOf>): boolean => m(a.whole, b.whole) || a.items.every((x) => b.items.some((y) => m(x, y)));
  const over = ({ every }: Conditional): string => (every ? JSON.stringify(every.sets) : "");
  const pairOf = ({ id }: Conditional): string | undefined => {
    const members = tr.pairs.get(id)?.members;
    return members && [...members.values()].map(([text]) => text).sort().join();
  };
  const byPair = Map.groupBy(tr.conditionals, ([, c]) => pairOf(c));
  for (const [tb, b] of tr.conditionals) {
    const pair = pairOf(b);
    for (const [ta, a] of pair === undefined ? tr.conditionals : [...(byPair.get(undefined) ?? []), ...byPair.get(pair)!]) {
      if (tb === ta || !(a.name === b.name || a.name === "iff") || a.negOut !== b.negOut || a.negCond !== b.negCond || a.may !== b.may || over(a) !== over(b)) continue;
      const [cA, cB] = [condOf(a), condOf(b)];
      const [oA, oB] = [a, b].map((c) => c.every?.out ?? tr.slots.get(`o(${c.id})`));
      const enough = (): boolean => (b.negCond ? met(cB, cA) : met(cA, cB)) && (b.negOut ? m(oA, oB) : m(oB, oA));
      const needs = (): boolean => (b.negCond ? met(cA, cB) : met(cB, cA)) && (b.negOut ? m(oB, oA) : m(oA, oB));
      if (!(b.name === "if" ? enough() : b.name === "onlyif" ? needs() : enough() && needs())) continue;
      out.push(`fits(${tb},${ta}).`);
      const set = tr.conditionalFits.get(tb) ?? new Set<string>();
      set.add(ta);
      tr.conditionalFits.set(tb, set);
    }
  }
  return out;
}
