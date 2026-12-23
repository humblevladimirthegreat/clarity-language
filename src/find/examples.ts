/** The parsed Ageben examples on a docs page, as the docs lint reads them. */
import { classify, type ClassifyTables } from "../parse/classify.js";
import { collectAmbiguity } from "../parse/ambiguity.js";
import { allReadings, readParse } from "../interpret/read.js";
import type { Reading } from "../interpret/types.js";
import type { LexWord, ParseResult } from "../parse/types.js";
import { wordConstructions } from "../parse/construction-trace.js";
import { corpusParse } from "../parse/corpus-parse.js";
import { parseWithTables } from "../parse/parse-core.js";
import { isParseRejection } from "../parse/try-parse.js";
import { parseWord } from "../forms/word.js";
import { fillSelf, hasSelfSlot } from "../learner-name.js";
import { classifyAgebenSpan, walkAgebenSpans } from "../lint/ageben-docs.js";
import { isAgebenLintCandidate, peelLintChunk } from "../lint/ageben-words.js";
import { flattenWords, type FoundWord } from "./query.js";

/** One Ageben span on a page, parsed: its words, constructions and readings. */
export type Example = {
  /** Filled span text used for display and parse (`SELF` → the default learner root). */
  text: string;
  /** Span body as stored on the page (unfilled). */
  source: string;
  /** Offset of the span in the original page. */
  index: number;
  /** What the doc lint classes the span as (`classifyAgebenSpan`). */
  cls: "sentence" | "phrase" | "word";
  /** The parse's words, flattened in order. */
  words: FoundWord[];
  /** Construction IDs the parse reports. */
  constructions: string[];
  /** Resume words bound to an antecedent in the same example. */
  boundResumes: Set<LexWord>;
  /** The reader's readings of the parse (`readParse`), top level; empty for a single word. Frames and frame order come from these. */
  readings: Reading[];
  /** `readings` and every reading nested in them (`allReadings`): what scope queries and `--diff` read `order` and `unordered` from. */
  allReadings: Reading[];
  /**
   * Set when the example is deliberately wrong, so no edit may rewrite it; the value is the reason: `struck out`
   * (inside a `~~…~~` pair), `unassigned-reserved.md` or `design-decisions.md` (any span of that page), or
   * `reject witness` / `reservation row` (a literal under `src/grammar/` that spells a row's rejected form).
   * It still matches and lists as any other example.
   */
  fixed?: string;
};

/**
 * The sentence parse a pass uses: the current `parseWithTables` by default, or an older parser's for `--diff`.
 * Only `resolve.anaphors`, `constructions` and the tree are read from its result, and the reader reads it.
 */
export type FindParse = (text: string, tables: ClassifyTables, options: { constructions: boolean }) => unknown;

/** The reader a pass runs on each parse: the current `readParse`, or the one at `--diff` REV. */
export type FindRead = (result: unknown, tables: ClassifyTables) => Reading[];

/** A parser and the reader of the same commit; `all` is that reader's `allReadings`. */
export type FindParser = { parse: FindParse; read: FindRead; all: (readings: Reading[]) => Reading[] };

export const CURRENT_PARSER: FindParser = {
  parse: parseWithTables as FindParse,
  read: (result, tables) => readParse(result as ParseResult, { tables }),
  all: allReadings,
};

/**
 * The current parser, reading each parse with constructions from the corpus cache (`src/parse/corpus-parse.ts`): for a
 * walk over the grammar pages, whose texts the doc example index parses too.
 */
export const CORPUS_PARSER: FindParser = {
  ...CURRENT_PARSER,
  parse: ((text, tables, options) => (options.constructions ? corpusParse(text, tables) : parseWithTables(text, tables, options))) as FindParse,
};

type ParsedShape = {
  constructions?: string[];
  resolve?: { anaphors?: { pronoun: LexWord; antecedent?: unknown; kind?: string }[] };
};

/** The names of the parse rejections: a REV bundle's parser throws its own copies of the classes, so `instanceof` misses them. */
const REJECTION_NAMES = new Set(["WordParseError", "SentenceParseError", "ConstructionError", "UnknownWordError"]);

/** True when `error` is a parse rejection, from the current parser or a REV bundle's (`isParseRejection`, or by class name). */
export function isFindRejection(error: unknown): boolean {
  return isParseRejection(error) || (error instanceof Error && REJECTION_NAMES.has(error.name));
}

/** Runs `run`; a parse rejection becomes `undefined`, and any other throw (a bug, a reader crash) is rethrown. */
function unlessFindRejected<T>(run: () => T): T | undefined {
  try {
    return run();
  } catch (error) {
    if (isFindRejection(error)) return undefined;
    throw error;
  }
}

export type UnparsedSpan = {
  text: string;
  index: number;
  cls: "sentence" | "phrase" | "word";
};

function chunksOf(text: string): string[] {
  return text.trim().split(/\s+/).map((chunk) => peelLintChunk(chunk).core);
}

/** True when a stored chunk is the parsed word, a `SELF` slot, or a placeholder stub (`th#N` → `th#`). */
function chunkMatchesRaw(chunk: string, raw: string): boolean {
  const core = peelLintChunk(chunk).core;
  if (core === raw) return true;
  if (fillSelf(core) === raw) return true;
  const stripped = findParseText(core);
  return stripped === raw || fillSelf(stripped) === raw;
}

/** Map parsed words onto chunk indexes in the stored span (`A ol B` → `ol` at 1). */
function alignWordPositions(source: string, words: FoundWord[]): FoundWord[] {
  const chunks = source.trim().split(/\s+/).filter((chunk) => chunk.length > 0);
  const used = new Set<number>();
  return words.map((item) => {
    const i = chunks.findIndex((chunk, idx) => {
      if (used.has(idx)) return false;
      return chunkMatchesRaw(chunk, item.word.raw);
    });
    if (i >= 0) used.add(i);
    return { ...item, position: i };
  });
}

export function parseExample(
  text: string,
  cls: Example["cls"],
  tables: ClassifyTables,
  parser: FindParser = CURRENT_PARSER,
): Omit<Example, "text" | "index" | "cls" | "source"> | null {
  // A span the parser rejects is null (the docs lint reports it); any other throw, in the parse or in the work after it, is a bug.
  if (cls === "word") {
    const { core } = peelLintChunk(text.trim());
    if (!isAgebenLintCandidate(core)) return null;
    const word = unlessFindRejected(() => classify(parseWord(core, tables.wordParser), tables));
    if (!word) return null;
    return { words: [{ word, unit: "", position: 0 }], constructions: wordConstructions(word), boundResumes: new Set(), readings: [], allReadings: [] };
  }
  const result = unlessFindRejected(() => parser.parse(text.trim(), tables, { constructions: true }) as ParsedShape);
  if (!result) return null;
  const readings = parser.read(result, tables);
  const boundResumes = new Set<LexWord>();
  for (const bind of result.resolve?.anaphors ?? []) {
    // A topic pronoun spells its own root, not a cut of its antecedent's, so it counts as a use; so does a name whose
    // `-x` is bound to a group already named (`zazozonx`, collectives.md#associate-set-resolution).
    if (bind.antecedent && bind.kind !== "topic" && bind.kind !== "group") boundResumes.add(bind.pronoun);
  }
  return {
    words: flattenWords(result, chunksOf(text), readings),
    constructions: result.constructions ?? [],
    boundResumes,
    readings,
    allReadings: parser.all(readings),
  };
}

export type PageSpans = { examples: Example[]; unparsed: UnparsedSpan[] };

const FIND_PLACEHOLDER = /\b(?!SELF\b)[A-Z][A-Z0-9₀-₉]*\b/g;

/** Teaching stubs (`el …`, `A xol B`) keep the Ageben; drop slots the lint calls a template. */
export function findParseText(source: string): string {
  return source
    .replace(/(^|\s)(?:…|\.\.\.)(?=\s|$)/g, " ")
    .replace(FIND_PLACEHOLDER, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function parseSpanBody(
  source: string,
  tables: ClassifyTables,
  parser: FindParser = CURRENT_PARSER,
): Omit<Example, "index" | "source"> | null {
  const filled = fillSelf(source);
  const direct = classifyAgebenSpan(filled);
  const candidates: { text: string; cls: Example["cls"] }[] = [];
  if (direct === "sentence" || direct === "phrase" || direct === "word") {
    candidates.push({ text: filled.trim(), cls: direct });
  } else {
    const stripped = findParseText(filled);
    const cls = stripped ? classifyAgebenSpan(stripped) : "unclassified";
    if (cls === "sentence" || cls === "phrase" || cls === "word") {
      candidates.push({ text: stripped, cls });
    }
  }
  for (const { text, cls } of candidates) {
    const parsed = parseExample(text, cls, tables, parser);
    if (parsed) return { text, cls, ...parsed };
  }
  return null;
}

/** Parse one stored Ageben body (a Markdown span, a string literal, or a TSV cell). */
export function collectBodySpan(
  source: string,
  index: number,
  tables: ClassifyTables,
  parser: FindParser = CURRENT_PARSER,
): Example | UnparsedSpan {
  const parsed = parseSpanBody(source, tables, parser);
  if (parsed) {
    const filled = fillSelf(source).trim();
    const words = parsed.text === filled ? parsed.words : alignWordPositions(source, parsed.words);
    return { ...parsed, words, source, index };
  }
  const filled = fillSelf(source);
  const cls = classifyAgebenSpan(filled);
  return {
    text: source.trim(),
    index,
    cls: cls === "sentence" || cls === "phrase" || cls === "word" ? cls : "word",
  };
}

function isExample(span: Example | UnparsedSpan): span is Example {
  return "words" in span;
}

/** True when the span at `index` sits between a `~~` and its closing `~~` on its own line (a struck-out negative). */
function isStruckOut(markdown: string, index: number, length: number): boolean {
  const lineStart = markdown.lastIndexOf("\n", index - 1) + 1;
  const lineEnd = markdown.indexOf("\n", index + length);
  const before = markdown.slice(lineStart, index).split("~~").length - 1;
  const after = markdown.slice(index + length, lineEnd < 0 ? undefined : lineEnd).split("~~").length - 1;
  return before % 2 === 1 && after > 0;
}

/**
 * Sentence, phrase, and single-word examples on a page (templates and fragments are skipped).
 * Walks the original Markdown; `SELF` is filled only when parsing a span.
 */
export function collectPageSpans(markdown: string, tables: ClassifyTables, parser: FindParser = CURRENT_PARSER): PageSpans {
  const examples: Example[] = [];
  const unparsed: UnparsedSpan[] = [];
  walkAgebenSpans(markdown, {
    text: (source, index) => {
      const span = collectBodySpan(source, index, tables, parser);
      if (isExample(span)) examples.push(isStruckOut(markdown, index, source.length) ? { ...span, fixed: "struck out" } : span);
      else unparsed.push(span);
    },
  });
  return { examples, unparsed };
}

/** Sentence, phrase, and single-word examples on a page (templates and fragments are skipped). */
export function collectExamples(markdown: string, tables: ClassifyTables): Example[] {
  return collectPageSpans(markdown, tables).examples;
}

/** Reparse a patched span. `null` is success; a string is the failure reason. */
export function reparseSpan(
  text: string,
  cls: Example["cls"],
  tables: ClassifyTables,
  checkAmbiguity = false,
): string | null {
  const parsed = parseSpanBody(text, tables);
  if (!parsed) {
    const filled = hasSelfSlot(text) ? fillSelf(text) : text;
    if (!parseExample(filled, cls, tables)) return "does not parse";
  }
  const forTrees = parsed?.text ?? (hasSelfSlot(text) ? fillSelf(text) : text);
  if (checkAmbiguity && collectAmbiguity(forTrees, tables).length > 0) return "two trees";
  return null;
}
