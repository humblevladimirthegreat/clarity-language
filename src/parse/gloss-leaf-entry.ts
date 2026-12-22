/**
 * Leaf entries: a leaf family file declares its family as an exported constant built by {@link leafEntry}, with the
 * order number that places it in `LEAF_FAMILIES`. `npm run realizer-tables -- --write` lists each one in
 * `gloss-leaf-tables.generated.ts`, and `gloss-leaf.ts` builds the ordered list with {@link tableOf}.
 *
 * This file imports nothing but types, so a family file that imports it closes no cycle with `gloss-leaf.ts`.
 */
import type { BuiltWord } from "../forms/built.js";
import type { GlossIndex } from "./gloss-inverse.js";
import type { LeafFamily } from "./gloss-leaf.js";

/** One tagged leaf family and its order: a leaf's candidates keep the families' order, and a `last` stops the later ones. */
export type LeafEntry = { readonly entry: "leaf"; readonly order: number; readonly family: LeafFamily };

/** An entry as the generated list holds it: with the file and constant that declare it, for a clash's message. */
export type SourcedLeaf = { readonly file: string; readonly name: string; readonly entry: LeafEntry };

/** A leaf family at its order number; a new family takes a free number between its neighbors. */
export function leafEntry(order: number, family: LeafFamily): LeafEntry {
  return { entry: "leaf", order, family };
}

/** A family from a candidate function of the core: its built words with the plural `x` put back. */
export function ofCore(candidates: (core: string, index: GlossIndex) => BuiltWord[]): LeafFamily {
  return ({ core, suffix, index }) => ({
    forms: candidates(core, index).map((form) => [...form, ...suffix]),
  });
}

/** Whether a module's export is a leaf entry (tables.test.ts collects them by this). */
export function isLeafEntry(value: unknown): value is LeafEntry {
  return typeof value === "object" && value !== null && (value as { entry?: unknown }).entry === "leaf" && typeof (value as { order?: unknown }).order === "number";
}

/** The leaf families in order from their generated list. Throws when two entries share an order, naming both files. */
export function tableOf(entries: readonly SourcedLeaf[]): readonly LeafFamily[] {
  const sorted = [...entries].sort((a, b) => a.entry.order - b.entry.order);
  for (let i = 1; i < sorted.length; i++) {
    const [first, second] = [sorted[i - 1]!, sorted[i]!];
    if (first.entry.order === second.entry.order) {
      throw new Error(`realizer tables: leaf order ${first.entry.order} is claimed by ${first.file} (${first.name}) and ${second.file} (${second.name})`);
    }
  }
  return sorted.map((sourced) => sourced.entry.family);
}
