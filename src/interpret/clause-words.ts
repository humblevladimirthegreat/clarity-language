/** The words of the clause a reading comes from, for a tool that shows it in its text. Browser-safe: no Node APIs. */
import { invariant } from "../assert.js";
import type { LexWord } from "../parse/types.js";
import type { Reading } from "./types.js";

/** A word of a text: its position (`LexWord.at`) and its spelling as written. */
export type PassageWord = { at: number; raw: string };

/** A quote's readings point into the quote's own parse, so their word positions are not the text's. */
const inQuote = (reading: Reading): boolean => reading.id.includes("/q");

/** Every word under a clause, leaving out its dependent sentence (another reading's clause). */
function collect(node: unknown, out: Map<number, LexWord>, seen: Set<object>): void {
  if (node === null || typeof node !== "object" || seen.has(node)) return;
  seen.add(node);
  if (Array.isArray(node)) {
    for (const item of node) collect(item, out, seen);
    return;
  }
  const record = node as { raw?: unknown; at?: unknown };
  if (typeof record.raw === "string" && typeof record.at === "number") {
    out.set(record.at, node as LexWord);
    return;
  }
  for (const [key, value] of Object.entries(record)) if (key !== "dependent") collect(value, out, seen);
}

/** The words of a reading's own clause, in text order, without its dependent; in a quote, the words of the quote's parse. */
export function ownWords(reading: Reading): LexWord[] {
  const out = new Map<number, LexWord>();
  collect(reading.source.clause, out, new Set());
  return [...out].sort(([a], [b]) => a - b).map(([, word]) => word);
}

/**
 * The words of the clause at the end of a path (`FramePath.readings`), in text order: the clause's own words, without its
 * dependent; for one inside a quote, the words of the clause that holds the quote.
 */
export function clauseWords(readings: readonly Reading[]): PassageWord[] {
  const quoteAt = readings.findIndex(inQuote);
  const reading = quoteAt === -1 ? readings[readings.length - 1] : readings[quoteAt - 1];
  invariant(reading, `clause words: ${readings[quoteAt]?.id ?? "an empty path"} has no clause around it`);
  return ownWords(reading).flatMap(({ at, raw }) => (at === undefined ? [] : [{ at, raw }]));
}

/** The words of a short reply that says no clause of its own (`yaol.`): its polar word, which its link carries. */
export const replyWords = (reading: Reading): LexWord[] => reading.links.flatMap((l) => (l.kind === "polar" ? l.words : []));

/** {@link clauseWords}, or a short reply's own words when the clause has none. */
export function saidWords(readings: readonly Reading[]): PassageWord[] {
  const words = clauseWords(readings);
  const last = readings.at(-1);
  return words.length || !last ? words : replyWords(last).flatMap(({ at, raw }) => (at === undefined ? [] : [{ at, raw }]));
}
