/**
 * Standing epics (`standing-epics.md`): a `READY` epic with a **Standing:** header line, never
 * done, that writes its own stories through a **refill**, a research story. This module reads the **Standing:** line and
 * the `## Kinds` table, finds an epic's refill stories and whether a new one may be written (`standing-epics.md#refill`),
 * builds the refill story's id, frontmatter and plan, reads the urgent tag of a **Source:** item (`backlog.md#follow-ups`)
 * and how old the passes of a **Passes:** file are,
 * prunes the **Source:** items a story already quotes, and lists the source files many items name. `backlog.ts` calls it,
 * and it calls back only `loadBacklog` there, from inside functions, so the two modules load in
 * either order; no CLI.
 */
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { readRequired } from "./fs-required.ts";
import { type Backlog, loadBacklog, type Story, type StoryAudit, type StoryState } from "./backlog.ts";
import type { StoryFile } from "./backlog-files.ts";
import { stateOf } from "./backlog-store-for.ts";
import { daysBetween, parsePasses, type PassesAge, passesAge } from "./check-passes.ts";
import { epicFile, type StoryId } from "./plan-paths.ts";
import { EFFORTS, type Effort } from "./run-queue-state.ts";
import type { Checkout } from "./checkouts.ts";
import { isGeneratedPath } from "./story-areas.ts";

/** The **Standing:** line's story cap, and the epic's **Source:** and **Passes:** files. */
export type Standing = {
  /** The most stories one refill writes. */
  stories: number;
  /** The repo-relative file of the **Source:** line, whose `## Items` the refill reads; absent when the epic names none. */
  source?: string;
  /** The repo-relative file of the **Passes:** line, which keeps the last pass of each check the refill runs; absent when the epic names none. */
  passes?: string;
};

/** One row of the `## Kinds` table: the kind, its tier, and the rules a story of that kind must meet to run unattended. */
export type Kind = { kind: string; tier: StoryAudit; rules: string };

/** The `kind` of a refill story. */
export const REFILL_KIND = "refill";

/**
 * How the commits that may set a story's priority by rule begin (`backlog.md#who-sets-a-priority`): the auditor's,
 * `audit <id>: …`.
 */
export const PRIORITY_COMMIT_PREFIX = { audit: "audit " } as const;

/** How the runner's commit of a refill story begins: `refill <id>: written for <epic>`. */
export const REFILL_COMMIT_PREFIX = "refill ";

/** What the runner's `planned` commit says when it writes a carryover story: `<parent>: planned: …, carryover story written as <id>`. */
export const CARRYOVER_COMMIT_NOTE = "carryover story written as ";

/** Whether a commit subject is the runner's carryover commit or an auditor's commit, the AI commits that may set a priority. */
export function setsPriorityByRule(subject: string): boolean {
  return Object.values(PRIORITY_COMMIT_PREFIX).some((p) => subject.startsWith(p)) || subject.includes(CARRYOVER_COMMIT_NOTE);
}

const STANDING_LINE = /^\*\*Standing:\*\*\s*stories\s+(\d+)\s*$/m;
const SOURCE_LINE = /^\*\*Source:\*\*\s*`([^`]+)`/m;
const PASSES_LINE = /^\*\*Passes:\*\*\s*`([^`]+)`/m;

/**
 * The **Standing:** line's story cap of an epic's text, and the files of its **Source:** and **Passes:** lines when it
 * has them; null when it has no **Standing:** line, or one that does not parse. Only the header counts (the lines before
 * the first `## ` heading, outside code fences), so a page that shows the line as an example is not a standing epic.
 */
export function epicStanding(text: string): Standing | null {
  const header: string[] = [];
  let fenced = false;
  for (const line of text.replace(/\r\n/g, "\n").split("\n")) {
    if (/^##\s/.test(line) && !fenced) break;
    if (/^\s*(```|~~~)/.test(line)) fenced = !fenced;
    else if (!fenced) header.push(line);
  }
  const head = header.join("\n");
  const m = head.match(STANDING_LINE);
  if (!m) return null;
  const source = head.match(SOURCE_LINE)?.[1];
  const passes = head.match(PASSES_LINE)?.[1];
  return { stories: Number(m[1]), ...(source ? { source } : {}), ...(passes ? { passes } : {}) };
}

/** How many items the `## Items` section of source file `source` (repo-relative, under `root`) holds: its `- ` bullets; 0 when the file or the section is missing. */
export function sourceItems(root: Checkout, source: string): number {
  const file = join(root, source);
  if (!existsSync(file)) return 0;
  return (h2Section(readFileSync(file, "utf8"), "Items") ?? []).filter((line) => /^- \S/.test(line)).length;
}

/** An item's urgent tag, right after its `(<where>): ` head: `**urgent:** <reason>.`, the reason up to the first period that ends a sentence. */
const URGENT_TAG = /^\*\*urgent:\*\*[ \t]+([^.\s][\s\S]*?)\.(?=\s|$)/;

/** A date as items write it. */
const ISO_DAY = /^\d{4}-\d{2}-\d{2}$/;

/** A tagged item of a **Source:** file: its date and the tag's reason. */
export type UrgentItem = { date: string; reason: string };

/** The parsed items of the `## Items` section of a **Source:** file's text, in file order; empty when it has no such section. */
function sectionItems(text: string): { date: string; where: string; text: string; urgent: string | null }[] {
  const lines = text.replace(/\r\n/g, "\n").split("\n");
  const range = h2Range(lines, "Items");
  if (!range) return [];
  return bullets(lines, ...range).flatMap((b) => itemParts(b.text) ?? []);
}

/** The tagged items of the `## Items` section of source file `source` (repo-relative, under `root`), each with its date and reason; empty when the file or the section is missing. */
export function urgentItems(root: Checkout, source: string): UrgentItem[] {
  const file = join(root, source);
  if (!existsSync(file)) return [];
  return sectionItems(readFileSync(file, "utf8")).flatMap((i) => (i.urgent === null ? [] : [{ date: i.date, reason: i.urgent }]));
}

/**
 * The items of a **Source:** file's text (`source` names it in the messages) whose head names `urgent` in any shape but
 * the tag (`backlog.md#follow-ups`): text that starts with the word in another spelling (`urgent:` without bold,
 * `**Urgent**`, a tag with no reason), a bold `**urgent` later in the text, `urgent` as a word of the `(<where>)`, or
 * a tagged item whose date is not an ISO date. Empty when every head is well formed.
 */
export function urgentTagProblems(text: string, source: string): string[] {
  const out: string[] = [];
  sectionItems(text).forEach((item, i) => {
    const at = `\`${source}\` item ${i + 1} (${item.date})`;
    const tagEnd = item.urgent === null ? 0 : (URGENT_TAG.exec(item.text)?.[0].length ?? 0);
    const misspelled = item.urgent === null && /^[\s*_`"'([]*urgent\b/i.test(item.text);
    if (misspelled || /\*\*\s*urgent/i.test(item.text.slice(tagEnd)) || /(^|[\s,;(])\**urgent\b(?!-)/i.test(item.where))
      out.push(`${at}: names \`urgent\` in another shape than the tag \`**urgent:** <reason>.\` right after its \`(<where>): \` head`);
    else if (item.urgent !== null && !ISO_DAY.test(item.date)) out.push(`${at}: a tagged item's date is not an ISO date`);
  });
  return out;
}

/** A standing epic's tagged items: how many, the oldest one's date and its age in whole days from the backlog's today. */
export type UrgentSummary = { count: number; oldest: string; days: number };

/** Standing epic `epic`'s urgent summary, from its **Source:** file's tagged items; null when it is no standing epic, has no **Source:** line or no tagged item. */
export function urgentSummary(backlog: Backlog, epic: string): UrgentSummary | null {
  const source = backlog.epics.get(epicFile(epic))?.standing?.source;
  if (source === undefined) return null;
  const items = urgentItems(backlog.root, source);
  if (!items.length) return null;
  const oldest = items.map((i) => i.date).sort()[0]!;
  return { count: items.length, oldest, days: daysBetween(oldest, backlog.today) };
}

/** An urgent summary in the words every view shows: `N urgent, oldest D days`. */
export const urgentWords = (u: UrgentSummary): string => `${u.count} urgent, oldest ${u.days} day${u.days === 1 ? "" : "s"}`;

/** How old the passes of standing epic `epic`'s **Passes:** file are; null when it is no standing epic or has no such line. Throws, naming the file, when it is missing or does not parse. */
export function epicPassesAge(backlog: Backlog, epic: string): PassesAge | null {
  const file = backlog.epics.get(epicFile(epic))?.standing?.passes;
  return file === undefined ? null : passesAge(parsePasses(readRequired(join(backlog.root, file)), file), backlog.today);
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

/**
 * A bullet's date, where it was found, text and urgent tag's reason: `- <date> (<where>): <text>`, split at the first
 * `): `, `urgent` the reason of a `**urgent:** <reason>.` tag that opens the text, null with none; null for a bullet of
 * another shape.
 */
function itemParts(bullet: string): { date: string; where: string; text: string; urgent: string | null } | null {
  const at = bullet.indexOf("): ");
  if (at < 0) return null;
  const head = bullet.slice(0, at).match(/^-\s+(\S+)\s+\((.*)$/s);
  if (!head) return null;
  const text = bullet.slice(at + 3);
  return { date: head[1]!, where: head[2]!, text, urgent: URGENT_TAG.exec(text)?.[1] ?? null };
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
 * The item texts quoted in a story body's `**Items**` lists: the bullets after each line that starts `**Items**` or
 * `**Items:**`, up to
 * the next line that is neither a bullet, a bullet's indented continuation nor blank. Compare them as {@link itemKey}s.
 */
function storyQuotes(body: string): string[] {
  const lines = body.replace(/\r\n/g, "\n").split("\n");
  const out: string[] = [];
  for (let i = 0; i < lines.length; i++) {
    if (!/^\*\*Items:?\*\*/.test(lines[i]!)) continue;
    let end = i + 1;
    while (end < lines.length && (/^- /.test(lines[end]!) || /^\s+\S/.test(lines[end]!) || lines[end]!.trim() === "")) end++;
    for (const b of bullets(lines, i + 1, end)) {
      const parts = itemParts(b.text);
      if (parts) out.push(parts.text);
    }
    i = end - 1;
  }
  return out;
}

/**
 * The items of the `## Items` section of source file `source` (repo-relative, under `root`) that a story under
 * `docs/backlog/stories/` or `docs/backlog/done/` quotes in an `**Items**` or `**Items:**` list (`backlog.md#follow-ups`), each with the
 * first such story, and the file's text with those bullets removed, every other line kept byte for byte. A missing
 * file or section quotes nothing, and its text is the file's (empty when missing).
 */
export function pruneQuotedItems(root: Checkout, source: string): ItemsPrune {
  const file = join(root, source);
  const text = existsSync(file) ? readFileSync(file, "utf8") : "";
  const lines = text.split("\n");
  const range = h2Range(lines, "Items");
  if (!range) return { quoted: [], text };
  const quotedBy = new Map<string, string>();
  for (const story of loadBacklog(root, new Date()).stories) for (const key of storyQuotes(story.body).map(itemKey)) if (!quotedBy.has(key)) quotedBy.set(key, story.id);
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

/** An item {@link staleItems} lists: its number in `## Items`, from 1, its date and where it was found, and why it is likely stale. */
export type StaleItem = { n: number; date: string; where: string; why: string };

/**
 * The items of the `## Items` section of source file `source` (repo-relative, under `root`) that are likely stale
 * (`backlog.md#follow-ups-refill`): one whose repo paths in backticks (a `/`, no space; a `:line` or `#anchor` cut off)
 * are all gone from the tree, each with the commit `deletedIn` names for it, and one that names the same `file:line`,
 * or the same file with the same `N lines` claim, as an earlier item. A path `deletedIn` gives no commit keeps its item.
 */
export function staleItems(root: Checkout, source: string, deletedIn: (path: string) => string | null): StaleItem[] {
  const file = join(root, source);
  const lines = existsSync(file) ? readFileSync(file, "utf8").replace(/\r\n/g, "\n").split("\n") : [];
  const range = h2Range(lines, "Items");
  if (!range) return [];
  const out: StaleItem[] = [];
  const first = new Map<string, number>();
  bullets(lines, ...range).forEach((b, i) => {
    const parts = itemParts(b.text);
    if (!parts) return;
    const n = i + 1;
    const spans = [...parts.text.matchAll(/`([^`]+)`/g)].map((m) => m[1]!.trim());
    const paths = [...new Set(spans.map((s) => s.replace(/[:#].*$/, "")).filter((s) => /^[\w.@-]+(\/[\w.@-]+)+$/.test(s)))];
    const gone = paths.map((p) => (existsSync(join(root, p)) ? null : deletedIn(p)));
    const files = spans.filter((s) => /^[\w.@/-]+\.\w+$/.test(s));
    const counts = [...parts.text.matchAll(/\b(\d[\d,]*)[- ]lines?\b/g)].map((m) => m[1]!.replace(/,/g, ""));
    const keys = [...spans.filter((s) => /^[\w.@/-]+\.\w+:\d+$/.test(s)), ...files.flatMap((f) => counts.map((c) => `${f} ${c} lines`))];
    const earlier = keys.map((k) => first.get(k)).find((m) => m !== undefined);
    for (const k of keys) if (!first.has(k)) first.set(k, n);
    if (paths.length && gone.every((c) => c !== null)) out.push({ n, date: parts.date, where: parts.where, why: `likely obsolete, ${paths.map((p, j) => `${p} deleted in ${gone[j]}`).join(", ")}` });
    else if (earlier !== undefined) out.push({ n, date: parts.date, where: parts.where, why: `repeat of item ${earlier}` });
  });
  return out;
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
const epicStories = (backlog: Backlog, epic: string): Story[] => backlog.stories.filter((s) => s.epic !== null && epicFile(s.epic) === epicFile(epic));

/**
 * The epic's stories that await review: not done, `priority: null`, not a refill. A story whose `after` names another
 * open story does not count, so stories blocked only on each other count once.
 */
export function awaitingReview(backlog: Backlog, epic: string): Story[] {
  const open = new Set<string>(backlog.stories.filter((s) => s.status !== "done").map((s) => s.id));
  return epicStories(backlog, epic).filter((s) => s.status !== "done" && s.priority === null && s.kind !== REFILL_KIND && !s.after.some((id) => open.has(id)));
}

/** Standing epic `epic`'s refill stories, done ones included: those whose `standing` names it, and the old ones whose `epic` does. */
export function refillStoriesOf(backlog: Backlog, epic: string): Story[] {
  const name = epicFile(epic);
  return backlog.stories.filter((s) => s.kind === REFILL_KIND && ((s.standing !== undefined && epicFile(s.standing) === name) || (s.epic !== null && epicFile(s.epic) === name)));
}

/** A refill's scope (`standing-epics.md#refill`): `full` takes every **Source:** item, `urgent` only the tagged ones. */
export type RefillScope = "full" | "urgent";

/** A refill story's scope: `urgent` when its `scope` says so, `full` when it has none. */
export const scopeOf = (s: { scope?: "urgent" | undefined }): RefillScope => s.scope ?? "full";

/** Standing epic `epic`'s first refill story of scope `scope` that is not done; null when it has none. */
export function openRefill(backlog: Backlog, epic: string, scope: RefillScope = "full"): Story | null {
  return refillStoriesOf(backlog, epic).find((s) => s.status !== "done" && scopeOf(s) === scope) ?? null;
}

/** The outcome of standing epic `epic`'s newest done refill by its record's `at`, with the story's id; null when no done refill has one. */
export function lastRefill(backlog: Backlog, epic: string): { id: string; at: string; written: number; auto: number } | null {
  return (
    refillStoriesOf(backlog, epic)
      .filter((s) => s.status === "done")
      .map((s) => ({ id: s.id, refill: stateOf(backlog.root, s.id).refill }))
      .filter((r): r is { id: StoryId; refill: NonNullable<StoryState["refill"]> } => r.refill !== undefined)
      .map((r) => ({ id: r.id, ...r.refill }))
      .sort((a, b) => a.at.localeCompare(b.at))
      .at(-1) ?? null
  );
}

/**
 * Why a new refill of `epic` of scope `scope` is refused, in order `not a standing epic` (missing, not `READY`, or no
 * **Standing:** line), `open refill <id>` (an open refill of the same scope; one of the other scope does not refuse),
 * then for a full refill `no follow-up items` (its **Source:** file has none), for an urgent one `no urgent items` (no
 * **Source:** line, or no tagged item); null when one may be written.
 */
export function refillRefusal(backlog: Backlog, epic: string, scope: RefillScope = "full"): string | null {
  const standing = backlog.epics.get(epicFile(epic))?.standing ?? null;
  if (!standing) return "not a standing epic";
  const open = openRefill(backlog, epic, scope);
  if (open) return `open refill ${open.id}`;
  if (scope === "urgent") return standing.source !== undefined && urgentItems(backlog.root, standing.source).length > 0 ? null : "no urgent items";
  if (standing.source !== undefined && sourceItems(backlog.root, standing.source) === 0) return "no follow-up items";
  return null;
}

/**
 * The front matter of the file of a refill story the writer adds for standing epic `epic`: no epic, `standing` naming
 * it, `effort`, the effort its owner runs at (`refillEffort`), `size`, its forecast in phases (null: one phase),
 * `cloud: false`, since a refill writes its stories into the local store that a cloud session never touches, and
 * `scope: "urgent"` for an urgent refill (left out for a full one).
 */
export function refillFileFront(epic: string, size: number | null = null, effort: Effort = "high", scope: RefillScope = "full"): Omit<StoryFile, "id" | "body" | "done"> {
  return { epic: null, standing: epicFile(epic), ...(scope === "urgent" ? { scope } : {}), after: [], related: [], effort, size, defer_until: null, cloud: false, kind: REFILL_KIND };
}

/**
 * The effort standing epic text `text` names for its refill story's owner, on an `**Effort:**` line of its `## Refill`
 * section (`standing-epics.md#refill-work`); `high` when it names none. Throws on a word that is no effort.
 */
export function refillEffort(text: string): Effort {
  const section = /^## Refill[ \t]*\n([\s\S]*?)(?=^## |(?![\s\S]))/m.exec(text)?.[1];
  const word = section === undefined ? undefined : /^\*\*Effort:\*\*[ \t]*`?([^`\s]+)`?/m.exec(section)?.[1];
  if (word === undefined) return "high";
  if (!(EFFORTS as readonly string[]).includes(word)) throw new Error(`the **Effort:** line of \`## Refill\` names \`${word}\`, no effort (${EFFORTS.join(", ")})`);
  return word as Effort;
}

/** The id of epic `epic`'s refill story started on `date`, `<epic>-refill-<date>`, or `<epic>-urgent-refill-<date>` for scope `urgent`; a taken id gets `-2`, `-3`, … */
export function refillId(epic: string, date: string, taken: Iterable<string> = [], scope: RefillScope = "full"): string {
  const ids = new Set(taken);
  const base = `${epicFile(epic).slice(0, -3)}-${scope === "urgent" ? "urgent-refill" : "refill"}-${date}`;
  let id = base;
  for (let n = 2; ids.has(id); n++) id = `${base}-${n}`;
  return id;
}

/** The standing epic of small fixes, whose **Source:** file `follow-ups-prune` prunes and `--clusters` reads. */
export const FOLLOW_UPS_EPIC = epicFile("follow-ups.md");

/** The fewest items naming one source file that make a cluster (`backlog.md#follow-ups-refill`). */
export const CLUSTER_MIN = 3;

/** An item {@link itemClusters} reads: how a listing names it, and its text. */
export type ClusterItem = { label: string; text: string };

/** A source file that {@link CLUSTER_MIN} or more items name: the file, the names its items share, and the items' labels in order. */
export type FollowUpCluster = { file: string; shared: string[]; items: string[] };

/** The trimmed spans in backticks of an item's text. */
const backticked = (text: string): string[] => [...text.matchAll(/`([^`]+)`/g)].map((m) => m[1]!.trim());

/** Whether a span is a path or a file name, with any `:line` or `#anchor`, rather than a name. */
const fileSpan = (span: string): boolean => span.includes("/") || /^[\w.@-]+\.(md|ts|tsx|mts|cts|js|mjs|cjs|json|jsonl|csv|tsv)([:#].*)?$/.test(span);

/** The endings of files that hold prose, data or settings, and no function to fix. */
const NOT_SOURCE = /\.(?:md|txt|csv|tsv|json|jsonl|ya?ml|toml|lock|log|html|svg|png)$/;

/** The hand-written source file, in a folder of the project, that a span names, once its `:line` or `#anchor` is cut off; else null. */
const sourcePath = (span: string): string | null => {
  const path = span.replace(/[:#].*$/, "");
  return /^(?!tmp\/)\w[\w.@-]*(\/[\w.@-]+)*\/[\w@-][\w.@-]*\.[A-Za-z]\w*$/.test(path) && !NOT_SOURCE.test(path) && !isGeneratedPath(path) ? path : null;
};

/**
 * The source files (`sourcePath`) that {@link CLUSTER_MIN} or more of `items` name in backticks (a path, a
 * `:line` cut off), most items first, then by file. Each cluster's shared names are the other spans in backticks (a
 * function, a table, a row; no path or file name, a trailing `()` cut off) that two or more of its items name, most items
 * first.
 */
export function itemClusters(items: ClusterItem[]): FollowUpCluster[] {
  const byFile = new Map<string, ClusterItem[]>();
  for (const item of items)
    for (const file of new Set(backticked(item.text).flatMap((s) => sourcePath(s) ?? []))) byFile.set(file, [...(byFile.get(file) ?? []), item]);
  const out: FollowUpCluster[] = [];
  for (const [file, its] of byFile) {
    if (its.length < CLUSTER_MIN) continue;
    const count = new Map<string, number>();
    for (const item of its)
      for (const name of new Set(backticked(item.text).filter((s) => !fileSpan(s)).map((s) => s.replace(/\(\)$/, ""))))
        count.set(name, (count.get(name) ?? 0) + 1);
    const shared = [...count].filter(([, n]) => n >= 2).sort((a, b) => b[1] - a[1]).map(([name]) => name);
    out.push({ file, shared, items: its.map((i) => i.label) });
  }
  return out.sort((a, b) => b.items.length - a.items.length || a.file.localeCompare(b.file));
}

/**
 * The items {@link followUpClusters} reads from the text of a **Source:** file and the bodies of the stories not done:
 * each item under `## Items`, labelled `item <n>, <date> (<where>)`, and each item a story quotes in an `**Items**` (or `**Items:**`)
 * list, labelled `story <id>`. An item a story quotes that is still under `## Items` comes once, as the latter with
 * `, quoted by <id>` added; so does an item two stories quote.
 */
export function clusterItems(sourceText: string, stories: { id: string; body: string }[]): ClusterItem[] {
  const out: ClusterItem[] = [];
  const seen = new Map<string, ClusterItem>();
  sectionItems(sourceText).forEach((item, i) => {
    const entry = { label: `item ${i + 1}, ${item.date} (${item.where})`, text: item.text };
    out.push(entry);
    seen.set(itemKey(item.text), entry);
  });
  for (const story of stories)
    for (const text of storyQuotes(story.body)) {
      const known = seen.get(itemKey(text));
      if (known) {
        if (known.label.startsWith("item ") && !known.label.includes(", quoted by ")) known.label += `, quoted by ${story.id}`;
        continue;
      }
      const entry = { label: `story ${story.id}`, text };
      out.push(entry);
      seen.set(itemKey(text), entry);
    }
  return out;
}

/**
 * The clusters (`backlog.md#follow-ups-refill`) of the items under `## Items` of source file `source` (repo-relative,
 * under `root`) and the items the stories not done quote in their `**Items**` lists: {@link itemClusters} of
 * {@link clusterItems}. Writes nothing.
 */
export function followUpClusters(root: Checkout, source: string): FollowUpCluster[] {
  const file = join(root, source);
  const text = existsSync(file) ? readFileSync(file, "utf8") : "";
  const open = loadBacklog(root, new Date()).stories.filter((s) => s.status !== "done");
  return itemClusters(clusterItems(text, open));
}
