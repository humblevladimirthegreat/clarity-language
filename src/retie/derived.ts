/**
 * Text a page derives from a spelling without being one: IPA, on a line of its own (`/ ˈzʉ.zä.zo̞n /`) or of one word in a
 * sentence (`/bɹä.ɡe̞l/`), italic syllable hints (*o-wo-re-lul*), and a word spelled aloud inline (`` `egazo` is `e` `ga` … ``).
 * The retie moves the Ageben; this pass makes each copy follow its word, using the page's own
 * word changes, so text that never spelled a moved word is left alone.
 */
import { isNativeSurface, toPhonemeWord } from "../tts/phonemes.js";

import { spellOut } from "./letter-names.js";
import type { RetieChange } from "./tokens.js";

export type DerivedFix = { index: number; from: string; to: string };

/** A syllable of a moved word that a sentence names alone (*zon*), which a person has to respell with what is said of it. */
export type DerivedReview = { index: number; text: string; reason: string };

const WORD_RE = /(?<![A-Za-z])[a-z]+(?![A-Za-z])/g;

/**
 * Old word → new word for the page, from each change's letter runs paired in order (a change that
 * moves a cite pairs each word inside it). A word changed two ways on one page is left out.
 */
export function wordPairsOf(changes: readonly RetieChange[]): Map<string, string> {
  const pairs = new Map<string, string>();
  const conflicts = new Set<string>();
  for (const { from, to } of changes) {
    const a = from.match(WORD_RE) ?? [];
    const b = to.match(WORD_RE) ?? [];
    if (a.length !== b.length) continue;
    a.forEach((word, i) => {
      const next = b[i]!;
      if (word === next || word.length < 2 || conflicts.has(word)) return;
      const had = pairs.get(word);
      if (had !== undefined && had !== next) {
        pairs.delete(word);
        conflicts.add(word);
      } else {
        pairs.set(word, next);
      }
    });
  }
  return pairs;
}

const VOWELS = new Set(["a", "e", "o", "u"]);

/** Spelling split at syllables, as the hints write it: a consonant starts a syllable, a final one closes the last (`o-wo-re-lul`). */
export function syllableHint(word: string): string {
  const letters: string[] = [];
  for (let i = 0; i < word.length; i++) {
    const letter = word.startsWith("th", i) ? "th" : word[i]!;
    letters.push(letter);
    i += letter.length - 1;
  }
  const syllables: string[] = [];
  let onset = "";
  for (const letter of letters) {
    if (VOWELS.has(letter)) {
      syllables.push(onset + letter);
      onset = "";
    } else {
      onset += letter;
    }
  }
  if (syllables.length === 0) return word;
  // Consonants after the last vowel close the last syllable.
  syllables[syllables.length - 1] += onset;
  return syllables.join("-");
}

function escape(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

const longestFirst = (words: readonly string[]): string[] => [...words].sort((a, b) => b.length - a.length);

/** `letters` cut into words of `words`, the longest first; undefined when they are not all words. */
function tile(letters: string, words: ReadonlySet<string>): string[] | undefined {
  if (letters === "") return [];
  for (const word of longestFirst([...words].filter((one) => letters.startsWith(one)))) {
    const rest = tile(letters.slice(word.length), words);
    if (rest) return [word, ...rest];
  }
  return undefined;
}

/**
 * Old → new IPA, longest first, so a short word's IPA never matches inside a longer one. A pair with
 * a spelling that is not native has no IPA to follow; `phonemeOf` is a seam for tests.
 */
export function ipaPairs(
  pairs: ReadonlyMap<string, string>,
  phonemeOf: (raw: string) => { ipa: string } = toPhonemeWord,
): [string, string][] {
  const out: [string, string][] = [];
  for (const [from, to] of pairs) {
    if (!isNativeSurface(from) || !isNativeSurface(to)) continue;
    const a = phonemeOf(from).ipa;
    const b = phonemeOf(to).ipa;
    if (a && b && a !== b) out.push([a, b]);
  }
  return out.sort((x, y) => y[0].length - x[0].length);
}

const IPA_LINE_RE = /^([ \t]*(?:>[ \t]*)?)\/(.+)\/[ \t]*$/gm;
/** One word's IPA in a sentence, with a space inside each slash or none, and the mark of its stressed first syllable or none. */
const IPA_WORD_RE = /(?<=[\s(])\/( ?ˈ?)([^\s/`ˈ]+)( ?)\/(?=$|[\s),.;:])/gmu;
const SYLLABLE_RE = /(?<![*\w])\*([a-z]{2,5})\*(?![*\w])/g;
const HINT_RE = /(?<![*\w])\*([a-z]+(?:-[a-z]+)+)\*(?![*\w])/g;
const SPELLED_RE = /`([a-z]+)` (is|→|=) ((?:`[a-z]+`(?: |(?=[^`]|$)))+)/g;

/**
 * Respell what `text` derives from the words in `pairs` (old → new). `names` is the letter-name
 * table (letter → name) for words spelled aloud; without it those are skipped. `wordOf` respells the letters of a hint
 * whose word `text` does not spell, or gives undefined for letters that are no word.
 */
export function respellDerived(
  text: string,
  pairs: ReadonlyMap<string, string>,
  names: ReadonlyMap<string, string> = new Map(),
  wordOf?: (letters: string) => string | undefined,
): { text: string; fixes: DerivedFix[]; reviews: DerivedReview[] } {
  const fixes: DerivedFix[] = [];
  const reviews: DerivedReview[] = [];
  if (pairs.size === 0 && !wordOf) return { text, fixes, reviews };

  // Whole-line IPA. A word's IPA is bounded by a space, a bracket, the slash, a stress mark, or a
  // sentence period (a period followed by a space or the slash, not a syllable dot).
  const ipa = ipaPairs(pairs);
  let out = text;
  if (ipa.length > 0) {
    const byOld = new Map(ipa);
    const ipaRe = new RegExp(`(?<=^|[\\s(/ˈ])(${ipa.map(([a]) => escape(a)).join("|")})(?=$|[\\s)/,]|\\.(?:\\s|/|$))`, "gu");
    out = out.replace(IPA_LINE_RE, (line: string, lead: string, body: string, offset: number) => {
      const next = body.replace(ipaRe, (match) => byOld.get(match) ?? match);
      if (next === body) return line;
      const fixed = `${lead}/${next}/`;
      fixes.push({ index: offset, from: line, to: fixed });
      return fixed + line.slice(lead.length + body.length + 2);
    });
  }

  // The IPA of one word in a sentence.
  const wordIpa = new Map(ipa);
  out = out.replace(IPA_WORD_RE, (whole: string, lead: string, body: string, trail: string, offset: number) => {
    const next = wordIpa.get(body);
    if (next === undefined) return whole;
    const fixed = `/${lead}${next}${trail}/`;
    fixes.push({ index: offset, from: whole, to: fixed });
    return fixed;
  });

  // Syllable hints: the letters of one or more moved words, split at syllables.
  // A word in them is one the text spells in a code span, so a short one (`al`) moves only beside the rest of the hint.
  const spelledWords = new Set([...pairs.keys(), ...[...text.matchAll(/`([^`\n]+)`/g)].flatMap(([, span]) => span!.match(WORD_RE) ?? [])]); // fallback: a span of signs holds no word
  const longWords = longestFirst([...pairs.keys()].filter((word) => word.length > 3));
  const longRe = longWords.length > 0 ? new RegExp(longWords.map(escape).join("|"), "g") : undefined;
  out = out.replace(HINT_RE, (hint: string, body: string, offset: number) => {
    const spelled = body.replace(/-/g, "");
    const isPlain = syllableHint(spelled) === body;
    const words = tile(spelled, spelledWords);
    const alone = words ? undefined : wordOf?.(spelled);
    if (!words && alone === undefined && (!isPlain || !longRe)) return hint;
    const moved = words ? words.map((word) => pairs.get(word) ?? word).join("") : (alone ?? spelled.replace(longRe!, (word) => pairs.get(word)!)); // fallback: no whole word, so each moved word inside the letters
    // A hint that splits otherwise than `syllableHint` does (*bl-ra-gel*) keeps its own cuts, where the new letters fit them.
    if (moved === spelled || (!isPlain && moved.length !== spelled.length)) return hint;
    let at = 0;
    const fixed = `*${isPlain ? syllableHint(moved) : body.replace(/[a-z]/g, () => moved[at++]!)}*`;
    fixes.push({ index: offset, from: hint, to: fixed });
    return fixed;
  });

  // A syllable named alone, on a line that spells the word it is of: what the sentence says of it may not hold any more.
  for (const { 0: whole, 1: syllable, index } of out.matchAll(SYLLABLE_RE)) {
    const line = out.slice(out.lastIndexOf("\n", index) + 1, out.indexOf("\n", index) === -1 ? undefined : out.indexOf("\n", index));
    const of = [...pairs].find(([from, to]) => {
      const syllables = syllableHint(from).split("-");
      const at = syllables.indexOf(syllable!);
      return syllables.length > 1 && at !== -1 && syllableHint(to).split("-")[at] !== syllable && new RegExp(`(?<![a-z])${escape(to)}(?![a-z])`).test(line);
    });
    if (of) reviews.push({ index, text: whole, reason: `a syllable of ${of[0]}, now ${of[1]}, named alone; respell it by hand with what the sentence says of it` });
  }

  // A word spelled aloud inline: the names still spell the word's old letters.
  if (names.size > 0) {
    const oldOf = new Map([...pairs].map(([from, to]) => [to, from]));
    out = out.replace(SPELLED_RE, (whole: string, word: string, verb: string, run: string, offset: number) => {
      const old = oldOf.get(word);
      const written = (run.match(/`([a-z]+)`/g) ?? []).map((span) => span.slice(1, -1));
      const was = old ? spellOut(old, names) : undefined;
      const now = spellOut(word, names);
      if (!was || !now || written.join(" ") !== was.join(" ")) return whole;
      const trailing = run.endsWith(" ") ? " " : "";
      const fixed = `\`${word}\` ${verb} ${now.map((name) => `\`${name}\``).join(" ")}${trailing}`;
      fixes.push({ index: offset, from: whole, to: fixed });
      return fixed;
    });
  }
  return { text: out, fixes, reviews };
}
