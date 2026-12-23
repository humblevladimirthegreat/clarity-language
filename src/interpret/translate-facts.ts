// The facts `Translator.finish` writes after the readings (src/interpret/translate.ts): the `fits` lines of match(),
// the conditional pairs, the universal templates and hinge members they read, and the `head` and number order lines.
import { type TermSite, match } from "./match.js";
import { compoundHeads } from "./steps.js";
import { pool as poolClaim } from "./translate-conditions.js";
import { replaceTerm, name } from "./translate-helpers.js";
import { excepted } from "./translate-links.js";
import { prefixHeads } from "./translate-numeric.js";
import type { Conditional, Subst, TermSource } from "./translate-types.js";
import type { SetVariable, Translator, UniversalTemplate } from "./translate.js";
import type { ReadingId, Term } from "./types.js";
import { compareValues, inRange } from "./value.js";

function sites(tr: Translator, query: ReadingId, target: ReadingId): { querySite: TermSite; targetSite: TermSite } {
  return { querySite: tr.site(query), targetSite: tr.site(target) };
}

/**
 * Universal templates with each individual but the excepted and the list's own leftovers, for fits. With a second set,
 * only the pairs whose members the log puts in their kinds (`isa(M, K)` in the pool), as {@link everyHingeMembers}
 * does: every pair of individuals would be a square of the log.
 */
export function templateClaims(tr: Translator): void {
  const kinded = new Set(tr.templates.some((t) => t.too) ? [...tr.terms.keys()].filter((k) => k.startsWith("isa(")) : []);
  const inKind = (text: string, kind: string | undefined): boolean => (kind ? kinded.has(`isa(${text},${kind})`) : [...kinded].some((k) => k.startsWith(`isa(${text},`)));
  const members = (t: UniversalTemplate, set: SetVariable): [string, Term][] => {
    const except = [...excepted(tr, t.ctx.reading.id, set.list), ...set.leftovers];
    return [...tr.individuals].filter(([text]) => !except.includes(text) && inKind(text, set.kind));
  };
  for (const t of tr.templates) {
    if (t.too) {
      const second = members(t, t.too);
      for (const [text, term] of members(t, { list: t.list, kind: t.kind, leftovers: t.leftovers ?? [] })) {
        for (const [other, otherTerm] of second) {
          const subst: Subst = new Map(t.ctx.subst).set(t.list, { text, term }).set(t.too.list, { text: other, term: otherTerm });
          poolClaim(tr, t.ctx.reading, tr.claim(t.claim, { ...t.ctx, subst, out: [] }), replaceTerm(replaceTerm(t.matched ?? t.claim, t.list, term), t.too.list, otherTerm), t.sign);
        }
      }
      continue;
    }
    const except = [...excepted(tr, t.ctx.reading.id, t.list), ...(t.leftovers ?? [])];
    for (const [text, term] of tr.individuals) {
      if (except.includes(text)) continue;
      const subst: Subst = new Map(t.ctx.subst);
      subst.set(t.list, { text, term });
      poolClaim(tr, t.ctx.reading, tr.claim(t.claim, { ...t.ctx, subst, out: [] }), replaceTerm(t.matched ?? t.claim, t.list, term), t.sign);
    }
  }
}

/**
 * R4b-16, R4e decision 2 (c): a universal hinge's member slots and member conditional, per member the log states of
 * its kind (`isa(M, K)` in the pool); a member known only through `widen` gets none. The hinge's template gets its own
 * conditional, so that a question over the whole kind is matched as a plain hinge is ({@link conditionalPairs}).
 */
export function everyHingeMembers(tr: Translator): void {
  for (const e of tr.everyHinges) {
    const except = excepted(tr, e.reading.id, e.list);
    const every = { kind: e.kind, except: [...new Set(except)].sort(), cond: { reading: e.condSite.id, claim: e.cond }, out: { reading: e.reading.id, claim: e.out } };
    tr.conditionals.set(e.template, { ...e.conditional, id: e.ctx.id, every });
    for (const [text, term] of tr.individuals) {
      if (!tr.terms.has(`isa(${text},${e.kind})`)) continue;
      if (except.includes(text)) continue;
      const id = `${e.ctx.id},${text}`;
      const cond = e.bound.reduce((claim, b) => replaceTerm(claim, b, term), e.cond);
      const out = replaceTerm(e.out, e.list, term);
      const condSubst: Subst = new Map(e.ctx.subst);
      e.bound.forEach((b) => condSubst.set(b, { text, term }));
      const outSubst: Subst = new Map(e.ctx.subst).set(e.list, { text, term });
      tr.slots.set(`c(${id})`, { reading: e.condSite.id, claim: cond });
      tr.slots.set(`o(${id})`, { reading: e.reading.id, claim: out });
      poolClaim(tr, e.condSite, tr.claim(cond, { ...e.ctx, reading: e.condSite, asserted: false, subst: condSubst, out: [] }), cond, 1);
      poolClaim(tr, e.reading, tr.claim(out, { ...e.ctx, asserted: false, subst: outSubst, out: [] }), out, 1);
      tr.conditionals.set(e.member.replace(/\bX\b/g, () => text), { ...e.conditional, id });
    }
  }
}

/**
 * The `fits` facts from match(): each slot against each pooled term both ways, each denied term, each conditional pair.
 * A group's slot (row 62) fits its own `grp` term and nothing else, both ways, since no claim says a group.
 */
export function fitLines(tr: Translator): string[] {
  const fits: string[] = [];
  const pool = [...tr.terms];
  for (const [slot, s] of tr.slots) {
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
  fits.push(...conditionalPairs(tr));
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

/**
 * R4e-2: `fits(B, A)` for each ordered pair of conditionals where A says at least B, matched by their slots, never by
 * their texts: the same name, or A an *iff*; the same outcome sign; *if* needs B's condition to say at least A's and
 * A's outcome at least B's (reversed for a denied outcome), *only if* the converse, *iff* both. *Unless*
 * (`if(neg(c(Id)), o(Id))`) pairs only with *unless*, its conditions matched the other way round. A universal's template
 * pairs only with a template over the same kind that leaves out the same members, never with a member's conditional.
 */
function conditionalPairs(tr: Translator): string[] {
  const out: string[] = [];
  const m = (a: TermSource | undefined, b: TermSource | undefined): boolean => !!a && !!b && !!match(a.claim, b.claim, sites(tr, a.reading, b.reading));
  const over = ({ every }: Conditional): string => (every ? JSON.stringify([every.kind, every.except]) : "");
  for (const [tb, b] of tr.conditionals) {
    for (const [ta, a] of tr.conditionals) {
      if (tb === ta || !(a.name === b.name || a.name === "iff") || a.negOut !== b.negOut || a.negCond !== b.negCond || a.may !== b.may || over(a) !== over(b)) continue;
      const [cA, cB] = [a, b].map((c) => c.every?.cond ?? tr.slots.get(`c(${c.id})`));
      const [oA, oB] = [a, b].map((c) => c.every?.out ?? tr.slots.get(`o(${c.id})`));
      const enough = (): boolean => (b.negCond ? m(cB, cA) : m(cA, cB)) && (b.negOut ? m(oA, oB) : m(oB, oA));
      const needs = (): boolean => (b.negCond ? m(cA, cB) : m(cB, cA)) && (b.negOut ? m(oB, oA) : m(oA, oB));
      if (!(b.name === "if" ? enough() : b.name === "onlyif" ? needs() : enough() && needs())) continue;
      out.push(`fits(${tb},${ta}).`);
      const set = tr.conditionalFits.get(tb) ?? new Set<string>();
      set.add(ta);
      tr.conditionalFits.set(tb, set);
    }
  }
  return out;
}
