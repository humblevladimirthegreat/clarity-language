/**
 * The checks on evidence (ageben-spec.md#checks): what a spec still asks (`question`), a closed general claim backed
 * only by weak evidence (`thinEvidence`), and a fact that says nothing of how it is known (`noChannel`). Each reads
 * the spec's log of readings through the shared answers (`statementKind`, `framePath`, `evidenceOf`), never the parse
 * tree (docs/meta/interpreter.md#parse-or-reading).
 */
import { evidenceOf } from "../interpret/evidence.js";
import { statementKind } from "../interpret/kinds.js";
import { framePath, readingTree, type FramePath } from "../interpret/match.js";
import type { Frame, Reading } from "../interpret/types.js";
import type { Check, Finding, SpecFile, SpecSentence } from "./types.js";
import { ENDING } from "../parse/ending-jobs.js";
import { SERIES } from "../parse/series-jobs.js";

/** The MAY stance (knowing.md#follow-up-endings-may): its `-l` form, `thomal`, asks whether it is so. */
const MAY = "overlay:may:stance";
/** The universal restrictor `hual` / `huam` (usually-vs-must.md#a-general-claim-and-how-you-know-it). */
const RESTRICTOR = "lexReading:restrictor";
/** The only weak strength: `-r`, evidence you could only gesture at (evidentiality.md#evidence-strength). */
const WEAK = ENDING.resume;

/** One reading of the spec, nested ones included, with its frame path and the sentence it belongs to. */
type Placed = { reading: Reading; path: FramePath; sentence: SpecSentence };

/** Every reading of the spec's log, in text order, with its path; those of a sentence the spec does not hold are left out. */
function placedReadings(spec: SpecFile): Placed[] {
  const sentenceOfTop = new Map<Reading, SpecSentence>();
  for (const entry of spec.log.entries) {
    const sentence = spec.sentences[entry.at];
    if (sentence) for (const reading of entry.readings) sentenceOfTop.set(reading, sentence);
  }
  const tree = readingTree(spec.log.readings);
  const out: Placed[] = [];
  for (const reading of tree.keys()) {
    const path = framePath(reading, tree);
    const sentence = sentenceOfTop.get(path.readings[0]!);
    if (sentence) out.push({ reading, path, sentence });
  }
  return out;
}

/** The sentences, in file order without repeats, of the placed readings that pass `test`. */
function sentencesWhere(spec: SpecFile, test: (placed: Placed) => boolean): SpecSentence[] {
  const hit = new Set(placedReadings(spec).filter(test).map((p) => p.sentence));
  return spec.sentences.filter((s) => hit.has(s));
}

const quote = (sentence: SpecSentence): string => `\`${sentence.text}\`${sentence.english ? ` (${sentence.english})` : ""}`;

/** A top-level reading asks: a question kind, or the MAY stance in its `-l` form, `thomal` (whether it is so). */
const asks = ({ reading, path }: Placed): boolean =>
  path.readings.length === 1 && (statementKind(reading).includes("question") || reading.frames.some((f) => f.key === MAY && f.values["ending"] === ENDING.concrete));

/** A spec ready to implement asks nothing: each sentence that asks is a question still open (fail). */
export const question: Check = (spec) =>
  sentencesWhere(spec, asks).map(
    (s): Finding => ({ check: "question", level: "fail", ids: [s.id], message: `${s.id} is a question, not a statement: ${quote(s)}; answer it before the spec is ready to implement` }),
  );

/** A closed universal: the fence `zual` (series `ua`, ending `-l`) or the restrictor `hual`; `-m` leaves exceptions open. */
const closedUniversal = (frame: Frame): boolean =>
  frame.values["series"] === SERIES.everythingBut && frame.values["ending"] === ENDING.concrete && (frame.family === "binder" || frame.key === RESTRICTOR);

/** The reading's own frames hold a closed universal, and every channel strength on its path is the weak `-r`. */
const thin = ({ reading, path }: Placed): boolean => {
  if (!reading.frames.some(closedUniversal)) return false;
  const strengths = evidenceOf(path).flatMap((e) => (e.channel && e.strength ? [e.strength] : []));
  return strengths.length > 0 && strengths.every((s) => s === WEAK);
};

/** A closed general claim (no exceptions) backed only by weak evidence (warn): close it on better evidence, or open it with `-m`. */
export const thinEvidence: Check = (spec) =>
  sentencesWhere(spec, thin).map(
    (s): Finding => ({
      check: "thinEvidence",
      level: "warn",
      ids: [s.id],
      message: `${s.id} allows no exceptions on weak (\`-r\`) evidence only: ${quote(s)}; give stronger evidence or leave exceptions open (\`-m\`)`,
    }),
  );

/** A top-level fact reading whose path carries no channel (a nested clause is backed by its sentence's channel). */
const unsourced = ({ reading, path }: Placed): boolean => path.readings.length === 1 && statementKind(reading).includes("fact") && !evidenceOf(path).some((e) => e.channel);

/** A fact that says nothing of how it is known (warn): a channel tells the implementer what the claim rests on. */
export const noChannel: Check = (spec) =>
  sentencesWhere(spec, unsourced).map(
    (s): Finding => ({ check: "noChannel", level: "warn", ids: [s.id], message: `${s.id} states a fact with no evidence channel: ${quote(s)}; say how it is known` }),
  );
