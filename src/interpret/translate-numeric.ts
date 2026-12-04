/**
 * Row 60, a numeric prefix on a kind (numeric-derivation.md#numeric-derivation, docs/meta/solver.md): a word built
 * `NUM x ROOT` is written as `px(B, K)` wherever its root's kind `K` would be (`d(K)`, `isa(X, K)`, a detail's kind, a
 * verb's `act(px(B, K), ..)`), so a prefixed kind is never its root. `B` is the body's value term, as the value writer
 * gives it (`v(3)`, `rk(1)`, `inf`), `w("<shorthand>")` for a body with no value, and `ap(B)` for the `mx` seam. A body
 * that keeps the kind (`keepsKind`, numeric-kind.ts) adds `head(px(B, K), K).`, so `isa(X, K)` follows under
 * `switch(widen)` and never without it.
 *
 * The prefix lives in a term's or a detail's values (`built: "numeric"`), not in a part of its own, so there is nothing
 * for `tr.use()` to mark.
 */
import type { LexWord } from "../parse/types.js";
import { isNumericPrefix, keepsKind, type NumericValues } from "./numeric-kind.js";
import { name, stemTerm, str } from "./translate-helpers.js";
import type { Translator } from "./translate.js";
import type { Detail } from "./types.js";

/** The `head(px(B, K), K).` facts each translator wrote, in the order first written. */
const heads = new WeakMap<Translator, Set<string>>();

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
  const kind = name(root);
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

/** A thing term's kind: `px(B, K)` with a numeric prefix, else its root. */
export function thingKind(tr: Translator, t: { head: LexWord; root: string; values?: NumericValues }): string {
  return prefixedKind(tr, t.head, t.values, t.root);
}

/** The kind of a detail built with a numeric prefix, `px(B, K)` in its `dt(Key, ..)`; undefined for any other detail. */
export function detailKind(tr: Translator, detail: Detail): string | undefined {
  const word = detail.words[0];
  const root = detail.values.root;
  if (detail.words.length !== 1 || !word || !root || !isNumericPrefix(detail.values)) return undefined;
  return prefixedKind(tr, word, detail.values, root);
}

/** The `head(px(B, K), K).` facts for the bodies that keep the kind. */
export function prefixHeads(tr: Translator): string[] {
  return [...(heads.get(tr) ?? [])];
}
