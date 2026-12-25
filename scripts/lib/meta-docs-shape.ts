/**
 * The shape rules of the meta-docs lint: anchors on headings, section size and file size, each a pure
 * function over the pages and the size records; and {@link recordSizes}, which `--record` writes back.
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { blankCode } from "../lint-anchors.ts";
import { tokensOf } from "./cluster-size.ts";
import { clip } from "./build-output.ts";
import type { MetaFinding, MetaPage } from "./meta-docs-types.ts";

/** A stretch between headings over this many tokens is a `section-size` finding, unless {@link SizeRecords.sections} lists it. */
export const SECTION_TOKEN_CAP = 1500;

/** The size records, repo-relative: the ratchet that `--record` writes. */
export const SIZES_FILE = "scripts/lib/meta-docs-sizes.json";
/** The hard caps of the agent definitions and `AGENTS.md`, repo-relative: `--record` never writes it. */
export const CAPS_FILE = "scripts/lib/meta-docs-agent-caps.json";

/**
 * The size records. `files`: page path to the tokens the page may hold, for every page the caps file
 * does not hold. `sections`: page path to heading text (`(lead)` for the text before the first heading)
 * to the tokens that stretch may hold, for the stretches over {@link SECTION_TOKEN_CAP} that may shrink but not grow.
 */
export interface SizeRecords {
  files: Record<string, number>;
  sections: Record<string, Record<string, number>>;
}

/** The caps file's `caps`: an agent definition's name, or `AGENTS.md`, to the tokens it may hold. */
export type AgentCaps = Record<string, number>;

export function loadSizeRecords(root: string): SizeRecords {
  const raw = JSON.parse(readFileSync(join(root, SIZES_FILE), "utf8")) as Partial<SizeRecords>;
  return { files: raw.files ?? {}, sections: raw.sections ?? {} };
}

export function loadAgentCaps(root: string): AgentCaps {
  return (JSON.parse(readFileSync(join(root, CAPS_FILE), "utf8")) as { caps: AgentCaps }).caps;
}

const AGENT_PAGE = /^\.claude\/agents\/([^/]+)\.md$/;

/** The key of the cap a page is held to: an agent definition's name, or `AGENTS.md`. Undefined for a page held to its `files` record. */
export function capKey(file: string): string | undefined {
  if (file === "AGENTS.md") return file;
  return AGENT_PAGE.exec(file)?.[1];
}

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

/** `section-size`: a stretch between two headings (of any level) over `cap` tokens, counted as the outline counts them, that `sections` does not list at or above its count; and a `sections` entry whose stretch is gone or under the cap. */
export function sectionSize(
  pages: readonly MetaPage[],
  sections: SizeRecords["sections"] = {},
  cap: number = SECTION_TOKEN_CAP,
): MetaFinding[] {
  const out: MetaFinding[] = [];
  const finding = (file: string, line: number, title: string, note: string): MetaFinding => ({ file, line, rule: "section-size", span: clip(title), note });
  const byFile = new Map(pages.map((page) => [page.file, page]));
  for (const page of pages) {
    const listed = sections[page.file] ?? {};
    for (const s of stretches(page.text)) {
      const tokens = tokensOf(s.body);
      if (tokens <= cap) continue;
      const record = listed[s.title];
      if (record === undefined) out.push(finding(page.file, s.line, s.title, `${tokens} tokens, over the cap of ${cap} and not in ${SIZES_FILE}`));
      else if (tokens > record) out.push(finding(page.file, s.line, s.title, `${tokens} tokens, past its record of ${record} in ${SIZES_FILE}`));
    }
  }
  for (const [file, listed] of Object.entries(sections)) {
    const page = byFile.get(file);
    const all = page ? stretches(page.text) : [];
    for (const [title, record] of Object.entries(listed)) {
      const same = all.filter((s) => s.title === title);
      if (same.some((s) => tokensOf(s.body) > cap)) continue;
      const s = same[0];
      const now = s ? `${tokensOf(s.body)} tokens, under the cap of ${cap}` : "no such stretch";
      out.push(finding(file, s?.line ?? 1, title, `${now}: its record of ${record} in ${SIZES_FILE} is stale`));
    }
  }
  return out;
}

/**
 * `file-size`: a page past the tokens it may hold, or with no figure to hold it to. An agent definition and
 * `AGENTS.md` are held to their cap in `caps`, every other page to its `files` record. A `files` entry for a
 * page the lint does not scan, or that a cap holds, is a finding too.
 */
export function fileSize(pages: readonly MetaPage[], files: SizeRecords["files"] = {}, caps: AgentCaps = {}): MetaFinding[] {
  const out: MetaFinding[] = [];
  const finding = (file: string, note: string): MetaFinding => ({ file, line: 1, rule: "file-size", span: file, note });
  for (const page of pages) {
    const tokens = tokensOf(page.text);
    const key = capKey(page.file);
    if (key !== undefined) {
      const limit = caps[key];
      if (limit === undefined) out.push(finding(page.file, `${tokens} tokens, and ${CAPS_FILE} holds no cap for ${key}`));
      else if (tokens > limit) out.push(finding(page.file, `${tokens} tokens, past its cap of ${limit} in ${CAPS_FILE}`));
      continue;
    }
    const limit = files[page.file];
    if (limit === undefined) out.push(finding(page.file, `${tokens} tokens, and ${SIZES_FILE} holds no record for it`));
    else if (tokens > limit) out.push(finding(page.file, `${tokens} tokens, past its record of ${limit} in ${SIZES_FILE}`));
  }
  const scanned = new Set(pages.map((page) => page.file));
  for (const [file, limit] of Object.entries(files)) {
    if (scanned.has(file) && capKey(file) === undefined) continue;
    const why = scanned.has(file) ? `a cap in ${CAPS_FILE} holds it` : "the lint does not scan it";
    out.push(finding(file, `recorded at ${limit} in ${SIZES_FILE}, but ${why}`));
  }
  return out;
}

/** Every shape finding, in rule order. */
export function shapeFindings(
  pages: readonly MetaPage[],
  records: SizeRecords = { files: {}, sections: {} },
  caps: AgentCaps = {},
  cap: number = SECTION_TOKEN_CAP,
): MetaFinding[] {
  return [...anchorOnHeading(pages), ...sectionSize(pages, records.sections, cap), ...fileSize(pages, records.files, caps)];
}

/** The `files` record of a page of `tokens`: 1.1 times its tokens, rounded up to the next 50. */
export function recordFor(tokens: number): number {
  return Math.ceil((tokens * 11) / 500) * 50;
}

function sortedKeys<T>(record: Record<string, T>): Record<string, T> {
  return Object.fromEntries(Object.entries(record).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)));
}

export interface RecordResult {
  records: SizeRecords;
  /** One line per change, and one per named page it would not record. */
  changes: string[];
}

/**
 * What `--record` writes. It sets the `files` record of each page of `named` (of every page no cap holds when
 * `named` is empty) to {@link recordFor} its tokens, drops a `files` entry for a page the lint does not scan or a
 * cap holds, lowers each `sections` entry to its stretch's count and drops one whose stretch is gone or under
 * the cap. It never adds or raises a `sections` entry, and never touches a cap.
 */
export function recordSizes(
  pages: readonly MetaPage[],
  records: SizeRecords,
  named: readonly string[] = [],
  cap: number = SECTION_TOKEN_CAP,
): RecordResult {
  const byFile = new Map(pages.map((page) => [page.file, page]));
  const files = { ...records.files };
  const changes: string[] = [];
  const targets = named.length ? named : pages.map((page) => page.file).filter((file) => capKey(file) === undefined);
  for (const file of targets) {
    const page = byFile.get(file);
    const key = capKey(file);
    if (!page) changes.push(`${file}: not a scanned page, not recorded`);
    else if (key !== undefined) changes.push(`${file}: held to caps["${key}"] in ${CAPS_FILE}, not recorded`);
    else {
      const value = recordFor(tokensOf(page.text));
      if (files[file] === value) continue;
      changes.push(`${file}: files ${files[file] ?? "none"} → ${value}`);
      files[file] = value;
    }
  }
  for (const file of Object.keys(files)) {
    if (byFile.has(file) && capKey(file) === undefined) continue;
    changes.push(`${file}: files ${files[file]} dropped, not a page held to a record`);
    delete files[file];
  }
  const sections: SizeRecords["sections"] = {};
  for (const [file, listed] of Object.entries(records.sections)) {
    const page = byFile.get(file);
    const all = page ? stretches(page.text) : [];
    for (const [title, record] of Object.entries(listed)) {
      const over = all.filter((s) => s.title === title).map((s) => tokensOf(s.body)).filter((tokens) => tokens > cap);
      if (!over.length) {
        changes.push(`${file}: sections "${title}" ${record} dropped, gone or under the cap`);
        continue;
      }
      const kept = Math.min(record, Math.max(...over));
      if (kept < record) changes.push(`${file}: sections "${title}" ${record} → ${kept}`);
      (sections[file] ??= {})[title] = kept;
    }
  }
  const sortedSections = sortedKeys(Object.fromEntries(Object.entries(sections).map(([file, listed]) => [file, sortedKeys(listed)])));
  return { records: { files: sortedKeys(files), sections: sortedSections }, changes };
}
