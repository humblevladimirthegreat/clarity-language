/**
 * Stand-in links for the realizer (dependents.md#dependent-clauses): a stand-in for a clause is its word where the
 * clause's term stands, with the clause after the body (body-stand-in.ts), which reading them ties again; the link
 * writes no word of its own here.
 */
import { linkEntry } from "./entries.js";

/** A stand-in link to a clause, with its gloss: written by the hook that hosts the clause. */
export const STAND_IN_LINKS = linkEntry(["standIn"], (link) => link.to !== undefined && !!link.values?.gloss);
