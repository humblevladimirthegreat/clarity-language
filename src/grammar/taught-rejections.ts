// Where each rejection is taught, for the Fix it rule (translation-exercises.md#item-types): a rejection is taught on
// each page that a row carrying it (its `rejection`, else its `id`) cites or names in `messageAt`, and on each page a
// row cites whose reject witness names it. A word rule's id is a key too, since a failed word names the reservation
// row its shape matches. Pure: the rows come in as files.
import { citesOf } from "./expand.js";
import { carriedRejection } from "./registry.js";
import type { ConstructionRow, GrammarFile, WordRule } from "./types.js";

const pageOf = (anchor: string): string => anchor.split("#")[0]!;

/** Each rejection id (and each word rule's id) → the pages whose rows teach it. */
export function rejectionPages(files: readonly GrammarFile[]): Map<string, Set<string>> {
  const out = new Map<string, Set<string>>();
  const add = (id: string, pages: readonly string[]) => {
    const set = out.get(id) ?? new Set<string>();
    for (const page of pages) set.add(page);
    out.set(id, set);
  };
  const rows: (WordRule | ConstructionRow)[] = files.flatMap((f) => [...(f.wordRules ?? []), ...(f.constructions ?? [])]);
  for (const row of rows) {
    const pages = [...citesOf(row.cite).map((c) => c.anchor), ...(row.messageAt ? [row.messageAt] : [])].map(pageOf);
    add(row.id, pages);
    add(carriedRejection(row), pages);
    for (const witness of row.reject) if (typeof witness !== "string") add(witness.rejection, pages);
  }
  return out;
}

/**
 * Whether a rejection is taught on `page` or a page before it in `order` (reading order): by a row ({@link rejectionPages})
 * or by the section its entry names (`anchor`). A page off the order counts only for itself.
 */
export function taughtBy(pages: ReadonlyMap<string, ReadonlySet<string>>, order: readonly string[], page: string): (id: string, anchor: string | undefined) => boolean {
  const at = order.indexOf(page);
  return (id, anchor) => {
    const teaching = [...(pages.get(id) ?? []), ...(anchor ? [pageOf(anchor)] : [])];
    return teaching.some((p) => p === page || (at >= 0 && order.indexOf(p) >= 0 && order.indexOf(p) < at));
  };
}
