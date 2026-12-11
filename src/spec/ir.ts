/**
 * The IR (ageben-spec.md#the-ir): one record per spec sentence, from its readings and the shared answers only. The IR
 * never re-derives a reading and never walks the parse tree (docs/meta/interpreter.md#parse-or-reading); a field a
 * spec needs that no reading carries is a finding for the interpreter, never a lookup here.
 */
import { statementKind, type StatementKind } from "../interpret/kinds.js";
import type { Link, Reading } from "../interpret/types.js";
import type { ClassifyTables } from "../parse/classify.js";
import { morphGlossLine } from "../parse/morph-gloss.js";
import { rootSense } from "../parse/morph-gloss-labels.js";
import type { Ending } from "../parse/types.js";
import { project, type MeaningReading } from "../realize/meaning.js";
import { readTurn } from "../round-trip/corpus.js";
import { NO_KEY, tripEntry, type Trip } from "../round-trip/round-trip.js";
import type { SpecFile, SpecRecord, SpecSentence, SpecTopic } from "./types.js";

const firstLine = (error: unknown): string => (error instanceof Error ? error.message : String(error)).split("\n")[0]!;

/**
 * The topic a link sets, if it sets one: a topic word (`xodozel`, `xodozer`) is a `unit:linker` link that carries its
 * noun's `root` and `ending` (a sentence linker carries a `gloss` instead; docs/meta/interpreter.md, links), and the
 * mention marker before a topic span is a `topic` link with the marker's root and ending. Its gloss is the English
 * the morph gloss gives the root (`rootSense`), so a reader who reads no Ageben can read the topic.
 */
function topicOf(link: Link, tables: ClassifyTables): SpecTopic | undefined {
  const root = link.values?.["root"];
  const ending = link.values?.["ending"];
  if (root === undefined || ending === undefined) return undefined;
  if (link.kind !== "topic" && link.key !== "unit:linker") return undefined;
  return { root, ending, gloss: rootSense(root, ending as Ending, tables) };
}

/** Every kind the readings give, in order, without repeats. */
function kindsOf(readings: readonly Reading[]): StatementKind[] {
  return [...new Set(readings.flatMap(statementKind))];
}

/** The gloss line, or the first line of why there is none. */
function glossOf(text: string, tables: ClassifyTables): string {
  try {
    return morphGlossLine(text, tables);
  } catch (error) {
    return `(none: ${firstLine(error)})`;
  }
}

/** The log closes a turn with `.` (`buildLog`), so the trip reads the sentence closed too, never as a phrase. */
const closed = (text: string): string => (/[.?!]$/.test(text.trim()) ? text.trim() : `${text.trim()}.`);

/**
 * The sentence's round trip, read on its own as `readTurn` reads a doc example: a sentence that does not read is
 * `skipped:noParse`, readings that do not project `skipped:project`, as `roundTrip` files them.
 */
function tripOf(spec: SpecFile, sentence: SpecSentence): Trip {
  const ageben = closed(sentence.text);
  const source = `${spec.path}:${sentence.line}`;
  const skipped = (verdict: Trip["verdict"], detail?: string): Trip => ({ source, ageben, verdict, key: NO_KEY, partKeys: [], ...(detail ? { detail } : {}) });
  let readings: Reading[];
  try {
    readings = readTurn(ageben, spec.tables);
  } catch (error) {
    return skipped("skipped:noParse", firstLine(error));
  }
  let meanings: MeaningReading[];
  try {
    meanings = project(readings, spec.tables);
  } catch (error) {
    return skipped("skipped:project", firstLine(error));
  }
  return tripEntry({ ageben, source, readings, meanings }, spec.tables);
}

/** The spec's IR: one record per sentence, in file order, those the log rejected included (no kind, no meaning). */
export function specRecords(spec: SpecFile): SpecRecord[] {
  const byTurn = new Map(spec.log.entries.map((e) => [e.at, e]));
  let topic: SpecTopic | undefined;
  return spec.sentences.map((sentence) => {
    const readings = byTurn.get(sentence.turn)?.readings ?? [];
    for (const reading of readings) for (const link of reading.links) topic = topicOf(link, spec.tables) ?? topic;
    let meaning: MeaningReading[] = [];
    try {
      meaning = project(readings, spec.tables);
    } catch {
      // The trip files it as `skipped:project`.
    }
    return {
      id: sentence.id,
      line: sentence.line,
      ...(topic ? { topic } : {}),
      kind: kindsOf(readings),
      ...(sentence.english !== undefined ? { english: sentence.english } : {}),
      gloss: glossOf(sentence.text, spec.tables),
      meaning,
      trip: tripOf(spec, sentence),
    };
  });
}
