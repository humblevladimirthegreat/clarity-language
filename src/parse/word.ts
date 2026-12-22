/**
 * Stage 1 of the parser: reads each surface word into its morphemes with the generated Peggy word grammar, and
 * probes the grammar's alternatives one at a time for tools that ask which readings a word has.
 */

import { parse as peggyParse, SyntaxError as PeggySyntaxError } from "../generated/word-parser.js";

import { lowerNative, scanWordTokens } from "./span-scan.js";
import { defaultFormInventory, type FormInventory } from "../forms/inventory.js";
import { hookMembersOfCode } from "./hook-members.js";
import { memberOfCode } from "./set-jobs.js";
import type { MorphWord, NumberStem } from "./types.js";
import { type WordShapeHit, wordShapeHit } from "./word-shape-rows.js";
import { ENDING } from "./ending-jobs.js";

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
 * A generated word grammar: the module `npm run generate:word` writes, or one `peggy` generates in memory for another
 * inventory (`wordParserFor`, word-grammar.ts). Its errors are its own `SyntaxError` class.
 */
export type WordGrammar = {
  readonly parse: (input: string, options?: { startRule?: string }) => unknown;
  readonly SyntaxError: abstract new (...args: never[]) => Error;
};

/**
 * A word grammar with its memos: words and number stems parsed under it, by input. `ClassifyTables.wordParser` carries
 * the one its inventory spells words with; a parse under another inventory never reads this one's memos.
 */
export type WordParser = {
  readonly grammar: WordGrammar;
  readonly words: Map<string, MorphWord | PeggySyntaxError>;
  readonly numberStems: Map<string, NumberStem | undefined>;
};

/** A word parser over `grammar`, with empty memos. */
export function wordParserOf(grammar: WordGrammar): WordParser {
  return { grammar, words: new Map(), numberStems: new Map() };
}

/** The parser of the default inventory, generated into `src/generated/word-parser.js`; the site's only one. */
export const DEFAULT_WORD_PARSER: WordParser = wordParserOf({ parse: peggyParse, SyntaxError: PeggySyntaxError });

/** The grammar's parse of `input` from `startRule`, or its syntax error (typed as the default grammar's, whose shape it has). */
function parseOrError(parser: WordParser, input: string, startRule?: string): unknown {
  try {
    return parser.grammar.parse(input, startRule ? { startRule } : undefined);
  } catch (error) {
    if (!(error instanceof parser.grammar.SyntaxError)) throw error;
    return new SyntaxErrorBox(error as PeggySyntaxError);
  }
}

/** A caught syntax error, kept apart from a parsed value. */
class SyntaxErrorBox {
  constructor(readonly error: PeggySyntaxError) {}
}

/**
 * On a content word or compound, **-rl** / **-rm** is a resume pinned to the root's concrete / abstract
 * sense (resume-sense.md#resume-sense). Read it as **-r** plus `resumeSense`, so every resume rule applies unchanged.
 */
function readResumeSense(word: MorphWord): MorphWord {
  const family = word.family;
  const content = family.kind === "content" || (family.kind === "x" && family.xFamily === "compound");
  if (!content || (word.ending !== ENDING.standInLocked && word.ending !== ENDING.standInOpen)) return word;
  const resumeSense = word.ending === ENDING.standInLocked ? ENDING.concrete : ENDING.abstract;
  return { ...word, ending: ENDING.resume, resumeSense };
}

/**
 * A hook word's letters, as the word grammar gives them (`HookForm`: the codes of its vowel series and ending, `form`),
 * read as the members whose default spelling they are, one per hook set (hook-members.ts). Classify reads them again
 * from the word as written in its tables' inventory (`hookShape`, classify.ts).
 */
function readHookMembers(word: MorphWord): MorphWord {
  const family = word.family;
  if (family.kind === "hook") {
    const { form } = family as unknown as { form: string };
    return { ...word, family: { kind: "hook", members: hookMembersOfCode(form) } };
  }
  // A hooked join's hook, a hook prefix's and a hook compound's, as the word grammar gives them: their codes.
  const code = (family as { hook?: unknown }).hook;
  if (typeof code !== "string") return word;
  if (family.kind === "joinMarker") return { ...word, family: { ...family, hook: hookMembersOfCode(code) } };
  if (family.kind === "x" || family.kind === "hookCompound") return { ...word, family: { ...family, hook: memberOfCode("parser.HOOK_EXTRA_NOUN", code) } };
  throw new Error(`a hook on a ${family.kind} word: ${word.raw}`);
}

// A parser's words by lowered surface, which is all a parse depends on; a word that does not parse keeps its Peggy
// error. Cleared past the cap, for the long-lived browser game and editor.
const WORD_MEMO_CAP = 50_000;

/**
 * Parse one Ageben word from surface text (Stage 1 Peggy grammar), under `parser` (the default inventory's when none is
 * given). The result is memoized by the lowered surface and shared between callers, so a caller must not mutate it; a
 * word that does not parse throws a fresh {@link WordParseError}.
 */
export function parseWord(input: string, parser: WordParser = DEFAULT_WORD_PARSER): MorphWord {
  const surface = input.trim();
  const key = lowerNative(surface);
  let parsed = parser.words.get(key);
  if (parsed === undefined) {
    const out = parseOrError(parser, key);
    parsed = out instanceof SyntaxErrorBox ? out.error : readHookMembers(readResumeSense(out as MorphWord));
    if (parser.words.size >= WORD_MEMO_CAP) parser.words.clear();
    parser.words.set(key, parsed);
  }
  if (parsed instanceof Error) {
    const error = new WordParseError(parsed, surface);
    // The hit is memoized in word-shape-rows.ts, and cleared there when a test's `withWordShapeRows` swaps the rows.
    const shape = wordShapeHit(surface);
    if (shape) error.shape = shape;
    throw error;
  }
  return parsed;
}

/** Parse a pre-segmented word list (writing spans already one token), under `parser`. */
export function parseWordStream(tokens: string[], parser: WordParser = DEFAULT_WORD_PARSER): MorphWord[] {
  return tokens.map((token) => parseWord(token, parser));
}

/** Parse words in an utterance (writing spans may contain spaces, found as `inventory` spells them), under `parser`. */
export function parseWords(input: string, parser: WordParser = DEFAULT_WORD_PARSER, inventory: FormInventory = defaultFormInventory()): MorphWord[] {
  return parseWordStream(scanWordTokens(input, inventory), parser);
}

const TOP_PROBES = [
  "probe_writingSpan",
  "probe_freeNumber",
  "probe_hook",
  "probe_prefixedWord",
  "probe_citation",
] as const;

const BODY_PROBES = ["probe_prefixedX", "probe_prefixedPlain", "probe_prefixedJoin"] as const;

function tryStartRule(parser: WordParser, input: string, startRule: string): MorphWord | undefined {
  const out = parseOrError(parser, input, startRule);
  return out instanceof SyntaxErrorBox ? undefined : (out as MorphWord);
}

// A parser's number stems by input string, which is all they depend on; misses are cached too. Cleared past the cap,
// for the long-lived browser game and editor.
const NUMBER_STEM_MEMO_CAP = 10_000;

/**
 * A PoS-less number stem read alone from a raw string (`rawamo`), with none of the tests a numeric prefix adds
 * (`numericBodyOk`): the word-shape matcher reads a rejected body with it (word-shape.ts). Undefined when it is no stem.
 * The result is memoized by `text` and shared between callers, so a caller must not mutate it.
 */
export function parseNumberStem(text: string, parser: WordParser = DEFAULT_WORD_PARSER): NumberStem | undefined {
  const memo = parser.numberStems;
  if (memo.has(text)) return memo.get(text);
  const out = parseOrError(parser, text, "probe_numberStem");
  const stem = out instanceof SyntaxErrorBox ? undefined : (out as NumberStem);
  if (memo.size >= NUMBER_STEM_MEMO_CAP) memo.clear();
  memo.set(text, stem);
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

/** Full-word morph matches if each Peggy alternative is tried on its own (no ordered choice), under `parser`. */
export function probeMorphWord(input: string, parser: WordParser = DEFAULT_WORD_PARSER): { source: string; word: MorphWord }[] {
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
    add(rule.replace(/^probe_/, ""), tryStartRule(parser, text, rule));
  }

  const prefixed = hits.find((h) => h.source === "prefixedWord");
  if (prefixed) {
    for (const rule of BODY_PROBES) {
      add(rule.replace(/^probe_prefixed/, "body"), tryStartRule(parser, text, rule));
    }
  }

  return hits;
}
