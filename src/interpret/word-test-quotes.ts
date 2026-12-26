/** The page quotes of the word test's harmless list (word-test-lists.ts): `npm test` holds each to its page, since the word test's own job reads no prose. */
import { citeProblem, partQuote } from "../grammar/cites.js";
import { type PageSections, pageSections } from "../lint/learning-order.js";
import type { HarmlessWord } from "./word-test.js";

/** What is wrong with the entries' quotes: a section or a sentence its page no longer holds, or a part of a sentence, as the row check finds it. */
export function quoteProblems(entries: readonly Pick<HarmlessWord, "quotes">[], readPage: (page: string) => string | undefined): string[] {
  const pages = new Map<string, (PageSections & { markdown: string }) | undefined>();
  const sectionsOf = (page: string) => {
    if (!pages.has(page)) {
      const markdown = readPage(page);
      pages.set(page, markdown === undefined ? undefined : { ...pageSections(page, markdown), markdown });
    }
    return pages.get(page);
  };
  return entries.flatMap(({ quotes }) => quotes.flatMap((cite) => citeProblem(cite, sectionsOf) ?? partQuote(cite, sectionsOf) ?? []));
}
