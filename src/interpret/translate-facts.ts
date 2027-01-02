// The facts `Translator.finish` writes after the readings (src/interpret/translate.ts): the `fits` lines of match(),
// the conditional pairs, the universal templates and hinge members they read, and the `head` and number order lines.
import { ELSE, elseTerm, isNamed } from "./translate-closed.js";
import { match } from "./match.js";
import { compoundHeads } from "./steps.js";
import { itemSlot } from "./translate-condition-items.js";
import { pool as poolClaim } from "./translate-conditions.js";
import { name, plainView, replaceTerm } from "./translate-helpers.js";
import { pairFits, pairSlots, setMembers, siteTable, type Sites } from "./translate-hinge-members.js";
import { leftOutOf } from "./translate-links.js";
import { prefixHeads, rootName } from "./translate-numeric.js";
import { wrapText, type Conditional, type Ctx, type Subst, type TermSource } from "./translate-types.js";
import { actOfLabel, saysAct } from "./translate-body.js";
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
 * out by any denial (`groups` of `match()`). A label's slot is held by its act too ({@link actOfLabel}), which no denied act rules out.
 */
export function fitLines(tr: Translator): string[] {
  const fits: string[] = [];
  const pool = [...tr.terms];
  const pairs = pairSlots(tr);
  const at = siteTable(tr);
  for (const [slot, s] of tr.slots) {
    if (pairs.has(slot)) continue;
    const act = actOfLabel(s.claim);
    for (const [text, p] of pool) {
      if (match(s.claim, p.claim, { ...at(s.reading, p.reading), groups: true }) || (act && saysAct(act, p.claim, at(s.reading, p.reading)))) fits.push(`fits(${slot},${text}).`);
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

/** A side of a conditional's step: its slot by its items, whether MAY is on it, whether the step takes it as denied, and whether it says that there is such a thing (`there` of {@link Conditional}). */
type StepSide = { whole: TermSource | undefined; items: readonly (TermSource | undefined)[]; may: boolean; neg: boolean; there?: true };
/** One direction of a conditional: `to` holds wherever `from` does. */
type Step = { from: StepSide; to: StepSide };
/** A conditional's term with its steps, and each step's step back; `pair` and `over` say which others it meets. */
type StepRow = { text: string; of: Conditional; pair: string | undefined; over: string; steps: Step[]; bothWays: Step[] };
type Compare = (a: StepSide, b: StepSide) => boolean;
/** A side taken the other way: denied, or no longer so. */
const flip = (side: StepSide): StepSide => ({ ...side, neg: !side.neg });

/**
 * The conditionals by their steps, and how two sides of a step are compared, by their slots, never by their texts. Each
 * is read as its steps: *P if Q* steps from Q to P, *P only if Q* from P to Q (causation.md#only-if,
 * "the outcome can't hold without the condition"), and *iff* both ways. A denied outcome and *unless*
 * (`if(neg(c(Id)), o(Id))`) deny their side, and a step with both sides denied is the step back: *P if Q* gives
 * *not Q if not P*, as row 5 derives it. A side over an *and* list (row 98) says at least another when each item of the other is met
 * by one of its own, in any order. `meets`: a universal's template pairs only with a template over the same kinds that
 * leaves out the same members, never with a member's conditional; the conditional of one pair of members only with
 * another's of the same pair, since its outcome names both.
 */
function conditionalSteps(tr: Translator, at: Sites): { rows: StepRow[]; meets: (row: StepRow) => StepRow[]; met: Compare; says: Compare } {
  const known = new Map<TermSource, Map<TermSource, boolean>>();
  const m = (a: TermSource | undefined, b: TermSource | undefined): boolean => {
    if (!a || !b) return false;
    const of = known.get(a) ?? new Map<TermSource, boolean>();
    known.set(a, of);
    const fits = of.get(b) ?? !!match(a.claim, b.claim, at(a.reading, b.reading));
    of.set(b, fits);
    return fits;
  };
  /** Whether `b` says at least `a`. */
  const met = (a: StepSide, b: StepSide): boolean => m(a.whole, b.whole) || a.items.every((x) => b.items.some((y) => m(x, y)));
  const says = (a: StepSide, b: StepSide): boolean => a.neg === b.neg && a.may === b.may && (a.neg ? met(b, a) : met(a, b));
  const stepsOf = (c: Conditional): Step[] => {
    const whole = c.every?.cond ?? tr.slots.get(`c(${c.id})`);
    // A condition with no list is its own one item.
    const listed = c.every?.items ?? itemsOf(tr, `c(${c.id})`);
    const o = c.every?.out ?? tr.slots.get(`o(${c.id})`);
    const there = c.there ? { there: true as const } : {};
    const cond: StepSide = { whole, items: listed.length ? listed : [whole], may: c.may === "cond", neg: !!c.negCond, ...there };
    const outcome: StepSide = { whole: o, items: [o], may: c.may === "out", neg: c.negOut, ...there };
    return [...(c.name === "onlyif" ? [] : [{ from: cond, to: outcome }]), ...(c.name === "if" ? [] : [{ from: outcome, to: cond }])];
  };
  const back = ({ from, to }: Step): Step => ({ from: flip(to), to: flip(from) });
  const over = ({ every }: Conditional): string => (every ? JSON.stringify(every.sets) : "");
  const pairOf = ({ id }: Conditional): string | undefined => {
    const members = tr.pairs.get(id)?.members;
    return members && [...members.values()].map(([text]) => text).sort().join();
  };
  const rows = [...tr.conditionals].map(([text, c]) => {
    const steps = stepsOf(c);
    return { text, of: c, pair: pairOf(c), over: over(c), steps, bothWays: steps.flatMap((s) => [s, back(s)]) };
  });
  const byPair = Map.groupBy(rows, (row) => row.pair);
  const meets = (b: StepRow): StepRow[] => (b.pair === undefined ? rows : [...(byPair.get(undefined) ?? []), ...byPair.get(b.pair)!]).filter((a) => a !== b && a.over === b.over);
  return { rows, meets, met, says };
}

/** R4e-2: `fits(B, A)` for each ordered pair of conditionals where A says at least B: each step of B is met by one of A, which starts from no more and gives no less. */
function conditionalPairs(tr: Translator, at: Sites): string[] {
  const out: string[] = [];
  const { rows, meets, says } = conditionalSteps(tr, at);
  const gives = (a: Step, b: Step): boolean => says(a.from, b.from) && says(b.to, a.to);
  for (const b of rows) {
    for (const a of meets(b)) {
      if (!b.steps.every((s) => a.bothWays.some((t) => gives(t, s)))) continue;
      out.push(`fits(${b.text},${a.text}).`);
      const set = tr.conditionalFits.get(b.text) ?? new Set<string>();
      set.add(a.text);
      tr.conditionalFits.set(b.text, set);
    }
  }
  return out;
}

/** A step as a case takes it: `to` holds where all of `needs` do. `by`: its conditional. */
type CaseStep = { needs: readonly StepSide[]; to: StepSide; by: StepRow };
/** A set of conditionals that gives something, and the smallest such sets, none of which holds another. */
type Way = ReadonlySet<StepRow>;
/** What a case gives, with the ways it does. */
type Given = { side: StepSide; ways: readonly Way[] };

/** How many ways to one thing are kept, the shortest first: where each of many links has two ways, a way for every choice among them would outgrow the log. */
const MOST_WAYS = 8;

/** The ways to keep of these: none that holds another, the earlier of two alike. */
function fewest(ways: readonly Way[]): Way[] {
  const kept: Way[] = [];
  for (const way of ways.toSorted((a, b) => a.size - b.size)) if (kept.length < MOST_WAYS && !kept.some((k) => k.isSubsetOf(way))) kept.push(way);
  return kept;
}

/** A way of each, taken together. */
const together = (a: readonly Way[], b: readonly Way[]): Way[] => fewest(a.flatMap((x) => b.map((y) => x.union(y))));

/**
 * The steps of these conditionals, each with the sides it needs: a condition over an *and* list needs each item, and an
 * item is denied where the outcome is and the others hold.
 */
function caseSteps(rows: readonly StepRow[]): CaseStep[] {
  const needs = (side: StepSide): StepSide[] => (side.neg ? [side] : side.items.map((item) => ({ ...side, whole: item, items: [item] })));
  return rows.flatMap((by) =>
    by.bothWays.flatMap(({ from, to }) => {
      const each = needs(from);
      const others = each.length > 1 ? each.map((item, k) => ({ needs: [flip(to), ...each.toSpliced(k, 1)], to: flip(item), by })) : [];
      return [{ needs: each, to, by }, ...others];
    }),
  );
}

/**
 * What is so once `start` is, through any number of steps: each side with the ways to it. A way only ever gives place to
 * a shorter one, so hinges that lead back to each other come to an end.
 */
function givenBy(start: StepSide, steps: readonly CaseStep[], sources: readonly (readonly number[])[][], says: Compare): Given[] {
  const ways: Way[][] = steps.map(() => []);
  const begun = steps.map(({ needs }) => needs.map((need) => says(need, start)));
  const next = new Set(steps.keys().filter((i) => begun[i]!.includes(true)));
  const after = Map.groupBy(
    sources.flatMap((of, i) => of.flat().map((j) => [j, i] as const)),
    ([j]) => j,
  );
  for (const i of next) {
    next.delete(i);
    const found = steps[i]!.needs.reduce((all, _, k) => together(all, begun[i]![k] ? [new Set()] : sources[i]![k]!.flatMap((j) => ways[j]!)), [new Set([steps[i]!.by])] as Way[]);
    const now = fewest([...ways[i]!, ...found]);
    if (now.length === ways[i]!.length && now.every((way, k) => way === ways[i]![k])) continue;
    ways[i] = now;
    for (const [, j] of after.get(i) ?? []) next.add(j);
  }
  return [{ side: start, ways: [new Set()] }, ...steps.flatMap(({ to }, i) => (ways[i]!.length ? [{ side: to, ways: ways[i]! }] : []))];
}

/**
 * What the conditionals give together whichever way something nobody has said is: *Azozon walks if Alazun sings* and
 * *Azozon walks unless Alazun sings* say that Azozon walks (because-and-iff.md#unless-and-even-if). Each case is followed
 * through the steps it starts ({@link givenBy}), and what both cases give is claimed, with every conditional on the way
 * to it as a premise: `holds(T) :- cases(Id, N), on(Id).`, where `cases(Id, N) :- holds(If1), holds(If2), on(Id).`, so
 * that a long way is listed once. No world is added for the open side, which stays *unknown* and could be no more than
 * before. All are said plainly or all in one holder's view, and none has MAY. Those that also give opposite things (*if
 * and only if* it is, and *if and only if* it isn't) give nothing here.
 */
export function caseLines(tr: Translator): string[] {
  const { rows, meets, met, says } = conditionalSteps(tr, siteTable(tr));
  const viewOf = ({ of }: StepRow): string | undefined => {
    const wrap = tr.wraps.get(of.reading);
    return !wrap || plainView(wrap) ? wrapText(wrap, "T") : undefined;
  };
  const plain = Map.groupBy(rows.filter((r) => !r.of.denied && !r.of.may && !r.of.every), viewOf);
  return [...plain].flatMap(([view, of]) => (view === undefined ? [] : casesOf(tr, of, meets, met, says)));
}

/** {@link caseLines} of the conditionals of one view. */
function casesOf(tr: Translator, rows: readonly StepRow[], meets: (row: StepRow) => StepRow[], met: Compare, says: Compare): string[] {
  const out: string[] = [];
  // Two cases give one thing only where a step goes from what is so to what is not, or back.
  if (!rows.some((r) => r.steps.some(({ from, to }) => from.neg !== to.neg))) return out;
  const steps = caseSteps(rows);
  const near = new Map(rows.map((row) => [row, new Set(meets(row))]));
  const sources = steps.map(({ needs, by }) => needs.map((need) => [...steps.keys()].filter((j) => near.get(by)!.has(steps[j]!.by) && says(need, steps[j]!.to))));
  /** What both cases of something give, by its term, and the sets of conditionals that give opposite things. */
  const both = new Map<string, Given>();
  const termOf = ({ whole, neg, there }: StepSide): string | undefined => (whole?.text === undefined || (neg && there) ? undefined : neg ? `neg(${whole.text})` : whole.text);
  const open = new Map(steps.flatMap(({ needs, to, by }) => [...needs, to].map((side) => [`${by.pair} ${side.whole?.text}`, side] as const)));
  for (const side of open.values()) {
    const [one, other] = [side, flip(side)].map((start) => givenBy(start, steps, sources, says)) as [Given[], Given[]];
    for (const a of one) {
      for (const b of other) {
        const less = [says(a.side, b.side) && a.side, says(b.side, a.side) && b.side].find((s) => s && termOf(s) !== undefined);
        if (!less) continue;
        // One conditional alone (*he walks unless he walks*) is no two cases.
        const ways = together(a.ways, b.ways).filter((way) => way.size > 1);
        const term = termOf(less)!;
        if (ways.length) both.set(term, { side: less, ways: fewest([...(both.get(term)?.ways ?? []), ...ways]) });
      }
    }
  }
  const found = [...both.values()];
  const opposite = found.flatMap((x) => found.flatMap((y) => (!x.side.neg && y.side.neg && met(y.side, x.side) ? together(x.ways, y.ways) : [])));
  for (const [term, { side, ways }] of both) {
    for (const way of ways) {
      if (opposite.some((o) => o.isSubsetOf(way)) || givenAnyway(side, way, found, steps, says)) continue;
      const by = rows.filter((row) => way.has(row));
      // The question's own conditional is no premise of the log, so the log's reading writes the rule.
      const id = by.map((r) => r.of.reading).find((r) => r !== tr.options.asked);
      if (id === undefined) continue;
      const wrap = tr.wraps.get(id);
      const ctx: Ctx = { id: JSON.stringify(id), reading: tr.byId.get(id)!, subst: new Map(), asserted: false, out, ...(wrap ? { wrap } : {}) };
      const cases = `cases(${ctx.id},${out.length})`;
      const premises = by.map((r) => tr.w(ctx, r.text));
      out.push(`${cases} :- ${premises.map((p) => `holds(${p})`).join(", ")}, on(${ctx.id}).`);
      // A whole *and* list that holds gives each item.
      const items = side.neg ? [] : side.items.flatMap((item) => item?.text ?? []);
      for (const head of new Set([term, ...items].map((t) => tr.w(ctx, t)))) {
        tr.rule(ctx, head, [{ atom: cases }]);
        for (const p of premises) out.push(`used(${ctx.id},${head},${p}) :- ${cases}.`);
      }
    }
  }
  return out;
}

/**
 * Whether the hinges' own rules give `side` by this way from what a part of the way gives already, so that it needs no
 * rule here. No rule of a hinge denies that there is such a thing.
 */
function givenAnyway(side: StepSide, way: Way, found: readonly Given[], steps: readonly CaseStep[], says: Compare): boolean {
  const known = found.filter((f) => f.ways.some((w) => w.size < way.size && w.isSubsetOf(way))).map((f) => f.side);
  if (!known.length) return false;
  const rest = new Set(steps.filter((s) => way.has(s.by) && !(s.to.neg && s.to.there)));
  for (let size = -1; size !== known.length; ) {
    size = known.length;
    for (const step of rest) {
      if (!step.needs.every((need) => known.some((k) => says(need, k)))) continue;
      rest.delete(step);
      known.push(step.to);
    }
  }
  return known.some((k) => says(side, k));
}
