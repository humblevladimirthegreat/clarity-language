/** Lists the words of a parse that the lexicon does not know, with no file access (the Node wrapper is `lexicon-check.ts`). */

import type { ClassifyTables } from "./classify.js";
import { parseWithTables } from "./parse-core.js";
import { type WordShapeHit, shapeMissApplies, wordShapeHit } from "../forms/word-shape-rows.js";
import { isParseRejection } from "./try-parse.js";

/** Words in a parse result that the lexicon does not know, with the compound reading the parser would offer. */
export type UnknownWord = {
  raw: string;
  /** `left+join+right` readings over published roots (display only); empty when the word splits nowhere. */
  maybeCompound: string[];
  /** The reservation row whose shape the word has (after-the-tables.md#words), when one does. */
  shape?: WordShapeHit;
};

/**
 * The parser accepts any well-formed root, so a parse that succeeds says nothing about whether the
 * lexicon has the word. Walk a parse result and list every word whose reading is `unknown`; an
 * unlisted compound stem shows up here with its possible split. Words the lexicon lists
 * (published roots, `lexicon-compounds.csv` stems, overlays) are not reported. An opaque or foreign
 * span is not Ageben, so it is skipped; a cite, mention, or aside is checked by its interior words.
 * Needs no file access, so the published parser bundle uses it too.
 */
export function unknownWordsWith(result: unknown, tables: ClassifyTables): UnknownWord[] {
  const found: UnknownWord[] = [];
  const seen = new Set<string>();
  const visit = (node: unknown): void => {
    if (Array.isArray(node)) {
      for (const item of node) visit(item);
      return;
    }
    if (!node || typeof node !== "object") return;
    const word = node as {
      raw?: unknown;
      reading?: unknown;
      ending?: unknown;
      rootGloss?: unknown;
      potentialCompounds?: { left: string; join: string; right: string }[];
      family?: { kind?: unknown; roots?: unknown; bracket?: unknown; payload?: unknown };
    };
    if (word.family?.kind === "foreign") return;
    if (word.family?.kind === "writingSpan") {
      const payload = word.family.payload;
      if (word.family.bracket === "<" || typeof payload !== "string") return;
      try {
        visit(parseWithTables(payload, tables));
      } catch (error) {
        if (!isParseRejection(error)) throw error;
        // A resume (`=`), an empty span, or a mentioned fragment is not a sentence to check.
      }
      return;
    }
    if (typeof word.raw === "string" && word.reading === "unknown" && !seen.has(word.raw)) {
      seen.add(word.raw);
      const shape = wordShapeHit(word.raw, { miss: shapeMissApplies(word) });
      found.push({
        raw: word.raw,
        maybeCompound: (word.potentialCompounds ?? []).map((c) => `${c.left}+${c.join}+${c.right}`),
        ...(shape && { shape }),
      });
    }
    // A word holds no other word.
    if (typeof word.raw === "string" && typeof word.reading === "string") return;
    for (const value of Object.values(node)) visit(value);
  };
  visit(result);
  return found;
}
