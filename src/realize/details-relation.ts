/**
 * Hosted relations for the realizer (relations.md, locative-relations.md, of-relations.md, join-relations.md): a
 * relation's `/h/` word from its `values.gloss`, with its hosted phrase as the `bl-` landmark right after it, written
 * right before the verb.
 */
import type { MeaningDetail } from "./meaning.js";
import { Unrealized } from "./gaps.js";
import { ROLE } from "../grammar/jobs.generated.js";
import { detailsAt, hostedOf, unit, type DetailContext, type PlacedDetails } from "./details.js";
import { detailEntry } from "./entries.js";
import { isHingeResume, resumedGloss } from "./details-hinge.js";
import { joinRelationGloss } from "../interpret/read.js";
import { frontLeaf } from "../forms/leaf-front.js";
import { builtLeaf } from "./built.js";

const noRule = (detail: string): Unrealized => new Unrealized("noRule", detail);

/** A hosted relation (relations.md, locative-relations.md, of-relations.md, join-relations.md): its `/h/` word. */
export const isRelation = (detail: MeaningDetail): boolean =>
  detail.key === "lexReading:joinRelation" || (detail.key.startsWith("overlay:") && detail.key.endsWith(`:${ROLE.adverb}`) && (detail.kind === "place" || detail.kind === "relation"));

/**
 * The `relation` detail realizer (details.ts), and the locative half of the `place` one (details-place.ts): `h-GLOSS`
 * and its landmark, where its row places it, before the verb (a join-relation by `token.joinRelationH`, any other by
 * `sentence.unit.adverbCoord`). A relation on `/g/` has no rule here, nor has a genitive (`hookJob:genitive`), which its noun
 * writes (terms.ts).
 */
export function relationDetail(detail: MeaningDetail, out: PlacedDetails, context: DetailContext): boolean {
  if (!isRelation(detail)) return false;
  const place = detailsAt(out, detail.key === "lexReading:joinRelation" ? "token.joinRelationH" : "sentence.unit.adverbCoord");
  // A join-relation carries its job; its `/h/` word is the gloss its overlay row gives the job on `/h/`.
  const gloss = detail.values["job"] ? joinRelationGloss(detail.values["job"], ROLE.adverb) : detail.values["gloss"];
  if (!gloss) throw noRule(`${detail.key} with no gloss`);
  if (detail.details?.length) throw noRule(`${detail.key} with its own detail`);
  // A label reach on the word is written back after its gloss (`h-in-exchange-for-th-episode`, label-seams.md#reach-vowels).
  const word = detail.values["built"] ? builtLeaf(detail.values, ROLE.adverb, gloss) : frontLeaf(ROLE.adverb, resumedGloss(detail, gloss));
  // A join-relation with no `/b/` word leaves the extra thing unstated (join-relations.md: `zazozon han vowurol.`):
  // its `/h/` word alone. So does a resume, which has its noun again
  // (resume-sense.md#how-english-approximates-r), and a hosted relation after a joined subject, whose model is the other members
  // (relations.md#likeness: "Every hosted relation except a hinge follows this rule."; the reader's role `distribute`).
  if (isHingeResume(detail) || ((detail.key === "lexReading:joinRelation" || detail.values["role"] === "distribute") && !detail.hosted && !detail.content && !detail.frames?.length)) {
    place.push(word);
    return true;
  }
  place.push(unit([word, context.landmark(hostedOf(detail))]));
  return true;
}

/** Hosted relations among the claim's details. */
export const RELATION_DETAILS = detailEntry(["relation"], relationDetail);
