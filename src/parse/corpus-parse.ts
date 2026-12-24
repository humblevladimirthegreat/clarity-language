/**
 * One parse a process of each text many readers parse: the doc corpus, which the doc example index (`llm-examples.ts`),
 * the find walk the accounting guard runs over the grammar pages (`CORPUS_PARSER`, `src/find/examples.ts`), the page
 * lint (`src/lint/ageben-docs.ts`, `src/lint/word-bank-docs.ts`), the reader sweep and the gloss index's test read here,
 * so a shard or a lint run parses each text once (docs/meta/testing.md#test-hooks, shard groups); and the turns the
 * round trip reads (`keptPlainParse`, `src/round-trip/corpus.ts`), variants and realized lines among them, which the
 * realizer's check and the comparison of readings then parse again; and the grammar rows' witnesses
 * (`src/grammar/check.ts`), which several checks read. A parse is made with its constructions, as the index and the find
 * walk need; a rejection is kept and thrown again. A caller never changes a parse it reads, since every other reader of
 * the text gets the same one.
 */
import type { ClassifyTables } from "./classify.js";
import { parseWithTables } from "./parse-core.js";
import { isParseRejection, unlessRejected } from "./try-parse.js";
import type { ParseResult } from "./types.js";

const parses = new WeakMap<ClassifyTables, Map<string, ParseResult | Error>>();

/** `parseWithTables(text, tables, { constructions: true })`, made once a process for each text and tables. */
export function corpusParse(text: string, tables: ClassifyTables): ParseResult {
  let known = parses.get(tables);
  if (!known) parses.set(tables, (known = new Map()));
  const kept = known.get(text);
  if (kept instanceof Error) throw kept;
  if (kept) return kept;
  try {
    const parsed = parseWithTables(text, tables, { constructions: true });
    known.set(text, parsed);
    return parsed;
  } catch (error) {
    if (isParseRejection(error)) known.set(text, error);
    throw error;
  }
}

/** {@link corpusParse}, or `undefined` when the text is rejected; any other throw is rethrown. */
export function tryCorpusParse(text: string, tables: ClassifyTables): ParseResult | undefined {
  return unlessRejected(() => corpusParse(text, tables));
}

/**
 * The parse {@link corpusParse} already holds for a text it accepted, or `undefined`: a peek that never parses and never
 * adds a text, so a caller whose text no one parses again leaves the table as it was.
 */
export function heldCorpusParse(text: string, tables: ClassifyTables): ParseResult | undefined {
  const kept = parses.get(tables)?.get(text);
  return kept instanceof Error ? undefined : kept;
}

/**
 * `parseWithTables(text, tables)` with no options: the parse {@link heldCorpusParse} holds without its `constructions`,
 * which is all that option adds; else a fresh parse, kept nowhere, a rejection thrown as it throws.
 */
export function plainParse(text: string, tables: ClassifyTables): ParseResult {
  const held = heldCorpusParse(text, tables);
  return held ? withoutConstructions(held) : parseWithTables(text, tables);
}

/** {@link plainParse}, with the text's parse or rejection kept as {@link corpusParse} keeps it: for a text parsed again later. */
export function keptPlainParse(text: string, tables: ClassifyTables): ParseResult {
  return withoutConstructions(corpusParse(text, tables));
}

function withoutConstructions({ constructions: _constructions, ...plain }: ParseResult): ParseResult {
  return plain;
}
