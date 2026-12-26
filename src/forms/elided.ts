/**
 * An elided word (`…thal`, `…ul`), which a page cites by its last letters alone: those letters respelled as the words
 * they end are, since they parse as no word by themselves.
 */
import { tryParseWord } from "../parse/try-parse.js";
import { wordParts } from "./parts.js";
import { DEFAULT_INVENTORY, respellWordAlone, sourceParser, spellParts, type Inventory } from "./respell.js";
import { memberJobs, memberSpelling } from "./set-jobs.js";

/** A root for the words a tail is read on: a sake, a content word. No trade moves a plain root (`SLOT_TRADES`), so any one serves. */
const ANY_ROOT = "azozo";
const ELISION = "…";

/** The tail of an elided word, its letters after the `…`; undefined for any other word. */
export function elidedTail(word: string): string | undefined {
  return new RegExp(`^${ELISION}([a-z]+)$`).exec(word)?.[1];
}

/**
 * A tail as `to` spells it: read on each role letter, alone and with a root, in every word whose parts part where the
 * tail starts (`z` + `ul`, `g` + `azozo` + `thal`), and spelled as that word's end is. Undefined when no word ends so, or
 * two such words are respelled apart, since the page alone says which the tail is of.
 */
export function respellTail(tail: string, to: Inventory): string | undefined {
  const parser = sourceParser(to);
  const spelled = new Set<string>();
  for (const letter of memberJobs("form.roleLetter").map((job) => memberSpelling("form.roleLetter", job, parser.inventory))) {
    for (const front of [letter, letter + ANY_ROOT]) {
      const parsed = tryParseWord(front + tail, parser);
      if (!parsed) continue;
      const parts = wordParts(parsed, parser);
      let at = 0;
      let length = 0;
      while (length < front.length) length += parts[at++]!.letters.length;
      if (length !== front.length) continue;
      const next = respellWordAlone(front + tail, DEFAULT_INVENTORY, to);
      const start = spellParts(parts.slice(0, at), to);
      if (next.startsWith(start)) spelled.add(next.slice(start.length));
    }
  }
  return spelled.size === 1 ? [...spelled][0] : undefined;
}
