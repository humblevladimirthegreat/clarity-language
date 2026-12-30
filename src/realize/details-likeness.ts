/**
 * Relation words for the realizer (relations.md#likeness, of-relations.md, predication.md, locative-relations.md): a
 * relation's own word, `pos` and the reader's `values.gloss`, its degree words before it (`[w-very | h-like]`), and its
 * hosted phrase as the `bl-` landmark right after it (`[h-like | bl-Azozon]`, `[g-part-of | bl-Alazun]`). A likeness on
 * `/h/` is a claim detail, written right before the verb as the other hosted relations are (details-relation.ts); one on
 * `/ɡ/`, or any `/ɡ/` relation, is a term's adjective (`adjective` in terms.ts).
 */
import type { MeaningDetail, MeaningTerm } from "./meaning.js";
import { Unrealized } from "./gaps.js";
import { detailsAt, unit, type DetailContext, type PlacedDetails } from "./details.js";
import { detailEntry } from "./entries.js";
import { isSameRole, rangeDetail } from "./details-range.js";
import { isHingeResume, resumedGloss } from "./details-hinge.js";
import { ROLE } from "../grammar/jobs.generated.js";
import { frontLeaf, type LeafFront } from "../forms/leaf-front.js";
import { builtLeaf } from "./built.js";

const noRule = (detail: string): Unrealized => new Unrealized("noRule", detail);

/** What writes a relation word's parts: a degree word, and a hosted phrase as a `bl-` landmark. */
export type RelationWriters = { degree: (detail: MeaningDetail) => string; landmark: (term: MeaningTerm) => string };

/**
 * A relation word under `pos` (`h`, `g`): its degree words and `pos-GLOSS` as one unit, then its landmark when it hosts
 * one (relations.md: "the `bl-` word right after it"); with no landmark, the word alone (`[z-Azozon | z-Alazun | z-and]
 * | h-like`, relations.md#likeness). A resumed one (`h-←like`) has its noun again with no word for it.
 */
export function relationWord(detail: MeaningDetail, pos: LeafFront, writers: RelationWriters): string {
  const gloss = detail.values["gloss"];
  if (!gloss || detail.values["root"]) throw noRule(`${detail.key} that is not one relation word`);
  if (detail.content || detail.frames?.some((frame) => !isOwnHinge(frame, detail))) throw noRule(`${detail.key} with its own frame`);
  const degrees = (detail.details ?? []).map((d) => {
    if (d.key !== "slot:nextDescriber" || d.details?.length) throw noRule(`${d.key} on ${detail.key}`);
    return writers.degree(d);
  });
  // A collective `-x` on the relation word (`gorelx`, collectives.md#adjectives-g) is written back after its gloss.
  const word = unit([...degrees, detail.values["built"] ? builtLeaf(detail.values, pos, gloss) : frontLeaf(pos, `${resumedGloss(detail, gloss)}${detail.values["plural"] ? "-x" : ""}`)]);
  return detail.hosted && !isHingeResume(detail) ? unit([word, writers.landmark(detail.hosted)]) : word;
}

/**
 * The hinge frame a `/ɡ/` condition word brings with it (say-reasons.md: `hual zerulal gohem blugalal`, `[z-rain | [g-if |
 * bl-cloud]]`): the word's own key and values, nothing more, which reading the word makes again.
 */
function isOwnHinge(frame: NonNullable<MeaningDetail["frames"]>[number], detail: MeaningDetail): boolean {
  if (frame.family !== "hinge" || frame.key !== detail.key || frame.hosted || frame.party || frame.content || frame.inner?.length || frame.details?.length) return false;
  const own = Object.entries(frame.values);
  return own.length === Object.keys(detail.values).length && own.every(([k, v]) => detail.values[k] === v);
}

/**
 * The `likeness` detail realizer (details.ts): `h-like` and its landmark, where its row (`overlay.likeClosed.adverb`) places it,
 * before the verb (relations.md#likeness). The same-role word `ewem` is written between its two phrases, as an
 * in-clause hook is (same-role-words.md#same-role-like). A likeness whose model is an event (`hewem blarl`) goes after
 * the outcome with the hinges instead: relations.md#likeness, "Keep the pair last, as with *because*."
 */
export function likenessDetail(detail: MeaningDetail, out: PlacedDetails, context: DetailContext): boolean {
  if (isSameRole(detail)) return rangeDetail(detail, out, context);
  if (detail.key !== "overlay:likeness:adverb") return false;
  const word = relationWord(detail, ROLE.adverb, context);
  (detail.hosted?.kind === "clause" ? out.hinges : detailsAt(out, "overlay.likeClosed.adverb")).push(word);
  return true;
}

/** Likeness relations among the claim's details. */
export const LIKENESS_DETAILS = detailEntry(["likeness"], likenessDetail);
