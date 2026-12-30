/**
 * Scope islands for the realizer (scope-islands.md#scope-islands): `{ … }` around a binder and the one phrase it
 * reaches, written before the verb as an adverb is, its binder first ("prefer first in the island").
 */
import type { MeaningDetail, MeaningReading, MeaningTerm } from "./meaning.js";
import { detailsAt, type DetailContext, type PlacedDetails } from "./details.js";
import { detailEntry } from "./entries.js";
import { Unrealized } from "./gaps.js";
import { isPlainAdverb } from "./details-adverb.js";
import { newMemberOf } from "./frames-binder.js";
import type { Ending } from "./words.js";
import { CLAIM_ROLES, type ClaimRole } from "../interpret/claim-roles.js";

/** What writes an island's words: its binders, and its phrase in a role. */
type IslandWriters = Pick<DetailContext, "adverb"> & { phrase: (term: MeaningTerm, role: ClaimRole, ending: Ending | undefined) => string };

const noRule = (detail: string): Unrealized => new Unrealized("noRule", detail);

/**
 * An island's gloss (scope-islands.md#scope-islands: `SCOPE[h-possibility | [z-dog | g-red]]`): its `/h/` binders
 * first, then its one noun phrase, on the ending its new-member frame records. An island with no `/h/` binder, a verb,
 * a `/ɡ/` stack, or any other frame or link has no rule yet. An island that is a list's item is written so too
 * (terms-clause.ts), by the list's own writers.
 */
export function islandGloss(reading: MeaningReading, context: IslandWriters): string {
  const { claim } = reading;
  if (reading.links.length || reading.stanceLists?.length || claim.verb || claim.predicate.length || claim.clauses) throw noRule("an island with a verb, a /ɡ/ stack or a link");
  const roles = CLAIM_ROLES.filter((r) => claim.roles[r]);
  if (roles.length > 1) throw noRule("an island with more than one phrase");
  const endings = new Map<ClaimRole, Ending>();
  for (const frame of reading.frames) {
    const role = newMemberOf(frame, claim.roles);
    if (!role) throw noRule(`an island with a frame ${frame.key}`);
    endings.set(role, frame.values["ending"] as Ending);
  }
  if (!claim.details.length || !claim.details.every(isPlainAdverb)) throw noRule("an island whose binder is not an /h/ word");
  const binders = claim.details.map((detail) => context.adverb(detail));
  const phrase = roles.map((r) => context.phrase(claim.roles[r]!, r, endings.get(r)));
  return `SCOPE[${[...binders, ...phrase].join(" | ")}]`;
}

/** The `island` detail realizer (details.ts): a scope island, where its row places it, before the verb. */
export function islandDetail(detail: MeaningDetail, out: PlacedDetails, context: DetailContext): boolean {
  if (detail.key !== "unit:island" || detail.content?.length !== 1 || detail.hosted || detail.details?.length || detail.frames?.length) return false;
  detailsAt(out, "sentence.unit.islandUnit").push(islandGloss(detail.content[0]!, context));
  return true;
}

/** Scope islands among the claim's details. */
export const ISLAND_DETAILS = detailEntry(["island"], islandDetail);
