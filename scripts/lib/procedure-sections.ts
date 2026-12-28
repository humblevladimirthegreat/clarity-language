/**
 * The page model of a meta page whose sections say when they apply (docs/meta/meta-docs.md, *Sections by task*):
 * the task table, the sections with their `when:` tags, what a list of tasks, a list of ids or a unit's files and
 * scripts select, what each task costs to load, and what a selection leaves out. Pure functions over a page's file
 * name and text; `scripts/procedure.ts` prints them and the meta-docs lint checks them.
 *
 * A tag is one comment line, `<!-- when: task=a, b; edits=GLOB; runs=SCRIPT -->`, directly under a heading of level 2
 * or deeper, or directly under that heading's `<a id>` line. A value holds no `,` and no `;`, so a glob has no braces.
 * On a project's rules page a tag may say `adds=ID` or `replaces=ID` too, which `project-rules.ts` reads.
 */
import { posix } from "node:path";

import { headingText } from "../../src/lint/grammar-anchors.ts";
import { githubSlug } from "../lint-anchors.ts";
import { tokensOf } from "./cluster-size.ts";
import { outline } from "./markdown-outline.ts";
import { resolveSection } from "./page-section.ts";

/** The keys a tag may carry, each at most once. */
export const TAG_KEYS = ["task", "edits", "runs", "replaces", "adds"] as const;
export type TagKey = (typeof TAG_KEYS)[number];

/** A section's tag: the values of each key (empty when the key is absent) and the tag's 1-based line. */
export type Tag = { line: number } & Record<TagKey, string[]>;

/**
 * What is wrong with a `when:` comment: `place` (not alone on its line, or not directly under a heading of level 2
 * or deeper or that heading's `<a id>` line), `key` (an unknown key, or a part that is no `KEY=VALUE`), `repeat`
 * (a key given twice) or `empty` (a key with no value, or an empty value in its list).
 */
export type TagProblemKind = "place" | "key" | "repeat" | "empty";
export type TagProblem = { line: number; kind: TagProblemKind; message: string };

/** A row of the task table: the task's name, the words that tell a reader the task is theirs, and the row's 1-based line. */
export type TaskRow = { name: string; words: string; line: number };

/**
 * A section: a heading and the lines under it up to the next heading of any level (`start` and `end` are 1-based and
 * inclusive). `tag` is its own, `effective` its own or its nearest tagged ancestor's; a section with no effective tag
 * is core. `tokens` counts its own lines without the tag line. `parent` indexes `sections`. `replacedBy` is the
 * project's rule (`FILE#ID`) that stands in its place, and then no selection holds it.
 */
export type PageSection = {
  heading: string;
  level: number;
  id: string;
  start: number;
  end: number;
  parent: number | null;
  tag: Tag | null;
  effective: Tag | null;
  tokens: number;
  replacedBy: string | null;
};

export type ProcedurePage = {
  file: string;
  lines: string[];
  /** The whole page's size, tag lines and task table included. */
  tokens: number;
  /** Whether the page has a task table or a `when:` comment. */
  tagged: boolean;
  tasks: TaskRow[];
  /** The task table's 1-based lines, header first; null when the lead has none. */
  taskTable: { start: number; end: number } | null;
  /** The last line before the first heading of level 2 or deeper (the whole page when it has none). */
  leadEnd: number;
  sections: PageSection[];
  problems: TagProblem[];
};

/** The lines a call prints for one page, the indexes of the sections printed whole (their own lines), and the size of the lines. */
export type Selection = { lines: string[]; printed: number[]; tokens: number };

/** A selection that names a task or an id the page does not have, with the names it does have. */
export type SelectionError = { error: string; valid: string[] };

/** A section a selection did not print. One left out with all its subsections is one entry of their summed size. */
export type LeftOut = { heading: string; id: string; tokens: number };

const ANCHOR_LINE = /^<a id=["']([^"']+)["']\s*\/?>(?:<\/a>)?\s*$/;
/** A heading's pinned `{#id}` suffix, the id the page publishes in place of the slug. */
const PINNED_ID = /\s*\{#([^}]+)\}\s*$/;
const WHEN_COMMENT = /<!--\s*when:/;
const TAG_LINE = /^<!--\s*when:((?:(?!-->).)*)-->\s*$/;
const PLACE = "a `when:` tag goes directly under a heading of level 2 or deeper, or under that heading's one `<a id>` line";

/** For each line, whether it is a fence line or lies inside a fence (the rule `outline` reads headings by). */
function fenceMask(lines: readonly string[]): boolean[] {
  let fence: string | null = null;
  return lines.map((line) => {
    const mark = /^\s*(```|~~~)/.exec(line);
    if (!mark) return fence !== null;
    if (fence === null) fence = mark[1]!;
    else if (mark[1] === fence) fence = null;
    return true;
  });
}

const isKey = (key: string): key is TagKey => (TAG_KEYS as readonly string[]).includes(key);

/** The tag a comment's body spells, with each problem in it added to `problems`. A key with a problem keeps its sound values. */
function parseTag(body: string, line: number, problems: TagProblem[]): Tag {
  const tag: Tag = { line, task: [], edits: [], runs: [], replaces: [], adds: [] };
  const seen = new Set<string>();
  const problem = (kind: TagProblemKind, message: string): void => void problems.push({ line, kind, message });
  for (const part of body.split(";").map((p) => p.trim())) {
    if (part === "") {
      problem("empty", "a `when:` tag has an empty part: write KEY=VALUE, with `;` only between keys");
      continue;
    }
    const eq = part.indexOf("=");
    const key = (eq < 0 ? part : part.slice(0, eq)).trim();
    if (!isKey(key)) {
      problem("key", `unknown tag key \`${key}\`: the keys are ${TAG_KEYS.join(", ")}`);
      continue;
    }
    if (seen.has(key)) {
      problem("repeat", `tag key \`${key}\` is given twice: list its values once, separated by \`,\``);
      continue;
    }
    seen.add(key);
    const values = eq < 0 ? [] : part.slice(eq + 1).split(",").map((v) => v.trim());
    if (values.length === 0 || values.includes("")) problem("empty", `tag key \`${key}\` has an empty value`);
    tag[key] = values.filter((v) => v !== "");
  }
  return tag;
}

/** A table row's cells, trimmed. */
function cells(row: string): string[] {
  return row.trim().replace(/^\|/, "").replace(/\|$/, "").split(/(?<!\\)\|/).map((cell) => cell.trim());
}

/** The first table of the lead whose first header cell is `Task`: its lines and its rows. */
function taskTable(lines: readonly string[], fenced: readonly boolean[], leadEnd: number): { start: number; end: number; rows: TaskRow[] } | null {
  const isRow = (i: number): boolean => i < leadEnd && !fenced[i] && lines[i]!.trimStart().startsWith("|");
  for (let i = 0; i < leadEnd; i++) {
    if (!isRow(i) || (i > 0 && isRow(i - 1))) continue;
    if (!isRow(i + 1) || !/^\|?\s*:?-+/.test(lines[i + 1]!.trim()) || cells(lines[i]!)[0] !== "Task") continue;
    let last = i + 1;
    while (isRow(last + 1)) last++;
    const rows: TaskRow[] = [];
    for (let r = i + 2; r <= last; r++) {
      const [name = "", words = ""] = cells(lines[r]!);
      rows.push({ name: name.replace(/^`(.*)`$/, "$1"), words, line: r + 1 });
    }
    return { start: i + 1, end: last + 1, rows };
  }
  return null;
}

/** The page model: the task table's rows, every section with its tags and size, and the tag problems. Never throws. */
export function parsePage(file: string, text: string): ProcedurePage {
  const lines = text.split("\n");
  const fenced = fenceMask(lines);
  const heads = outline(text, 6);
  const first = heads.findIndex((h) => h.level >= 2);
  const body = first < 0 ? [] : heads.slice(first);
  const leadEnd = first < 0 ? lines.length : heads[first]!.start - 1;
  const problems: TagProblem[] = [];
  const sections: PageSection[] = [];
  /** The 1-based line a section's tag may sit on, to the section's index. */
  const slots = new Map<number, number>();
  const open: number[] = [];
  body.forEach((head, k) => {
    const end = k + 1 < body.length ? body[k + 1]!.start - 1 : lines.length;
    const anchor = head.start < end ? ANCHOR_LINE.exec(lines[head.start]!) : null;
    while (open.length > 0 && sections[open.at(-1)!]!.level >= head.level) open.pop();
    const heading = headingText(head.title.replace(PINNED_ID, ""));
    const pinned = PINNED_ID.exec(lines[head.start - 1]!);
    const id = pinned ? pinned[1]! : anchor ? anchor[1]! : githubSlug(heading);
    sections.push({ heading, level: head.level, id, start: head.start, end, parent: open.at(-1) ?? null, tag: null, effective: null, tokens: 0, replacedBy: null });
    open.push(k);
    const slot = head.start + (anchor ? 2 : 1);
    if (head.level >= 2 && slot <= end) slots.set(slot, k);
  });
  let whenComments = 0;
  lines.forEach((line, i) => {
    if (fenced[i] || !WHEN_COMMENT.test(line.replace(/`[^`]*`/g, ""))) return;
    whenComments++;
    const owner = slots.get(i + 1);
    const whole = TAG_LINE.exec(line);
    if (!whole) problems.push({ line: i + 1, kind: "place", message: "a `when:` tag stands alone on its line, from `<!--` to `-->`" });
    else if (owner === undefined) problems.push({ line: i + 1, kind: "place", message: PLACE });
    else sections[owner]!.tag = parseTag(whole[1]!, i + 1, problems);
  });
  for (const section of sections) {
    section.effective = section.tag ?? (section.parent === null ? null : sections[section.parent]!.effective);
    const own = lines.slice(section.start - 1, section.end).filter((_, j) => section.start + j !== section.tag?.line);
    section.tokens = tokensOf(own.join("\n"));
  }
  const table = taskTable(lines, fenced, leadEnd);
  return {
    file,
    lines,
    tokens: tokensOf(text),
    tagged: table !== null || whenComments > 0,
    tasks: table ? table.rows : [],
    taskTable: table ? { start: table.start, end: table.end } : null,
    leadEnd,
    sections,
    problems,
  };
}

const blank = (line: string | undefined): boolean => line === undefined || line.trim() === "";

/** The lines each selection was made from, by 0-based index, which `joinSelections` reads. */
const KEPT = new WeakMap<Selection, readonly boolean[]>();

/**
 * The selection of the lines `keep` marks (by 0-based index), without the tag lines and the replaced sections. Lines that were apart on the page
 * are parted by one blank line, and the selection neither starts nor ends with one.
 */
function select(page: ProcedurePage, keep: readonly boolean[]): Selection {
  const tagLines = new Set(page.sections.flatMap((s) => (s.tag ? [s.tag.line - 1] : [])));
  const replaced = page.lines.map(() => false);
  for (const s of page.sections) if (s.replacedBy !== null) mark(replaced, s.start - 1, s.end);
  const kept = (i: number): boolean => keep[i] === true && !tagLines.has(i) && !replaced[i];
  const out: string[] = [];
  let last = -1;
  for (let i = 0; i < page.lines.length; i++) {
    if (!kept(i)) continue;
    const line = page.lines[i]!;
    const joined = last >= 0 && (i === last + 1 || (i === last + 2 && tagLines.has(last + 1)));
    if (!joined) {
      if (blank(line)) continue;
      if (out.length > 0 && !blank(out.at(-1))) out.push("");
    }
    out.push(line);
    last = i;
  }
  while (out.length > 0 && blank(out.at(-1))) out.pop();
  const whole = (s: PageSection): boolean => {
    for (let i = s.start - 1; i < s.end; i++) if (!kept(i) && !tagLines.has(i)) return false;
    return true;
  };
  const printed = page.sections.flatMap((s, k) => (whole(s) ? [k] : []));
  const selection: Selection = { lines: out, printed, tokens: tokensOf(out.join("\n")) };
  KEPT.set(selection, [...keep]);
  return selection;
}

const mark = (keep: boolean[], from: number, to: number, value = true): void => void keep.fill(value, from, to);

/** Whether a selection failed. */
export const isSelectionError = (result: Selection | SelectionError): result is SelectionError => "error" in result;

/**
 * What the tasks load: the core (the lead without its task table, and every section with no tag of its own or of an
 * ancestor) and the sections whose tag names one of the tasks, in page order. A task the task table does not declare
 * is an error that lists the declared names. With `core: false` it loads the tagged sections alone, so the core's
 * sections show as left out (for a later call of a page whose core an earlier call printed).
 */
export function selectTasks(page: ProcedurePage, tasks: readonly string[], options: { core?: boolean } = {}): Selection | SelectionError {
  const core = options.core ?? true;
  const declared = page.tasks.map((row) => row.name);
  const unknown = tasks.filter((task) => !declared.includes(task));
  if (unknown.length > 0) {
    const names = declared.length > 0 ? `its tasks are ${declared.join(", ")}` : "its task table declares none";
    return { error: `${page.file}: unknown task ${unknown.join(", ")}; ${names}`, valid: declared };
  }
  const keep = page.lines.map(() => false);
  if (core) mark(keep, 0, page.leadEnd);
  if (page.taskTable) mark(keep, page.taskTable.start - 1, page.taskTable.end, false);
  for (const s of page.sections) {
    if (s.effective === null ? core : s.effective.task.some((task) => tasks.includes(task))) mark(keep, s.start - 1, s.end);
  }
  return select(page, keep);
}

/**
 * The sections the ids name, each with its subsections, as `resolveSection` bounds it: a heading's section by its
 * `<a id>` or its slug, or a paragraph that opens with an `<a id>`. An id the page does not have is an error that
 * lists its sections' ids.
 */
export function selectIds(page: ProcedurePage, ids: readonly string[]): Selection | SelectionError {
  const text = page.lines.join("\n");
  const keep = page.lines.map(() => false);
  const unknown: string[] = [];
  for (const id of ids) {
    const found = resolveSection(text, id);
    if (found) mark(keep, found.start, found.end);
    else unknown.push(id);
  }
  if (unknown.length > 0) {
    const valid = page.sections.map((s) => s.id);
    return { error: `${page.file}: no section ${unknown.map((id) => `#${id}`).join(", ")}; its sections are ${valid.map((id) => `#${id}`).join(", ") || "none"}`, valid };
  }
  return select(page, keep);
}

/**
 * The sections a unit's files and scripts call for: those whose tag has an `edits` glob that matches one of `edits`
 * (repo-relative paths, by `path.matchesGlob`) or a `runs` name that is one of `runs`. A subsection matches by the tag
 * it takes from its parent. The core has no tag, so it never matches.
 */
export function matchSections(page: ProcedurePage, unit: { edits?: readonly string[]; runs?: readonly string[] }): Selection {
  const files = (unit.edits ?? []).map((file) => file.replaceAll("\\", "/").replace(/^\.\//, ""));
  const scripts = unit.runs ?? [];
  const keep = page.lines.map(() => false);
  for (const s of page.sections) {
    const tag = s.effective;
    if (!tag) continue;
    const byFile = tag.edits.some((glob) => files.some((file) => posix.matchesGlob(file, glob)));
    if (byFile || tag.runs.some((name) => scripts.includes(name))) mark(keep, s.start - 1, s.end);
  }
  return select(page, keep);
}

/**
 * One selection that holds every line one of `selections` holds, in page order, so a section that two of them print
 * is printed once. Each is a selection that `selectTasks`, `selectIds`, `matchSections` or this function made for
 * `page`; any other throws. No selection gives the empty one.
 */
export function joinSelections(page: ProcedurePage, selections: readonly Selection[]): Selection {
  const keep = page.lines.map(() => false);
  for (const selection of selections) {
    const kept = KEPT.get(selection);
    if (!kept || kept.length !== keep.length) throw new Error(`${page.file}: joinSelections takes the selections this module made for the page`);
    kept.forEach((on, i) => {
      if (on) keep[i] = true;
    });
  }
  return select(page, keep);
}

/** What the page costs: its whole size, its core's, and each declared task's load (the core plus the sections tagged for the task). */
export type PageLoads = { page: number; core: number; tasks: { name: string; words: string; tokens: number }[] };

export function pageLoads(page: ProcedurePage): PageLoads {
  const size = (tasks: readonly string[]): number => (selectTasks(page, tasks) as Selection).tokens;
  return { page: page.tokens, core: size([]), tasks: page.tasks.map((row) => ({ name: row.name, words: row.words, tokens: size([row.name]) })) };
}

/**
 * The sections a selection did not print, in page order, those a project's rule replaces aside. A section left out with every one of its subsections is one
 * entry of their summed size; one left out while a subsection was printed is an entry of its own lines' size, and each
 * of its other subsections is listed by the same rule.
 */
export function leftOut(page: ProcedurePage, selection: Selection): LeftOut[] {
  const printed = new Set(selection.printed);
  const out: LeftOut[] = [];
  for (let k = 0; k < page.sections.length; k++) {
    const section = page.sections[k]!;
    if (printed.has(k) || section.replacedBy !== null) continue;
    let end = k + 1;
    while (end < page.sections.length && page.sections[end]!.level > section.level) end++;
    const subtree = page.sections.slice(k, end);
    const whole = subtree.every((s, j) => !printed.has(k + j) && s.replacedBy === null);
    out.push({ heading: section.heading, id: section.id, tokens: whole ? subtree.reduce((sum, s) => sum + s.tokens, 0) : section.tokens });
    if (whole) k = end - 1;
  }
  return out;
}
