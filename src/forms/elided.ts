/**
 * A word with a part left out, whose letters parse as no word by themselves: an elided word (`…thal`, `…ul`), which a page
 * cites by its last letters, and a word written round a gap (`d…l`, `thudathel…`, `z{member}l`), which a claim's fill or
 * a set's member stands in. The letters are respelled as those of the words they are part of.
 */
import { tryParseWord } from "../parse/try-parse.js";
import { wordParts, type WordPart } from "./parts.js";
import { DEFAULT_INVENTORY, respellWordAlone, sourceParser, spellParts, type Inventory } from "./respell.js";
import { memberJobs, memberSpelling } from "./set-jobs.js";
import type { WordParser } from "./word.js";
import { PLAIN_ENDINGS } from "./word-endings.js";

/** A root for the words a tail is read on: a sake, a content word. No trade moves a plain root (`SLOT_TRADES`), so any one serves. */
const ANY_ROOT = "azozo";
const ELISION = "…";
const ENDINGS = "parser.WORD_ENDING_CONSTRUCTIONS";
/** The vowels of one letter, by job. */
const SERIES_VOWELS = ["open", "front", "back", "close"] as const;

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

/** A word round a gap: its letters before the `…` and after it. Undefined for a word with none before it ({@link elidedTail}). */
export function gapSides(word: string): { front: string; back: string } | undefined {
  const [, front, back] = new RegExp(`^([a-z]+)${ELISION}([a-z]*)$`).exec(word) ?? []; // fallback: a word with no gap
  return front === undefined ? undefined : { front, back: back! };
}

/** What a gap holds: a bare word with its ending, as a claim's fill gives it (`ar`, `azozon`), a hook alone when the fill has no other word, or a set's member, a vowel. */
export type GapHolds = "word" | "hook" | "member";

/** Words that stand for all a gap may hold, as the source spells them: a hook of each vowel, and for any word a root too, on each plain ending. */
function gapFillers(holds: GapHolds, { inventory }: WordParser): string[] {
  const vowels: string[] = SERIES_VOWELS.map((job) => memberSpelling("form.vowelSeries", job, inventory));
  if (holds === "member") return vowels;
  return PLAIN_ENDINGS.flatMap((job) => [...vowels, ...(holds === "word" ? [ANY_ROOT] : [])].map((stem) => stem + memberSpelling(ENDINGS, job, inventory)));
}

/** The first `length` letters of a parsed word as `to` spells them; a part that they cut, a root, keeps its letters. */
function spellFront(parts: readonly WordPart[], length: number, to: Inventory): string {
  let at = 0;
  let from = 0;
  while (at < parts.length && from + parts[at]!.letters.length <= length) from += parts[at++]!.letters.length;
  const cut = from < length ? parts[at]!.letters.slice(0, length - from) : "";
  return spellParts(parts.slice(0, at), to) + cut;
}

/**
 * The letters beside a gap as `to` spells them: those of every word that the gap makes with something it may hold
 * ({@link gapFillers}). Undefined when the letters could be of two forms that move apart (`zal…`, the join `zal` or the
 * start of a root), or when a moved ending stands after a gap that makes no word with it. Letters before a gap that no
 * word starts with are no form (`when…`), and stay.
 */
export function respellRoundGap({ front, back }: { front: string; back: string }, holds: GapHolds, to: Inventory): { front: string; back: string } | undefined {
  const parser = sourceParser(to);
  const fronts = new Set<string>();
  const backs = new Set<string>();
  for (const filler of gapFillers(holds, parser)) {
    const word = front + filler + back;
    const parsed = tryParseWord(word, parser);
    if (!parsed) continue;
    const start = spellFront(wordParts(parsed, parser), front.length, to);
    const held = tryParseWord(filler, parser) ? respellWordAlone(filler, DEFAULT_INVENTORY, to) : filler;
    const next = respellWordAlone(word, DEFAULT_INVENTORY, to);
    fronts.add(start);
    if (next.startsWith(start + held)) backs.add(next.slice(start.length + held.length));
  }
  // Letters that are a word as they stand may be that word, whatever the gap after them holds.
  if (front.length > 2 && fronts.size > 0 && tryParseWord(front, parser)) fronts.add(respellWordAlone(front, DEFAULT_INVENTORY, to));
  if (fronts.size === 0) return back === "" ? { front, back } : undefined;
  return fronts.size === 1 && backs.size === 1 ? { front: [...fronts][0]!, back: [...backs][0]! } : undefined;
}
