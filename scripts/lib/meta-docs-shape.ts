/** The shape rules of the meta-docs lint: anchors on headings, section size and file size, each a pure function over the pages. */
import { blankCode } from "../lint-anchors.ts";
import { tokensOf } from "../outline.ts";
import { clip } from "./build-output.ts";

interface MetaPage {
  /** From the repo root, forward slashes. */
  file: string;
  text: string;
}
interface MetaFinding {
  file: string;
  /** 1-based. */
  line: number;
  rule: string;
  span: string;
  note?: string;
}

/** A stretch between headings over this many tokens is a `section-size` finding. */
export const SECTION_TOKEN_CAP = 1500;

const HEADING = /^#{1,6}\s+\S/;
const ANCHOR_TAG = /<a\s+id\s*=\s*["'][^"']*["']\s*>\s*<\/a>/g;
const ANCHOR_LINE = /^<a\s+id\s*=\s*["'][^"']*["']\s*>\s*<\/a>\s*$/;

/** The page's lines with code blanked, so that a `#` or a tag inside a fence or a code span is not read. */
function proseLines(text: string): string[] {
  return blankCode(text).split("\n");
}

/**
 * `anchor-on-heading`: an `<a id>` sits alone on the line directly under a heading, one per heading.
 * A finding is an `<a id>` anywhere else: in running text, on a later line of the section, or a
 * second one under the same heading.
 */
export function anchorOnHeading(pages: readonly MetaPage[]): MetaFinding[] {
  const out: MetaFinding[] = [];
  for (const page of pages) {
    const lines = proseLines(page.text);
    lines.forEach((line, i) => {
      const tags = line.match(ANCHOR_TAG);
      if (!tags) return;
      const prev = i > 0 ? lines[i - 1]! : "";
      const alone = ANCHOR_LINE.test(line);
      if (alone && HEADING.test(prev)) return;
      const second = alone && ANCHOR_LINE.test(prev);
      const note = second
        ? "a second <a id> under one heading"
        : HEADING.test(line)
          ? "<a id> inside the heading line, not on the line under it"
          : alone
            ? "<a id> line not directly under a heading"
            : "<a id> inside a line of text";
      for (const tag of tags) out.push({ file: page.file, line: i + 1, rule: "anchor-on-heading", span: tag, note });
    });
  }
  return out;
}

/** The stretches between headings: the lead (when it has text), then each heading with the lines under it. */
function stretches(text: string): { line: number; title: string; body: string }[] {
  const raw = text.split("\n");
  const prose = proseLines(text);
  const starts: number[] = [];
  prose.forEach((line, i) => {
    if (HEADING.test(line)) starts.push(i);
  });
  const out: { line: number; title: string; body: string }[] = [];
  const first = starts[0] ?? raw.length;
  if (raw.slice(0, first).join("\n").trim()) out.push({ line: 1, title: "(lead)", body: raw.slice(0, first).join("\n") });
  starts.forEach((start, k) => {
    const end = starts[k + 1] ?? raw.length;
    out.push({ line: start + 1, title: raw[start]!.trim(), body: raw.slice(start, end).join("\n") });
  });
  return out;
}

/** `section-size`: a stretch between two headings (of any level) over `cap` tokens, counted as the outline counts them. */
export function sectionSize(pages: readonly MetaPage[], cap: number = SECTION_TOKEN_CAP): MetaFinding[] {
  const out: MetaFinding[] = [];
  for (const page of pages) {
    for (const s of stretches(page.text)) {
      const tokens = tokensOf(s.body);
      if (tokens > cap) out.push({ file: page.file, line: s.line, rule: "section-size", span: clip(s.title), note: `${tokens} tokens (cap ${cap})` });
    }
  }
  return out;
}

/** `file-size`: one finding per page, with its token count in the note. It reports the figure and compares it with nothing. */
export function fileSize(pages: readonly MetaPage[]): MetaFinding[] {
  return pages.map((page) => ({ file: page.file, line: 1, rule: "file-size", span: page.file, note: `${tokensOf(page.text)} tokens` }));
}

/** Every shape finding, in rule order. */
export function shapeFindings(pages: readonly MetaPage[], cap: number = SECTION_TOKEN_CAP): MetaFinding[] {
  return [...anchorOnHeading(pages), ...sectionSize(pages, cap), ...fileSize(pages)];
}
