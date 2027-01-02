/**
 * The kind a word is written as: its root, in the sense its ending picks (sense.ts), and how it is built.
 *
 * Row 60, a numeric prefix on a kind (numeric-derivation.md#numeric-derivation): a word built
 * `NUM x ROOT` is written as `px(B, K)` wherever its root's kind `K` would be (`d(K)`, `isa(X, K)`, a detail's kind, a
 * verb's `act(px(B, K), ..)`), so a prefixed kind is never its root. `B` is the body's value term, as the value writer
 * gives it (`v(3)`, `rk(1)`, `inf`), `w("<shorthand>")` for a body with no value, and `ap(B)` for the `mx` seam. A body
 * that keeps the kind (`keepsKind`, numeric-kind.ts) adds `head(px(B, K), K).`, so `isa(X, K)` follows under
 * `switch(widen)` and never without it.
 *
 * Row 101, a word built another way (built-kind.ts): a label's reach is `rc(V, K)`, a role word `rw(P, V, K)`, a hook
 * prefix or a side's anchor `bw(.., K)`.
 *
 * How a word is built lives in a term's or a detail's values (`built: "numeric"`), not in a part of its own, so there
 * is nothing for `tr.use()` to mark.
 */
import { memberText } from "../forms/set-jobs.js";
import type { FormVowelSeriesJob } from "../grammar/sets.generated.js";
import type { LexWord, Pos } from "../parse/types.js";
import { BUILT_PARTS, type BuiltValues, labelReach, roleAbility } from "./built-kind.js";
import { isNumericPrefix, keepsKind, type NumericValues } from "./numeric-kind.js";
import { sensedRoot } from "./sense.js";
import { ENDING, SERIES } from "../grammar/jobs.generated.js";
import { collective, throughAntecedent } from "./steps.js";
import { pool as poolClaim } from "./translate-conditions.js";
import { claimTerms, detailRange, name, replaceTerm, stemTerm, str } from "./translate-helpers.js";
import type { Translator, UniversalTemplate } from "./translate.js";
import type { Detail, Term } from "./types.js";
import { detailNumber, inRange, isPlural, wordValue } from "./value.js";

/** The `head(px(B, K), K).` facts each translator wrote, in the order first written. */
const heads = new WeakMap<Translator, Set<string>>();

/** A root of `word` as the program names it: the root, or `R_m` for its abstract sense (`sensedRoot`). */
export const rootName = (word: LexWord, root: string): string => name(sensedRoot(word, root));

/** Keeps a thing's kind for the program's `head` facts, under its root's name. */
export const noteKind = (tr: Translator, t: Extract<Term, { kind: "thing" }>): void => void tr.kinds.set(rootName(t.head, t.root), t);

/** The body term `B` of a word built with a numeric prefix, or undefined when its values name no numeric prefix. */
export function prefixBody(word: LexWord, values: NumericValues | undefined): string | undefined {
  if (!isNumericPrefix(values)) return undefined;
  const stem = word.family.kind === "x" ? word.family.numberStem : undefined;
  const shorthand = values!.number ?? word.raw;
  const body = stem ? stemTerm(stem, shorthand) : `w(${str(shorthand)})`;
  return values!.approx === "mx" ? `ap(${body})` : body;
}

/**
 * The kind a word of root `root` is written as: `px(B, K)` when its values name a numeric prefix, else `K` itself. A
 * body that keeps the kind records its `head` fact on the translator.
 */
export function prefixedKind(tr: Translator, word: LexWord, values: NumericValues | undefined, root: string): string {
  const kind = rootName(word, root);
  const body = prefixBody(word, values);
  if (body === undefined) return kind;
  const text = `px(${body},${kind})`;
  if (keepsKind(values)) {
    let set = heads.get(tr);
    if (!set) heads.set(tr, (set = new Set()));
    set.add(`head(${text},${kind}).`);
  }
  return text;
}

const vowel = (job: string): string => name(memberText("form.vowelSeries", job as FormVowelSeriesJob));

/** Row 101: the kind of a word built on `kind` with a reach, a part, a hook or an anchor; undefined for any other word. */
function partsKind(word: LexWord, values: BuiltValues, kind: string): string | undefined {
  const reach = labelReach(values);
  if (reach) return `rc(${vowel(reach)},${kind})`;
  if (values?.["built"] === "role") {
    const ability = roleAbility(values, word.pos);
    return `rw(${[memberText("form.roleLetter", values["part"] as Pos), vowel(values["reach"]!), ...(ability ? [`able(${vowel(ability)})`] : []), kind].join(",")})`;
  }
  const parts = BUILT_PARTS.filter((k) => values?.[k]).map((k) => str(values![k]!));
  return parts.length ? `bw(${[...parts, kind].join(",")})` : undefined;
}

/** The kind a word of root `root` is written as: by its parts (row 101), by its numeric prefix (row 60), or its root. */
export function builtKind(tr: Translator, word: LexWord, values: BuiltValues, root: string): string {
  return partsKind(word, values, rootName(word, root)) ?? prefixedKind(tr, word, values, root);
}

/** A thing term's kind: how its word is built, else its root. */
export function thingKind(tr: Translator, t: { head: LexWord; root: string; values?: Record<string, string> }): string {
  return builtKind(tr, t.head, t.values, t.root);
}

/** The kind of a detail built with a numeric prefix, `px(B, K)` in its `dt(Key, ..)`; undefined for any other detail. */
export function detailKind(tr: Translator, detail: Detail): string | undefined {
  const word = detail.words[0];
  const root = detail.values["root"];
  if (detail.words.length !== 1 || !word || !root || !isNumericPrefix(detail.values)) return undefined;
  return prefixedKind(tr, word, detail.values, root);
}

/** The `head(px(B, K), K).` facts for the bodies that keep the kind. */
export function prefixHeads(tr: Translator): string[] {
  return [...(heads.get(tr) ?? [])];
}

/** Whether a thing's count is more than `most`: its number, or each number its range takes in. */
function countsOver(t: Term, most: number): boolean {
  if (t.kind !== "thing") return false;
  return t.details.some((d) => {
    const range = detailRange(d);
    if (range) return Array.from({ length: most + 1 }, (_, n) => n).every((n) => inRange({ kind: "scalar", value: n }, range.range) === false);
    const number = detailNumber(d);
    const value = number && wordValue(number);
    return value?.kind === "scalar" && !value.percent && value.value > most;
  });
}

/** Whether a thing that is no more than `most` is as many: by its number, or, where there is one at most, with none said. */
const countsAll = (t: Term, most: number): boolean =>
  countsOver(t, most - 1) || (most === 1 && t.kind === "thing" && !isPlural(t) && !t.details.some((d) => detailRange(d) || detailNumber(d)));

/**
 * The set `of` is the members of the closed list of `t`, so what the log claims of it, it claims of each of them, but an
 * act done together (`-x`), which is the set's: `holds(C[M]) :- holds(C[G]), holds(T[G]), on(Id).`, T the list's claim.
 * A list of who does an act is of people, so a set of anything else (*two dogs walk*) gives them no more than the act.
 */
function sameSet(tr: Translator, t: UniversalTemplate, of: { text: string; term: Term; claim: string }): void {
  const { list } = t;
  if (list.kind !== "list") return;
  const people = of.claim.startsWith("isa(") || (of.term.kind === "thing" && tr.options.lexicon?.published.get(of.term.root)?.kind === "person");
  const out: string[] = [];
  const one = { atom: `holds(${tr.w(t.ctx, of.claim)})`, premise: tr.w(t.ctx, of.claim) };
  for (const [text, { reading, claim }] of [...tr.terms]) {
    const own = text === of.claim;
    const named = claimTerms(claim, false).filter((u) => throughAntecedent(u) === of.term);
    if (!named.length || collective(claim) || /\bjoint\b/.test(text) || (own ? list.values["series"] === SERIES.and : t.ctx.wrap || !people)) continue;
    list.members.forEach((m, i) => {
      const said = text.split(of.text).join(t.leftovers![i]!);
      tr.rule({ ...t.ctx, out }, tr.w(t.ctx, said), own ? [one] : [{ atom: `holds(${text})`, premise: text }, one]);
      poolClaim(tr, tr.byId.get(reading)!, said, named.reduce((c, u) => replaceTerm(c, u, m), claim), 1);
    });
  }
  tr.lines.push(...out);
}

/**
 * A set of more than a closed list lets in, shut out (joins.md#join-endings): *just Azozon walks* and *two police walk*
 * clash, whoever the police are, and *exactly one of Azozon and Alazun, and nobody else* lets in one. A list with a word
 * for a group in it (`-x`) names no number of people. A set of as many as the list names is all of them, unless the list
 * is of just one of its items: *Azozon and/or Alazun walks, and nobody else* and *two police walk* say that both walk
 * and that both are police.
 */
export function shutOutCounts(tr: Translator): void {
  for (const t of tr.templates) {
    const { list } = t;
    if (!t.named || t.sign > 0 || list.kind !== "list" || list.values["ending"] !== ENDING.concrete) continue;
    if (list.members.some((m) => m.kind !== "thing" || isPlural(m))) continue;
    const pick = list.values["series"] === SERIES.orExactlyOne;
    const most = pick ? 1 : new Set(t.leftovers).size;
    for (const [text, term] of [...tr.individuals]) {
      const over = countsOver(term, most);
      if (!text.startsWith("nm(") || !(over || (!pick && countsAll(term, most)))) continue;
      const out: string[] = [];
      const claim = tr.claim(t.claim, { ...t.ctx, subst: new Map(t.ctx.subst).set(list, { text, term }), asserted: false });
      if (!over) {
        sameSet(tr, t, { text, term, claim });
        continue;
      }
      tr.rule({ ...t.ctx, out }, tr.w(t.ctx, `neg(${claim})`), []);
      poolClaim(tr, t.ctx.reading, claim, replaceTerm(t.matched ?? t.claim, list, term), -1);
      tr.lines.push(...out);
    }
  }
}
