// Verdicts on agent summary sentences (`npm run grammar-rows -- --summaries [PAGE|BAND…]`; docs/meta/grammar-tables.md#verdicts).
// A summary is split into sentences as prose is (`splitSentences`), and each sentence gets the prose check's verdict
// (`judgeSentence`): backed by a row's cite that quotes it, while the engine rejects each of the row's reject
// witnesses; noise or pending by an entry in some file's `summaries.noise` or `summaries.pending`. Each entry's quote
// must lie in its section's summary (`verdictProblems` under `summaries`), so a reworded sentence is judged again.
import { judgeSentence, normalizedQuotes, onPage, splitSentences, type AbsoluteFinding, type AbsoluteOptions, type RowCite } from "./grammar-absolutes.js";
import { headingSummaries } from "./agent-summaries.js";

/** One agent summary sentence and its verdict; `line` is the summary's line, `section` its heading's id. */
export type SummaryFinding = Omit<AbsoluteFinding, "words" | "cited">;

/** The sentences of one agent summary's text (after `Agent summary:`). */
export const summarySentences = (text: string): string[] => splitSentences(text).map((s) => s.text);

/** Each sentence of every agent summary on `page`, and its verdict; `options.verdicts` are the summary entries. */
export function summaryVerdicts(page: string, markdown: string, cites: readonly RowCite[], options: AbsoluteOptions = {}): SummaryFinding[] {
  const { cites: onPageCites, entries } = onPage(page, cites, options);
  const normalized = normalizedQuotes(onPageCites, entries);
  const out: SummaryFinding[] = [];
  for (const h of headingSummaries(markdown)) {
    if (h.text === undefined || h.line === undefined) continue;
    for (const sentence of summarySentences(h.text))
      out.push({ page, section: h.heading.id, line: h.line + 1, sentence, ...judgeSentence(sentence, normalized, options.accepted) });
  }
  return out;
}
