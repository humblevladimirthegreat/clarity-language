/**
 * Hosted relations for the realizer (relations.md, locative-relations.md, of-relations.md, join-relations.md): a
 * relation's `/h/` word from its `values.gloss`, with its hosted phrase as the `bl-` landmark right after it, written
 * right before the verb.
 */
import { viewEndingCode } from "./words.js";
import type { MeaningDetail } from "./meaning.js";
import { Unrealized } from "./gaps.js";
import { ROLE } from "../parse/role-jobs.js";
import { detailsAt, extraNoun, hostedOf, unit, type DetailContext, type PlacedDetails } from "./details.js";
import { hookCodeKeyed } from "../parse/word-codes.js";
import { detailEntry } from "./entries.js";
import { joinRelationGloss } from "../interpret/read.js";
import { frontLeaf } from "../parse/leaf-front.js";

const noRule = (detail: string): Unrealized => new Unrealized("noRule", detail);

/** A hosted relation (relations.md, locative-relations.md, of-relations.md, join-relations.md): its `/h/` word. */
export const isRelation = (detail: MeaningDetail): boolean =>
  detail.key === "lexReading:joinRelation" || (detail.key.startsWith("overlay:") && detail.key.endsWith(`:${ROLE.adverb}`) && (detail.kind === "place" || detail.kind === "relation"));

/**
 * The `relation` detail realizer (details.ts), and the locative half of the `place` one (details-place.ts): `h-GLOSS`
 * and its landmark, where its row places it, before the verb (a join-relation by `token.joinRelationH`, any other by
 * `sentence.unit.hCoord`). A relation on `/g/` has no rule here, nor has a genitive (`hookJob:genitive`), which its noun
 * writes (terms.ts), but for a reply of `om` + `bl-` alone, which `saidPart` (replies.ts) moves to the claim.
 */
export function relationDetail(detail: MeaningDetail, out: PlacedDetails, context: DetailContext): boolean {
  if (detail.key === "hookJob:genitive") return replyGenitive(detail, out, context);
  if (!isRelation(detail)) return false;
  const place = detailsAt(out, detail.key === "lexReading:joinRelation" ? "token.joinRelationH" : "sentence.unit.hCoord");
  // A join-relation carries its job; its `/h/` word is the gloss its overlay row gives the job on `/h/`.
  const gloss = detail.values["job"] ? joinRelationGloss(detail.values["job"], ROLE.adverb) : detail.values["gloss"];
  if (!gloss) throw noRule(`${detail.key} with no gloss`);
  if (detail.details?.length) throw noRule(`${detail.key} with its own detail`);
  // A join-relation with no `/b/` word leaves the extra thing unstated (join-relations.md: `zazozon han vowurol.`):
  // its `/h/` word alone. So does a hosted relation after a joined subject, whose model is the other members
  // (relations.md#likeness: "Every hosted relation follows this rule."; the reader's role `distribute`).
  if ((detail.key === "lexReading:joinRelation" || detail.values["role"] === "distribute") && !detail.hosted && !detail.content && !detail.frames?.length) {
    place.push(frontLeaf(ROLE.adverb, gloss));
    return true;
  }
  place.push(unit([frontLeaf(ROLE.adverb, gloss), context.landmark(hostedOf(detail))]));
  return true;
}

/**
 * A reply of `om` + `bl-` alone (fill-ask-jobs.md#short-replies: `zodozel om blalazun veruvol. om blazozon.`), the
 * noun on its left carried from the sentence before: the hook's label by series and ending and its `bl-` word, the
 * reply's one piece, where an extra-noun hook goes.
 */
function replyGenitive(detail: MeaningDetail, out: PlacedDetails, context: DetailContext): boolean {
  const label = hookCodeKeyed(extraNoun(context.inventory), context.inventory)[`${detail.values["series"] ?? "?"}${detail.values["ending"] === undefined ? "?" : viewEndingCode(detail.values["ending"])}`];
  if (!label) throw noRule(`${detail.key} with no hook label`);
  if (detail.details?.length) throw noRule(`${detail.key} with its own detail`);
  detailsAt(out, "sentence.hookUnit.ExtraNoun").push(unit([label, context.landmark(hostedOf(detail))]));
  return true;
}

/** Hosted relations among the claim's details. */
export const RELATION_DETAILS = detailEntry(["relation"], relationDetail);
