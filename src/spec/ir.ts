/**
 * The IR (ageben-spec.md#the-ir): one record per spec sentence, from its readings and the shared answers only. The IR
 * never re-derives a reading and never walks the parse tree (docs/meta/interpreter.md#parse-or-reading); a field a
 * spec needs that no reading carries is a finding for the interpreter, never a lookup here.
 */
import { statementKind, type StatementKind } from "../interpret/kinds.js";
import { buildLog } from "../interpret/log.js";
import type { Link, Reading } from "../interpret/types.js";
import type { ClassifyTables } from "../parse/classify.js";
import { morphGlossLine } from "../parse/morph-gloss.js";
import { isParseRejection } from "../parse/try-parse.js";
import { rootSense } from "../parse/morph-gloss-labels.js";
import type { Ending } from "../parse/types.js";
import { project } from "../realize/meaning.js";
import { NO_KEY, tripEntry, type Trip } from "../round-trip/round-trip.js";
import type { SpecFile, SpecRecord, SpecSentence, SpecTopic } from "./types.js";
import { ENDING } from "../grammar/jobs.generated.js";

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
  // A compound topic's root is its roots joined by `x` (read-context.ts), glossed root by root as the morph gloss
  // glosses an x word (`deadline-x-cost`); a name ending titles the name (`Ana-x-Ageran`), never a lexicon row.
  const roots = link.values?.["built"] === "compound" ? root.split("x") : [root];
  const named = ending === ENDING.named || ending === ENDING.nameInstance;
  const gloss = roots
    .map((r, i) => rootSense(r, ending as Ending, tables, { named, nameLast: named && i === roots.length - 1 }))
    .join("-x-");
  return { root, ending, gloss };
}

/** Every kind the readings give, in order, without repeats. */
function kindsOf(readings: readonly Reading[]): StatementKind[] {
  return [...new Set(readings.flatMap(statementKind))];
}

/** The gloss line, or the first line of why there is none when the parser rejects the sentence. */
function glossOf(text: string, tables: ClassifyTables): string {
  try {
    return morphGlossLine(text, tables);
  } catch (error) {
    if (!isParseRejection(error)) throw error;
    // fallback: a spec sentence is user input, and the record reports why it has no gloss.
    return `(none: ${firstLine(error)})`;
  }
}

/** The log closes a turn with `.` (`buildLog`), so the trip reads the sentence closed too, never as a phrase. */
const closed = (text: string): string => (/[.?!]$/.test(text.trim()) ? text.trim() : `${text.trim()}.`);

/**
 * The sentence's round trip, read on its own in a one-turn log as `readTurn` reads a closed doc example: a sentence the
 * log rejects is `skipped:noParse`, as `roundTrip` files it. The rejection is read from the log, never caught, so a
 * throw from the log or from `project` (readings always project) is a bug and stays one.
 */
function tripOf(spec: SpecFile, sentence: SpecSentence): Trip {
  const ageben = closed(sentence.text);
  const source = `${spec.path}:${sentence.line}`;
  const skipped = (verdict: Trip["verdict"], detail?: string): Trip => ({ source, ageben, verdict, key: NO_KEY, partKeys: [], ...(detail ? { detail } : {}) });
  const log = buildLog([{ speaker: "A", at: 0, text: ageben }], spec.tables);
  const rejected = log.rejected[0];
  if (rejected) return skipped("skipped:noParse", firstLine(rejected.error));
  const readings = log.readings;
  return tripEntry({ ageben, source, readings, meanings: project(readings, spec.tables) }, spec.tables);
}

/** The spec's IR: one record per sentence, in file order, those the log rejected included (no kind, no meaning). */
export function specRecords(spec: SpecFile): SpecRecord[] {
  const byTurn = new Map(spec.log.entries.map((e) => [e.at, e]));
  let topic: SpecTopic | undefined;
  return spec.sentences.map((sentence) => {
    const readings = byTurn.get(sentence.turn)?.readings ?? [];
    for (const reading of readings) for (const link of reading.links) topic = topicOf(link, spec.tables) ?? topic;
    const meaning = project(readings, spec.tables);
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
