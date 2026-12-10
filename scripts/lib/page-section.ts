/**
 * A page's headings and the section a link id names on it (`resolveSection`): a heading's section or an `<a id>`
 * paragraph. Pure: text in, data out. Read by the procedure pages' tag matching and by `token-report`.
 */
import { headingText } from "../../src/lint/grammar-anchors.ts";
import { githubSlug } from "../lint-anchors.ts";

/** A linked section, with the 0-based lines it spans on the page (`start` inclusive, `end` exclusive). */
export type LinkedSection = { id: string; heading: string; text: string; start: number; end: number };

export type Heading = { line: number; level: number; raw: string };

/** Headings outside code fences, with 0-based line numbers. */
export function headings(lines: readonly string[]): Heading[] {
  const out: Heading[] = [];
  let fence = false;
  lines.forEach((line, i) => {
    if (/^\s*(```|~~~)/.test(line)) fence = !fence;
    if (fence) return;
    const m = /^(#{1,6})\s+(.*?)\s*#*\s*$/.exec(line);
    if (m) out.push({ line: i, level: m[1]!.length, raw: m[2]! });
  });
  return out;
}

/** Same-page link targets (`](#id)`) in `text`, in order of first use. */
export function sameLinks(text: string): string[] {
  const ids: string[] = [];
  for (const m of text.matchAll(/\]\(#([^)\s]+)\)/g)) if (!ids.includes(m[1]!)) ids.push(m[1]!);
  return ids;
}

function headingIds(raw: string): string[] {
  const custom = /\{#([^}]+)\}\s*$/.exec(raw);
  const title = headingText(raw.replace(/\s*\{#[^}]+\}\s*$/, ""));
  return custom ? [custom[1]!, githubSlug(title)] : [githubSlug(title)];
}

/**
 * The section `id` names on the page: a heading (GitHub slug or `{#id}`) to the next heading of the same
 * or a higher level, or an `<a id>`. An `<a id>` alone on a line beside a heading names that heading's
 * section; one that opens a paragraph runs to the next heading or the next line that opens with an `<a id>`.
 */
export function resolveSection(text: string, id: string): LinkedSection | null {
  const lines = text.split("\n");
  const heads = headings(lines);
  const sectionAt = (index: number): LinkedSection => {
    const head = heads[index]!;
    const next = heads.slice(index + 1).find((h) => h.level <= head.level);
    const body = lines.slice(head.line + 1, next ? next.line : lines.length);
    // Subheadings keep their depth below the section's heading.
    const shifted = body.map((line) => {
      const h = /^(#{1,6})(\s.*)$/.exec(line);
      return h ? "#".repeat(Math.min(6, 3 + h[1]!.length - head.level)) + h[2] : line;
    });
    const heading = headingText(head.raw.replace(/\s*\{#[^}]+\}\s*$/, ""));
    return { id, heading, text: shifted.join("\n").trim(), start: head.line, end: next ? next.line : lines.length };
  };
  // An `<a id>` is looked for first: a page that gives one section the id another heading's slug spells means the one it names.
  const tag = new RegExp(`<a id=["']${id.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}["']\\s*/?>(?:</a>)?`);
  const at = lines.findIndex((line) => tag.test(line));
  if (at < 0) {
    const byHeading = heads.findIndex((h) => headingIds(h.raw).includes(id));
    return byHeading >= 0 ? sectionAt(byHeading) : null;
  }
  if (lines[at]!.replace(tag, "").trim() === "") {
    const near = (step: number): number => {
      let i = at + step;
      while (i >= 0 && i < lines.length && lines[i]!.trim() === "") i += step;
      return heads.findIndex((h) => h.line === i);
    };
    const index = near(-1) >= 0 ? near(-1) : near(1);
    if (index >= 0) return sectionAt(index);
  }
  let end = at + 1;
  while (end < lines.length && !heads.some((h) => h.line === end) && !/^<a id=/.test(lines[end]!)) end++;
  const owner = [...heads].reverse().find((h) => h.line < at);
  return {
    id,
    heading: owner ? `${headingText(owner.raw)} (#${id})` : `#${id}`,
    text: lines.slice(at, end).join("\n").replace(tag, "").trim(),
    start: at,
    end,
  };
}
