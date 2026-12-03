/**
 * Links the realized words make again, with no word of their own: a pronoun's anaphor link is the bind its term
 * carries, so reading the realized pronoun makes it again; a shared link is the list's shared word
 * (list-structure.md#a-word-for-the-whole-list), a pairing link the *respectively* word its list's join writes
 * (list-structure.md#respectively), and a listener or addressees link the *you* its term writes, which reading it after its call links
 * again (speech-moves.md#vocative).
 */
import { linkEntry } from "./entries.js";

/** An anaphor, shared, pairing, listener or addressees link: made again by the words that carry it. */
export const REMADE_LINKS = linkEntry(["anaphor", "shared", "pairing", "listener", "addressees"], () => true);
