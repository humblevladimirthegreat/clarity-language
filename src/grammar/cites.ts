// A row's cites (grammar-tables.md#verdicts): the ones a row holds, how a quote is compared with its page, and what is
// wrong with one. A quote is whole: one or more sentences of its section, or a whole table row of it.
import { stripFormTags } from "../forms/form-tag.js";
import type { Section, PageSections } from "../lint/learning-order.js";
import { proseSentences, tableRows } from "../lint/prose-sentences.js";
import type { AnchorCite as Cite } from "./types.js";

/** Every cite in a row: any object with a string `anchor` (and a `quote` when the row quotes the page). A row's owned summary text is one with no quote, so its anchor is checked as a cite's is. */
export function citesIn(value: unknown): Cite[] {
  if (Array.isArray(value)) return value.flatMap(citesIn);
  if (!value || typeof value !== "object") return [];
  const obj = value as Record<string, unknown>;
  const own: Cite[] = typeof obj["anchor"] === "string" ? [{ anchor: obj["anchor"], ...(typeof obj["quote"] === "string" ? { quote: obj["quote"] } : {}), ...(typeof obj["noQuote"] === "string" ? { noQuote: obj["noQuote"] } : {}) }] : [];
  return [...own, ...Object.entries(obj).flatMap(([k, v]) => (k === "anchor" || k === "quote" ? [] : citesIn(v)))];
}

/** A cite that states an exception: the rule it departs from (`exceptionTo`), and the sentence. */
export type Departure = { rule: string; anchor: string; quote: string | undefined };

/** Every cite inside a value that names the rule its sentence is an exception to. */
export function departuresIn(value: unknown): Departure[] {
  if (Array.isArray(value)) return value.flatMap(departuresIn);
  if (!value || typeof value !== "object") return [];
  const obj = value as Record<string, unknown>;
  const own: Departure[] =
    typeof obj["exceptionTo"] === "string" && typeof obj["anchor"] === "string" ? [{ rule: obj["exceptionTo"], anchor: obj["anchor"], quote: typeof obj["quote"] === "string" ? obj["quote"] : undefined }] : [];
  return [...own, ...Object.values(obj).flatMap(departuresIn)];
}

/** Whether an exception's rule is a section (`page.md#id`), not a row. */
export const isSectionRule = (rule: string): boolean => rule.includes(".md#");

/**
 * Split a cite's anchor into page and id. Every cite names its page (`page.md#id`): a row's first cite is the page it
 * sits on, so a bare `id` or `#id` has no page (`page` is empty) and the check reports it.
 */
export function splitAnchor(anchor: string): { page: string; id: string } {
  const hash = anchor.indexOf("#");
  if (hash < 0) return { page: "", id: anchor };
  return { page: anchor.slice(0, hash), id: anchor.slice(hash + 1) };
}

/** A quote and a section compared with whitespace and Markdown emphasis (`*`, `_`) removed. */
export function normalizeQuote(text: string): string {
  return stripFormTags(text).replace(/[\s*_]+/g, "");
}

/** A text of each section of a page, built when first asked for: keyed by the page's sections object, then the section. */
function perSection(textOf: (markdown: string) => string): (sections: { markdown: string }, section: Section) => string {
  const texts = new WeakMap<object, Map<Section, string>>();
  return (sections, section) => {
    let bySection = texts.get(sections);
    if (!bySection) texts.set(sections, (bySection = new Map()));
    let text = bySection.get(section);
    if (text === undefined) bySection.set(section, (text = normalizeQuote(textOf(sections.markdown.slice(section.offset, section.end)))));
    return text;
  };
}

/** A section's text as the cite check compares it ({@link normalizeQuote}), normalized once per section. */
export const sectionQuoteText = perSection((markdown) => markdown);

/** A section's text with its agent summary lines left out, as the cite check compares it: what a learner reads there. */
export const learnerText = perSection((markdown) => markdown.split("\n").filter((l) => !l.startsWith("<!-- Agent summary:")).join("\n"));

/**
 * What is wrong with a cite: its anchor names no section, or the section no longer holds its quote. A section runs
 * from its heading, but its agent summary is written for agents, from the rows on a stage page: a quote only the summary
 * holds fails on any page, since a cite points at what a learner reads.
 */
export function citeProblem(cite: Cite, sectionsOf: (page: string) => (PageSections & { markdown: string }) | undefined): string | undefined {
  const { page, id } = splitAnchor(cite.anchor);
  if (!page) return `${cite.anchor}: names no page; write page.md#${id}`;
  const sections = sectionsOf(page);
  if (!sections) return `${cite.anchor}: no page ${page}`;
  const section = sections.anchors.get(id);
  if (!section) return `${cite.anchor}: no such anchor on ${page}`;
  if (cite.noQuote !== undefined && cite.quote !== undefined) return `${cite.anchor}: a cite with a quote gives a \`noQuote\` reason too: drop one`;
  if (cite.noQuote !== undefined && !cite.noQuote.trim()) return `${cite.anchor}: the \`noQuote\` reason is empty`;
  if (cite.quote === undefined) return undefined;
  if (!sectionQuoteText(sections, section).includes(normalizeQuote(cite.quote))) return `${cite.anchor}: the section no longer holds "${cite.quote}"`;
  if (!learnerText(sections, section).includes(normalizeQuote(cite.quote)))
    return `${cite.anchor}: only the agent summary holds "${cite.quote}", which no learner reads: quote a sentence or a table row, or give a \`noQuote\` reason`;
  return undefined;
}

/** A page text a quote is made of, with its offset: a prose sentence or a table row. `texts` holds it as it stands and, where it opens a list item or is a table row, without the list mark or the outer bars. */
type Unit = { start: number; texts: readonly [string, ...string[]] };

/** What a quote can be made of on a page. */
export type QuoteUnits = { sentences: readonly Unit[]; rows: readonly Unit[] };

const LIST_MARK = /^(?:[-*+]|\d+\.)\s+/;
const OUTER_BARS = /^\s*\|\s*|\s*\|\s*$/g;

const unit = (start: number, text: string, bare: string): Unit => ({ start, texts: bare === text ? [text] : [bare, text] });

/** The sentences and the table rows of a page, in page order. A list item is one sentence or more, so it needs no kind of its own. */
export function quoteUnits(markdown: string): QuoteUnits {
  return {
    sentences: proseSentences(markdown).map(({ start, text }) => unit(start, text, text.replace(LIST_MARK, ""))),
    rows: tableRows(markdown).map(({ start, text }) => unit(start, text, text.replace(OUTER_BARS, ""))),
  };
}

const within = (units: readonly Unit[], section: Section): Unit[] => units.filter((u) => section.offset <= u.start && u.start < section.end);

const sentencesByUnits = new WeakMap<QuoteUnits, Map<Section, readonly string[][]>>();

/** The texts of each sentence of a section, normalized once per section: keyed by the page's units object, then the section. */
function normalizedSentences(units: QuoteUnits, section: Section): readonly string[][] {
  let bySection = sentencesByUnits.get(units);
  if (!bySection) sentencesByUnits.set(units, (bySection = new Map()));
  let sentences = bySection.get(section);
  if (!sentences) bySection.set(section, (sentences = within(units.sentences, section).map((u) => u.texts.map(normalizeQuote))));
  return sentences;
}

/** Whether a quote is one or more whole sentences of the section, one after the other. */
export function quotesSentences(units: QuoteUnits, section: Section, quote: string): boolean {
  const want = normalizeQuote(quote);
  const sentences = normalizedSentences(units, section);
  const from = (i: number, at: number): boolean => at === want.length || (sentences[i] ?? []).some((text) => text.length > 0 && want.startsWith(text, at) && from(i + 1, at + text.length));
  return want.length > 0 && sentences.some((_, i) => from(i, 0));
}

/** Whether a quote is a whole table row of the section, with or without its outer bars. */
export const quotesRow = (units: QuoteUnits, section: Section, quote: string): boolean => within(units.rows, section).some((u) => u.texts.some((text) => normalizeQuote(text) === normalizeQuote(quote)));

/**
 * The whole sentences, or the table row, that hold a part a quote gives: where the part starts one, that one; undefined
 * where no prose and no table row of the section holds it, as for a line of an example.
 */
export function widenQuote(units: QuoteUnits, section: Section, quote: string): string | undefined {
  const want = normalizeQuote(quote);
  const found: { text: string; starts: boolean }[] = [];
  const sentences = within(units.sentences, section);
  for (const form of [0, 1] as const) {
    // One list mark kept or dropped throughout: a part that runs over list items has their marks, or none.
    const texts = sentences.map((u) => u.texts[form] ?? u.texts[0]);
    for (let first = 0; first < texts.length; first++) {
      const own = normalizeQuote(texts[first]!);
      let held = own;
      for (let last = first; last < texts.length; held += normalizeQuote(texts[++last] ?? "")) {
        const at = held.indexOf(want);
        if (at >= 0 && at < own.length) found.push({ text: [sentences[first]!.texts[0], ...texts.slice(first + 1, last + 1)].join(" "), starts: at === 0 });
        if (at >= 0 || held.length >= own.length + want.length) break;
      }
    }
  }
  for (const u of within(units.rows, section)) {
    const at = normalizeQuote(u.texts[0]).indexOf(want.replace(/^\||\|$/g, ""));
    if (at >= 0) found.push({ text: u.texts[0], starts: at === 0 });
  }
  return (found.find((f) => f.starts) ?? found[0])?.text.replace(/\s+/g, " ");
}

const unitsByPage = new WeakMap<object, QuoteUnits>();

/** What is wrong with a quote that its section holds: it is no whole sentence and no whole table row. A cite with no quote, or one {@link citeProblem} fails, has none here. */
export function partQuote(cite: Cite, sectionsOf: (page: string) => (PageSections & { markdown: string }) | undefined): string | undefined {
  const { page, id } = splitAnchor(cite.anchor);
  const sections = sectionsOf(page);
  const section = sections?.anchors.get(id);
  if (!sections || !section || cite.quote === undefined) return undefined;
  let units = unitsByPage.get(sections);
  if (!units) unitsByPage.set(sections, (units = quoteUnits(sections.markdown)));
  if (quotesSentences(units, section, cite.quote) || quotesRow(units, section, cite.quote)) return undefined;
  const whole = widenQuote(units, section, cite.quote);
  return `${cite.anchor}: "${cite.quote}" is no whole sentence, table row or list item of the section: ${whole === undefined ? "quote one that states the rule, or give a `noQuote` reason" : `quote "${whole}"`}`;
}
