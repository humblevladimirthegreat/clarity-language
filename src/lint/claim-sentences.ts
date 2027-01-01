// The sentences claims are about (grammar-tables.md#claims): whether a claim quotes whole sentences of its section
// (`quoteProblem`), and the sentences that need one (`claimSentences`), which `npm run grammar-rows -- --claims` lists
// with the claims of each: those that say one thing works like another, and the rule sentences. It parses nothing.
import { normalizeQuote, quotesSentences, quoteUnits, splitAnchor, type QuoteUnits } from "../grammar/cites.js";
import type { Cite } from "../grammar/types.js";
import type { Claim } from "../grammar/claim-types.js";
import { onPage, quotesNormalized, wordsOf, type RowCite, type VerdictEntry } from "./grammar-absolutes.js";
import { proseSentences } from "./prose-sentences.js";
import { pageSections, type PageSections } from "./learning-order.js";

/** A page as the check of the claims' quotes reads it: its sections, and what a quote can be made of on it. */
export type QuotedPage = PageSections & { units: () => QuoteUnits };

const quotedPages = new Map<string, { markdown: string; read: QuotedPage }>();

/** A page's sections and quote units, each worked out once for a text of the page: a page whose text has changed is read again. */
export function quotedPage(page: string, markdown: string): QuotedPage {
  const kept = quotedPages.get(page);
  if (kept?.markdown === markdown) return kept.read;
  let units: QuoteUnits | undefined;
  const read: QuotedPage = { ...pageSections(page, markdown), units: () => (units ??= quoteUnits(markdown)) };
  quotedPages.set(page, { markdown, read });
  return read;
}

/** What is wrong with the quote of a claim or a truth rule on its page: no such section, or a quote that is not one or more whole sentences of it, one after the other. */
export function quoteProblem({ anchor, quote }: Cite, markdownOf: (page: string) => string | undefined): string | undefined {
  const { page, id } = splitAnchor(anchor);
  const markdown = markdownOf(page);
  if (markdown === undefined) return `${anchor}: no page ${page}`;
  const { anchors, units } = quotedPage(page, markdown);
  const section = anchors.get(id);
  if (!section) return `${anchor}: no such anchor on ${page}`;
  return quotesSentences(units(), section, quote) ? undefined : `${anchor}: "${quote}" is not one or more whole sentences of the section`;
}

/** The phrases that say one thing works like another: the trial's list. */
const LIKENESS = /\b(?:takes? the same|works? the same|the same way|just like|like any|as any|any other|same (?:adjectives|endings|rules|words))\b/i;

/** The words that say a sentence speaks of a whole group. */
const WHOLE_GROUP = /\b(?:any|every|all|always|never|no|only|none|each)\b/gi;

/**
 * A sentence of a page that a claim is for, with the anchor of the innermost section that holds it. It says that one
 * thing works like another (`likeness`), or it is a rule sentence (`rule`): one that a row quotes and that speaks of a
 * whole group. `rows` are the cites that quote it, and `noise` is why it states no rule, when a `noise` verdict says so.
 */
export type PageSentence = { anchor: string; text: string; likeness: boolean; rule: boolean; rows: readonly RowCite[]; noise?: string };

/** The prose sentences of a page that name a form and that a claim is for, in page order; `cites` and `verdicts` are every row's and every file's. */
export function claimSentences(page: string, markdown: string, cites: readonly RowCite[], verdicts: readonly VerdictEntry[]): PageSentence[] {
  const { sections } = pageSections(page, markdown);
  const own = onPage(page, cites, { verdicts });
  const quoted = own.cites.map((cite) => ({ cite, quote: cite.quote === undefined ? undefined : normalizeQuote(cite.quote) }));
  const noises = own.entries.filter(({ kind }) => kind === "noise").map(({ quote, why }) => ({ why, quote: normalizeQuote(quote) }));
  const out: PageSentence[] = [];
  for (const { start, text } of proseSentences(markdown)) {
    if (!/`[^`]+`/.test(text)) continue;
    const section = sections.filter((s) => s.offset <= start && start < s.end).sort((a, b) => b.offset - a.offset)[0];
    const normal = normalizeQuote(text);
    const rows = quoted.filter(({ quote }) => quotesNormalized(quote, normal)).map(({ cite }) => cite);
    const likeness = LIKENESS.test(text.replace(/`[^`\n]*`/g, "``"));
    const rule = !section?.ignored && rows.length > 0 && wordsOf(text, WHOLE_GROUP).length > 0;
    if (!likeness && !rule) continue;
    const noise = noises.find(({ quote }) => quotesNormalized(quote, normal))?.why;
    out.push({ anchor: `${page}#${section?.slug ?? ""}`, text, likeness, rule, rows, ...(noise === undefined ? {} : { noise }) });
  }
  return out;
}

/** Whether a claim's quote holds a sentence. */
export const quotes = (claim: Claim, sentence: Pick<PageSentence, "anchor" | "text">): boolean =>
  splitAnchor(claim.cite.anchor).page === splitAnchor(sentence.anchor).page && normalizeQuote(claim.cite.quote).includes(normalizeQuote(sentence.text));
