/**
 * Standing epics (`backlog.md#standing-epics`): an epic in `epics/ready/` with a **Standing:** header line, never
 * done, that writes its own stories through a **refill**, a research story. This module reads the **Standing:** line and
 * the `## Kinds` table, decides when a standing epic is due a refill (`backlog.md#refill`), and builds the
 * refill story's id, frontmatter and plan. It imports only types from `backlog.ts`, which calls it; no CLI.
 */
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

import type { Backlog, Story, StoryAudit, StoryFront, StoryState } from "./backlog.ts";
import { storyStateFile } from "./plan-paths.ts";

/** The **Standing:** line's four numbers. */
export type Standing = {
  /** The most stories one refill writes. */
  stories: number;
  /** The most of those it labels `auto`. */
  auto: number;
  /** The review-pile cap: a refill waits while this many of the epic's stories await review. */
  review: number;
  /** The back-off in days after a refill that wrote no story. */
  backOff: number;
  /** The repo-relative file of the **Source:** line, whose `## Items` the refill reads; absent when the epic names none. */
  source?: string;
};

/** One row of the `## Kinds` table: the kind, its tier, and the rules a story of that kind must meet to run unattended. */
export type Kind = { kind: string; tier: StoryAudit; rules: string };

/** Whether a standing epic is due a refill, or the condition that holds it, in the shape of the `next --explain` log. */
export type RefillDue = { due: true; awaiting: number } | { due: false; awaiting: number; reason: string };

/** The `kind` of a refill story. */
export const REFILL_KIND = "refill";

/**
 * How the commits that may set a story's priority by rule begin (`backlog.md#who-sets-a-priority`): the runner's commit
 * of a refill story, `refill <id>: written for <epic> [skip-cd]`, and the auditor's, `audit <id>: … [skip-cd]`.
 */
export const PRIORITY_COMMIT_PREFIX = { refill: "refill ", audit: "audit " } as const;

/** What the runner's `planned` commit says when it writes a carryover story: `<parent>: planned: …, carryover story written as <id> [skip-cd]`. */
export const CARRYOVER_COMMIT_NOTE = "carryover story written as ";

/** Whether a commit subject is the runner's carryover or refill commit or an auditor's commit, the AI commits that may set a priority. */
export function setsPriorityByRule(subject: string): boolean {
  return Object.values(PRIORITY_COMMIT_PREFIX).some((p) => subject.startsWith(p)) || subject.includes(CARRYOVER_COMMIT_NOTE);
}

const STANDING_LINE = /^\*\*Standing:\*\*\s*stories\s+(\d+),\s*auto\s+(\d+),\s*review\s+(\d+),\s*back-off\s+(\d+)\s*$/m;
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
  return { stories: Number(m[1]), auto: Number(m[2]), review: Number(m[3]), backOff: Number(m[4]), ...(source ? { source } : {}) };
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
  const start = lines.findIndex((l) => new RegExp(`^##\\s+${title}\\s*$`).test(l));
  if (start < 0) return null;
  const end = lines.findIndex((l, i) => i > start && /^#{1,2}\s/.test(l));
  return lines.slice(start + 1, end < 0 ? lines.length : end);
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

function readState(root: string, id: string): StoryState {
  const file = storyStateFile(root, id);
  return existsSync(file) ? (JSON.parse(readFileSync(file, "utf8")) as StoryState) : {};
}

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
 * The back-off after the epic's last refills: null when the last refill wrote a story or none ran; else the date the
 * next may start, the back-off in days after one empty refill, twice as long after each further one in a row.
 */
export function backOffUntil(backlog: Backlog, epic: string, standing: Standing): { until: string; empty: number } | null {
  const ended = epicStories(backlog, epic)
    .filter((s) => s.kind === REFILL_KIND && s.status === "done")
    .map((s) => readState(backlog.root, s.id).refill)
    .filter((r): r is NonNullable<StoryState["refill"]> => r !== undefined)
    .sort((a, b) => a.at.localeCompare(b.at));
  let empty = 0;
  for (let i = ended.length - 1; i >= 0 && ended[i]!.written === 0; i--) empty++;
  if (!empty) return null;
  return { until: addDays(ended[ended.length - 1]!.at, standing.backOff * 2 ** (empty - 1)), empty };
}

/** Whether standing epic `epic` is due a refill (`backlog.md#refill`); the caller has found none of its stories ready. */
export function refillDue(backlog: Backlog, epic: string, standing: Standing): RefillDue {
  const awaiting = awaitingReview(backlog, epic).length;
  const open = epicStories(backlog, epic).find((s) => s.kind === REFILL_KIND && s.status !== "done");
  if (open) return { due: false, awaiting, reason: `refill ${open.id} open (${open.status})` };
  if (awaiting >= standing.review) return { due: false, awaiting, reason: `review pile full (${awaiting} awaiting review, cap ${standing.review})` };
  if (standing.source !== undefined && sourceItems(backlog.root, standing.source) === 0) return { due: false, awaiting, reason: `no items in ${standing.source}` };
  const wait = backOffUntil(backlog, epic, standing);
  if (wait && backlog.today < wait.until) return { due: false, awaiting, reason: `back-off until ${wait.until} (${wait.empty} empty refill${wait.empty === 1 ? "" : "s"})` };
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
