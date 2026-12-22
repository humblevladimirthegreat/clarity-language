/** Leaf family: the forms the gloss index holds for a leaf ([glosses.md § Round trip](../../docs/meta/glosses.md#round-trip)). */
import { type BuiltWord } from "../forms/built.js";
import type { Leaf, LeafForms } from "./gloss-leaf.js";
import { leafEntry } from "./gloss-leaf-entry.js";

/** The indexed forms of the leaf (its `.named` forms first inside a NAME bracket). */
export function indexedLeaf({ text, core, suffix, plural, index, named }: Leaf): LeafForms {
  const forms: BuiltWord[] = [];
  if (named) for (const form of index.forms.get(`${core}.named`) ?? []) forms.push([...form, ...suffix]);
  for (const form of index.forms.get(core) ?? []) forms.push([...form, ...suffix]);
  // A form indexed with its -x already on (a holder from a doc line, `thevemebezalx`).
  if (plural) for (const form of index.forms.get(text) ?? []) forms.push(form);
  return { forms };
}

/** The family's leaf entry: tried at order 20 among the leaf families (gloss-leaf.ts). */
export const INDEXED_LEAVES = leafEntry(20, indexedLeaf);
