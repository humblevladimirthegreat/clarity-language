/**
 * A word the solver reads as another construction that says the same claim. The pages set the two apart (`gramowal` is
 * *absolutely no*, stronger than a plain zero), so they are not one sentence for equal (interpreter.md#equal-readings), and
 * only what a log is read for takes them so (the rewrite its readers pass to `normalize`, normalize.ts).
 *
 * **A count of zero.** `zogozelx gramol` (*zero cats*) and `zogozelx gramowal` (*absolutely no cats*,
 * special-values.md#zero-exponent) deny the claim of every cat, as `zul gogozel` does
 * (universals-domains.md#universals-domains-generics). Read as a count, they would bring the cats in. Where *no cat* has no
 * place (a count of zero inside a list), the word stays as it was read, and {@link unsolved} has the translator leave the
 * sentence out rather than claim it.
 */
import { ENDING, ROLE, SERIES } from "../grammar/jobs.generated.js";
import type { LexWord } from "../parse/types.js";
import { rowOf } from "./classes.js";
import { claimTerms } from "./translate-helpers.js";
import type { Claim, Detail, Frame, Reading, Term } from "./types.js";
import { detailNumber, numberRange, wordStem, wordValue } from "./value.js";

type Thing = Extract<Term, { kind: "thing" }>;

/** Whether a count is exactly none: a plain zero, one measured to a place (`g+0e-1`), or an absolute or a sterile one (`g+0e`, `g+0e-`). */
function countsNone(detail: Detail): boolean {
  const word = detailNumber(detail);
  if (!word || word.ending !== ENDING.concrete || detail.hosted || numberRange(detail)) return false;
  const stem = wordStem(word);
  if (stem?.marker === "+" && !stem.groups.length) return stem.digitlessExp === "0e" || stem.digitlessExp === "0e-";
  const value = wordValue(word);
  return value?.kind === "scalar" && !value.percent && value.value === 0;
}

const noneOf = (t: Term): Detail | undefined => (t.kind === "thing" && !t.named ? t.details.find(countsNone) : undefined);

/** *No K* (`zul gogozel`), in place of a kind with a count of zero. */
function noKind(thing: Thing, count: Detail): Extract<Term, { kind: "list" }> {
  const { plural: _plural, ...head } = thing.head;
  const word: LexWord = { ...head, pos: ROLE.adjective };
  const kind: Detail = { kind: "adjective", construction: "slot:adj", key: "slot:adj", anchor: rowOf("slot:adj").anchor, words: [word], values: { ending: thing.head.ending!, root: thing.root, role: "kind" } };
  const shared = [kind, ...thing.details.filter((d) => d !== count).map((d): Detail => (d.key === "slot:adj" ? { ...d, values: { ...d.values, role: "kind" } } : d))];
  const values = { series: SERIES.not, ending: ENDING.concrete };
  return { kind: "list", join: count.words[0]!, members: [], shared: [], values, parts: [{ members: [], join: count.words[0]!, shared, values }], sharedDetails: shared };
}

/** Rewrites each kind a claim's role brings in with a count of zero as *no K*, with the frame that brings it in. */
function zeroCounts(reading: Reading): void {
  const { roles } = reading.claim;
  for (const role of ["subject", "object", "extraNoun"] as const) {
    const term = roles[role];
    const count = term && noneOf(term);
    if (term?.kind !== "thing" || !count || term.head.family.kind !== "content" || term.head.family.roots.length !== 1) continue;
    const frame = reading.frames.find((f) => f.key === "slot:newMember" && f.hosted === term);
    if (!frame) continue;
    const list = noKind(term, count);
    const words = count.words;
    const values = { series: SERIES.not, ending: ENDING.concrete };
    roles[role] = list;
    const none: Frame = { family: "binder", construction: "join.not", key: "joinSeries:not:kind", anchor: rowOf("joinSeries:not:kind").anchor, words: frame.words, values, hosted: list, inner: [{ family: "polarity", construction: "join.not", key: "joinSeries:not", anchor: rowOf("joinSeries:not").anchor, words, values }] };
    Object.assign(frame, none);
  }
}

/** Rewrites a reading of the normal pass's own making in place, as this file's head says. */
export function solverForm(reading: Reading): void {
  zeroCounts(reading);
}

/** The detail of a claim that {@link solverForm} found no other construction for, and that the claim must not be said without. */
export const unsolved = (claim: Claim): Detail | undefined => claimTerms(claim).map(noneOf).find((d) => !!d);
