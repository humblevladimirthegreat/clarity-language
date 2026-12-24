/**
 * What the word test (word-test.ts, docs/meta/solver.md#word-test) lets go unnoticed: the words whose loss or swap may
 * leave a program as it is, each with the page sentences that say why, and the marks on wrong answers known and not
 * yet fixed. An entry that covers nothing fails, and so does a quote its page no longer holds.
 */
import type { HarmlessWord, KnownWord } from "./word-test.js";

/** The words that may go unnoticed. An entry names the narrowest slot its quote speaks of: a wide one hides wrong answers. */
export const HARMLESS_WORDS: readonly HarmlessWord[] = [];

/** The known wrong answers the word test meets, each by the statement that shows it. */
export const KNOWN_WORDS: readonly KnownWord[] = [
  {
    statement: "zazozon zalazun zar vowurol.",
    slot: { roles: ["subject"], set: "parser.JOIN_SERIES", root: "and", endings: ["concrete"] },
    change: "swap",
    to: { roles: ["subject"], set: "parser.JOIN_SERIES", root: "and", endings: ["resume"] },
  },
  {
    statement: "zazozon vozuyel haxal blozulul. zazozon vozuyel.",
    slot: { set: "parser.TIME_JOINS", roles: ["adverb"] },
    change: "swap",
    to: { roles: ["adverb"], set: "parser.JOIN_SERIES", seam: "lx" },
  },
];
