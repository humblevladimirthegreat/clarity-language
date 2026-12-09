/**
 * Parses a plan's text for `npm run brief` (scripts/brief.ts): the phases with their wave and
 * tail, the units with their agent line, items and **May edit** list, the rule digest with its
 * *Reserved* line, and the same-page sections a unit's paragraph links to. Pure: text in, data out.
 * The shape it reads is the one docs/meta/procedures/planning.md (*The plan section*) fixes.
 */
import { headingText } from "../../src/lint/grammar-anchors.ts";
import { githubSlug } from "../lint-anchors.ts";

export type PlanPhase = {
  /** The phase's label without `Phase` / `P`: `1`, `5a`. */
  id: string;
  wave: string[];
  tail: string[];
  /** Set when the bullet says *no wave* or *no units*: a phase with no worker units on purpose. */
  noWave?: true;
};

export type PlanUnit = {
  id: string;
  /** The unit's paragraph as written, from its bold ID line to the next blank line. */
  paragraph: string;
  /** The line naming the agent, `model` and effort, or "" when the paragraph has none. */
  agentLine: string;
  /** Lines that start `(1)` or `1.`. */
  items: string[];
  /** Files on the **May edit** line (backticked paths, parentheticals dropped); null when the unit has no such line. */
  mayEdit: string[] | null;
  /** Marked *conductor* (or the older *orchestrator*) on its first line: the conductor does it itself. */
  conductor: boolean;
};

export type PlanDigest = {
  /** The digest as written (the blockquote, or the section body when it has none). */
  text: string;
  /** The digest's *Reserved* line, without its blockquote and bullet marks; null when it has none. */
  reserved: string | null;
};

export type Plan = {
  phases: PlanPhase[];
  /** False when no phase bullet has a units list: then the plan has one phase of every unit not marked *conductor*. */
  hasWaveLine: boolean;
  units: PlanUnit[];
  digest: PlanDigest | null;
  /** The 1-based line of the plan's *Open decisions* heading; null when it has none. */
  openDecisionsLine: number | null;
};

/** A linked section, with the 0-based lines it spans on the page (`start` inclusive, `end` exclusive). */
export type LinkedSection = { id: string; heading: string; text: string; start: number; end: number };

type Heading = { line: number; level: number; raw: string };

/** Headings outside code fences, with 0-based line numbers. */
function headings(lines: readonly string[]): Heading[] {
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

/** The body lines of the first heading whose text matches `title`, up to the next heading of the same or a higher level. */
function sectionBody(lines: readonly string[], heads: readonly Heading[], title: RegExp): string[] | null {
  const index = heads.findIndex((h) => h.level >= 2 && title.test(headingText(h.raw)));
  if (index < 0) return null;
  const head = heads[index]!;
  const next = heads.slice(index + 1).find((h) => h.level <= head.level);
  return lines.slice(head.line + 1, next ? next.line : lines.length);
}

/** Text split into paragraphs (runs of non-blank lines). */
function paragraphs(lines: readonly string[]): string[][] {
  const out: string[][] = [];
  let current: string[] = [];
  for (const line of lines) {
    if (line.trim() === "") {
      if (current.length) out.push(current);
      current = [];
    } else current.push(line);
  }
  if (current.length) out.push(current);
  return out;
}

/** A unit or wave ID: a capital, then letters, digits or hyphens, holding a digit or all in capitals (`B1`, `H1a`, `L`, `INSPECT`). */
export function isUnitId(token: string): boolean {
  return /^[A-Z][A-Za-z0-9-]*$/.test(token) && (/\d/.test(token) || token === token.toUpperCase());
}

/** The IDs in a list that starts at `from`: up to `.` or `;` outside parentheses, or a `)` that closes one opened before it; parentheticals dropped. */
function idList(text: string, from: number): string[] {
  let depth = 0;
  let kept = "";
  for (let i = from; i < text.length; i++) {
    const c = text[i]!;
    if (c === "(") depth++;
    else if (c === ")") {
      if (depth === 0) break;
      depth--;
    } else if (depth === 0) {
      if (c === ";" || (c === "." && !/\w/.test(text[i + 1] ?? ""))) break;
      kept += c;
    }
  }
  return kept
    .split(/,|\band\b/)
    .map((token) => token.replace(/[*`_]/g, "").trim())
    .filter(isUnitId);
}

function listAfter(text: string, patterns: readonly RegExp[]): string[] | null {
  for (const pattern of patterns) {
    const m = pattern.exec(text);
    if (m) return idList(text, m.index + m[0].length);
  }
  return null;
}

/**
 * The wave after a `units:` label: the first `units:` match that names at least one unit id, else
 * the ids after `wave:`. A prose *The units:* line nested under the bullet would otherwise shadow
 * its `(wave: A1, A2)`. When neither names an id, a `units:` label still gives an empty wave.
 */
function waveAfterUnits(text: string): string[] | null {
  let empty: string[] | null = null;
  for (const m of text.matchAll(/\bunits:\s*/gi)) {
    const ids = idList(text, m.index + m[0].length);
    if (ids.length) return ids;
    empty = [];
  }
  return listAfter(text, [/\bwave:?\s+/i]) ?? empty;
}

/** Bullets of the Phases section, each joined into one line. */
function bullets(body: readonly string[]): string[] {
  const out: string[] = [];
  for (const line of body) {
    if (/^- /.test(line)) out.push(line.slice(2).trim());
    else if (out.length && /^\s+\S/.test(line)) out[out.length - 1] += " " + line.trim();
  }
  return out;
}

/** A Phases bullet's label, and the words that make it a phase with no wave (to the next stop, for brief's message). */
const PHASE_LABEL = /^\*\*(?:Phase\s+|P)(\d+[a-z]?)\b/;
const NO_WAVE = /\bno (?:wave|units?)\b[^.;,\n]*/i;

function parsePhases(body: readonly string[] | null): { phases: PlanPhase[]; hasWaveLine: boolean } {
  const all = bullets(body ?? []).map((text) => {
    const label = PHASE_LABEL.exec(text);
    // `Units: A, B.` / `Tail: S.`, or the older `Wave: A, B.`; `then the tail S` reads as `Tail: S`.
    const noWave = NO_WAVE.test(text);
    const wave = noWave ? [] : (listAfter(text, [/\bWave:\s*/]) ?? waveAfterUnits(text));
    const tail = listAfter(text, [/\btail:\s*/i, /\bthe tail\s+/i]) ?? [];
    return { label: label?.[1] ?? null, wave, tail, noWave };
  });
  const hasWaveLine = all.some((b) => b.wave !== null || b.noWave);
  const numbered = all.filter((b) => b.label !== null);
  // A plan of one unnumbered phase (`**One phase.** Wave: …`) gets the label 1.
  const chosen = numbered.length ? numbered : all.filter((b) => b.wave !== null).slice(0, 1).map((b) => ({ ...b, label: "1" }));
  return { phases: chosen.map((b): PlanPhase => ({ id: b.label!, wave: b.wave ?? [], tail: b.tail, ...(b.noWave ? { noWave: true as const } : {}) })), hasWaveLine };
}

/** Backticked paths on a **May edit** line; `none` or prose with no path gives an empty list. */
export function mayEditFiles(line: string): string[] {
  const rest = line.replace(/^.*?\*\*May edit:\*\*/, "");
  const files: string[] = [];
  for (const m of rest.matchAll(/`([^`\s]+)`/g)) {
    const path = m[1]!;
    if (/[./]/.test(path) && !files.includes(path)) files.push(path);
  }
  return files;
}

function parseUnits(body: readonly string[] | null): PlanUnit[] {
  const units: PlanUnit[] = [];
  for (const para of paragraphs(body ?? [])) {
    const m = /^\*\*([A-Z][A-Za-z0-9-]*)(?=[\s.*])/.exec(para[0]!);
    if (!m || !isUnitId(m[1]!)) continue;
    const mayLine = para.find((line) => line.includes("**May edit:**"));
    units.push({
      id: m[1]!,
      paragraph: para.join("\n"),
      agentLine: para.find((line) => /^Agent\b/.test(line) || /`model\b/.test(line)) ?? "",
      items: para.filter((line) => /^\s*(\(\d+\)|\d+\.)\s/.test(line)),
      mayEdit: mayLine === undefined ? null : mayEditFiles(mayLine),
      conductor: /\*(?:conductor|orchestrator)\*/.test(para[0]!),
    });
  }
  return units;
}

/**
 * The digest's *Reserved* entry, joined into one line: its first line, then each line after it that is
 * indented (after any `>` marks) and opens neither a new `-` / `*` entry nor a bold label.
 */
function reservedEntry(kept: readonly string[]): string | null {
  const at = kept.findIndex((l) => /^[>\s]*(?:[-*]\s+)?(?:\*\*|\*)?Reserved\b/.test(l));
  if (at < 0) return null;
  const parts = [kept[at]!.replace(/^[>\s]*(?:[-*]\s+)?/, "").trim()];
  for (const line of kept.slice(at + 1)) {
    const rest = line.replace(/^(?:> ?)+/, "");
    if (!/^\s+\S/.test(rest) || /^\s*(?:[-*]\s|\*\*|```|~~~)/.test(rest)) break;
    parts.push(rest.trim());
  }
  return parts.join(" ");
}

function parseDigest(body: readonly string[] | null): PlanDigest | null {
  if (!body) return null;
  const quote = body.filter((line) => line.startsWith(">"));
  const kept = quote.length ? quote : body;
  const text = kept.join("\n").trim();
  if (!text) return null;
  return { text, reserved: reservedEntry(kept) };
}

export function parsePlan(text: string): Plan {
  const lines = text.split("\n");
  const heads = headings(lines);
  const { phases, hasWaveLine } = parsePhases(sectionBody(lines, heads, /^Phases\b/));
  const units = parseUnits(sectionBody(lines, heads, /^Units\b/));
  const digest = parseDigest(sectionBody(lines, heads, /^Rule digest\b/));
  if (!hasWaveLine) {
    phases.length = 0;
    phases.push({ id: "1", wave: units.filter((u) => !u.conductor).map((u) => u.id), tail: [] });
  }
  const open = heads.find((h) => h.level >= 2 && /^Open decisions\b/i.test(headingText(h.raw)));
  return { phases, hasWaveLine, units, digest, openDecisionsLine: open ? open.line + 1 : null };
}

/** The words of phase `id`'s Phases bullet that read as *no wave* (`no unit needs another's output`), or null. */
export function noWaveWords(text: string, id: string): string | null {
  const lines = text.split("\n");
  const bullet = bullets(sectionBody(lines, headings(lines), /^Phases\b/) ?? []).find((b) => PHASE_LABEL.exec(b)?.[1]?.toLowerCase() === id.toLowerCase());
  return bullet ? (NO_WAVE.exec(bullet)?.[0].trim() ?? null) : null;
}

/** The phase `arg` names: `1`, `P1` or `Phase 1`, in any case. */
export function findPhase(plan: Plan, arg: string): PlanPhase | undefined {
  const want = arg.trim().replace(/^(phase\s*|p)/i, "").toLowerCase();
  return plan.phases.find((p) => p.id.toLowerCase() === want);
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
