// The differential test of two word grammars (grammar-tables.md#word-grammar): both compiled in memory, run side by
// side over every string of the word alphabet up to a length, every string of its letters up to a longer one, and the
// strings drawn from each alternative of either grammar's rules (grammar-walk.ts), for the start rule and every probe
// rule. Each string needs the same analysis (as `JSON.stringify` writes it) or the same rejection: the failure's
// offset, its message and the expected list `inspectErrorFrom` shows. Both parsers run in library mode, which builds
// no error; a rejection's error is built only where the two library results differ. `peggy` is a development
// dependency, so only tests and tools reach this module.
import peggy from "peggy";

import { defaultFormInventory } from "./inventory.js";
import { shownExpected } from "../parse/expected-list.js";
import { drawAlternatives, grammarCharacters, type GrammarRules } from "../parse/grammar-walk.js";
import { DROP_ACTION_PLACES } from "./word-grammar.js";

export type WordDiffOptions = {
  /** Every string over the whole word alphabet up to this length. */
  symbolLength?: number;
  /** Every string over the letters alone up to this length. */
  letterLength?: number;
  /** The walks drawn from each alternative of each choice, in each grammar. */
  walks?: number;
  seed?: number;
  /** The differences to find before stopping. */
  limit?: number;
  /** Whether two rejections must match too (the default); with `false`, only acceptance and analysis are compared. */
  rejections?: boolean;
  /** The rules compared: by default `start` and every `probe_` rule of the first grammar. */
  startRules?: readonly string[];
};

/** A string two grammars read differently from one start rule, with each one's outcome. */
export type WordDifference = { text: string; startRule: string; a: string; b: string };

export type WordDiffReport = { strings: number; differences: WordDifference[] };

// Set from the run time measured 2026-12-19, within the test cost budget (testing.md#test-cost): the 8,184 exhaustive
// strings and the 10,000 or so drawn from two grammars take about 3 s, both parsers over the start rule and the 9 probe
// rules. Every string of length 3 over the 48 symbols would add 10 s, and of length 4 over the letters as much again.
// The self-test (word-diff.test.ts) shows that these strings see each order-dependent choice reordered.
const DEFAULTS = { symbolLength: 2, letterLength: 3, walks: 32, seed: 1, limit: 20 } as const;

type Compiled = { parser: peggy.Parser };

// The grammars compiled in this process, by start rules and source; their rules and the strings compared, by source.
const compiled = new Map<string, Compiled>();
const parsedRules = new Map<string, GrammarRules>();
const drawnStrings = new Map<string, string[]>();

function rulesOf(source: string): GrammarRules {
  let rules = parsedRules.get(source);
  if (!rules) {
    rules = peggy.parser.parse(source, { reservedWords: [] }).rules as unknown as GrammarRules;
    parsedRules.set(source, rules);
  }
  return rules;
}

function compile(source: string, startRules: readonly string[]): Compiled {
  const key = `${startRules.join(",")}\n${source}`;
  let grammar = compiled.get(key);
  if (!grammar) {
    grammar = { parser: peggy.generate(source, { output: "parser", allowedStartRules: [...startRules], plugins: [DROP_ACTION_PLACES] }) };
    compiled.set(key, grammar);
  }
  return grammar;
}

/** The rules compared by default: `start` and every `probe_` rule of `source`. */
export function defaultStartRules(source: string): string[] {
  return ["start", ...rulesOf(source).map((rule) => rule.name).filter((name) => name.startsWith("probe_"))];
}

/** The word alphabet: the letters of `form.letter`, then every other character the grammars name, whitespace aside. */
export function wordAlphabet(...rules: GrammarRules[]): { letters: string[]; symbols: string[] } {
  // default inventory: the alphabet is a table built for the default, whose letters both grammars are tried on
  const letters = Object.values(defaultFormInventory().sets["form.letter"]!);
  const inLetters = new Set(letters.join(""));
  const others = new Set(rules.flatMap((of) => [...grammarCharacters(of)]).filter((char) => !inLetters.has(char) && !/\s/.test(char)));
  return { letters, symbols: [...letters, ...[...others].sort()] };
}

/** Every string over `alphabet` from length `from` to `to`, shortest first. */
function stringsOver(alphabet: readonly string[], from: number, to: number): string[] {
  const out: string[] = [];
  let layer = [""];
  for (let length = 1; length <= to; length++) {
    layer = layer.flatMap((head) => alphabet.map((symbol) => head + symbol));
    if (length >= from) out.push(...layer);
  }
  return out;
}

/** The strings drawn from each alternative of `source`'s rules (grammar-walk.ts), kept for the process. */
function drawnFrom(source: string, startRules: readonly string[], alphabet: readonly string[], walks: number, seed: number): string[] {
  const key = `${startRules.join(",")} ${alphabet.join("")} ${walks} ${seed}\n${source}`;
  let strings = drawnStrings.get(key);
  if (!strings) {
    strings = drawAlternatives(rulesOf(source), { startRules, alphabet, walks, seed }).map((draw) => draw.text);
    drawnStrings.set(key, strings);
  }
  return strings;
}

/** The strings compared: the exhaustive ones, then those drawn from either grammar not among them. */
export function wordDiffStrings(a: string, b: string, options: WordDiffOptions = {}): string[] {
  const { symbolLength, letterLength, walks, seed } = { ...DEFAULTS, ...options };
  const startRules = options.startRules ?? defaultStartRules(a);
  const { letters, symbols } = wordAlphabet(rulesOf(a), rulesOf(b));
  const strings = new Set([...stringsOver(symbols, 1, symbolLength), ...stringsOver(letters, symbolLength + 1, letterLength)]);
  for (const source of new Set([a, b])) for (const text of drawnFrom(source, startRules, symbols, walks, seed)) strings.add(text);
  return [...strings];
}

type Expectation = { type: string; text?: string; description?: string; ignoreCase?: boolean; inverted?: boolean; parts?: unknown };

function sameExpectation(x: Expectation, y: Expectation): boolean {
  return x.type === y.type && x.text === y.text && x.description === y.description && x.ignoreCase === y.ignoreCase && x.inverted === y.inverted && (x.type !== "class" || JSON.stringify(x.parts) === JSON.stringify(y.parts));
}

/** Whether two library results reject with the same error: each a function of where it failed and what it expected there. */
function sameRejection(x: peggy.LibraryResults, y: peggy.LibraryResults): boolean {
  const leftover = (r: peggy.LibraryResults) => (r.peg$result === r.peg$FAILED ? -1 : r.peg$currPos);
  const [ex, ey] = [x.peg$maxFailExpected as Expectation[], y.peg$maxFailExpected as Expectation[]];
  return x.peg$maxFailPos === y.peg$maxFailPos && leftover(x) === leftover(y) && ex.length === ey.length && ex.every((e, i) => sameExpectation(e, ey[i]!));
}

/** How `parser` reads `text` from `startRule`: its analysis, or its error's offset, message and shown expected list. */
function outcome(parser: peggy.Parser, text: string, startRule: string): string {
  try {
    return `accepts ${JSON.stringify(parser.parse(text, { startRule }))}`;
  } catch (error) {
    if (!(error instanceof parser.SyntaxError)) throw error;
    return `rejects at ${error.location.start.offset}: ${error.message} (shown: ${shownExpected(error.expected) ?? "nothing"})`;
  }
}

const accepted = (r: peggy.LibraryResults, text: string) => r.peg$result !== r.peg$FAILED && r.peg$currPos === text.length;

/** Each string of `wordDiffStrings` that the grammars `a` and `b` read differently from a start rule, up to `limit`. */
export function diffWordGrammars(a: string, b: string, options: WordDiffOptions = {}): WordDiffReport {
  const limit = options.limit ?? DEFAULTS.limit;
  const rejections = options.rejections ?? true;
  const startRules = options.startRules ?? defaultStartRules(a);
  const [pa, pb] = [compile(a, startRules).parser, compile(b, startRules).parser];
  const strings = wordDiffStrings(a, b, { ...options, startRules });
  const differences: WordDifference[] = [];
  for (const startRule of startRules) {
    for (const text of strings) {
      const ra = pa.parse(text, { startRule, peg$library: true });
      const rb = pb.parse(text, { startRule, peg$library: true });
      const [okA, okB] = [accepted(ra, text), accepted(rb, text)];
      if (okA && okB ? JSON.stringify(ra.peg$result) === JSON.stringify(rb.peg$result) : !okA && !okB && (!rejections || sameRejection(ra, rb))) continue;
      const [oa, ob] = [outcome(pa, text, startRule), outcome(pb, text, startRule)];
      if (oa === ob) continue;
      differences.push({ text, startRule, a: oa, b: ob });
      if (differences.length >= limit) return { strings: strings.length, differences };
    }
  }
  return { strings: strings.length, differences };
}

/** One difference as a line: the string, its start rule, and each grammar's outcome. */
export function formatWordDifference(d: WordDifference): string {
  return `\`${d.text}\` from ${d.startRule}: a ${d.a}; b ${d.b}`;
}
