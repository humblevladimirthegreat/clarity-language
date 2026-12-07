/**
 * The product backlog: stories, their epics and `queue.json`, read from a checkout (`docs/meta/procedures/backlog.md`, *Stories*,
 * *The queue*, *Ready and next*). It reads and writes story files and their `.state.json`
 * execution state, decides which story is ready and which runs next, and checks the backlog for `npm test`. Every
 * function that reads files takes the checkout's root; the folders come from `plan-paths.ts`. No CLI.
 *
 * A story file is a JSON frontmatter block between `---` lines, then the body. A story's `epic` and `priority` may be
 * `null`: a lone story, and a story not ready yet. A missing stories folder or `queue.json` reads as an empty backlog.
 */
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";

import { BACKLOG_QUEUE_FILE, EPICS_READY_DIR, EPICS_REFINING_DIR, epicFile, REJECTED_DIR, STORIES_DIR, storyFile, storyStateFile } from "./plan-paths.ts";
import { epicStanding, refillDue, refillId, type Standing } from "./backlog-standing.ts";
import { type AgentSetting, DEFAULT_CHECKER, DEFAULT_PLANNER, type PhaseCost, PLAN_ID, type StepCost } from "./run-queue-state.ts";

export type StoryStatus = "todo" | "planned" | "running" | "merging" | "done";
export const STORY_STATUSES: readonly StoryStatus[] = ["todo", "planned", "running", "merging", "done"];
export type StoryAudit = "auto" | "review";
export const STORY_AUDITS: readonly StoryAudit[] = ["auto", "review"];

/** A story's links: `after` blocks (a story of any epic); `related` and `supersedes` never block; `from` names the story a carryover came from. */
export type StoryLinks = { after: string[]; related: string[]; supersedes?: string[]; from?: string | null };

/** The frontmatter of a story file. Keys outside the model are kept, after the model's own, when the file is written. */
export type StoryFront = StoryLinks & {
  status: StoryStatus;
  /** The epic's file name (`name.md`), or null for a lone story. */
  epic: string | null;
  /** Lower first, decimals allowed; null keeps the story from being ready. */
  priority: number | null;
  /** The forecast in phases. */
  size: number | null;
  /** An ISO date before which the story is not ready. */
  defer_until: string | null;
  /** The kind of story, a row of a standing epic's `## Kinds` table, or `refill` (`backlog.md#standing-epics`). */
  kind?: string;
  /** Whether the story may run unattended (`auto`) or waits for the user's review first. */
  audit?: StoryAudit;
  /** The optimization ledger's cause key the story acts on. */
  opportunity?: string;
  [extra: string]: unknown;
};

/** A story: its id (the file name without `.md`), its frontmatter and its body. */
export type Story = StoryFront & { id: string; body: string };

/** A story's execution state, `<id>.state.json`: the execution fields a queue ticket held. */
export type StoryState = {
  /** Phase names as the plan gives them, set when the plan passes the plan check. */
  phases?: string[];
  /** The next phase to run, and whether it was started before (`--rest`). */
  phase?: string;
  rest?: boolean;
  /** Set when the plan was trimmed once to fit the window, so a second miss stops instead. */
  trimmed?: boolean;
  /** Set when the planner called the story small and its plan is one phase with no carryover: it runs with no plan budget check. */
  small?: boolean;
  costs?: PhaseCost[];
  /** Every step's usage, in the order the steps ran. */
  spent?: StepCost[];
  /** Every claude session the story started. */
  sessions?: string[];
  /**
   * Why the runner stopped on this story; cleared when the story goes on. `parked`: a blocking decision, which the
   * runner passes over to run the other stories until the decision is settled.
   */
  stop?: { reason: string; at: string; parked?: boolean };
  /** A refill story's outcome: when it ended (an ISO date), the stories it wrote, and how many of those it labelled `auto`. */
  refill?: { at: string; written: number; auto: number };
};

/** `queue.json`: the runner's settings. The ceiling is the run's, never here. */
export type QueueSettings = {
  /** The planner's model and effort; `DEFAULT_PLANNER` when the file leaves it out. */
  planner: AgentSetting;
  /** The model and effort of the run merger and the retro, the agents that go over a run's work; `DEFAULT_CHECKER` when the file leaves it out. */
  checker: AgentSetting;
  /** The 7-day window points one phase is forecast to cost. */
  phasePrice: number;
};

/**
 * An epic a story names, or a standing epic: its folder (`null` when no epic folder has it), its **Priority:**, its
 * **Depends on:** names, and its **Standing:** numbers (null for an epic that is not standing, or not in `ready/`).
 */
export type EpicInfo = { name: string; folder: "ready" | "refining" | null; priority: number | null; dependsOn: string[]; standing: Standing | null };

export type Backlog = {
  root: string;
  /** The queue's settings; null when `queue.json` is missing or does not parse. */
  settings: QueueSettings | null;
  stories: Story[];
  /** Each epic a story names, and each standing epic, by file name with `.md`. */
  epics: Map<string, EpicInfo>;
  /** Story files and `queue.json` that did not parse, as `validate` messages. */
  problems: string[];
  /** Ids of story files that did not parse, so links to them are not reported twice. */
  unparsed: string[];
  /** Today's ISO date, for `defer_until`. */
  today: string;
};

const md = (name: string): string => (name.endsWith(".md") ? name : `${name}.md`);
const isStringArray = (v: unknown): v is string[] => Array.isArray(v) && v.every((x) => typeof x === "string");
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
/** A cause key of the optimization ledger: an H3 of its `## Opportunities`, lowercase words joined by `-`. */
const CAUSE_KEY = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

// ---------------------------------------------------------------------------
// Story files

/** Splits a story file into its frontmatter object and body; throws an Error naming the problem. */
export function parseStoryText(text: string): { front: Record<string, unknown>; body: string } {
  const src = text.replace(/\r\n/g, "\n");
  if (!src.startsWith("---\n")) throw new Error("does not open with a `---` line");
  const end = src.indexOf("\n---\n", 3);
  const close = end >= 0 ? end : src.endsWith("\n---") ? src.length - 4 : -1;
  if (close < 0) throw new Error("has no closing `---` line");
  let front: unknown;
  try {
    front = JSON.parse(src.slice(4, close));
  } catch (e) {
    throw new Error(`frontmatter is not JSON (${(e as Error).message})`);
  }
  if (!front || typeof front !== "object" || Array.isArray(front)) throw new Error("frontmatter is not a JSON object");
  return { front: front as Record<string, unknown>, body: src.slice(close + 5) };
}

/** Checks a frontmatter object against the story model, filling a left-out link list with `[]`; throws an Error naming the first problem. */
export function storyFront(raw: Record<string, unknown>): StoryFront {
  const fail = (what: string): never => {
    throw new Error(what);
  };
  if (!STORY_STATUSES.includes(raw.status as StoryStatus)) fail(`status \`${String(raw.status)}\` is not one of ${STORY_STATUSES.join(", ")}`);
  if (raw.epic !== null && (typeof raw.epic !== "string" || !raw.epic.trim())) fail("`epic` must be an epic's file name or null");
  if (raw.priority !== null && !(typeof raw.priority === "number" && Number.isFinite(raw.priority))) fail("`priority` must be a number or null");
  for (const key of ["after", "related"] as const) if (raw[key] !== undefined && !isStringArray(raw[key])) fail(`\`${key}\` must be a list of story ids`);
  if (raw.supersedes !== undefined && !isStringArray(raw.supersedes)) fail("`supersedes` must be a list of story ids");
  if (raw.from !== undefined && raw.from !== null && typeof raw.from !== "string") fail("`from` must be a story id or null");
  if (raw.size !== undefined && raw.size !== null && !(typeof raw.size === "number" && raw.size >= 0)) fail("`size` must be a number of phases or null");
  if (raw.defer_until !== undefined && raw.defer_until !== null && !(typeof raw.defer_until === "string" && ISO_DATE.test(raw.defer_until))) fail("`defer_until` must be an ISO date or null");
  if (raw.kind !== undefined && !(typeof raw.kind === "string" && raw.kind.trim())) fail("`kind` must be a kind's name, or left out");
  if (raw.audit !== undefined && !STORY_AUDITS.includes(raw.audit as StoryAudit)) fail(`\`audit\` must be one of ${STORY_AUDITS.join(", ")}, or left out`);
  if (raw.opportunity !== undefined && !(typeof raw.opportunity === "string" && CAUSE_KEY.test(raw.opportunity))) fail("`opportunity` must be a ledger cause key, or left out");
  return {
    ...raw,
    status: raw.status as StoryStatus,
    epic: raw.epic as string | null,
    priority: raw.priority as number | null,
    after: (raw.after as string[] | undefined) ?? [],
    related: (raw.related as string[] | undefined) ?? [],
    size: (raw.size as number | null | undefined) ?? null,
    defer_until: (raw.defer_until as string | null | undefined) ?? null,
  };
}

/** The model's keys in the order a story file writes them; the optional ones only when set. */
const FRONT_KEYS = ["status", "epic", "priority", "after", "related", "supersedes", "from", "size", "defer_until", "kind", "audit", "opportunity"] as const;
const OPTIONAL_KEYS: readonly string[] = ["supersedes", "from", "kind", "audit", "opportunity"];

/** A story's file text in its one canonical shape: the frontmatter as `JSON.stringify(front, null, 2)`, then the body. */
export function storyText(story: Story): string {
  const { id: _id, body, ...rest } = story;
  const front: Record<string, unknown> = {};
  for (const key of FRONT_KEYS) {
    const value = rest[key];
    if (OPTIONAL_KEYS.includes(key) && (value === undefined || value === null)) continue;
    front[key] = value ?? (key === "after" || key === "related" ? [] : null);
  }
  for (const [key, value] of Object.entries(rest)) if (!(FRONT_KEYS as readonly string[]).includes(key)) front[key] = value;
  const text = body.endsWith("\n") || body === "" ? body : `${body}\n`;
  return `---\n${JSON.stringify(front, null, 2)}\n---\n${text}`;
}

/** Reads story `id`; throws an Error naming the file and the problem. */
export function readStory(root: string, id: string): Story {
  try {
    return storyFromText(id, readFileSync(storyFile(root, id), "utf8"));
  } catch (e) {
    throw new Error(`story \`${id}\`: ${(e as Error).message}`);
  }
}

/** Writes a story file in the canonical shape. */
export function writeStory(root: string, story: Story): void {
  const file = storyFile(root, story.id);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, storyText(story));
}

/** Sets story `id`'s status, rewriting only the `status` value in its file. */
export function setStoryStatus(root: string, id: string, status: StoryStatus): void {
  if (!STORY_STATUSES.includes(status)) throw new Error(`story \`${id}\`: status \`${status}\` is not one of ${STORY_STATUSES.join(", ")}`);
  const file = storyFile(root, id);
  const text = readFileSync(file, "utf8");
  const end = text.indexOf("\n---", 3);
  const head = text.slice(0, end);
  const field = /("status"\s*:\s*)"[^"]*"/g;
  const count = head.match(field)?.length ?? 0;
  if (count !== 1) throw new Error(`story \`${id}\`: frontmatter has ${count} \`status\` keys, not one`);
  const next = head.replace(field, `$1"${status}"`) + text.slice(end);
  storyFromText(id, next);
  writeFileSync(file, next);
}

function storyFromText(id: string, text: string): Story {
  const { front, body } = parseStoryText(text);
  return { ...storyFront(front), id, body };
}

/** Story `id`'s execution state; `{}` when it has no state file yet. */
export function readStoryState(root: string, id: string): StoryState {
  const file = storyStateFile(root, id);
  if (!existsSync(file)) return {};
  return JSON.parse(readFileSync(file, "utf8")) as StoryState;
}

export function writeStoryState(root: string, id: string, state: StoryState): void {
  const file = storyStateFile(root, id);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, `${JSON.stringify(state, null, 2)}\n`);
}

// ---------------------------------------------------------------------------
// queue.json

/** Checks a parsed `queue.json` and fills a left-out planner or checker with its default; throws an Error naming the first problem. */
export function validateQueueSettings(value: unknown): QueueSettings {
  const s = value as QueueSettings;
  const fail = (what: string): never => {
    throw new Error(what);
  };
  if (!s || typeof s !== "object" || Array.isArray(s)) fail("is not a JSON object");
  if ("standingRequests" in s) fail("`standingRequests` is not read: a story's priority is the user's word; remove the key");
  s.planner ??= { ...DEFAULT_PLANNER };
  s.checker ??= { ...DEFAULT_CHECKER };
  for (const key of ["planner", "checker"] as const) if (!s[key].model || !s[key].effort) fail(`\`${key}\` needs \`model\` and \`effort\``);
  if (!(s.phasePrice > 0)) fail("`phasePrice` must be a positive number");
  if ("ceiling" in s) fail("`ceiling` is not read: give the run `--ceiling PERCENT` or `--plans N` instead");
  // A file written while the runner held planner trials: the setting is dropped, as the plan checker that judged them is gone.
  delete (s as { trial?: unknown }).trial;
  return s;
}

// ---------------------------------------------------------------------------
// Epics

function epicText(root: string, epic: string): string | null {
  const file = epicFile(root, epic);
  return file ? readFileSync(file, "utf8") : null;
}

function headerLine(text: string, label: string): string | null {
  const m = text.match(new RegExp(`^\\*\\*${label}:\\*\\*(.*)$`, "m"));
  return m ? m[1]! : null;
}

/** The backtick `*.md` names on epic `epic`'s **Depends on:** line; none when it has no such line or no such file. */
export function epicDependencies(root: string, epic: string): string[] {
  const line = headerLine(epicText(root, epic) ?? "", "Depends on");
  return line ? [...line.matchAll(/`([^`\s]+\.md)`/g)].map((m) => m[1]!) : [];
}

/** The number on epic `epic`'s **Priority:** line; null when it has none (not ready yet, never an error). */
export function epicPriority(root: string, epic: string): number | null {
  const m = headerLine(epicText(root, epic) ?? "", "Priority")?.match(/^\s*(-?\d+(?:\.\d+)?)\b/);
  return m ? Number(m[1]) : null;
}

/** Whether epic `epic` has landed: deleted, so no epic folder and not `rejected/` holds a file of that name. */
export function landed(root: string, epic: string): boolean {
  return epicFile(root, epic) === null && !existsSync(join(root, REJECTED_DIR, md(epic)));
}

function epicInfo(root: string, epic: string): EpicInfo {
  const name = md(epic);
  const file = epicFile(root, name);
  const folder = !file ? null : relative(root, dirname(file)).replace(/\\/g, "/") === EPICS_READY_DIR ? "ready" : "refining";
  const standing = folder === "ready" ? epicStanding(readFileSync(file!, "utf8")) : null;
  return { name, folder, priority: epicPriority(root, name), dependsOn: epicDependencies(root, name), standing };
}

// ---------------------------------------------------------------------------
// Loading

function today(): string {
  return new Date().toISOString().slice(0, 10);
}

/** The backlog of the checkout at `root`: `queue.json`, every story, each epic a story names, and each standing epic. Never throws on content. */
export function loadBacklog(root: string): Backlog {
  const backlog: Backlog = { root, settings: null, stories: [], epics: new Map(), problems: [], unparsed: [], today: today() };
  const queue = `${root}/${BACKLOG_QUEUE_FILE}`;
  if (existsSync(queue)) {
    try {
      backlog.settings = validateQueueSettings(JSON.parse(readFileSync(queue, "utf8")));
    } catch (e) {
      backlog.problems.push(`queue.json: ${(e as Error).message}`);
    }
  }
  const dir = `${root}/${STORIES_DIR}`;
  const files = existsSync(dir) ? readdirSync(dir).filter((f) => f.endsWith(".md")).sort() : [];
  for (const file of files) {
    const id = file.slice(0, -3);
    try {
      backlog.stories.push(readStory(root, id));
    } catch (e) {
      backlog.problems.push((e as Error).message);
      backlog.unparsed.push(id);
    }
  }
  for (const story of backlog.stories) {
    if (story.epic === null) continue;
    const name = md(story.epic);
    if (!backlog.epics.has(name)) backlog.epics.set(name, epicInfo(root, name));
  }
  const ready = join(root, EPICS_READY_DIR);
  for (const name of existsSync(ready) ? readdirSync(ready).filter((f) => f.endsWith(".md")).sort() : []) {
    if (backlog.epics.has(name)) continue;
    const info = epicInfo(root, name);
    if (info.standing) backlog.epics.set(name, info);
  }
  return backlog;
}

// ---------------------------------------------------------------------------
// Readiness

export type Readiness = { ready: true } | { ready: false; blocks: string[] };

/** Whether a body has a **Design authority:** line. */
const hasDesignAuthority = (body: string): boolean => /^\*\*Design authority:\*\*/m.test(body);

/** Whether a body has an **Open decisions** section (a heading or a bold lead) with anything in it but *none*. */
function hasOpenDecision(body: string): boolean {
  const lines = body.split("\n");
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]!;
    const heading = /^#+\s+Open decisions\s*$/i.test(line);
    const lead = line.match(/^\*\*Open decisions:?\*\*:?\s*(.*)$/i);
    if (!heading && !lead) continue;
    const content: string[] = lead?.[1] ? [lead[1]] : [];
    for (let j = i + 1; j < lines.length && !/^#+\s/.test(lines[j]!) && !/^\*\*[^*]+:?\*\*/.test(lines[j]!); j++) content.push(lines[j]!);
    const text = content.join(" ").replace(/[*_.]/g, "").trim().toLowerCase();
    if (text && text !== "none") return true;
  }
  return false;
}

/**
 * Whether the checkout at `root` holds no open user decision for `story`: its epic is not in refining/, or a lone
 * story's body there has no open decision. Read in a run worktree, where a conductor that returned `BLOCKED` wrote it.
 */
export function decisionSettled(root: string, story: Story): boolean {
  if (story.epic !== null) return epicInfo(root, story.epic).folder !== "refining";
  const file = storyFile(root, story.id);
  return !existsSync(file) || !hasOpenDecision(storyFromText(story.id, readFileSync(file, "utf8")).body);
}

/**
 * Whether `story` is ready (`docs/meta/procedures/backlog.md#ready-and-next`), or each block as a reason in the shape of the
 * `next --explain` log, without its `blocked` lead (`after grammar-tables-numbers (todo)`, `epic in refining/`).
 */
export function readiness(backlog: Backlog, story: Story): Readiness {
  const blocks: string[] = [];
  const byId = new Map(backlog.stories.map((s) => [s.id, s]));
  if (story.status !== "todo") blocks.push(`status ${story.status}`);
  if (story.priority === null) blocks.push("no priority");
  for (const id of story.after) {
    const other = byId.get(id);
    if (!other) blocks.push(`after ${id} (no such story)`);
    else if (other.status !== "done") blocks.push(`after ${id} (${other.status})`);
  }
  if (story.defer_until && backlog.today < story.defer_until) blocks.push(`deferred until ${story.defer_until}`);
  if (story.epic !== null) {
    const epic = backlog.epics.get(md(story.epic)) ?? epicInfo(backlog.root, story.epic);
    if (epic.folder === null) blocks.push(`epic ${epic.name} not found`);
    else {
      if (epic.folder === "refining") blocks.push(`epic in ${EPICS_REFINING_DIR.split("/").pop()}/`);
      if (epic.priority === null) blocks.push("epic has no priority");
      for (const dep of epic.dependsOn) if (!landed(backlog.root, dep)) blocks.push(`epic depends on ${dep} (not landed)`);
    }
  } else {
    if (!hasDesignAuthority(story.body)) blocks.push("no **Design authority:** line");
    if (hasOpenDecision(story.body)) blocks.push("user decision open");
  }
  return blocks.length ? { ready: false, blocks } : { ready: true };
}

/** The not-done stories whose `after` reaches story `id`, directly or through others. */
export function unblocks(backlog: Backlog, id: string): string[] {
  const open = backlog.stories.filter((s) => s.status !== "done");
  const found = new Set<string>();
  const queue = [id];
  while (queue.length) {
    const target = queue.shift()!;
    for (const s of open) {
      if (s.id === id || found.has(s.id) || !s.after.includes(target)) continue;
      found.add(s.id);
      queue.push(s.id);
    }
  }
  return [...found];
}

// ---------------------------------------------------------------------------
// Next

/**
 * The time of a file's first commit, in seconds; null when git has none (an untracked file, or no repository).
 * `follow` follows renames, for an epic that moved between folders; a story file never moves, and following a small
 * file can mistake a similar story for its origin.
 */
export function firstCommit(root: string, file: string, follow = false): number | null {
  const args = ["log", ...(follow ? ["--follow"] : []), "--format=%ct", "--", relative(root, file)];
  const run = spawnSync("git", args, { cwd: root, encoding: "utf8" });
  const lines = run.status === 0 ? run.stdout.trim().split("\n").filter(Boolean) : [];
  return lines.length ? Number(lines[lines.length - 1]) : null;
}

/** `firstCommit`, asked once per file within one `next`. */
function commitAges(root: string): (file: string, follow: boolean) => number | null {
  const seen = new Map<string, number | null>();
  return (file, follow) => {
    if (!seen.has(file)) seen.set(file, firstCommit(root, file, follow));
    return seen.get(file)!;
  };
}

/** Older first; a file git has no commit of counts as newest. */
const byAge = (a: number | null, b: number | null): number => (a ?? Infinity) - (b ?? Infinity) || 0;

/** One story's line in an item's report. */
export type StoryReport = { id: string; priority: number | null; status: StoryStatus; blocks: string[]; unblocks: number };

/**
 * A top-level item: an epic and its open stories, or a lone story. A standing epic's report has `standing`: how many of
 * its stories await review, and, when it was passed over with none ready, the condition that held its refill.
 */
export type ItemReport = { kind: "epic" | "story"; name: string; priority: number | null; stories: StoryReport[]; standing?: { awaiting: number; reason?: string } };

export type NextResult = {
  /** The story to run next; null when no story anywhere is ready, or when a refill is next. */
  story: Story | null;
  /** A standing epic due a refill, next in place of a story, and the refill story's id (`backlog.md#refill`). */
  refill: { epic: string; id: string } | null;
  /** The item `story` or `refill` belongs to, with every open story in it. */
  item: ItemReport | null;
  /** The items with a priority passed over before it, in priority order, with each story's blocks. */
  passedOver: ItemReport[];
  /** The open items with no priority, not ready yet. */
  noPriority: ItemReport[];
};

function storyReport(backlog: Backlog, story: Story): StoryReport {
  const r = readiness(backlog, story);
  return { id: story.id, priority: story.priority, status: story.status, blocks: r.ready ? [] : r.blocks, unblocks: unblocks(backlog, story.id).length };
}

/** Stories tied on priority within an epic: a carryover, then the one that unblocks most, then the older file, then the id. */
function storyOrder(backlog: Backlog, ages: (file: string, follow: boolean) => number | null): (a: Story, b: Story) => number {
  const count = new Map(backlog.stories.map((s) => [s.id, unblocks(backlog, s.id).length]));
  const age = (s: Story) => ages(storyFile(backlog.root, s.id), false);
  return (a, b) =>
    (a.priority ?? Infinity) - (b.priority ?? Infinity) ||
    Number(!a.from) - Number(!b.from) ||
    count.get(b.id)! - count.get(a.id)! ||
    byAge(age(a), age(b)) ||
    a.id.localeCompare(b.id);
}

/**
 * The story to run next (`docs/meta/procedures/backlog.md#ready-and-next`): the open top-level items (lone
 * stories not done, and epics holding one) by priority, ties to the older first commit and then the name; for an epic,
 * its best ready story; an item with open stories but none ready is passed over. An item with no priority is never next.
 * A standing epic is an item even with no open story; with none ready, it is next as a refill when `refillDue` says
 * so (`backlog.md#refill`), and is passed over with the reason when not. Writes nothing.
 */
export function next(backlog: Backlog): NextResult {
  const open = backlog.stories.filter((s) => s.status !== "done");
  const ages = commitAges(backlog.root);
  const order = storyOrder(backlog, ages);
  type Item = { kind: "epic" | "story"; name: string; priority: number | null; file: string | null; stories: Story[] };
  const items: Item[] = [];
  const epics = new Map<string, Item>();
  for (const s of open) {
    if (s.epic === null) {
      items.push({ kind: "story", name: s.id, priority: s.priority, file: storyFile(backlog.root, s.id), stories: [s] });
      continue;
    }
    const name = md(s.epic);
    let item = epics.get(name);
    if (!item) {
      const info = backlog.epics.get(name) ?? epicInfo(backlog.root, name);
      item = { kind: "epic", name, priority: info.priority, file: epicFile(backlog.root, name), stories: [] };
      epics.set(name, item);
      items.push(item);
    }
    item.stories.push(s);
  }
  for (const [name, info] of backlog.epics) {
    if (!info.standing || epics.has(name)) continue;
    const item: Item = { kind: "epic", name, priority: info.priority, file: epicFile(backlog.root, name), stories: [] };
    epics.set(name, item);
    items.push(item);
  }
  const age = (i: Item) => (i.file ? ages(i.file, i.kind === "epic") : null);
  items.sort((a, b) => (a.priority ?? Infinity) - (b.priority ?? Infinity) || byAge(age(a), age(b)) || a.name.localeCompare(b.name));
  const report = (i: Item): ItemReport => ({ kind: i.kind, name: i.name, priority: i.priority, stories: [...i.stories].sort(order).map((s) => storyReport(backlog, s)) });
  const result: NextResult = { story: null, refill: null, item: null, passedOver: [], noPriority: [] };
  for (const item of items) {
    const standing = item.kind === "epic" ? (backlog.epics.get(item.name)?.standing ?? null) : null;
    if (item.priority === null) {
      result.noPriority.push({ ...report(item), ...(standing ? { standing: { awaiting: 0 } } : {}) });
      continue;
    }
    if (result.story || result.refill) continue;
    const ready = item.stories.filter((s) => readiness(backlog, s).ready).sort(order);
    if (ready.length) {
      result.story = ready[0]!;
      result.item = report(item);
    } else if (!standing) result.passedOver.push(report(item));
    else {
      const due = refillDue(backlog, item.name, standing);
      if (due.due) {
        result.refill = { epic: item.name, id: refillId(item.name, backlog.today, [...backlog.stories.map((s) => s.id), ...backlog.unparsed]) };
        result.item = { ...report(item), standing: { awaiting: due.awaiting } };
      } else result.passedOver.push({ ...report(item), standing: { awaiting: due.awaiting, reason: due.reason } });
    }
  }
  return result;
}

const p = (n: number | null): string => (n === null ? "no priority" : `p${n}`);

/**
 * The `next --explain` log of a result: each passed-over item, the chosen one, then the items with no priority. A
 * standing epic's head says so; passed over, it names the condition that held its refill; next as a refill, it counts
 * its stories awaiting review and ends with the refill's line (`backlog.md#refill`).
 */
export function explainNext(result: NextResult): string {
  const out: string[] = [];
  const blockLines = (r: StoryReport) => r.blocks.map((b, i) => `  ${(i ? "" : r.id).padEnd(32)} blocked ${b}`);
  const head = (i: ItemReport, words: string) => {
    if (i.kind === "story") return `story ${i.name} (${p(i.priority)}):${words ? ` ${words}` : ""}`;
    const label = `epic ${i.name} (${p(i.priority)}${i.standing ? ", standing" : ""}):`;
    if (i.standing?.reason) return `${label} ${words}, ${i.standing.reason}`;
    return `${label} ${i.stories.length} open${words ? `, ${words}` : ""}`;
  };
  for (const item of result.passedOver) {
    out.push(head(item, "passed over"));
    for (const r of item.stories) out.push(...blockLines(r));
  }
  if (result.refill && result.item) {
    out.push(`epic ${result.item.name} (${p(result.item.priority)}, standing): 0 ready, ${result.item.standing?.awaiting ?? 0} awaiting review`);
    for (const r of result.item.stories) out.push(...blockLines(r));
    out.push(`  ${result.refill.id.padEnd(32)} refill  <- next`);
  } else if (result.item) {
    out.push(head(result.item, ""));
    for (const r of result.item.stories) {
      if (!r.blocks.length) {
        const mark = r.id === result.story?.id ? "   <- next" : "";
        out.push(`  ${r.id.padEnd(32)} ready   ${p(r.priority).padEnd(3)} unblocks ${r.unblocks}${mark}`.trimEnd());
      } else out.push(...blockLines(r));
    }
  } else out.push("no story is ready");
  for (const item of result.noPriority) out.push(head(item, "not ready yet"));
  return out.join("\n");
}

// ---------------------------------------------------------------------------
// Checks

/** The backlog's problems as messages (`docs/meta/procedures/backlog.md#commands-and-checks`); a missing priority is not one. */
export function validate(backlog: Backlog): string[] {
  const out = [...backlog.problems];
  const known = new Set([...backlog.stories.map((s) => s.id), ...backlog.unparsed]);
  const lower = new Map<string, string>();
  for (const id of [...known].sort()) {
    if (!PLAN_ID.test(id)) out.push(`story \`${id}\`: the id is not a plan file name (lowercase letters, digits, \`-\` and \`_\`)`);
    const twin = lower.get(id.toLowerCase());
    if (twin) out.push(`story \`${id}\`: the id is not unique (\`${twin}\`)`);
    lower.set(id.toLowerCase(), id);
  }
  for (const s of backlog.stories) {
    const raw = readFrontId(backlog.root, s.id);
    if (raw !== undefined && raw !== s.id) out.push(`story \`${s.id}\`: frontmatter \`id\` \`${String(raw)}\` does not match the file name`);
    const links: [string, string[]][] = [
      ["after", s.after],
      ["related", s.related],
      ["supersedes", s.supersedes ?? []],
      ["from", s.from ? [s.from] : []],
    ];
    for (const [key, ids] of links) for (const id of ids) if (!known.has(id)) out.push(`story \`${s.id}\`: \`${key}\` names \`${id}\`, no story`);
    if (s.status !== "done" && s.epic !== null && epicFile(backlog.root, s.epic) === null) out.push(`story \`${s.id}\`: epic \`${md(s.epic)}\` is in no epic folder`);
  }
  out.push(...afterCycles(backlog));
  return out;
}

function readFrontId(root: string, id: string): unknown {
  try {
    return parseStoryText(readFileSync(storyFile(root, id), "utf8")).front.id;
  } catch {
    return undefined;
  }
}

/** One message per cycle of `after` links, naming its stories in order. */
function afterCycles(backlog: Backlog): string[] {
  const after = new Map(backlog.stories.map((s) => [s.id, s.after]));
  const state = new Map<string, "open" | "closed">();
  const out: string[] = [];
  const visit = (id: string, path: string[]): void => {
    if (state.get(id) === "closed" || !after.has(id)) return;
    if (state.get(id) === "open") {
      const cycle = path.slice(path.indexOf(id));
      out.push(`story \`${id}\`: \`after\` links form a cycle: ${[...cycle, id].join(" -> ")}`);
      return;
    }
    state.set(id, "open");
    for (const dep of after.get(id)!) visit(dep, [...path, id]);
    state.set(id, "closed");
  };
  for (const id of [...after.keys()].sort()) visit(id, []);
  return out;
}
