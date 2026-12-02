/**
 * Relation words for the realizer (relations.md#likeness, of-relations.md, predication.md, locative-relations.md): a
 * relation's own word, `pos` and the reader's `values.gloss`, its degree words before it (`[w-very | h-like]`), and its
 * hosted phrase as the `bl-` landmark right after it (`[h-like | bl-Azozon]`, `[g-part-of | bl-Alazun]`). A likeness on
 * `/h/` is a claim detail, written right before the verb as the other hosted relations are (details-relation.ts); one on
 * `/ɡ/`, or any `/ɡ/` relation, is a term's adjective (`adjective` in terms.ts).
 */
import type { MeaningDetail, MeaningTerm } from "./meaning.js";
import { Unrealized } from "./gaps.js";
import { unit, type DetailContext, type PlacedDetails } from "./details.js";
import { detailEntry } from "./entries.js";

const noRule = (detail: string): Unrealized => new Unrealized("noRule", detail);

/** What writes a relation word's parts: a degree word, and a hosted phrase as a `bl-` landmark. */
export type RelationWriters = { degree: (detail: MeaningDetail) => string; landmark: (term: MeaningTerm) => string };

/**
 * A relation word under `pos` (`h`, `g`): its degree words and `pos-GLOSS` as one unit, then its landmark when it hosts
 * one (relations.md: "the `bl-` word right after it"); with no landmark, the word alone (`[z-Azozon | z-Alazun | z-and]
 * | h-like`, relations.md#likeness).
 */
export function relationWord(detail: MeaningDetail, pos: string, writers: RelationWriters): string {
  const gloss = detail.values.gloss;
  if (!gloss || detail.values.root) throw noRule(`${detail.key} that is not one relation word`);
  if (detail.content || detail.frames?.length) throw noRule(`${detail.key} with its own frame`);
  const degrees = (detail.details ?? []).map((d) => {
    if (d.key !== "slot:w" || d.details?.length) throw noRule(`${d.key} on ${detail.key}`);
    return writers.degree(d);
  });
  const word = unit([...degrees, `${pos}-${gloss}`]);
  return detail.hosted ? unit([word, writers.landmark(detail.hosted)]) : word;
}

/** The `likeness` detail realizer (details.ts): `h-like` and its landmark, before the verb (relations.md#likeness). */
export function likenessDetail(detail: MeaningDetail, out: PlacedDetails, context: DetailContext): boolean {
  if (detail.key !== "overlay:likeness:h") return false;
  out.before.push(relationWord(detail, "h", context));
  return true;
}

/** Likeness relations among the claim's details. */
export const LIKENESS_DETAILS = detailEntry(["likeness"], likenessDetail);
