/**
 * Links the realized words make again, with no word of their own: a pronoun's anaphor link is the bind its term
 * carries, so reading the realized pronoun makes it again; a shared link is the list's shared word
 * (list-structure.md#shared-after-the-join), and a pairing link the *respectively* word its list's join writes
 * (list-structure.md#respectively).
 */
import { linkEntry } from "./entries.js";

/** An anaphor, shared or pairing link: made again by the words that carry it. */
export const REMADE_LINKS = linkEntry(["anaphor", "shared", "pairing"], () => true);
