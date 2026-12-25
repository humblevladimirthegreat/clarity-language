/**
 * The token walks a retie runs on: plain text split into word chunks, Markdown split into code and
 * prose (with link targets and comments left alone), and the per-word rewrite each chunk gets.
 */

import { defaultFormInventory } from "../forms/inventory.js";
import { peelWordChunk } from "../parse/peel.js";
import { writingSpanEnd } from "../forms/span-scan.js";

export type RetieChange = {
  from: string;
  to: string;
  index: number;
  /** Rewritten from an emphasised prose run, not a code span (only there can English be mistaken for Ageben). */
  prose?: boolean;
};

/** `index` is where the word starts in the page, when the caller knows it. */
export type CoreRewrite = (core: string, index?: number) => string | null;

const TRAILING_SENTENCE = new Set([".", "?", "!", ",", ":", ";", '"', "'", "`"]);

export const peelChunk = peelWordChunk;

export function forEachPlainChunk(
  text: string,
  baseIndex: number,
  visit: (chunk: string, index: number) => string,
): string {
  let out = "";
  let i = 0;
  while (i < text.length) {
    if (/\s/.test(text[i]!)) {
      out += text[i];
      i += 1;
      continue;
    }
    // default inventory: a retie reads text the tree spells
    const spanEnd = writingSpanEnd(text, i, defaultFormInventory());
    let end = spanEnd ?? i;
    if (spanEnd === undefined) {
      while (end < text.length && !/\s/.test(text[end]!)) {
        end += 1;
      }
    } else {
      while (end < text.length && TRAILING_SENTENCE.has(text[end]!)) {
        end += 1;
      }
    }
    const chunk = text.slice(i, end);
    out += visit(chunk, baseIndex + i);
    i = end;
  }
  return out;
}

export function rewritePlainTokens(
  text: string,
  rewriteCore: CoreRewrite,
  baseIndex: number,
  changes: RetieChange[],
): string {
  return forEachPlainChunk(text, baseIndex, (chunk, index) => {
    const { prefix, core, suffix } = peelChunk(chunk);
    if (!core) {
      return chunk;
    }
    const next = rewriteCore(core, index + prefix.length);
    if (next == null || next === core) {
      return chunk;
    }
    changes.push({ from: core, to: next, index: index + prefix.length });
    return `${prefix}${next}${suffix}`;
  });
}

/** Where a code chunk came from, for callers that classify whole spans; `html` is a `<code>` body, its entities as written. */
export type CodeSpanMeta = {
  kind: "inline" | "fence" | "html";
  /** Fence info string (` ```text ` → `text`); empty for inline and HTML code. */
  info: string;
  /** Body of an HTML comment that sits right before the span, with only whitespace between. */
  marker?: string | undefined;
};

export type TransformMarkdownOptions = {
  /**
   * Walk the body of an `<!-- Agent summary: … -->` comment as prose and code, as the page's
   * own text (retie respells a summary with its page). Off: every comment is copied unchanged,
   * so the code-span lint helpers never read summary code.
   */
  summaries?: boolean;
  /**
   * Give an HTML `<code>` body to `transformCode` whole (a span that holds `<…>` is written so, since Vue would read
   * backticked `<…>` as a tag). Its brackets are then no link start. Off: the element is prose, tags and body.
   */
  htmlCode?: boolean;
};

const HTML_CODE_OPEN = "<code>";
const HTML_CODE_CLOSE = "</code>";
const SUMMARY_LABEL_RE = /^<!--\s*Agent summary:/;

/**
 * Walk Markdown, rewriting fenced / inline code via `transformCode` and
 * other text via `transformProse`. HTML comments are copied unchanged, except
 * an agent summary's body when `options.summaries` is on.
 * Link labels are walked with the same pair so nested backticks still count.
 * Link targets are copied unchanged.
 */
export function transformMarkdown(
  input: string,
  baseIndex: number,
  transformCode: (text: string, index: number, meta: CodeSpanMeta) => string,
  transformProse: (text: string, index: number) => string,
  options: TransformMarkdownOptions = {},
): string {
  let out = "";
  let i = 0;
  const nextAt: number[] = [];
  let comment: { body: string; end: number } | undefined;
  const markerAt = (at: number): string | undefined =>
    comment && input.slice(comment.end, at).trim() === "" ? comment.body : undefined;

  const take = (end: number) => {
    out += input.slice(i, end);
    i = end;
  };

  while (i < input.length) {
    if (input.startsWith("<!--", i)) {
      const close = input.indexOf("-->", i + 4);
      const end = close < 0 ? input.length : close + 3;
      comment = { body: input.slice(i + 4, close < 0 ? input.length : close).trim(), end };
      const label = options.summaries && close >= 0 ? SUMMARY_LABEL_RE.exec(input.slice(i, close)) : null;
      if (label) {
        // Delimiters and label stay; the body is walked like the page around it.
        const bodyAt = i + label[0].length;
        out += input.slice(i, bodyAt);
        out += transformMarkdown(input.slice(bodyAt, close), baseIndex + bodyAt, transformCode, transformProse, options);
        out += input.slice(close, end);
        i = end;
        continue;
      }
      take(end);
      continue;
    }

    // A fence opens only at the start of a line (after indentation or `>` quote markers);
    // mid-line ``` is inline code (`` ` ```text ` `` names the info string in prose).
    if ((input.startsWith("```", i) || input.startsWith("~~~", i)) && atLineStart(input, i)) {
      const fence = input.slice(i, i + 3);
      const openLineEnd = input.indexOf("\n", i);
      const fenceMeta: CodeSpanMeta = {
        kind: "fence",
        info: input.slice(i + 3, openLineEnd < 0 ? input.length : openLineEnd).trim(),
        marker: markerAt(i),
      };
      if (openLineEnd < 0) {
        take(input.length);
        continue;
      }
      const closeAt = input.indexOf(`\n${fence}`, openLineEnd);
      if (closeAt < 0) {
        out += input.slice(i, openLineEnd + 1);
        out += transformCode(input.slice(openLineEnd + 1), baseIndex + openLineEnd + 1, fenceMeta);
        i = input.length;
        continue;
      }
      out += input.slice(i, openLineEnd + 1);
      out += transformCode(input.slice(openLineEnd + 1, closeAt), baseIndex + openLineEnd + 1, fenceMeta);
      const closeEnd = closeAt + 1 + fence.length;
      out += input.slice(closeAt, closeEnd);
      i = closeEnd;
      continue;
    }

    if (input[i] === "`") {
      // CommonMark: a run of n backticks opens a span that only a run of exactly n closes.
      const run = backtickRun(input, i);
      const close = closingBacktickRun(input, i + run, run);
      if (close < 0 || input.slice(i + run, close).includes("\n")) {
        out += input.slice(i, i + run);
        i += run;
        continue;
      }
      out += input.slice(i, i + run);
      const body = input.slice(i + run, close);
      // A longer run that holds backticks quotes Markdown source (`` `ahahal` *eye* ``): walk it as Markdown.
      out +=
        run > 1 && body.includes("`")
          ? transformMarkdown(body, baseIndex + i + run, transformCode, transformProse, options)
          : transformCode(body, baseIndex + i + run, { kind: "inline", info: "", marker: markerAt(i) });
      out += input.slice(close, close + run);
      i = close + run;
      continue;
    }

    if (options.htmlCode && input.startsWith(HTML_CODE_OPEN, i)) {
      const bodyAt = i + HTML_CODE_OPEN.length;
      const close = input.indexOf(HTML_CODE_CLOSE, bodyAt);
      if (close >= 0) {
        const marker = markerAt(i);
        take(bodyAt);
        out += transformCode(input.slice(bodyAt, close), baseIndex + bodyAt, { kind: "html", info: "", marker });
        i = close;
        take(close + HTML_CODE_CLOSE.length);
        continue;
      }
    }

    const image = input.startsWith("![", i);
    if (image || input[i] === "[") {
      const parsed = parseInlineLink(input, i, image);
      if (parsed) {
        if (image) {
          out += "!";
        }
        out += "[";
        out += transformMarkdown(
          parsed.label,
          baseIndex + parsed.labelIndex,
          transformCode,
          transformProse,
          options,
        );
        out += parsed.afterLabel;
        i = parsed.end;
        continue;
      }
    }

    const next = nextMarkup(input, i, nextAt, options.htmlCode ? MARKUP_WITH_HTML : MARKUP);
    out += transformProse(input.slice(i, next), baseIndex + i);
    i = next;
  }

  return out;
}

export type MarkdownCodeToken = {
  chunk: string;
  index: number;
  /** Ordinal of the code span or fenced block holding this token. */
  block: number;
};

export type MarkdownCodeSpan = CodeSpanMeta & { text: string; index: number };

/** Each inline code span and fenced block as a whole (not prose, comments, or URLs). */
export function forEachMarkdownCodeSpan(input: string, visit: (span: MarkdownCodeSpan) => void): void {
  transformMarkdown(
    input,
    0,
    (text, index, meta) => {
      visit({ ...meta, text, index });
      return text;
    },
    (text) => text,
  );
}

/** Whitespace tokens inside inline backticks and fenced code (not prose, comments, or URLs). */
export function forEachMarkdownCodeToken(
  input: string,
  visit: (token: MarkdownCodeToken) => void,
): void {
  let block = -1;
  transformMarkdown(
    input,
    0,
    (text, index) => {
      block += 1;
      forEachPlainChunk(text, index, (chunk, chunkIndex) => {
        visit({ chunk, index: chunkIndex, block });
        return chunk;
      });
      return text;
    },
    (text) => text,
  );
}

function parseInlineLink(
  input: string,
  start: number,
  image: boolean,
): { label: string; labelIndex: number; afterLabel: string; end: number } | null {
  const labelOpen = image ? start + 1 : start;
  if (input[labelOpen] !== "[") {
    return null;
  }
  const labelClose = input.indexOf("]", labelOpen + 1);
  if (labelClose < 0) {
    return null;
  }
  if (input[labelClose + 1] !== "(") {
    return null;
  }
  const targetClose = input.indexOf(")", labelClose + 2);
  if (targetClose < 0) {
    return null;
  }
  return {
    label: input.slice(labelOpen + 1, labelClose),
    labelIndex: labelOpen + 1,
    afterLabel: input.slice(labelClose, targetClose + 1),
    end: targetClose + 1,
  };
}

/** Only indentation and blockquote markers sit between the line start and `at`. */
function atLineStart(input: string, at: number): boolean {
  const lineStart = input.lastIndexOf("\n", at - 1) + 1;
  return /^[\s>]*$/.test(input.slice(lineStart, at));
}

function backtickRun(input: string, at: number): number {
  let end = at;
  while (input[end] === "`") end += 1;
  return end - at;
}

/** Start of the next run of exactly `length` backticks at or after `from`, or -1. */
function closingBacktickRun(input: string, from: number, length: number): number {
  let at = input.indexOf("`", from);
  while (at >= 0) {
    const run = backtickRun(input, at);
    if (run === length) return at;
    at = input.indexOf("`", at + run);
  }
  return -1;
}

const MARKUP = ["```", "~~~", "<!--", "`", "![", "["] as const;
const MARKUP_WITH_HTML = [...MARKUP, HTML_CODE_OPEN] as const;

// `nextAt` caches each key's next position (-1 when absent); a key is rescanned only when unset or behind `from`.
function nextMarkup(input: string, from: number, nextAt: number[], keys: readonly string[]): number {
  let next = input.length;
  for (const [k, key] of keys.entries()) {
    let at = nextAt[k];
    if (at === undefined || (at >= 0 && at < from)) {
      at = input.indexOf(key, from);
      nextAt[k] = at;
    }
    if (at >= 0 && at < next) {
      next = at;
    }
  }
  return next === from ? from + 1 : next;
}

export function lineNumberAt(text: string, index: number): number {
  let line = 1;
  const end = Math.min(index, text.length);
  for (let i = 0; i < end; i++) {
    if (text[i] === "\n") {
      line += 1;
    }
  }
  return line;
}

/** Answers what `lineNumberAt(text, index)` answers, from line starts built once. */
export function lineIndex(text: string): (index: number) => number {
  const starts = [0];
  for (let i = 0; i < text.length; i++) if (text[i] === "\n") starts.push(i + 1);
  return (index) => {
    const end = Math.min(index, text.length);
    let lo = 0;
    let hi = starts.length - 1;
    while (lo < hi) {
      const mid = (lo + hi + 1) >> 1;
      if (starts[mid]! <= end) lo = mid;
      else hi = mid - 1;
    }
    return lo + 1;
  };
}
