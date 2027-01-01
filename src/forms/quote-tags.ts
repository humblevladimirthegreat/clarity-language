/**
 * The form tags of a quote (form-tag.ts): a claim quotes a sentence of a page with the tags the page gives its parts, so
 * that the check of the claims reads each part by its member (named-forms.ts) and reads no page. Every other comparison
 * of a quote with its page drops the tags (`normalizeQuote`). `npm run grammar-rows -- --tag-claims` writes them.
 */
import ts from "typescript";

import { invariant } from "../assert.js";
import { normalizeQuote } from "../grammar/cites.js";
import { bare, isText, property } from "../grammar/mark-teaching.js";
import { stripFormTags } from "./form-tag.js";

/** A span's closing backtick with its tag, or any one character. */
const STEP = /`(\{data-form=[^\s{}]+\})|[^]/gu;

/** The tag after each closing backtick of a text, by how many letters `normalizeQuote` keeps up to it. */
function tagsAt(text: string): Map<number, string> {
  const tags = new Map<number, string>();
  let kept = 0;
  for (const [step, tag] of text.matchAll(STEP)) {
    kept += normalizeQuote(tag === undefined ? step : "`").length;
    if (tag !== undefined) tags.set(kept, tag);
  }
  return tags;
}

/** A section's text normalized, and its tags ({@link tagsAt}). */
type TaggedSection = { normal: string; tags: ReadonlyMap<number, string> };

const taggedSections = new Map<string, TaggedSection>();

/** A section as {@link taggedQuote} compares it, worked out once for its text, since many claims quote one section. */
function taggedSection(section: string): TaggedSection {
  let kept = taggedSections.get(section);
  if (!kept) taggedSections.set(section, (kept = { normal: normalizeQuote(section), tags: tagsAt(section) }));
  return kept;
}

/** A quote with the tags its section gives the same spans, whatever tags it had; undefined when the section does not hold it. */
export function taggedQuote(section: string, quote: string): string | undefined {
  const { normal, tags } = taggedSection(section);
  const from = normal.indexOf(normalizeQuote(quote));
  if (from < 0) return undefined;
  let kept = from;
  return [...stripFormTags(quote)].map((letter) => {
    kept += normalizeQuote(letter).length;
    return letter === "`" ? letter + (tags.get(kept) ?? "") : letter;
  }).join("");
}

/** The source of a grammar file with the quote of each claim as `next` gives it, by its anchor and what it was, and how many it changed. No other text is touched. */
export function withClaimQuotes(file: string, text: string, next: (anchor: string, quote: string) => string): { source: string; changed: number } {
  const source = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TS);
  const edits: { start: number; end: number; text: string }[] = [];
  const claims = (node: ts.Node): void => {
    if (ts.isPropertyAssignment(node) && ts.isIdentifier(node.name) && node.name.text === "claims" && ts.isArrayLiteralExpression(bare(node.initializer))) return quotesIn(node);
    ts.forEachChild(node, claims);
  };
  const quotesIn = (node: ts.Node): void => {
    if (ts.isObjectLiteralExpression(node)) {
      const [anchor, quote] = [property(node, "anchor"), property(node, "quote")];
      if (anchor && quote) {
        invariant(isText(anchor) && isText(quote), () => `${file}: a claim's cite is no plain text: ${node.getText(source)}`);
        const tagged = next(anchor.text, quote.text);
        if (tagged !== quote.text) edits.push({ start: quote.getStart(source), end: quote.getEnd(), text: JSON.stringify(tagged) });
      }
    }
    ts.forEachChild(node, quotesIn);
  };
  claims(source);
  return { source: edits.sort((a, b) => b.start - a.start).reduce((out, e) => out.slice(0, e.start) + e.text + out.slice(e.end), text), changed: edits.length };
}
