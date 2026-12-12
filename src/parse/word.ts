/**
 * Stage 1 of the parser: reads each surface word into its morphemes with the generated Peggy word grammar, and
 * probes the grammar's alternatives one at a time for tools that ask which readings a word has.
 */

import { parse as peggyParse, SyntaxError as PeggySyntaxError } from "../generated/word-parser.js";

import { lowerNative, scanWordTokens } from "./span-scan.js";
import type { MorphWord, NumberStem } from "./types.js";
import { type WordShapeHit, wordShapeHit } from "./word-shape-rows.js";

/** Thrown when a word does not parse under the word grammar; carries the Peggy error and the word. */
export class WordParseError extends Error {
  readonly peggyError: PeggySyntaxError;
  /** The surface word that failed, when known. */
  readonly word: string | undefined;
  /**
   * The reservation row whose shape the word has (after-the-tables.md#words), set where `parseWord` throws; lexicon-miss
   * rows are not laid here.
   */
  shape?: WordShapeHit;

  constructor(peggyError: PeggySyntaxError, word?: string) {
    super(peggyError.message);
    this.name = "WordParseError";
    this.peggyError = peggyError;
    this.word = word;
  }
}

/**
 * On a content word or compound, **-rl** / **-rm** is a resume pinned to the root's concrete / abstract
 * sense (resume-sense.md#resume-sense). Read it as **-r** plus `resumeSense`, so every resume rule applies unchanged.
 */
function readResumeSense(word: MorphWord): MorphWord {
  const family = word.family;
  const content = family.kind === "content" || (family.kind === "x" && family.xFamily === "compound");
  if (!content || (word.ending !== "rl" && word.ending !== "rm")) return word;
  return { ...word, ending: "r", resumeSense: word.ending === "rl" ? "l" : "m" };
}

// Parsed words by lowered surface, which is all a parse depends on; a word that does not parse keeps its Peggy error.
// Cleared past the cap, for the long-lived browser game and editor.
const wordMemo = new Map<string, MorphWord | PeggySyntaxError>();
const WORD_MEMO_CAP = 50_000;

/**
 * Parse one Ageben word from surface text (Stage 1 Peggy grammar). The result is memoized by the lowered surface and
 * shared between callers, so a caller must not mutate it; a word that does not parse throws a fresh {@link WordParseError}.
 */
export function parseWord(input: string): MorphWord {
  const surface = input.trim();
  const key = lowerNative(surface);
  let parsed = wordMemo.get(key);
  if (parsed === undefined) {
    try {
      parsed = readResumeSense(peggyParse(key) as MorphWord);
    } catch (error) {
      if (!(error instanceof PeggySyntaxError)) throw error;
      parsed = error;
    }
    if (wordMemo.size >= WORD_MEMO_CAP) wordMemo.clear();
    wordMemo.set(key, parsed);
  }
  if (parsed instanceof PeggySyntaxError) {
    const error = new WordParseError(parsed, surface);
    // The hit is memoized in word-shape-rows.ts, and cleared there when a test's `withWordShapeRows` swaps the rows.
    const shape = wordShapeHit(surface);
    if (shape) error.shape = shape;
    throw error;
  }
  return parsed;
}

/** Parse a pre-segmented word list (writing spans already one token). */
export function parseWordStream(tokens: string[]): MorphWord[] {
  return tokens.map((token) => parseWord(token));
}

/** Parse words in an utterance (writing spans may contain spaces). */
export function parseWords(input: string): MorphWord[] {
  return parseWordStream(scanWordTokens(input));
}

const TOP_PROBES = [
  "probe_writingSpan",
  "probe_freeNumber",
  "probe_hook",
  "probe_prefixedWord",
  "probe_citation",
] as const;

const BODY_PROBES = ["probe_prefixedX", "probe_prefixedPlain", "probe_prefixedJoin"] as const;

function tryStartRule(input: string, startRule: string): MorphWord | undefined {
  try {
    return peggyParse(input, { startRule: startRule as "start" }) as MorphWord;
  } catch (error) {
    if (error instanceof PeggySyntaxError) return undefined;
    throw error;
  }
}

// Number stems by input string, which is all they depend on; misses are cached too. Cleared past the cap, for the long-lived browser game and editor.
const numberStemMemo = new Map<string, NumberStem | undefined>();
const NUMBER_STEM_MEMO_CAP = 10_000;

/**
 * A PoS-less number stem read alone from a raw string (`rawamo`), with none of the tests a numeric prefix adds
 * (`numericBodyOk`): the word-shape matcher reads a rejected body with it (word-shape.ts). Undefined when it is no stem.
 * The result is memoized by `text` and shared between callers, so a caller must not mutate it.
 */
export function parseNumberStem(text: string): NumberStem | undefined {
  if (numberStemMemo.has(text)) return numberStemMemo.get(text);
  let stem: NumberStem | undefined;
  try {
    stem = peggyParse(text, { startRule: "probe_numberStem" }) as NumberStem;
  } catch (error) {
    if (!(error instanceof PeggySyntaxError)) throw error;
    stem = undefined;
  }
  if (numberStemMemo.size >= NUMBER_STEM_MEMO_CAP) numberStemMemo.clear();
  numberStemMemo.set(text, stem);
  return stem;
}

function morphKey(word: MorphWord): string {
  return JSON.stringify({
    pos: word.pos,
    gl: word.gl,
    bl: word.bl,
    ending: word.ending,
    plural: word.plural,
    family: word.family,
  });
}

/** Full-word morph matches if each Peggy alternative is tried on its own (no ordered choice). */
export function probeMorphWord(input: string): { source: string; word: MorphWord }[] {
  const text = lowerNative(input.trim());
  if (!text) return [];

  const hits: { source: string; word: MorphWord }[] = [];
  const seen = new Set<string>();

  const add = (source: string, word: MorphWord | undefined) => {
    if (!word) return;
    const key = `${source}:${morphKey(word)}`;
    if (seen.has(key)) return;
    seen.add(key);
    hits.push({ source, word });
  };

  for (const rule of TOP_PROBES) {
    add(rule.replace(/^probe_/, ""), tryStartRule(text, rule));
  }

  const prefixed = hits.find((h) => h.source === "prefixedWord");
  if (prefixed) {
    for (const rule of BODY_PROBES) {
      add(rule.replace(/^probe_prefixed/, "body"), tryStartRule(text, rule));
    }
  }

  return hits;
}
