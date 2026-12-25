import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, it } from "node:test";

import {
  forEachMarkdownCodeSpan,
  transformMarkdown,
  type CodeSpanMeta,
  type MarkdownCodeSpan,
  type TransformMarkdownOptions,
} from "./tokens.js";

const REPO_ROOT = fileURLToPath(new URL("../..", import.meta.url));

// ---- Reference walk: a frozen copy of `transformMarkdown` as it was before `nextMarkup` cached positions. ----

const REFERENCE_SUMMARY_LABEL_RE = /^<!--\s*Agent summary:/;

function referenceTransformMarkdown(
  input: string,
  baseIndex: number,
  transformCode: (text: string, index: number, meta: CodeSpanMeta) => string,
  transformProse: (text: string, index: number) => string,
  options: TransformMarkdownOptions = {},
): string {
  let out = "";
  let i = 0;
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
      const label = options.summaries && close >= 0 ? REFERENCE_SUMMARY_LABEL_RE.exec(input.slice(i, close)) : null;
      if (label) {
        // Delimiters and label stay; the body is walked like the page around it.
        const bodyAt = i + label[0].length;
        out += input.slice(i, bodyAt);
        out += referenceTransformMarkdown(
          input.slice(bodyAt, close),
          baseIndex + bodyAt,
          transformCode,
          transformProse,
          options,
        );
        out += input.slice(close, end);
        i = end;
        continue;
      }
      take(end);
      continue;
    }

    // A fence opens only at the start of a line (after indentation or `>` quote markers);
    // mid-line ``` is inline code (`` ` ```text ` `` names the info string in prose).
    if ((input.startsWith("```", i) || input.startsWith("~~~", i)) && referenceAtLineStart(input, i)) {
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
      const run = referenceBacktickRun(input, i);
      const close = referenceClosingBacktickRun(input, i + run, run);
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
          ? referenceTransformMarkdown(body, baseIndex + i + run, transformCode, transformProse, options)
          : transformCode(body, baseIndex + i + run, { kind: "inline", info: "", marker: markerAt(i) });
      out += input.slice(close, close + run);
      i = close + run;
      continue;
    }

    const image = input.startsWith("![", i);
    if (image || input[i] === "[") {
      const parsed = referenceParseInlineLink(input, i, image);
      if (parsed) {
        if (image) {
          out += "!";
        }
        out += "[";
        out += referenceTransformMarkdown(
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

    const next = referenceNextMarkup(input, i);
    out += transformProse(input.slice(i, next), baseIndex + i);
    i = next;
  }

  return out;
}

function referenceParseInlineLink(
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
function referenceAtLineStart(input: string, at: number): boolean {
  const lineStart = input.lastIndexOf("\n", at - 1) + 1;
  return /^[\s>]*$/.test(input.slice(lineStart, at));
}

function referenceBacktickRun(input: string, at: number): number {
  let end = at;
  while (input[end] === "`") end += 1;
  return end - at;
}

/** Start of the next run of exactly `length` backticks at or after `from`, or -1. */
function referenceClosingBacktickRun(input: string, from: number, length: number): number {
  let at = input.indexOf("`", from);
  while (at >= 0) {
    const run = referenceBacktickRun(input, at);
    if (run === length) return at;
    at = input.indexOf("`", at + run);
  }
  return -1;
}

function referenceNextMarkup(input: string, from: number): number {
  const keys = ["```", "~~~", "<!--", "`", "![", "["] as const;
  let next = input.length;
  for (const key of keys) {
    const at = input.indexOf(key, from);
    if (at >= 0 && at < next) {
      next = at;
    }
  }
  return next === from ? from + 1 : next;
}

function referenceSpans(input: string): MarkdownCodeSpan[] {
  const spans: MarkdownCodeSpan[] = [];
  referenceTransformMarkdown(
    input,
    0,
    (text, index, meta) => {
      spans.push({ ...meta, text, index });
      return text;
    },
    (text) => text,
  );
  return spans;
}

// ---- Comparison helpers: a mismatch names the first differing span only. ----

function spanText(span: MarkdownCodeSpan | undefined): string {
  if (!span) return "(none)";
  const text = span.text.length > 60 ? `${span.text.slice(0, 60)}...` : span.text;
  const marker = span.marker === undefined ? "-" : JSON.stringify(span.marker.slice(0, 40));
  return `index ${span.index} ${span.kind} info ${JSON.stringify(span.info)} marker ${marker} text ${JSON.stringify(text)}`;
}

function sameSpan(a: MarkdownCodeSpan | undefined, b: MarkdownCodeSpan | undefined): boolean {
  return (
    a !== undefined &&
    b !== undefined &&
    a.index === b.index &&
    a.kind === b.kind &&
    a.info === b.info &&
    a.marker === b.marker &&
    a.text === b.text
  );
}

/** Empty when the lists agree; otherwise the position and both values of the first difference. */
function firstSpanDifference(actual: MarkdownCodeSpan[], expected: MarkdownCodeSpan[]): string {
  const length = Math.max(actual.length, expected.length);
  for (let at = 0; at < length; at += 1) {
    if (!sameSpan(actual[at], expected[at])) {
      return `span ${at} of ${actual.length} vs ${expected.length}: got [${spanText(actual[at])}], want [${spanText(expected[at])}]`;
    }
  }
  return "";
}

function collectSpans(input: string): MarkdownCodeSpan[] {
  const spans: MarkdownCodeSpan[] = [];
  forEachMarkdownCodeSpan(input, (span) => spans.push(span));
  return spans;
}

/** Characters of a page walked at once: the reference walk scans to the text's end at every step, so its time grows with the square of the length. */
const PIECE = 8000;

function markdownFilesUnder(dir: string): string[] {
  return readdirSync(dir, { recursive: true, encoding: "utf8" })
    .filter((path) => path.endsWith(".md") && !path.split(/[\\/]/).includes("node_modules"))
    .map((path) => join(dir, path));
}

const FIXTURE_HEAD = [
  "`first` is a key at the very first character.",
  "",
  "<!-- fence marker -->",
  "```text extra",
  "fence body `with ticks` inside",
  "```",
  "",
  "Prose then <!-- inline marker --> `after a comment` and `plain` and `` double ` tick `` here.",
  "",
  "~~~",
  "tilde body",
  "~~~",
  "",
].join("\n");

const FIXTURE_MIDDLE = [
  "A [label with `code`](https://example.test/a) and an ![alt text](img/src.png) and ![alt `code`](img/b.png).",
  "",
  "> ```",
  "> quoted fence",
  "```",
  "",
  "A lone [ bracket, a [label](no close and a lone ` tick.",
  "",
].join("\n");

const FIXTURE_SUMMARY = "<!-- Agent summary: a `code span` and [a `link`](u) here. -->\n";

const FIXTURE_TAIL = ["~~~js whatever", "unclosed fence", "still open"].join("\n");

const FIXTURE = FIXTURE_HEAD + FIXTURE_MIDDLE + FIXTURE_TAIL;

describe("markup walk against the frozen reference", () => {
  it("finds the same code spans in each piece of every grammar and meta page", () => {
    const files = ["grammar", "meta"].flatMap((folder) => markdownFilesUnder(join(REPO_ROOT, "docs", folder)));
    assert.ok(files.length > 200, `only ${files.length} Markdown files under docs/grammar and docs/meta`);
    for (const file of files) {
      const input = readFileSync(file, "utf8");
      for (let at = 0; at < input.length; at += PIECE) {
        const piece = input.slice(at, at + PIECE);
        const difference = firstSpanDifference(collectSpans(piece), referenceSpans(piece));
        assert.equal(difference, "", `${file.slice(REPO_ROOT.length)} from character ${at}: ${difference}`);
      }
    }
  });

  it("finds the code spans of a fixture of every markup shape", () => {
    assert.deepEqual(collectSpans(FIXTURE), [
      { kind: "inline", info: "", marker: undefined, text: "first", index: 1 },
      { kind: "fence", info: "text extra", marker: "fence marker", text: "fence body `with ticks` inside", index: 83 },
      { kind: "inline", info: "", marker: "inline marker", text: "after a comment", index: 154 },
      { kind: "inline", info: "", marker: undefined, text: "plain", index: 176 },
      { kind: "fence", info: "", marker: undefined, text: "tilde body", index: 218 },
      { kind: "inline", info: "", marker: undefined, text: "code", index: 248 },
      { kind: "inline", info: "", marker: undefined, text: "code", index: 322 },
      { kind: "fence", info: "", marker: undefined, text: "> quoted fence", index: 348 },
      { kind: "fence", info: "js whatever", marker: undefined, text: "unclosed fence\nstill open", index: 439 },
    ]);
  });

  it("calls the code callback the same way with summaries on", () => {
    const input = FIXTURE_HEAD + FIXTURE_SUMMARY + FIXTURE_MIDDLE + FIXTURE_TAIL;
    const options: TransformMarkdownOptions = { summaries: true };
    const run = (walk: typeof transformMarkdown) => {
      const spans: MarkdownCodeSpan[] = [];
      const prose: string[] = [];
      const out = walk(
        input,
        0,
        (text, index, meta) => {
          spans.push({ ...meta, text, index });
          return text;
        },
        (text, index) => {
          prose.push(`${index}:${text.length}`);
          return text;
        },
        options,
      );
      return { spans, prose, out };
    };
    assert.deepEqual(run(transformMarkdown), { ...run(referenceTransformMarkdown), out: input });
  });
});
