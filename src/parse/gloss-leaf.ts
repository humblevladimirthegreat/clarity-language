/**
 * Leaf candidates ([glosses.md § Round trip](../../docs/meta/glosses.md#round-trip)): the Ageben forms that may gloss
 * as one leaf of a morph gloss, from an ordered list of leaf families. A new spelling family is one file that exports
 * its `leafEntry` (gloss-leaf-entry.ts) at a free order number between its neighbors.
 */
import { builtText, PLURAL, type BuiltWord } from "../forms/built.js";
import { movedResumes, spellBuilt } from "../forms/code-respell.js";
import type { GlossIndex } from "./gloss-inverse.js";
import { tableOf } from "./gloss-leaf-entry.js";
import { LEAF_ENTRIES } from "./gloss-leaf-tables.generated.js";

/** One leaf gloss: its text, its core (the text without a plural `-x`), the plural part to put back, and the index to build from. */
export type Leaf = {
  text: string;
  core: string;
  plural: boolean;
  suffix: BuiltWord;
  index: GlossIndex;
  named: boolean;
};

/** A family's built words for a leaf, whole (plural `x` on); `last` stops the families after it. */
export type LeafForms = { forms: readonly BuiltWord[]; last?: boolean };

/** One leaf family: the forms it spells a leaf as, none when the leaf is not of its kind. */
export type LeafFamily = (leaf: Leaf) => LeafForms;

let leafTable: readonly LeafFamily[] | undefined;

/**
 * The leaf families, in the order they are tried; a leaf's candidates keep this order. Each family file exports a
 * `leafEntry` with its order number (gloss-leaf-entry.ts), listed by `npm run realizer-tables -- --write`. Built on
 * first use, since a family file loaded first reaches this file before its own entry is set.
 */
export function leafFamilies(): readonly LeafFamily[] {
  return (leafTable ??= tableOf(LEAF_ENTRIES));
}

/**
 * Every form a leaf gloss may spell as, each family's in list order, without repeats, as the index's tables spell it:
 * each family builds its words as sequences of codes ({@link codeCandidates}), and the word step writes each once
 * (`spellBuilt`, code-respell.ts).
 */
export function leafCandidates(text: string, index: GlossIndex, named: boolean): string[] {
  return [...new Set(codeCandidates(text, index, named).flatMap((form) => [spellBuilt(form, index.tables), ...movedResumes(form, index.tables)]))];
}

/**
 * Every built word a leaf gloss may name (built.ts), each family's in list order, no two spelled alike in codes: what a family that builds a word round another leaf's forms reads (a holder, a lateral's anchor).
 */
export function codeCandidates(text: string, index: GlossIndex, named: boolean): BuiltWord[] {
  const plural = /[^-]-x$/.test(text);
  const core = plural ? text.slice(0, -2) : text;
  const leaf: Leaf = {
    text,
    core,
    plural,
    suffix: plural ? [PLURAL] : [],
    index,
    named,
  };
  const out = new Map<string, BuiltWord>();
  for (const family of leafFamilies()) {
    const { forms, last } = family(leaf);
    for (const form of forms) if (!out.has(builtText(form))) out.set(builtText(form), form);
    if (last) break;
  }
  return [...out.values()];
}
