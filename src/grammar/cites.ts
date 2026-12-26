import { stripFormTags } from "../forms/form-tag.js";
import type { Section, PageSections } from "../lint/learning-order.js";
import type { Cite } from "./check.js";

/** Every cite in a row: any object with a string `anchor` (and a `quote` when the row quotes the page). A row's owned summary text is one with no quote, so its anchor is checked as a cite's is. */
export function citesIn(value: unknown): Cite[] {
  if (Array.isArray(value)) return value.flatMap(citesIn);
  if (!value || typeof value !== "object") return [];
  const obj = value as Record<string, unknown>;
  const own: Cite[] = typeof obj["anchor"] === "string" ? [{ anchor: obj["anchor"], ...(typeof obj["quote"] === "string" ? { quote: obj["quote"] } : {}), ...(typeof obj["noQuote"] === "string" ? { noQuote: obj["noQuote"] } : {}) }] : [];
  return [...own, ...Object.entries(obj).flatMap(([k, v]) => (k === "anchor" || k === "quote" ? [] : citesIn(v)))];
}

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
    return `${cite.anchor}: only the agent summary holds "${cite.quote}", which no learner reads: quote the prose, an example or a table row, or give a \`noQuote\` reason`;
  return undefined;
}
