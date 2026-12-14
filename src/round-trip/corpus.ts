/**
 * The doc-example corpus the meaning-view test and the round trip share (docs/meta/realizer.md#round-trip): every doc
 * example read as a one-turn log and projected, once per process.
 */
import { buildLog } from "../interpret/log.js";
import { readParse } from "../interpret/read.js";
import type { Reading } from "../interpret/types.js";
import type { ClassifyTables } from "../parse/classify.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { parseWithTables } from "../parse/parse-core.js";
import { isParseRejection } from "../parse/try-parse.js";
import type { ParseResult } from "../parse/types.js";
import { buildExampleIndex } from "../parse/llm-examples.js";
import { type MeaningReading, project } from "../realize/meaning.js";
import { GRAMMAR_DIR } from "../repo-paths.js";

/** One doc example with its readings (read as a one-turn log) and their projection. */
export type CorpusEntry = { ageben: string; source: string; readings: Reading[]; meanings: MeaningReading[] };

/** A doc example the log rejected, with the first line of why. */
export type Unparsed = { ageben: string; source: string; error: string };

/** The read examples; the ones that do not parse; and `<source> <ageben>: <message>` for each that did not project. */
export type Corpus = { entries: CorpusEntry[]; unparsed: Unparsed[]; failures: string[] };

/** The speaker of every one-turn log. Opaque: no reading depends on its spelling. */
const SPEAKER = "A";

/**
 * True when a text is a phrase: its last sentence has no end mark (`ael bonam`, `zragel oel zrazal`). The realizer spells
 * that sentence with none, since with a period a verbless phrase is a short reply (fill-ask-jobs.md#short-replies).
 */
export const isPhrase = (text: string): boolean => !/[.?!]$/.test(text.trim());

/** A turn the log (or, for a phrase, the parser) rejects: the text does not parse. Its message is the first line of why. */
export class TurnRejected extends Error {
  override name = "TurnRejected";
}

/**
 * A text's top-level readings, read as one turn of a log (`buildLog`), so links and pronouns cross its sentences. Throws
 * `TurnRejected` with the log's reason when the turn is rejected; any other throw (a reader bug) passes through. A phrase
 * is read as written: the log closes a turn with `.`, which would make the phrase a sentence. One turn has one speaker,
 * as a parse with no `speakers` reads it.
 */
export function readTurn(text: string, tables: ClassifyTables, source?: string): Reading[] {
  if (text.trim() && isPhrase(text)) {
    let parsed: ParseResult;
    try {
      parsed = parseWithTables(text.trim(), tables);
    } catch (error) {
      if (!isParseRejection(error)) throw error;
      throw new TurnRejected(error.message.split("\n")[0]);
    }
    return readParse(parsed, { tables, text: source ?? "t" });
  }
  const log = buildLog([{ speaker: SPEAKER, at: 0, text }], tables, source === undefined ? {} : { text: source });
  const rejected = log.rejected[0];
  if (rejected) throw new TurnRejected(rejected.error.split("\n")[0]);
  return log.readings;
}

const cache = new WeakMap<ClassifyTables, Corpus>();

/** Every doc example, read and projected once per process. */
export function corpus(tables: ClassifyTables = loadDefaultTables()): Corpus {
  const cached = cache.get(tables);
  if (cached) return cached;
  const out: Corpus = { entries: [], unparsed: [], failures: [] };
  for (const example of buildExampleIndex(GRAMMAR_DIR, tables)) {
    let readings: Reading[];
    try {
      readings = readTurn(example.ageben, tables, example.source);
    } catch (error) {
      if (!(error instanceof TurnRejected)) throw error;
      out.unparsed.push({ ageben: example.ageben, source: example.source, error: (error as Error).message });
      continue; // The reader sweep reports these too.
    }
    try {
      out.entries.push({ ageben: example.ageben, source: example.source, readings, meanings: project(readings, tables) });
      // fallback: a reading that does not project is reported, not hidden: the round trip files it as `skipped:project` and the meaning-view test fails on any.
    } catch (error) {
      out.failures.push(`${example.source} ${example.ageben}: ${(error as Error).message}`);
    }
  }
  cache.set(tables, out);
  return out;
}
