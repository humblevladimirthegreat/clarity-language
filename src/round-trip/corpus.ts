/**
 * The doc-example corpus the meaning-view test and the round trip share (docs/meta/round-trip.md): every doc
 * example read as a one-turn log and projected, once per process.
 */
import { invariant } from "../assert.js";
import { buildLog, type LogParse } from "../interpret/log.js";
import { readParse } from "../interpret/read.js";
import type { Reading } from "../interpret/types.js";
import type { ClassifyTables } from "../parse/classify.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { parseWithTables } from "../parse/parse-core.js";
import { keptPlainParse } from "../parse/corpus-parse.js";
import { isParseRejection } from "../parse/try-parse.js";
import type { ParseResult } from "../parse/types.js";
import { buildExampleIndex } from "../parse/llm-examples.js";
import { type MeaningReading, project } from "../realize/meaning.js";
import { GRAMMAR_DIR } from "../repo-paths.js";
import { memoByCache, type TripCache } from "./trip-cache.js";

/** One doc example with its readings (read as a one-turn log) and their projection. */
export type CorpusEntry = { ageben: string; source: string; readings: Reading[]; meanings: MeaningReading[] };

/** A doc example the log rejected, with the first line of why. */
export type Unparsed = { ageben: string; source: string; error: string };

/** The read examples; the ones that do not parse; and `<source> <ageben>: <message>` for each that did not project. */
export type Corpus = { entries: CorpusEntry[]; unparsed: Unparsed[] };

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
  return readTurnParsed(text, tables, source).readings;
}

/**
 * {@link readTurn}'s readings, with the parse with no options they were read from and its text (`closed`, as the log
 * closes the turn), for a next step that parses that text again (`morphGlossLine`'s `parsed`). The text is parsed once a
 * process, or not at all when `corpusParse` holds it, and its parse is kept there (`keptPlainParse`) for the readers that
 * parse the text next (`lineParse`, `canonicalText`): a caller never changes `parsed`.
 */
export function readTurnParsed(text: string, tables: ClassifyTables, source?: string): { readings: Reading[]; parsed: ParseResult; parsedText: string } {
  if (text.trim() && isPhrase(text)) {
    let parsed: ParseResult;
    try {
      parsed = keptPlainParse(text.trim(), tables);
    } catch (error) {
      if (!isParseRejection(error)) throw error;
      throw new TurnRejected(error.message.split("\n")[0]);
    }
    return { readings: readParse(parsed, { tables, text: source ?? "t" }), parsed, parsedText: text.trim() };
  }
  const turn = oneTurnParse(tables);
  // As written: the realizer and the round trip read the turn's own spelling, not its normal form (normalize.ts).
  const log = buildLog([{ speaker: SPEAKER, at: 0, text }], tables, { ...(source !== undefined && { text: source }), parse: turn.parse, asWritten: true });
  const rejected = log.rejected[0];
  if (rejected) throw new TurnRejected(rejected.error.split("\n")[0]);
  const plain = turn.plain();
  invariant(plain, `a turn the log read has no parse with no options: ${text}`);
  return { readings: log.readings, parsed: plain.parsed, parsedText: plain.text };
}

/**
 * The parse a one-turn log makes its parses with (`LogOptions.parse`), so the turn is parsed once. With no options: the
 * text's `keptPlainParse`, which stays in the table of parses, so a reader of it never changes it. With one speaker and
 * the same text: that parse with `resolve.speakers`, the only field `speakers` changes when one person speaks (`carriedFrames` keys its frames by
 * speaker, src/parse/carry.ts). Anything else parses fresh.
 */
export function oneTurnParse(tables: ClassifyTables): { parse: LogParse; plain: () => { text: string; parsed: ParseResult } | undefined } {
  let kept: { text: string; parsed: ParseResult } | undefined;
  const parse: LogParse = (text, given, options = {}) => {
    const keys = Object.keys(options);
    if (given === tables && !keys.length) return (kept = { text, parsed: keptPlainParse(text, tables) }).parsed;
    const { speakers } = options;
    if (given === tables && kept?.text === text && keys.length === 1 && speakers && new Set(speakers).size <= 1) {
      return { ...kept.parsed, resolve: { ...kept.parsed.resolve!, speakers } };
    }
    return parseWithTables(text, given, options);
  };
  return { parse, plain: () => kept };
}

/**
 * An entry whose readings (`read`) and meanings (`projectAll`) are computed when first asked for: a trip the trip cache
 * serves asks for neither. Its fields read as a fresh entry's do.
 */
export function lazyEntry(ageben: string, source: string, read: () => Reading[], projectAll: (readings: Reading[]) => MeaningReading[]): CorpusEntry {
  let readings: Reading[] | undefined;
  let meanings: MeaningReading[] | undefined;
  return {
    ageben,
    source,
    get readings() {
      return (readings ??= read());
    },
    get meanings() {
      return (meanings ??= projectAll(this.readings));
    },
  };
}

/** A doc example's readings projected; a throw names the example. */
function projectExample(readings: Reading[], tables: ClassifyTables, example: { ageben: string; source: string }): MeaningReading[] {
  try {
    return project(readings, tables);
  } catch (error) {
    throw new Error(`${example.source} ${example.ageben}: ${(error as Error).message}`, { cause: error });
  }
}

const memo = memoByCache<Corpus>();

/**
 * Every doc example, read and projected once per process. With a trip cache, a text whose turn it holds is not read:
 * one that read becomes an entry read only when asked for (`lazyEntry`), one rejected an `unparsed` with its message.
 */
export function corpus(tables: ClassifyTables = loadDefaultTables(), cache?: TripCache): Corpus {
  return memo(tables, cache, () => {
    const out: Corpus = { entries: [], unparsed: [] };
    for (const example of buildExampleIndex(GRAMMAR_DIR, tables)) {
      const { ageben, source } = example;
      const kept = cache?.turns.find(ageben);
      if (kept === true) {
        out.entries.push(lazyEntry(ageben, source, () => readTurn(ageben, tables, source), (readings) => projectExample(readings, tables, example)));
        continue;
      }
      if (kept !== undefined) {
        out.unparsed.push({ ageben, source, error: kept });
        continue;
      }
      let readings: Reading[];
      try {
        readings = readTurn(ageben, tables, source);
      } catch (error) {
        if (!(error instanceof TurnRejected)) throw error;
        cache?.turns.keep(ageben, error.message);
        out.unparsed.push({ ageben, source, error: error.message });
        continue; // The reader sweep reports these too.
      }
      cache?.turns.keep(ageben, true);
      out.entries.push({ ageben, source, readings, meanings: projectExample(readings, tables, example) });
    }
    return out;
  });
}
