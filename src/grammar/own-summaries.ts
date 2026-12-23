// The coverage report of the agent summaries, `grammar-rows --own-summaries`: a page's summary sentences at a base
// commit beside those it has now (`pairSentences`). Pure, with no Node API.
import { headingSummaries } from "../lint/agent-summaries.js";
import { splitTagged } from "../lint/grammar-absolutes.js";

/** The text of a summary line, its fragment tags kept. */
const summaryBody = (line: string): string => line.trim().replace(/^<!-- Agent summary:\s*/, "").replace(/\s*-->$/, "");

/** A page's summary sentences by heading id, tags kept. */
export function sentencesByHeading(markdown: string): Map<string, string[]> {
  const lines = markdown.split("\n");
  return new Map(headingSummaries(markdown).flatMap((h) => (h.line === undefined ? [] : [[h.heading.id, splitTagged(summaryBody(lines[h.line]!)).map((s) => s.text)] as const])));
}

/** One line of the coverage report: a sentence both sides have (`same`), one worded anew (`reworded`), one only at the base (`lost`) or only in the render (`new`). */
export type SentencePair = { kind: "same" | "reworded" | "lost" | "new"; base?: string; now?: string };

const REWORDED = 0.5;
const wordsIn = (text: string): Set<string> => new Set(text.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? []);
/** How far two sentences share their words, from 0 to 1 (Dice). */
function likeness(a: ReadonlySet<string>, b: ReadonlySet<string>): number {
  const shared = [...a].filter((w) => b.has(w)).length;
  return a.size + b.size ? (2 * shared) / (a.size + b.size) : 0;
}

/** One section's sentences at the base beside those of the render, compared apart from whitespace: the equal ones, then the likeliest pairs that share half their words. */
export function pairSentences(base: readonly string[], now: readonly string[]): SentencePair[] {
  const plain = (s: string) => s.replace(/\s+/g, " ").trim();
  const left = new Map(now.map((text, i) => [i, plain(text)]));
  const match = new Map<number, number>();
  const take = (b: number, n: number) => {
    match.set(b, n);
    left.delete(n);
  };
  base.forEach((text, b) => {
    const n = [...left].find(([, t]) => t === plain(text))?.[0];
    if (n !== undefined) take(b, n);
  });
  const equal = new Set(match.keys());
  const scored = base
    .flatMap((text, b) => (equal.has(b) ? [] : [...left].map(([n, t]) => ({ b, n, score: likeness(wordsIn(text), wordsIn(t)) }))))
    .filter((x) => x.score >= REWORDED)
    .sort((x, y) => y.score - x.score);
  for (const { b, n } of scored) if (!match.has(b) && left.has(n)) take(b, n);
  return [
    ...base.map((text, b): SentencePair => {
      const n = match.get(b);
      return n === undefined ? { kind: "lost", base: text } : { kind: equal.has(b) ? "same" : "reworded", base: text, now: now[n]! };
    }),
    ...[...left.keys()].map((n): SentencePair => ({ kind: "new", now: now[n]! })),
  ];
}
