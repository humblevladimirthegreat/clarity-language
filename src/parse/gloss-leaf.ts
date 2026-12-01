/**
 * Leaf candidates ([glosses.md § Round trip](../../docs/meta/glosses.md#round-trip)): the Ageben forms that may gloss
 * as one leaf of a morph gloss, from an ordered list of leaf families. A new spelling family is one file and one entry
 * in `LEAF_FAMILIES`.
 */
import { builtCandidates } from "./gloss-built.js";
import { abilityCandidates } from "./gloss-leaf-ability.js";
import type { GlossIndex } from "./gloss-inverse.js";
import { digitlessCandidates } from "./gloss-leaf-digitless.js";
import { fractionCandidates } from "./gloss-leaf-fraction.js";
import { holderCandidates } from "./gloss-leaf-holder.js";
import { indexedLeaf } from "./gloss-leaf-indexed.js";
import { lateralCandidates } from "./gloss-leaf-lateral.js";
import { greetingCandidates } from "./gloss-leaf-greeting.js";
import { nameLeaf } from "./gloss-leaf-name.js";
import { numberLabelCandidates } from "./gloss-leaf-number-label.js";
import { resumeLeaf } from "./gloss-leaf-resume.js";
import { sakeCandidates } from "./gloss-leaf-sake.js";
import { scaleCandidates } from "./gloss-leaf-scale.js";
import { tagLeaf } from "./gloss-leaf-tag.js";
import { compoundCandidates, numberCandidates } from "./gloss-numbers.js";

/** One leaf gloss: its text, its core (the text without a plural `-x`), the `x` to put back, and the index to spell from. */
export type Leaf = {
  text: string;
  core: string;
  plural: boolean;
  suffix: string;
  index: GlossIndex;
  named: boolean;
};

/** A family's forms for a leaf, whole (plural `x` on); `last` stops the families after it. */
export type LeafForms = { forms: string[]; last?: boolean };

/** One leaf family: the forms it spells a leaf as, none when the leaf is not of its kind. */
export type LeafFamily = (leaf: Leaf) => LeafForms;

/** A family from a candidate function of the core: its forms with the plural `x` put back. */
const ofCore =
  (candidates: (core: string, index: GlossIndex) => string[]): LeafFamily =>
  ({ core, suffix, index }) => ({
    forms: candidates(core, index).map((form) => form + suffix),
  });

/** The leaf families, in the order they are tried; a leaf's candidates keep this order. */
export const LEAF_FAMILIES: readonly LeafFamily[] = [
  // A resume first, so a plain **-r** comes before a doc line's pinned **-rl** of the same gloss (`d-←dog-x` → `dodozerx`).
  resumeLeaf,
  indexedLeaf,
  tagLeaf,
  ofCore(numberCandidates),
  ofCore(numberLabelCandidates),
  ofCore(scaleCandidates),
  ofCore(digitlessCandidates),
  ofCore(fractionCandidates),
  ofCore(compoundCandidates),
  ofCore(builtCandidates),
  ofCore(holderCandidates),
  ofCore(sakeCandidates),
  ofCore(abilityCandidates),
  ofCore(lateralCandidates),
  nameLeaf,
  ofCore(greetingCandidates),
];

/** Every form a leaf gloss may spell as, each family's in list order, without repeats. */
export function leafCandidates(text: string, index: GlossIndex, named: boolean): string[] {
  const plural = /[^-]-x$/.test(text);
  const core = plural ? text.slice(0, -2) : text;
  const leaf: Leaf = {
    text,
    core,
    plural,
    suffix: plural ? "x" : "",
    index,
    named,
  };
  const out = new Set<string>();
  for (const family of LEAF_FAMILIES) {
    const { forms, last } = family(leaf);
    for (const form of forms) out.add(form);
    if (last) break;
  }
  return [...out];
}
