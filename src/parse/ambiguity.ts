/**
 * The ambiguity check (`checkAmbiguity` in parse options): for each word of a text, the readings that match it at the
 * morph stage (two word parses that differ) or the classify stage (two lexicon sources), where no grammar rule says
 * which wins. Pairs of sources with a known precedence (such as an overlay over a published root) are not reported.
 */

import { classifyHits, type ClassifyHit, type ClassifyTables } from "./classify.js";
import { segmentUtterance } from "../forms/tokenize.js";
import type { AmbiguityConflict } from "./types.js";
import { DEFAULT_WORD_PARSER, parseWord, probeMorphWord, WordParseError, type WordParser } from "../forms/word.js";

function morphSignature(word: { family: unknown; pos?: string; ending?: string; gl?: boolean; bl?: boolean; plural?: boolean }): string {
  return JSON.stringify({
    pos: word.pos,
    gl: word.gl,
    bl: word.bl,
    ending: word.ending,
    plural: word.plural,
    family: word.family,
  });
}

function formalClassifyPair(a: ClassifyHit, b: ClassifyHit): boolean {
  const sources = new Set([a.source, b.source]);
  if (sources.has("overlay") && sources.has("published")) return true;
  if (sources.has("overlay") && sources.has("foreign")) return true;
  if (sources.has("overlay") && (sources.has("sake") || sources.has("ability"))) return true;
  if (sources.has("restrictor") && sources.has("join")) return true;
  if ((sources.has("sake") || sources.has("ability")) && sources.has("published")) return true;
  if (sources.has("number") && sources.has("published")) return true;
  if (sources.has("overlay") && sources.has("join")) {
    const readings = new Set([a.reading, b.reading]);
    if (readings.has("listVerb") || readings.has("joinRelation") || readings.has("overlay")) return true;
  }
  return false;
}

function classifyConflicts(surface: string, hits: ClassifyHit[]): AmbiguityConflict[] {
  const leftover: ClassifyHit[][] = [];
  for (let i = 0; i < hits.length; i++) {
    for (let j = i + 1; j < hits.length; j++) {
      const a = hits[i]!;
      const b = hits[j]!;
      if (!formalClassifyPair(a, b)) leftover.push([a, b]);
    }
  }
  if (leftover.length === 0) return [];
  return leftover.map(([a, b]) => ({
    surface,
    stage: "classify" as const,
    sources: [a!.source, b!.source],
    detail: `${a!.source}:${a!.reading} vs ${b!.source}:${b!.reading}`,
  }));
}

/**
 * The default parser's morph conflicts by surface, which is all they depend on; cleared past `MORPH_CONFLICT_MEMO_CAP`
 * entries; exported for its test. Another inventory's parser probes unmemoized.
 */
export const morphConflictMemo = new Map<string, AmbiguityConflict[]>();
const MORPH_CONFLICT_MEMO_CAP = 10_000;

function morphConflicts(surface: string, parser: WordParser): AmbiguityConflict[] {
  if (parser !== DEFAULT_WORD_PARSER) return probeMorphConflicts(surface, parser);
  let cached = morphConflictMemo.get(surface);
  if (cached === undefined) {
    cached = probeMorphConflicts(surface, parser);
    if (morphConflictMemo.size >= MORPH_CONFLICT_MEMO_CAP) morphConflictMemo.clear();
    morphConflictMemo.set(surface, cached);
  }
  return cached.map((c) => ({ ...c, sources: [...c.sources] }));
}

function probeMorphConflicts(surface: string, parser: WordParser): AmbiguityConflict[] {
  const hits = probeMorphWord(surface, parser);
  const top = hits.filter((h) => !h.source.startsWith("body"));
  const bodies = hits.filter((h) => h.source.startsWith("body"));

  const conflicts: AmbiguityConflict[] = [];

  const distinctTop = new Map<string, string>();
  for (const hit of top) {
    distinctTop.set(morphSignature(hit.word), hit.source);
  }
  if (distinctTop.size > 1) {
    conflicts.push({
      surface,
      stage: "morph",
      sources: [...distinctTop.values()],
      detail: [...distinctTop.entries()].map(([sig, src]) => `${src}:${sig}`).join(" | "),
    });
  }

  const distinctBody = new Map<string, string>();
  for (const hit of bodies) {
    distinctBody.set(morphSignature(hit.word), hit.source);
  }
  if (distinctBody.size > 1) {
    conflicts.push({
      surface,
      stage: "morph",
      sources: [...distinctBody.values()],
      detail: [...distinctBody.entries()].map(([sig, src]) => `${src}:${sig}`).join(" | "),
    });
  }

  return conflicts;
}

/** Residual first-match collisions with no grammar rule that names a winner. */
export function collectAmbiguity(text: string, tables: ClassifyTables): AmbiguityConflict[] {
  const conflicts: AmbiguityConflict[] = [];
  const seen = new Set<string>();

  for (const segment of segmentUtterance(text, tables.inventory)) {
    if (segment.kind !== "word") continue;
    const surface = segment.text;
    let chosen;
    try {
      chosen = parseWord(surface, tables.wordParser);
    } catch (error) {
      if (error instanceof WordParseError) continue;
      throw error;
    }

    for (const conflict of morphConflicts(surface, tables.wordParser)) {
      const key = `${conflict.stage}:${conflict.surface}:${conflict.detail}`;
      if (seen.has(key)) continue;
      seen.add(key);
      conflicts.push(conflict);
    }

    for (const conflict of classifyConflicts(surface, classifyHits(chosen, tables))) {
      const key = `${conflict.stage}:${conflict.surface}:${conflict.detail}`;
      if (seen.has(key)) continue;
      seen.add(key);
      conflicts.push(conflict);
    }
  }

  return conflicts;
}
