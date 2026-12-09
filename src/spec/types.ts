/**
 * Ageben Spec: the types every part of `src/spec/` shares. A spec file is one log of Ageben sentences, each tagged with
 * an id and paired with its English; the IR is one record per sentence, built only from the readings and the shared
 * answers (docs/meta/interpreter.md#parse-or-reading); a check is a query over the spec's log of readings, or a solver
 * job on it.
 */
import type { StatementKind } from "../interpret/kinds.js";
import type { Log } from "../interpret/log.js";
import type { ClassifyTables } from "../parse/classify.js";
import type { MeaningReading } from "../realize/meaning.js";
import type { Trip } from "../round-trip/round-trip.js";

/** One sentence of a spec file: one turn of its log. */
export type SpecSentence = {
  /** Its `@ id` tag, or `L<line>` with none. */
  id: string;
  /** Its line in the file, 1-based. */
  line: number;
  text: string;
  /** The `= English` line(s) after it, joined by a space. */
  english?: string;
  /** Its turn: the index into the log's turns (`LogEntry.at`, `Rejected.at`). */
  turn: number;
};

/** A sentence the log did not take, with the first line of the log's error. */
export type SpecRejected = { id: string; line: number; error: string };

/** A spec file read: its sentences in order, their log, the sentences the log rejected, and the tables it was read with. */
export type SpecFile = {
  path: string;
  sentences: SpecSentence[];
  log: Log;
  rejected: SpecRejected[];
  tables: ClassifyTables;
};

/**
 * The topic a sentence is said under: the root and ending of the topic word that set it, and the English the morph
 * gloss gives that root (the root itself when it has none).
 */
export type SpecTopic = { root: string; ending: string; gloss: string };

/** The IR: one record per sentence (ageben-spec.md#the-ir). */
export type SpecRecord = {
  id: string;
  line: number;
  topic?: SpecTopic;
  /** Every kind `statementKind` gives for the sentence's readings, in order, without repeats; empty when it has none. */
  kind: StatementKind[];
  english?: string;
  /** The morph gloss line. */
  gloss: string;
  /** The meaning view of each of the sentence's readings. */
  meaning: MeaningReading[];
  /** The sentence's round trip. */
  trip: Trip;
};

/** The checks, one per row of ageben-spec.md#checks. */
export type CheckName =
  | "unparsed"
  | "incomplete"
  | "question"
  | "clash"
  | "tension"
  | "left"
  | "thinEvidence"
  | "openList"
  | "noChannel"
  | "revisable"
  | "sketch"
  | "assumedConsent"
  | "nameBeforeGlossary";

/** What a check found: its level, and the ids of the sentences it is about. */
export type Finding = {
  check: CheckName;
  level: "fail" | "warn" | "note";
  ids: string[];
  message: string;
};

export type Check = (spec: SpecFile, records: SpecRecord[]) => Finding[] | Promise<Finding[]>;
