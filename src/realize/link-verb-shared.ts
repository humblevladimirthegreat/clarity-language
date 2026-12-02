/**
 * Shared nouns of a verb list for the realizer (verb-and-stance-joins.md#vp-clause-forms): a `/d/` object or `/b/`
 * recipient every joined verb takes goes after the join, inside the list (`[v-cooking | v-eat | v-and | d-popcorn]`).
 * The claim writes the role term its `values.part` names there (claim.ts), so the link adds no word of its own.
 */
import { linkEntry } from "./entries.js";

/** A verbShared link: written by the claim, which moves the role term it names into the verb list. */
export const VERB_SHARED_LINKS = linkEntry(["verbShared"], (link) => !!link.values?.part);
