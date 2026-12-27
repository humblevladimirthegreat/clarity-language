/**
 * Stage 1 of the parser: reads each surface word into its morphemes with the generated Peggy word grammar, and
 * probes the grammar's alternatives one at a time for tools that ask which readings a word has.
 */

import { parse as peggyParse, SyntaxError as PeggySyntaxError } from "../generated/word-parser.js";

import { lowerNative, scanWordTokens } from "./span-scan.js";
import { defaultFormInventory, type FormInventory } from "./inventory.js";
import { ENDING } from "../grammar/jobs.generated.js";
import { HOOK_MEMBER_SETS, hookParts, hookSetsText } from "./hook-members.js";
import { memberOfText, memberSpelling, membersOfSpelling } from "./set-jobs.js";
import { asSpelling, type Spelling } from "./spelling.js";
import type { MorphWord, NumberStem } from "../parse/types.js";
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
 * A generated word grammar: the module `npm run generate:word` writes, or one `peggy` generates in memory for another
 * inventory (`wordParserFor`, word-grammar.ts). Its errors are its own `SyntaxError` class.
 */
export type WordGrammar = {
  readonly parse: (input: string, options?: { startRule?: string }) => unknown;
  readonly SyntaxError: abstract new (...args: never[]) => Error;
};

/**
 * A word grammar with the inventory it spells words with, which names a hook word's members, and its memos: words and
 * number stems parsed under it, by input. `ClassifyTables.wordParser` carries the one its inventory spells words with;
 * a parse under an inventory that spells a word or a hook otherwise never reads this one's memos (`wordParserOf`).
 */
export type WordParser = {
  readonly grammar: WordGrammar;
  readonly inventory: FormInventory;
  readonly words: Map<string, MorphWord | PeggySyntaxError>;
  readonly numberStems: Map<string, NumberStem | undefined>;
};

/** The word grammar of the default inventory, generated into `src/generated/word-parser.js`; the site's only one. */
export const DEFAULT_WORD_GRAMMAR: WordGrammar = { parse: peggyParse, SyntaxError: PeggySyntaxError };

/** The parser of the default inventory, which it asks for at its first hook word, never at import. */
export const DEFAULT_WORD_PARSER: WordParser = {
  grammar: DEFAULT_WORD_GRAMMAR,
  get inventory() {
    // default inventory: the generated parser is built for the default
    return defaultFormInventory();
  },
  words: new Map(),
  numberStems: new Map(),
};

/** Each grammar's parsers, by the hook sets' spellings (`hookSetsText`). */
const PARSERS = new WeakMap<WordGrammar, Map<string, WordParser>>();

/**
 * The word parser over `grammar` for `inventory`. No block of the word grammar spells a hook on **-n** (`an`, `en`), so
 * two inventories may share a grammar and differ in a hook set; they share a parser, and its memos, only when they
 * spell every hook set alike.
 */
export function wordParserOf(grammar: WordGrammar, inventory: FormInventory): WordParser {
  const key = hookSetsText(inventory);
  // default inventory: the generated parser is built for the default
  if (grammar === DEFAULT_WORD_GRAMMAR && key === hookSetsText(defaultFormInventory())) return DEFAULT_WORD_PARSER;
  let parsers = PARSERS.get(grammar);
  if (!parsers) PARSERS.set(grammar, (parsers = new Map()));
  let parser = parsers.get(key);
  if (!parser) parsers.set(key, (parser = { grammar, inventory, words: new Map(), numberStems: new Map() }));
  return parser;
}

/** The grammar's parse of `input` from `startRule`, or its syntax error (typed as the default grammar's, whose shape it has). */
function parseOrError(parser: WordParser, input: string, startRule?: string): unknown {
  try {
    return parser.grammar.parse(input, startRule ? { startRule } : undefined);
  } catch (error) {
    if (!(error instanceof parser.grammar.SyntaxError)) throw error;
    // An unread stack trace keeps alive the whole parse it was thrown in, about 70 KB for each word the memo holds. Nobody
    // reads this one: a `WordParseError` is thrown with a trace of its own.
    error.stack = `${error.name}: ${error.message}`;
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

/** A hooked join's hook as `inventory` spells it whole: the letters between the word's front and its `x` seam, with the concrete ending the seam stands for when they end in a vowel (hooked-joins.md#hooked-joins). */
function joinedHookSpelling(word: MorphWord, inventory: FormInventory): Spelling {
  const front = (word.pos ? memberSpelling("form.roleLetter", word.pos, inventory).length : 0) + (word.gl || word.bl ? 1 : 0);
  const written = word.raw.slice(front, word.raw.indexOf("x", front));
  return asSpelling(/[aeou]$/.test(written) ? written + memberSpelling("parser.WORD_ENDING_CONSTRUCTIONS", ENDING.concrete, inventory) : written);
}

/**
 * A hook word holds its member in each `hook` set of the code table its spelling is in (hook-members.ts), and its first
 * member's ending (`hookParts`), so every rule, gloss and reader of a hook reads the member of the set its position
 * reads, and a trade of one set changes no reading of another. The hook sets spell a hook word whole, so its members are
 * found by the word as written in the parser's inventory, not by the letters the word grammar gives (`HookForm`), whose
 * ending a trade of the endings has already turned into the tree's (`al` as `ar` when **-r** is written **-l**). A hook in
 * no set holds no member and keeps the ending its letters spell. A hooked join's hook is found so too, by the letters
 * before its seam ({@link joinedHookSpelling}).
 */
function readHookMembers(word: MorphWord, inventory: FormInventory): MorphWord {
  const family = word.family;
  if (family.kind === "hook") {
    const members = membersOfSpelling(HOOK_MEMBER_SETS, word.raw, inventory);
    const known = Object.keys(members).length > 0;
    // The ending is the member's, not the letters': a trade within a set may move it.
    return { ...word, family: { kind: "hook", members }, ...(known ? { ending: hookParts(members).ending } : {}) };
  }
  // A hook prefix's and a hook compound's hook, as the word grammar gives them: as the tree spells them.
  const text = (family as { hook?: unknown }).hook;
  if (typeof text !== "string") return word;
  if (family.kind === "joinMarker") return { ...word, family: { ...family, hook: membersOfSpelling(HOOK_MEMBER_SETS, joinedHookSpelling(word, inventory), inventory) } };
  if (family.kind === "x" || family.kind === "hookCompound") return { ...word, family: { ...family, hook: memberOfText("parser.HOOK_EXTRA_NOUN", text) } };
  throw new Error(`a hook on a ${family.kind} word: ${word.raw}`);
}

// A parser's words by lowered surface, which is all a parse depends on; a word that does not parse keeps its Peggy
// error. Cleared past the cap, for the long-lived browser game and editor.
const WORD_MEMO_CAP = 50_000;

/** The word a surface reads as under `parser`, or the grammar's error; memoized by the lowered surface. */
function readSurface(surface: string, parser: WordParser): MorphWord | PeggySyntaxError {
  const key = lowerNative(surface);
  let parsed = parser.words.get(key);
  if (parsed === undefined) {
    const out = parseOrError(parser, key);
    parsed = out instanceof SyntaxErrorBox ? out.error : readHookMembers(readResumeSense(out as MorphWord), parser.inventory);
    if (parser.words.size >= WORD_MEMO_CAP) parser.words.clear();
    parser.words.set(key, parsed);
  }
  return parsed;
}

/**
 * Parse one Ageben word from surface text (Stage 1 Peggy grammar), under `parser` (the default inventory's when none is
 * given). The result is memoized by the lowered surface and shared between callers, so a caller must not mutate it; a
 * word that does not parse throws a fresh {@link WordParseError}.
 */
export function parseWord(input: string, parser: WordParser = DEFAULT_WORD_PARSER): MorphWord {
  const surface = input.trim();
  const parsed = readSurface(surface, parser);
  if (parsed instanceof Error) {
    const error = new WordParseError(parsed, surface);
    // The hit is memoized in word-shape-rows.ts, and cleared there when a test's `withWordShapeRows` swaps the rows.
    const shape = wordShapeHit(surface);
    if (shape) error.shape = shape;
    throw error;
  }
  return parsed;
}

/** {@link parseWord}, or `undefined` for a word that does not parse: it builds no error and lays no reserved shape over the word, the slow part of a failure. */
export function parseWordOrMiss(input: string, parser: WordParser = DEFAULT_WORD_PARSER): MorphWord | undefined {
  const parsed = readSurface(input.trim(), parser);
  return parsed instanceof Error ? undefined : parsed;
}

/** Parse a pre-segmented word list (writing spans already one token), under `parser`. */
export function parseWordStream(tokens: string[], parser: WordParser = DEFAULT_WORD_PARSER): MorphWord[] {
  return tokens.map((token) => parseWord(token, parser));
}

/** Parse words in an utterance (writing spans may contain spaces, found as `inventory` spells them), under `parser`. */
export function parseWords(input: string, parser: WordParser, inventory: FormInventory): MorphWord[] {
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
