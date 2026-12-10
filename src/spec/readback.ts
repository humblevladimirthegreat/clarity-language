/**
 * The read-back (ageben-spec.md#implementation-and-read-back, step 3): the implementer's own Ageben summary of what it
 * built, held against the spec. Both are spec files. Pairing follows the matcher (docs/meta/interpreter.md#matching):
 * a spec sentence pairs with a summary sentence not yet paired whose claims its own claims match as the query (`match`
 * binds for each reading, in order); a summary claim pairs at most once. Two passes, each over the spec in file order:
 * first each spec sentence takes a summary sentence of the same text (trimmed) whose claims match, so an earlier spec
 * sentence cannot take a later one's copy; then each one still unpaired takes the first that matches. The matcher reads
 * only the claim, so a ban turned permission, or a rule that lost its condition, stays one pair, and the pair's
 * `diffCanonical` over the two sides' `canonicalReadings` names what changed (the `say` frame, the condition's frame).
 * A spec sentence with no pair is *missing*, a summary sentence with none *extra*. Then the solver's `clashes` runs on
 * one log of the spec's turns followed by the summary's, so their reading ids stay distinct; a clash with readings from
 * both sides is a *conflict* between what was asked and what was built. The read-back has no frame diff of its own.
 */
import { canonicalReadings, diffCanonical, type ReadingsDiff } from "../interpret/equal.js";
import { buildLog, type Log, type Turn } from "../interpret/log.js";
import { match, type Binding } from "../interpret/match.js";
import { clashes, type Clash } from "../interpret/solve.js";
import type { LeftOut } from "../interpret/translate-types.js";
import type { Reading } from "../interpret/types.js";
import type { SpecFile, SpecSentence } from "./types.js";

/** A spec sentence and the summary sentence it pairs with: the match of each of its readings, and their diff. */
export type ReadbackPair = { spec: SpecSentence; summary: SpecSentence; bindings: Binding[]; diff: ReadingsDiff };

/** A clash of the joint log that holds readings of both sides: the spec sentences and the summary sentences in it. */
export type ReadbackConflict = { spec: SpecSentence[]; summary: SpecSentence[]; clash: Clash };

/** The read-back's result: the paired sentences, what is missing and extra, and the clashes. */
export type Readback = {
  /** Each spec sentence that a summary sentence matched, with that sentence. */
  pairs: ReadbackPair[];
  /** Spec sentences no summary sentence matches, in file order. */
  missing: SpecSentence[];
  /** Summary sentences no spec sentence matched, in file order. */
  extra: SpecSentence[];
  conflicts: ReadbackConflict[];
  /** Clashes within one side alone: the spec's own (a `clash` check finds them too), or the summary's. */
  clashes: Clash[];
  /** The joint log's readings the solver left out, and its refusal, if it refused. */
  left: LeftOut[];
  refused?: string;
};

/** A sentence's top-level readings in its own file's log; none for a sentence the log rejected. */
function readingsOf(file: SpecFile, sentence: SpecSentence): Reading[] {
  return file.log.entries.find((e) => e.at === sentence.turn)?.readings ?? [];
}

/** The match of each spec reading's claim, as the query, on the summary reading at the same place; undefined unless all bind. */
function pairOf(spec: readonly Reading[], summary: readonly Reading[]): Binding[] | undefined {
  if (spec.length === 0 || spec.length !== summary.length) return undefined;
  const bindings: Binding[] = [];
  for (const [i, reading] of spec.entries()) {
    const binding = match(reading.claim, summary[i]!.claim);
    if (!binding) return undefined;
    bindings.push(binding);
  }
  return bindings;
}

/** The turns of a spec file's log, the rejected ones included, in order. */
function turnsOf(file: SpecFile): Turn[] {
  return [...file.log.entries, ...file.log.rejected].sort((a, b) => a.at - b.at).map(({ speaker, at, text }) => ({ speaker, at, text }));
}

/** The sentence of a joint-log reading: the spec's for a turn before `offset`, the summary's from it on. */
function sideOf(log: Log, offset: number, spec: SpecFile, summary: SpecFile, readingId: string): { side: "spec" | "summary"; sentence: SpecSentence } | undefined {
  const top = readingId.split("/")[0]!;
  const entry = log.entries.find((e) => e.readings.some((r) => r.id === top));
  if (!entry) return undefined;
  if (entry.at < offset) {
    const sentence = spec.sentences.find((s) => s.turn === entry.at);
    return sentence && { side: "spec", sentence };
  }
  const sentence = summary.sentences.find((s) => s.turn === entry.at - offset);
  return sentence && { side: "summary", sentence };
}

const unique = <T>(items: T[]): T[] => [...new Set(items)];

/** The summary held against the spec: its pairs and their diffs, what is missing and extra, and the conflicts. */
export async function readback(spec: SpecFile, summary: SpecFile): Promise<Readback> {
  const paired = new Map<SpecSentence, ReadbackPair>();
  const used = new Set<SpecSentence>();
  /** Pairs `sentence` with the first unused summary sentence `accepts` and whose claims match; false if none. */
  const pairFirst = (sentence: SpecSentence, accepts: (other: SpecSentence) => boolean): boolean => {
    const mine = readingsOf(spec, sentence);
    for (const other of summary.sentences) {
      if (used.has(other) || !accepts(other)) continue;
      const theirs = readingsOf(summary, other);
      const bindings = pairOf(mine, theirs);
      if (!bindings) continue;
      const diff = diffCanonical(canonicalReadings(mine, spec.tables), canonicalReadings(theirs, summary.tables));
      paired.set(sentence, { spec: sentence, summary: other, bindings, diff });
      used.add(other);
      return true;
    }
    return false;
  };
  for (const sentence of spec.sentences) pairFirst(sentence, (other) => other.text.trim() === sentence.text.trim());
  for (const sentence of spec.sentences) if (!paired.has(sentence)) pairFirst(sentence, () => true);
  const pairs = spec.sentences.flatMap((s) => paired.get(s) ?? []);
  const missing = spec.sentences.filter((s) => !paired.has(s));
  const extra = summary.sentences.filter((s) => !used.has(s));

  const offset = turnsOf(spec).length;
  const turns = [...turnsOf(spec), ...turnsOf(summary).map((t) => ({ ...t, at: t.at + offset }))];
  const log = buildLog(turns, spec.tables);
  const result = await clashes(log);
  const conflicts: ReadbackConflict[] = [];
  const own: Clash[] = [];
  for (const clash of result.clashes) {
    const sides = clash.readings.map((id) => sideOf(log, offset, spec, summary, id)).filter((s) => s !== undefined);
    const ofSpec = unique(sides.filter((s) => s.side === "spec").map((s) => s.sentence));
    const ofSummary = unique(sides.filter((s) => s.side === "summary").map((s) => s.sentence));
    if (ofSpec.length > 0 && ofSummary.length > 0) conflicts.push({ spec: ofSpec, summary: ofSummary, clash });
    else own.push(clash);
  }
  return { pairs, missing, extra, conflicts, clashes: own, left: result.left, ...(result.refused ? { refused: result.refused } : {}) };
}
