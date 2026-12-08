/**
 * Standing epics (`backlog.md#standing-epics`): an epic in `epics/ready/` with a **Standing:** header line, never
 * done, that writes its own stories through a **refill**, a research story. This module reads the **Standing:** line and
 * the `## Kinds` table, decides when a standing epic is due a refill (`backlog.md#refill`), and builds the
 * refill story's id, frontmatter and plan, and prunes the **Source:** items a story already quotes. `backlog.ts` calls it,
 * and it calls back only `readStoryState` and `loadBacklog` there, from inside functions, so the two modules load in
 * either order; no CLI.
 */
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { type Backlog, loadBacklog, readStoryState, type Story, type StoryAudit, type StoryFront, type StoryState } from "./backlog.ts";

/** The **Standing:** line's two numbers. */
export type Standing = {
  /** The most stories one refill writes. */
  stories: number;
  /** The back-off in days after a refill that wrote no story; one that wrote stories waits {@link STORIES_BACK_OFF}. */
  backOff: number;
  /** The repo-relative file of the **Source:** line, whose `## Items` the refill reads; absent when the epic names none. */
  source?: string;
};

/** One row of the `## Kinds` table: the kind, its tier, and the rules a story of that kind must meet to run unattended. */
export type Kind = { kind: string; tier: StoryAudit; rules: string };

/** Whether a standing epic is due a refill, or the condition that holds it, in the shape of the `next --explain` log. */
export type RefillDue = { due: true; awaiting: number } | { due: false; awaiting: number; reason: string };

/** The back-off in days after a refill that wrote stories, counted from that refill's end (`backlog.md#refill`). */
export const STORIES_BACK_OFF = 2;

/** The `kind` of a refill story. */
export const REFILL_KIND = "refill";

/**
 * How the commits that may set a story's priority by rule begin (`backlog.md#who-sets-a-priority`): the runner's commit
 * of a refill story, `refill <id>: written for <epic>`, and the auditor's, `audit <id>: …`.
 */
export const PRIORITY_COMMIT_PREFIX = { refill: "refill ", audit: "audit " } as const;

/** What the runner's `planned` commit says when it writes a carryover story: `<parent>: planned: …, carryover story written as <id>`. */
export const CARRYOVER_COMMIT_NOTE = "carryover story written as ";

/** Whether a commit subject is the runner's carryover or refill commit or an auditor's commit, the AI commits that may set a priority. */
export function setsPriorityByRule(subject: string): boolean {
  return Object.values(PRIORITY_COMMIT_PREFIX).some((p) => subject.startsWith(p)) || subject.includes(CARRYOVER_COMMIT_NOTE);
}

const STANDING_LINE = /^\*\*Standing:\*\*\s*stories\s+(\d+),\s*back-off\s+(\d+)\s*$/m;
const SOURCE_LINE = /^\*\*Source:\*\*\s*`([^`]+)`/m;
const md = (name: string): string => (name.endsWith(".md") ? name : `${name}.md`);

/**
 * The **Standing:** line's numbers of an epic's text, and the file of its **Source:** line when it has one; null when it
 * has no **Standing:** line, or one that does not parse. Only the header counts (the lines before the first `## `
 * heading, outside code fences), so a page that shows the line as an example is not a standing epic.
 */
export function epicStanding(text: string): Standing | null {
  const header: string[] = [];
  let fenced = false;
  for (const line of text.replace(/\r\n/g, "\n").split("\n")) {
    if (/^##\s/.test(line) && !fenced) break;
    if (/^\s*(```|~~~)/.test(line)) fenced = !fenced;
    else if (!fenced) header.push(line);
  }
  const m = header.join("\n").match(STANDING_LINE);
  if (!m) return null;
  const source = header.join("\n").match(SOURCE_LINE)?.[1];
  return { stories: Number(m[1]), backOff: Number(m[2]), ...(source ? { source } : {}) };
}

/** How many items the `## Items` section of source file `source` (repo-relative, under `root`) holds: its `- ` bullets; 0 when the file or the section is missing. */
export function sourceItems(root: string, source: string): number {
  const file = join(root, source);
  if (!existsSync(file)) return 0;
  return (h2Section(readFileSync(file, "utf8"), "Items") ?? []).filter((line) => /^- \S/.test(line)).length;
}

/** The lines of section `## title` of a text, up to the next `## ` heading; null when it has none. */
function h2Section(text: string, title: string): string[] | null {
  const lines = text.replace(/\r\n/g, "\n").split("\n");
  const range = h2Range(lines, title);
  return range ? lines.slice(...range) : null;
}

/** The index range `[start, end)` of the body of section `## title` in `lines`, up to the next `## ` heading; null when it has none. */
function h2Range(lines: string[], title: string): [number, number] | null {
  const start = lines.findIndex((l) => new RegExp(`^##\\s+${title}\\s*$`).test(l));
  if (start < 0) return null;
  const end = lines.findIndex((l, i) => i > start && /^#{1,2}\s/.test(l));
  return [start + 1, end < 0 ? lines.length : end];
}

/** An item of a **Source:** file that a story already quotes: its date, where it was found, its text, and the quoting story's id. */
export type QuotedItem = { date: string; where: string; text: string; story: string };

/** What {@link pruneQuotedItems} found: the quoted items in file order, and the file's text without them. */
export type ItemsPrune = { quoted: QuotedItem[]; text: string };

/** Text compared as an item: surrounding straight or curly double quotes and whitespace trimmed, inner whitespace runs as one space. */
const itemKey = (text: string): string =>
  text
    .replace(/\s+/g, " ")
    .trim()
    .replace(/^["“”]+|["“”]+$/g, "")
    .trim();

/** A bullet's date, where it was found and text: `- <date> (<where>): <text>`, split at the first `): `; null for a bullet of another shape. */
function itemParts(bullet: string): { date: string; where: string; text: string } | null {
  const at = bullet.indexOf("): ");
  if (at < 0) return null;
  const head = bullet.slice(0, at).match(/^-\s+(\S+)\s+\((.*)$/s);
  return head ? { date: head[1]!, where: head[2]!, text: bullet.slice(at + 3) } : null;
}

/** The bullets of `lines` from `from` to `to`, each with its indented continuation lines: start index, end index (exclusive) and joined text. */
function bullets(lines: string[], from: number, to: number): { start: number; end: number; text: string }[] {
  const out: { start: number; end: number; text: string }[] = [];
  for (let i = from; i < to; i++) {
    if (!/^- /.test(lines[i]!)) continue;
    let end = i + 1;
    while (end < to && /^\s+\S/.test(lines[end]!)) end++;
    out.push({ start: i, end, text: lines.slice(i, end).map((l) => l.trim()).join(" ") });
    i = end - 1;
  }
  return out;
}

/**
 * The item texts quoted in a story body's `**Items**` lists, as {@link itemKey}s: the bullets after each line that starts
 * `**Items**`, up to the next line that is neither a bullet, a bullet's indented continuation nor blank.
 */
function storyQuotes(body: string): string[] {
  const lines = body.replace(/\r\n/g, "\n").split("\n");
  const out: string[] = [];
  for (let i = 0; i < lines.length; i++) {
    if (!/^\*\*Items\*\*/.test(lines[i]!)) continue;
    let end = i + 1;
    while (end < lines.length && (/^- /.test(lines[end]!) || /^\s+\S/.test(lines[end]!) || lines[end]!.trim() === "")) end++;
    for (const b of bullets(lines, i + 1, end)) {
      const parts = itemParts(b.text);
      if (parts) out.push(itemKey(parts.text));
    }
    i = end - 1;
  }
  return out;
}

/**
 * The items of the `## Items` section of source file `source` (repo-relative, under `root`) that a story under
 * `docs/backlog/stories/` or `docs/backlog/done/` quotes in an `**Items**` list (`backlog.md#follow-ups`), each with the
 * first such story, and the file's text with those bullets removed, every other line kept byte for byte. A missing
 * file or section quotes nothing, and its text is the file's (empty when missing).
 */
export function pruneQuotedItems(root: string, source: string): ItemsPrune {
  const file = join(root, source);
  const text = existsSync(file) ? readFileSync(file, "utf8") : "";
  const lines = text.split("\n");
  const range = h2Range(lines, "Items");
  if (!range) return { quoted: [], text };
  const quotedBy = new Map<string, string>();
  for (const story of loadBacklog(root).stories) for (const key of storyQuotes(story.body)) if (!quotedBy.has(key)) quotedBy.set(key, story.id);
  const quoted: QuotedItem[] = [];
  const drop = new Set<number>();
  for (const b of bullets(lines, ...range)) {
    const parts = itemParts(b.text.replace(/\r/g, ""));
    const story = parts ? quotedBy.get(itemKey(parts.text)) : undefined;
    if (!parts || story === undefined) continue;
    quoted.push({ date: parts.date, where: parts.where, text: itemKey(parts.text), story });
    for (let i = b.start; i < b.end; i++) drop.add(i);
  }
  return { quoted, text: lines.filter((_, i) => !drop.has(i)).join("\n") };
}

const cells = (row: string): string[] =>
  row
    .trim()
    .replace(/^\|/, "")
    .replace(/\|$/, "")
    .split("|")
    .map((c) => c.trim());

/** The rows of an epic's `## Kinds` table, kind and tier without backticks; a row whose tier is not `auto` or `review` is left out. */
export function epicKinds(text: string): Kind[] {
  const rows = (h2Section(text, "Kinds") ?? []).filter((l) => l.trim().startsWith("|"));
  const out: Kind[] = [];
  for (const row of rows.slice(1)) {
    const [kind, tier, ...rules] = cells(row).map((c) => c.replace(/^`(.*)`$/, "$1"));
    if (!kind || /^:?-+:?$/.test(kind) || (tier !== "auto" && tier !== "review")) continue;
    out.push({ kind, tier, rules: rules.join(" | ") });
  }
  return out;
}

/** The epic's stories: every story naming `epic`, done or not. */
const epicStories = (backlog: Backlog, epic: string): Story[] => backlog.stories.filter((s) => s.epic !== null && md(s.epic) === md(epic));

/**
 * The epic's stories that await review: not done, `priority: null`, not a refill. A story whose `after` names another
 * open story does not count, so stories blocked only on each other count once.
 */
export function awaitingReview(backlog: Backlog, epic: string): Story[] {
  const open = new Set(backlog.stories.filter((s) => s.status !== "done").map((s) => s.id));
  return epicStories(backlog, epic).filter((s) => s.status !== "done" && s.priority === null && s.kind !== REFILL_KIND && !s.after.some((id) => open.has(id)));
}

/** An ISO date `days` after `date`. */
function addDays(date: string, days: number): string {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

/**
 * The back-off after the epic's last refill: null when none ran; else the date the next may start, the **Standing:**
 * back-off in days after an empty refill's end, or {@link STORIES_BACK_OFF} days after one that wrote stories.
 */
export function backOffUntil(backlog: Backlog, epic: string, standing: Standing): { until: string; empty: boolean } | null {
  const last = epicStories(backlog, epic)
    .filter((s) => s.kind === REFILL_KIND && s.status === "done")
    .map((s) => readStoryState(backlog.root, s.id).refill)
    .filter((r): r is NonNullable<StoryState["refill"]> => r !== undefined)
    .sort((a, b) => a.at.localeCompare(b.at))
    .at(-1);
  if (!last) return null;
  const empty = last.written === 0;
  return { until: addDays(last.at, empty ? standing.backOff : STORIES_BACK_OFF), empty };
}

/**
 * Whether standing epic `epic` is due a refill (`backlog.md#refill`): never while any of its stories is open, blocked
 * or awaiting review included.
 */
export function refillDue(backlog: Backlog, epic: string, standing: Standing): RefillDue {
  const awaiting = awaitingReview(backlog, epic).length;
  const open = epicStories(backlog, epic).filter((s) => s.status !== "done");
  const refill = open.find((s) => s.kind === REFILL_KIND);
  if (refill) return { due: false, awaiting, reason: `refill ${refill.id} open (${refill.status})` };
  if (open.length) return { due: false, awaiting, reason: `${open.length} open stor${open.length === 1 ? "y" : "ies"} (${awaiting} awaiting review)` };
  if (standing.source !== undefined && sourceItems(backlog.root, standing.source) === 0) return { due: false, awaiting, reason: `no items in ${standing.source}` };
  const wait = backOffUntil(backlog, epic, standing);
  if (wait && backlog.today < wait.until) return { due: false, awaiting, reason: `back-off until ${wait.until} (${wait.empty ? "empty refill" : "refill wrote stories"})` };
  return { due: true, awaiting };
}

/** The id of epic `epic`'s refill story started on `date`, `<epic>-refill-<date>`; a taken id gets `-2`, `-3`, … */
export function refillId(epic: string, date: string, taken: Iterable<string> = []): string {
  const ids = new Set(taken);
  const base = `${md(epic).slice(0, -3)}-refill-${date}`;
  let id = base;
  for (let n = 2; ids.has(id); n++) id = `${base}-${n}`;
  return id;
}

/** A refill story's frontmatter: in epic `epic`, kind `refill`, priority 0 and one phase. */
export function refillStoryFront(epic: string): StoryFront {
  return { status: "todo", epic: md(epic), priority: 0, after: [], related: [], size: 1, defer_until: null, kind: REFILL_KIND };
}

/**
 * The plan file of refill story `story` of epic `epic`, from the epic's text (`docs/meta/procedures/planning.md#what-a-plan-holds`):
 * the title, **Status:**, **Epic:** `` `<epic>` (refill) `` and the epic's **Decisions:** line when it has one, then
 * `## Implementation plan` holding the subsections of the epic's `## Refill` section, `{story}` filled in. Throws when
 * the epic has no `## Refill` section.
 */
export function refillPlanText(epic: string, epicText: string, story: string, date: string): string {
  const section = h2Section(epicText, "Refill");
  if (!section) throw new Error(`epic \`${md(epic)}\` has no \`## Refill\` section`);
  const title = epicText.match(/^#\s+(.*?)\s*$/m)?.[1] ?? md(epic);
  const decisions = epicText.match(/^\*\*Decisions:\*\*.*$/m)?.[0];
  const body = section.join("\n").replaceAll("{story}", story).trim();
  const header = [`# ${title}: refill \`${story}\``, `**Status:** READY, ${date}.`, `**Epic:** \`${md(epic)}\` (refill)`, ...(decisions ? [decisions] : [])];
  return `${header.join("\n\n")}\n\n## Implementation plan\n\n${body}\n`;
}
