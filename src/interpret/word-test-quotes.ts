/** The page quotes of the word test's harmless list (word-test-lists.ts): `npm test` holds each to its page, since the word test's own job reads no prose. */
import { citeProblem, normalizeQuote, sectionQuoteText, splitAnchor } from "../grammar/check.js";
import { pageSections } from "../lint/learning-order.js";
import type { HarmlessWord } from "./word-test.js";

/** Whether a quote is one or more whole sentences of its section: it starts where one starts (after an example's quoted English or its marked Ageben too) and ends where one ends. */
function wholeSentences(section: string, quote: string): boolean {
  const own = normalizeQuote(quote);
  if (!/[.!?][)`"]*$/.test(own)) return false;
  for (let at = section.indexOf(own); at >= 0; at = section.indexOf(own, at + 1)) if (at === 0 || /(?:[.!?:|>)-]|[.!?]["”`])$/.test(section.slice(Math.max(0, at - 2), at))) return true;
  return false;
}

/** What is wrong with the entries' quotes: a section or a sentence its page no longer holds, or a part of a sentence. */
export function quoteProblems(entries: readonly Pick<HarmlessWord, "quotes">[], readPage: (page: string) => string | undefined): string[] {
  const sectionsOf = (page: string) => {
    const markdown = readPage(page);
    return markdown === undefined ? undefined : { ...pageSections(page, markdown), markdown };
  };
  return entries.flatMap(({ quotes }) =>
    quotes.flatMap((cite) => {
      const problem = citeProblem(cite, sectionsOf);
      if (problem) return [problem];
      const { page, id } = splitAnchor(cite.anchor);
      const sections = sectionsOf(page)!;
      return wholeSentences(sectionQuoteText(sections, sections.anchors.get(id)!), cite.quote) ? [] : [`${cite.anchor}: "${cite.quote}" is no whole sentence`];
    }),
  );
}
