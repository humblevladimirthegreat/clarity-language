// The facts `Translator.finish` writes after the readings (src/interpret/translate.ts): the `fits` lines of match(),
// the conditional pairs, the universal templates and hinge members they read, and the `head` and number order lines.
import { ELSE, elseTerm, isNamed } from "./translate-closed.js";
import { match } from "./match.js";
import { collective, compoundHeads } from "./steps.js";
import { itemSlot } from "./translate-condition-items.js";
import { pool as poolClaim } from "./translate-conditions.js";
import { replaceTerm, name } from "./translate-helpers.js";
import { pairFits, pairSlots, setMembers, siteTable, type Sites } from "./translate-hinge-members.js";
import { leftOutOf } from "./translate-links.js";
import { prefixHeads, rootName } from "./translate-numeric.js";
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
    const except = leftOutOf(tr, t.ctx.reading.id, t.list, t.leftovers);
    // A set of a kind, a role or a place is the log's; *everyone* and *nobody else* reach whoever it does not name.
    const all = t.named || !t.kind ? [...tr.individuals, ...elseTerm(tr)] : tr.individuals;
    for (const [text, term] of all) {
      if (except.includes(text) || (t.named && text !== ELSE && !isNamed(tr, text))) continue;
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
 * slots meet the claims that name it ({@link pairFits}). A slot is held by a claim of as many as it speaks of, and ruled
 * out by any denial (`groups` of `match()`).
 */
export function fitLines(tr: Translator): string[] {
  const fits: string[] = [];
  const pool = [...tr.terms];
  const pairs = pairSlots(tr);
  const at = siteTable(tr);
  for (const [slot, s] of tr.slots) {
    if (pairs.has(slot)) continue;
    for (const [text, p] of pool) {
      if (!(s.apiece && collective(p.claim)) && match(s.claim, p.claim, { ...at(s.reading, p.reading), groups: true })) fits.push(`fits(${slot},${text}).`);
      if (match(p.claim, s.claim, at(p.reading, s.reading))) fits.push(`fits(${text},${slot}).`);
    }
  }
  for (const q of tr.denied) {
    const source = tr.terms.get(q)!;
    for (const [text, p] of pool) if (text !== q && match(source.claim, p.claim, at(source.reading, p.reading))) fits.push(`fits(${q},${text}).`);
  }
  for (const [slot, text] of tr.groups) fits.push(`fits(${slot},${text}).`, `fits(${text},${slot}).`);
  fits.push(...pairFits(tr, at), ...conditionalPairs(tr, at));
  return fits;
}

/** The `head` facts: each kind's compound heads, when a lexicon is given, then the prefix heads. */
export function headLines(tr: Translator): string[] {
  const heads: string[] = [];
  if (tr.options.lexicon) {
    for (const [k, term] of tr.kinds) {
      let from = k;
      for (const h of compoundHeads(term, tr.options.lexicon)) {
        const to = term.kind === "thing" ? rootName(term.head, h) : name(h);
        heads.push(`head(${from},${to}).`);
        from = to;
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

/** A side of a conditional's step: its slot by its items, whether MAY is on it, and whether the step takes it as denied. */
type StepSide = { whole: TermSource | undefined; items: readonly (TermSource | undefined)[]; may: boolean; neg: boolean };
/** One direction of a conditional: `to` holds wherever `from` does. */
type Step = { from: StepSide; to: StepSide };

/**
 * R4e-2: `fits(B, A)` for each ordered pair of conditionals where A says at least B, matched by their slots, never by
 * their texts. Each is read as its steps: *P if Q* steps from Q to P, *P only if Q* from P to Q (causation.md#only-if,
 * "the outcome can't hold without the condition"), and *iff* both ways. A denied outcome and *unless*
 * (`if(neg(c(Id)), o(Id))`) deny their side, and a step with both sides denied is the step back: *P if Q* gives
 * *not Q if not P*, as row 5 derives it. A says at least B when each step of B is met by one of A, which starts from no
 * more and gives no less. A side over an *and* list (row 98) says at least another when each item of the other is met
 * by one of its own, in any order. A universal's template pairs only with a template over the same kinds that leaves out the same members, never with a member's conditional; the
 * conditional of one pair of members only with another's of the same pair, since its outcome names both.
 */
function conditionalPairs(tr: Translator, at: Sites): string[] {
  const out: string[] = [];
  const m = (a: TermSource | undefined, b: TermSource | undefined): boolean => !!a && !!b && !!match(a.claim, b.claim, at(a.reading, b.reading));
  /** Whether `b` says at least `a`. */
  const met = (a: StepSide, b: StepSide): boolean => m(a.whole, b.whole) || a.items.every((x) => b.items.some((y) => m(x, y)));
  const says = (a: StepSide, b: StepSide): boolean => a.neg === b.neg && a.may === b.may && (a.neg ? met(b, a) : met(a, b));
  const stepsOf = (c: Conditional): Step[] => {
    const whole = c.every?.cond ?? tr.slots.get(`c(${c.id})`);
    // A condition with no list is its own one item.
    const listed = c.every?.items ?? itemsOf(tr, `c(${c.id})`);
    const o = c.every?.out ?? tr.slots.get(`o(${c.id})`);
    const cond: StepSide = { whole, items: listed.length ? listed : [whole], may: c.may === "cond", neg: !!c.negCond };
    const outcome: StepSide = { whole: o, items: [o], may: c.may === "out", neg: c.negOut };
    return [...(c.name === "onlyif" ? [] : [{ from: cond, to: outcome }]), ...(c.name === "if" ? [] : [{ from: outcome, to: cond }])];
  };
  const back = ({ from, to }: Step): Step => ({ from: { ...to, neg: !to.neg }, to: { ...from, neg: !from.neg } });
  const gives = (a: Step, b: Step): boolean => says(a.from, b.from) && says(b.to, a.to);
  const over = ({ every }: Conditional): string => (every ? JSON.stringify(every.sets) : "");
  const pairOf = ({ id }: Conditional): string | undefined => {
    const members = tr.pairs.get(id)?.members;
    return members && [...members.values()].map(([text]) => text).sort().join();
  };
  const rows = [...tr.conditionals].map(([text, c]) => {
    const steps = stepsOf(c);
    return { text, pair: pairOf(c), over: over(c), steps, bothWays: steps.flatMap((s) => [s, back(s)]) };
  });
  const byPair = Map.groupBy(rows, (row) => row.pair);
  for (const b of rows) {
    for (const a of b.pair === undefined ? rows : [...(byPair.get(undefined) ?? []), ...byPair.get(b.pair)!]) {
      if (a === b || a.over !== b.over) continue;
      if (!b.steps.every((s) => a.bothWays.some((t) => gives(t, s)))) continue;
      out.push(`fits(${b.text},${a.text}).`);
      const set = tr.conditionalFits.get(b.text) ?? new Set<string>();
      set.add(a.text);
      tr.conditionalFits.set(b.text, set);
    }
  }
  return out;
}
