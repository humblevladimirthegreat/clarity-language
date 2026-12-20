/**
 * The structure highlighting's markup (docs/meta/structure-highlighting.md#marks): a span's text and its marks as
 * HTML, nested elements over character ranges and no other text, so the text, its spacing and what a copy yields are
 * the unmarked text's. Browser-safe.
 */
import { invariant } from "../assert.js";
import type { TextRange } from "./ranges.js";

/** One element to draw: its character range in the span's text, its classes, and its `data-` attributes. */
export type MarkElement = { range: TextRange; className: string; data?: Record<string, string> };

/** Escapes text for HTML and for a Vue template (no `{{` interpolation). */
export function escapeMarkupText(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/\{/g, "&#123;")
    .replace(/\}/g, "&#125;");
}

function openTag(mark: MarkElement): string {
  const data = Object.entries(mark.data ?? {})
    .map(([key, value]) => ` data-${key}="${escapeMarkupText(value)}"`)
    .join("");
  return `<span class="${escapeMarkupText(mark.className)}"${data}>`;
}

/**
 * The text with its marks as nested `<span>`s. A wider mark holds a narrower one that starts with it; where two marks
 * cross, the inner one is closed at the outer one's end and opened again after it, so each piece keeps its classes.
 * `run` turns each stretch of text between two mark edges into HTML (by default, escaped).
 */
export function markupText(text: string, marks: readonly MarkElement[], run: (text: string) => string = escapeMarkupText): string {
  for (const { range } of marks) {
    invariant(range.start >= 0 && range.start < range.end && range.end <= text.length, () => `mark ${range.start}-${range.end} is not inside a text of ${text.length}`);
  }
  const live = marks
    .map((mark, order) => ({ mark, order }))
    .sort((a, b) => a.mark.range.start - b.mark.range.start || b.mark.range.end - a.mark.range.end || a.order - b.order);
  const edges = [...new Set([0, text.length, ...live.flatMap(({ mark }) => [mark.range.start, mark.range.end])])].sort((a, b) => a - b);
  const stack: (typeof live)[number][] = [];
  let out = "";
  for (let i = 0; i + 1 < edges.length; i++) {
    const [from, to] = [edges[i]!, edges[i + 1]!];
    const covering = live.filter(({ mark }) => mark.range.start <= from && mark.range.end >= to);
    let keep = 0;
    while (keep < stack.length && keep < covering.length && stack[keep] === covering[keep]) keep++;
    out += "</span>".repeat(stack.length - keep);
    stack.length = keep;
    for (const entry of covering.slice(keep)) {
      out += openTag(entry.mark);
      stack.push(entry);
    }
    out += run(text.slice(from, to));
  }
  return out + "</span>".repeat(stack.length);
}
