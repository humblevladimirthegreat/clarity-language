/**
 * The one reader of a page's agent summaries and the row blocks under them
 * (docs/meta/grammar-docs.md#agent-summaries): for each heading with a summary, its ids, the summary, the `form` and
 * `family` lines of the generated grammar-rows blocks between the summary and the next heading, and the section's
 * text. The dump (`outline --summaries`), the published files, the English helper and the forms check all read
 * summaries through {@link sectionRules}; none parses a summary or a block on its own.
 *
 * Node-free (the site bundles the English helper): imports only from src/lint/ and the import-free src/forms/form-tag.ts.
 */
import { stripFormTags } from "../forms/form-tag.js";
import { headingSummaries } from "./agent-summaries.js";
import type { Heading } from "./grammar-anchors.js";

/** First line of a grammar-rows block (`BLOCK_START` in src/grammar/render.ts; section-rules.test.ts checks they agree). */
export const ROW_BLOCK_START = "<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)";
/** Last line of a grammar-rows block. */
export const ROW_BLOCK_END = "-->";

const ANCHOR_LINE_RE = /^<a id="([^"]*)"><\/a>\s*$/;
const FENCE_RE = /^\s*```/;
/** A block's `form` and `family` lines start at the margin; their facts (`covers:`, `composes with:`) are indented. */
const BLOCK_RULE_LINE_RE = /^(?:form|family) /;

/** One heading with an agent summary, as {@link sectionRules} reads it. */
export type SectionRule = {
  heading: Heading;
  /** Heading text as rendered. */
  title: string;
  /** Number of `#` marks, 1 to 6. */
  level: number;
  /** The heading's id (`{#id}` or its slug), then each `<a id>` line between the heading and the next heading. */
  ids: string[];
  /** 0-based line of the summary. */
  summaryLine: number;
  /** The summary body: the text after `Agent summary:`, trimmed. */
  summary: string;
  /** The `form` and `family` lines of every row block between the summary and the next heading, in page order. */
  blockLines: string[];
  /**
   * The section: the heading line down to the next heading of the same or a higher level (subsections included),
   * without fenced code (fences found as `grammarHeadings` finds them) or the summary line, row blocks kept, fragment
   * tags dropped (src/forms/form-tag.ts).
   */
  text: string;
};

/** Each heading that has an agent summary, with its ids, summary, block rule lines and section text. */
export function sectionRules(markdown: string): SectionRule[] {
  const lines = markdown.split("\n");
  const inFence: boolean[] = [];
  let fence = false;
  for (const line of lines) {
    const marker = FENCE_RE.test(line);
    if (marker) fence = !fence;
    inFence.push(marker || fence);
  }

  const attached = headingSummaries(markdown);
  const out: SectionRule[] = [];
  attached.forEach(({ heading, line: summaryLine, text: summary }, i) => {
    if (summaryLine === undefined || summary === undefined) return;
    const nextAny = attached[i + 1]?.heading.line ?? lines.length;
    const nextSame = attached.slice(i + 1).find((a) => a.heading.level <= heading.level)?.heading.line ?? lines.length;

    const ids = [heading.id];
    for (let l = heading.line + 1; l < nextAny; l++) {
      const anchor = inFence[l] ? null : ANCHOR_LINE_RE.exec(lines[l]!.trim());
      if (anchor) ids.push(anchor[1]!);
    }

    const blockLines: string[] = [];
    let inBlock = false;
    for (let l = summaryLine + 1; l < nextAny; l++) {
      const text = lines[l]!;
      if (inFence[l]) continue;
      if (!inBlock) inBlock = text === ROW_BLOCK_START;
      else if (text === ROW_BLOCK_END) inBlock = false;
      else if (BLOCK_RULE_LINE_RE.test(text)) blockLines.push(text);
    }

    const section: string[] = [];
    for (let l = heading.line; l < nextSame; l++) if (l !== summaryLine && !inFence[l]) section.push(lines[l]!);

    out.push({ heading, title: heading.title, level: heading.level, ids, summaryLine, summary, blockLines, text: stripFormTags(section.join("\n")) });
  });
  return out;
}
