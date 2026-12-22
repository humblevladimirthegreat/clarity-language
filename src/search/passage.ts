/**
 * The Inspect page's search over its pasted passage or the grammar's examples (docs/meta/structural-search.md#where-it-runs):
 * each text as one passage of one turn, the words a match marks in it, and the plain result the page shows.
 * Browser-safe: no Node APIs.
 */
import { invariant } from "../assert.js";
import type { ClassifyTables } from "../parse/classify.js";
import { buildLog } from "../interpret/log.js";
import type { Reading } from "../interpret/types.js";
import { stepWords } from "./headings.js";
import type { NotRead, Passage, SearchMatch, SearchResult } from "./search.js";

/** Who says a pasted passage: the page names no speaker, so the tally's owner of an unowned claim reads `speaker`. */
export const PASSAGE_SPEAKER = "speaker";

/**
 * A pasted text as one passage: one turn by {@link PASSAGE_SPEAKER}. Its words keep the positions (`LexWord.at`) of the
 * text's own parse, so {@link matchWords} points into the inspector's tokens. A text that does not parse is the log's
 * one rejected turn, which the search lists under *Not read*.
 */
export function passageOf(id: string, text: string, tables: ClassifyTables): Passage {
  return { id, log: buildLog([{ speaker: PASSAGE_SPEAKER, at: 0, text }], tables) };
}

/**
 * One sentence example of the grammar (src/search/corpus.ts collects them at build time): its text as the parser reads
 * it, its page as the site serves it (`clause.md`), and the id and title of the section it sits in.
 */
export type ExampleSpan = { page: string; anchor: string; section: string; text: string };

/**
 * The grammar's examples as passages: each distinct text one passage of one turn, so a text in several places is read
 * and asked once. Its id names the index in `spans` of every place the text appears ({@link spanIndexes} reads it).
 */
export function examplePassages(spans: readonly ExampleSpan[], tables: ClassifyTables): Passage[] {
  const places = new Map<string, number[]>();
  spans.forEach(({ text }, i) => {
    const at = places.get(text);
    if (at) at.push(i);
    else places.set(text, [i]);
  });
  return [...places].map(([text, at]) => passageOf(at.join(","), text, tables));
}

/** The indexes in `spans` that the id of a passage of {@link examplePassages} names, in page order. */
export function spanIndexes(id: string): number[] {
  return id.split(",").map(Number);
}

/** The site path of an example's section, before the site's base: `/clause.html#default-order`. */
export function exampleLink(span: ExampleSpan): string {
  return `/${span.page.replace(/\.md$/, ".html")}${span.anchor ? `#${span.anchor}` : ""}`;
}

/** A quote's readings point into the quote's own parse, so their word positions are not the text's. */
const inQuote = (reading: Reading): boolean => reading.id.includes("/q");

/** A word of the passage: its position (`LexWord.at`) and its spelling as written. */
export type PassageWord = { at: number; raw: string };

/** Every word under a clause, leaving out its dependent sentence (another reading's clause). */
function collect(node: unknown, out: Map<number, string>, seen: Set<object>): void {
  if (node === null || typeof node !== "object" || seen.has(node)) return;
  seen.add(node);
  if (Array.isArray(node)) {
    for (const item of node) collect(item, out, seen);
    return;
  }
  const record = node as { raw?: unknown; at?: unknown };
  if (typeof record.raw === "string" && typeof record.at === "number") {
    out.set(record.at, record.raw);
    return;
  }
  for (const [key, value] of Object.entries(record)) if (key !== "dependent") collect(value, out, seen);
}

/**
 * The words of the clause a match marks in its passage, in text order: the matched clause's own words, without its
 * dependent; for a match inside a quote, the words of the clause that holds the quote.
 */
export function matchWords(m: SearchMatch): PassageWord[] {
  const { readings } = m.match.path;
  const quoteAt = readings.findIndex(inQuote);
  const reading = quoteAt === -1 ? m.match.reading : readings[quoteAt - 1];
  invariant(reading, `structural search: the match ${m.match.reading.id} sits in a quote with no clause around it`);
  const out = new Map<number, string>();
  collect(reading.source.clause, out, new Set());
  return [...out].sort(([a], [b]) => a - b).map(([at, raw]) => ({ at, raw }));
}

/** One match as the page shows it: text and numbers only. */
export type ShownMatch = {
  passage: string;
  sentence: number;
  /** The matched clause's words ({@link matchWords}). */
  words: PassageWord[];
  answer: string[];
  steps: string[];
  labels: string[];
};

/**
 * A search result as the page shows it, with no reading, term or log in it, so a Web Worker can post it: a copied
 * reading would lose the identity `matchWords` and the log compare by.
 */
export type ShownResult = {
  question: SearchResult["question"];
  any: boolean;
  headings: { title: string; matches: ShownMatch[] }[];
  notRead: NotRead[];
  tally: SearchResult["tally"];
};

/** The plain result the page shows for `result`. */
export function shownResult({ question, any, headings, notRead, tally }: SearchResult): ShownResult {
  const shown = (m: SearchMatch): ShownMatch => ({
    passage: m.passage,
    sentence: m.sentence,
    words: matchWords(m),
    answer: m.answer.map((a) => a.text),
    steps: m.steps.map(stepWords),
    labels: [...m.evidenceLabels, ...m.switchLabels, m.inForce ? "in force" : "former"],
  });
  return { question, any, headings: headings.map((g) => ({ title: g.heading.title, matches: g.matches.map(shown) })), notRead, tally };
}
