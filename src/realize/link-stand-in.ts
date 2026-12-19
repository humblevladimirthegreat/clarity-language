/**
 * Stand-in links for the realizer (dependents.md#dependent-clauses): a stand-in for a clause is its word where the
 * clause's term stands, with the clause after the body (body-stand-in.ts), which reading them ties again; the link
 * writes no word of its own here. A point-back (stand-in-vowels.md#pointing-back) is its `-rth` pronoun, written as a
 * role term; reading it ties it to the earlier clause again.
 */
import { linkEntry } from "./entries.js";
import { formOfJob } from "../forms/inventory.js";
import { codeInventory } from "../parse/word-codes.js";

/** A stand-in link to a clause, with its gloss: written by the hook that hosts the clause. */
export const STAND_IN_LINKS = linkEntry(["standIn"], (link) => !!link.values?.["gloss"]);

/**
 * A point-back link to an earlier clause, or with none to tie to (`zazozon vaorn darth.` alone): written by its pronoun
 * in the role it fills. The link's ending is its code, as the reader gave it.
 */
export const STAND_IN_BACK_LINKS = linkEntry(
  ["standInBack"],
  (link) => link.values?.["ending"] === formOfJob(codeInventory(), "parser.WORD_ENDING_CONSTRUCTIONS", "standInBack"),
);
