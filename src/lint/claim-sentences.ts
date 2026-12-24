// The sentences claims are about (grammar-tables.md#claims): whether a claim quotes whole sentences of its section
// (`quoteProblem`), and the sentences that say one thing works like another (`likenessSentences`), which
// `npm run grammar-rows -- --claims` lists with the claims of each. It reads pages and parses nothing.
import { normalizeQuote, splitAnchor } from "../grammar/check.js";
import type { Claim } from "../grammar/types.js";
import { proseSentences } from "./grammar-absolutes.js";
import { pageSections } from "./learning-order.js";

/** What is wrong with a claim's quote on its page: no such section, or a quote that is not one or more whole sentences of it, one after the other. */
export function quoteProblem(claim: Claim, markdownOf: (page: string) => string | undefined): string | undefined {
  const { anchor, quote } = claim.cite;
  const { page, id } = splitAnchor(anchor);
  const markdown = markdownOf(page);
  if (markdown === undefined) return `${anchor}: no page ${page}`;
  const section = pageSections(page, markdown).anchors.get(id);
  if (!section) return `${anchor}: no such anchor on ${page}`;
  const sentences = proseSentences(markdown).filter((s) => section.offset <= s.start && s.start < section.end).map((s) => normalizeQuote(s.text));
  const want = normalizeQuote(quote);
  for (let from = 0; from < sentences.length; from++) {
    let text = "";
    for (let to = from; to < sentences.length && text.length < want.length; to++) text += sentences[to]!;
    if (text === want) return undefined;
  }
  return `${anchor}: "${quote}" is not one or more whole sentences of the section`;
}

/** The phrases that say one thing works like another: the trial's list. */
const LIKENESS = /\b(?:takes? the same|works? the same|the same way|just like|like any|as any|any other|same (?:adjectives|endings|rules|words))\b/i;

/** A sentence of a page, with the anchor of the innermost section that holds it. */
export type PageSentence = { anchor: string; text: string };

/** The prose sentences of a page that name a form and say one thing works like another. */
export function likenessSentences(page: string, markdown: string): PageSentence[] {
  const { sections } = pageSections(page, markdown);
  const out: PageSentence[] = [];
  for (const { start, text } of proseSentences(markdown)) {
    if (!/`[^`]+`/.test(text) || !LIKENESS.test(text.replace(/`[^`\n]*`/g, "``"))) continue;
    const section = sections.filter((s) => s.offset <= start && start < s.end).sort((a, b) => b.offset - a.offset)[0];
    out.push({ anchor: `${page}#${section?.slug ?? ""}`, text });
  }
  return out;
}

/** Whether a claim's quote holds a sentence. */
export const quotes = (claim: Claim, sentence: PageSentence): boolean =>
  splitAnchor(claim.cite.anchor).page === splitAnchor(sentence.anchor).page && normalizeQuote(claim.cite.quote).includes(normalizeQuote(sentence.text));
