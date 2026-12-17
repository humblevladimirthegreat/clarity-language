/**
 * Links the realized words make again, with no word of their own: a pronoun's anaphor link is the bind its term
 * carries, so reading the realized pronoun makes it again; a shared link is the list's shared word
 * (list-structure.md#a-word-for-the-whole-list), a pairing link the *respectively* word its list's join writes
 * (list-structure.md#respectively), and a listener or addressees link the *you* its term writes, which reading it after its call links
 * again (speech-moves.md#vocative), a speaker link the *I* its term writes, which reading it in its sentence or quote links
 * again (here-there.md#deixis), a sake-act link the lone sake word its frame writes, which reading it after the sentence
 * before links again (thanks-and-sorry.md#saying-thanks); a covarying link is the `xoel` or `xuol` join of two clauses, each with its one digitless
 * scale number (comparative-arity.md#covarying), which the clause list writes.
 */
import { linkEntry } from "./entries.js";

/** An anaphor, shared, pairing, listener, speaker, addressees, sake-act or covarying link: made again by the words that carry it. */
export const REMADE_LINKS = linkEntry(["anaphor", "shared", "pairing", "listener", "speaker", "addressees", "sakeAct", "covarying"], () => true);
