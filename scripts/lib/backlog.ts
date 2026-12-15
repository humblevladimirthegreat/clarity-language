/**
 * The product backlog: stories and their epics, read from a checkout (`docs/meta/procedures/backlog.md`, *Stories*,
 * *The queue*, *Ready and next*). It joins the story files with the records of the checkout's store
 * (`backlog-store-for.ts`), decides which story is ready and which runs next, and lists the backlog's problems. Every
 * function that reads files takes the checkout's root; the folders come from `plan-paths.ts`. No CLI.
 *
 * A story file is a JSON frontmatter block between `---` lines, then the body. A story's `epic` and `priority` may be
 * `null`: a lone story, and a story not ready yet. A story's status, priority and `skipRetro` and an epic's priority
 * are in the store; a missing story folder reads as holding no story.
 */
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { basename, dirname, join, relative } from "node:path";
import type { z } from "zod";
import type { Checkout } from "./checkouts.ts";
import { git, type GitRun } from "./git-run.ts";

import { AGENT_DECISIONS_FILE, type EpicFile, epicFile, findEpic, REJECTED_DIR, storyFile, type StoryId } from "./plan-paths.ts";
import { awaitingReview, type Standing } from "./backlog-standing.ts";
import { joinBacklog, LEGACY_KEYS, loadFiles, readEpicFile, validateFiles } from "./backlog-files.ts";
import { EPIC_REFINING, type EpicStatus } from "./epic-status.ts";
import { type Block, block } from "./block-kinds.ts";
import { doneItems, refillDone } from "./handoff-check.ts";
import { recordsOf } from "./backlog-store-for.ts";
import { blockers } from "./backlog-blockers.ts";
import type { BacklogRecords } from "./backlog-commands.ts";
import type { Park } from "./backlog-schemas.ts";
import type { heldSchema, HOLD_WHYS, phaseCostSchema, refillSchema, stopSchema, storedStepCostSchema } from "./backlog-schemas.ts";
import type { Area } from "./story-areas.ts";
import type { Effort } from "./run-queue-state.ts";

export type StoryStatus = "todo" | "planned" | "running" | "finishing" | "done";
export const STORY_STATUSES: readonly StoryStatus[] = ["todo", "planned", "running", "finishing", "done"];
export type StoryAudit = "auto" | "review";
export const STORY_AUDITS: readonly StoryAudit[] = ["auto", "review"];

/** A story's links: `after` blocks (a story of any epic); `related` and `supersedes` never block; `from` names the story a carryover came from. */
export type StoryLinks = { after: string[]; related: string[]; supersedes?: string[]; from?: string | null };

/** The frontmatter of a story file, with its status and priority: the model's keys, and no other. */
export type StoryFront = StoryLinks & {
  status: StoryStatus;
  /** The epic's file name (`name.md`), or null for a lone story. */
  epic: string | null;
  /** Lower first, decimals allowed; null keeps the story from being ready. */
  priority: number | null;
  /** The effort every phase owner of the story runs at (`planning.md#choosing-effort`); a done story may have none. */
  effort?: Effort | undefined;
  /** The model every phase owner of the story runs on, over the runner's `owner` setting and `fableOverride`; none runs on the `owner` setting. */
  model?: string | undefined;
  /** The forecast in phases. */
  size: number | null;
  /** An ISO date before which the story is not ready. */
  defer_until: string | null;
  /** `true` has the runner reload on its new code after this story merges; left out otherwise. */
  reload?: boolean;
  /** `true` marks the story safe to run in a cloud session (`cloud-runs.md#a-story-in-the-cloud`); left out, the cloud launch refuses it. */
  cloud?: boolean | undefined;
  /**
   * `true` marks a story whose change reaches across much of the repo (`backlog.md#frontmatter-fields`): the runner starts it only
   * with `parallel` at 1 and no other story under way, and starts no other story beside it; left out otherwise.
   */
  global?: boolean;
  /**
   * The areas of the repo the story changes (`story-areas.ts`, `backlog.md#frontmatter-fields`); left out, its epic's **Areas:**
   * line gives them (`declaredAreas`).
   */
  areas?: Area[] | undefined;
  /** `true` has the runner skip the story's retro and optimize, whatever the retro gate says (`backlog.md#the-record`); left out otherwise. */
  skipRetro?: boolean;
  /** The kind of story, a row of a standing epic's `## Kinds` table, or `refill` (`standing-epics.md`). */
  kind?: string | undefined;
  /** A refill story's standing epic, the epic's file name; left out on every other story. */
  standing?: string | undefined;
  /** A refill story's scope, `urgent` for an urgent refill (`standing-epics.md#refill`); left out on a full refill and on every other story. */
  scope?: "urgent" | undefined;
  /** Whether the story may run unattended (`auto`) or waits for the user's review first. */
  audit?: StoryAudit;
  /** The optimization ledger's cause key the story acts on. */
  opportunity?: string | undefined;
};

/**
 * A story: its id (the file name without `.md`), its frontmatter and its body. `created` is when its file first reached
 * main (an ISO time), where a record of the story gives it; no story file holds it.
 */
export type Story = StoryFront & { id: StoryId; body: string; created?: string | null };

// ---------------------------------------------------------------------------
// A story's execution state

/**
 * A story's execution state, every field optional: what any status may hold. `lifeSchema` (`run-queue-life.ts`) says
 * which status holds which.
 */
export type StoryState = {
  /** Phase names as the plan gives them, set when the plan passes the plan check. */
  phases?: string[] | undefined;
  /** The next phase to run, and whether it was started before (`--rest`). */
  phase?: string | undefined;
  rest?: boolean | undefined;
  /** Set when the plan was trimmed once to fit the window, so a second miss stops instead. */
  trimmed?: boolean | undefined;
  /** Set when the planner called the story small and its plan is one phase with no carryover: it runs with no plan budget check. */
  small?: boolean | undefined;
  costs?: z.infer<typeof phaseCostSchema>[] | undefined;
  /**
   * The phases this story has finished, by the names the plan gives them, so a phase the conductor did not fold away
   * is never run again: each phase whose report said `DONE`, and a phase the plan no longer lists once the runner
   * moves past it.
   */
  finished?: string[] | undefined;
  /** Every step's usage, in the order the steps ran. */
  spent?: z.infer<typeof storedStepCostSchema>[] | undefined;
  /** Every claude session the story started. */
  sessions?: string[] | undefined;
  stop?: z.infer<typeof stopSchema> | undefined;
  /** How many stops the runner recorded for the story, a cleared one too: a stop is an incident the retro gate reads. */
  stops?: number | undefined;
  /** The id of the carryover story the planner handed back, when it handed one back. */
  carryover?: string | undefined;
  refill?: z.infer<typeof refillSchema> | undefined;
  held?: z.infer<ReturnType<typeof heldSchema<typeof HOLD_WHYS>>> | undefined;
  /**
   * When the runner first took the story up (an ISO time, unique among the stories under way): the order of the
   * stories under way, kept across a reload and `--resume`, so a hold points to a story taken up earlier.
   */
  takenUp?: string | undefined;
};

/**
 * An epic a story names, or a standing epic: whether an epic folder has its file, its **Status:** keyword (`epicStatus`;
 * null with no file, or a line with neither keyword), its priority, its **Depends on:** names, and its **Standing:**
 * line (null for an epic that is not standing, or not `READY`). `created` is when its file first reached main (an ISO
 * time), where a record of the epic gives it.
 */
export type EpicInfo = {
  name: string;
  found: boolean;
  status: EpicStatus | null;
  priority: number | null;
  dependsOn: string[];
  standing: Standing | null;
  /** The names on its **Areas:** line, as written; null or left out when it has none. */
  areas?: string[] | null;
  /** The word on its **Parallel:** line, as written; null or left out when it has none. `yes` lets its stories share the slots (`run-queue-slots.ts`). */
  parallel?: string | null;
  created?: string | null;
};

export type Backlog = {
  root: Checkout;
  stories: Story[];
  /** Each epic a story names, and each standing epic, by file name with `.md`. */
  epics: Map<EpicFile, EpicInfo>;
  /** Story files that did not parse, as `validate` messages. */
  problems: string[];
  /** Ids of story files that did not parse, so links to them are not reported twice. */
  unparsed: string[];
  /** Today's ISO date, for `defer_until`. */
  today: string;
  /** The store's records the stories and epics were joined with, for their parks; left out, nothing is parked in the store. */
  records?: BacklogRecords;
};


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

/** The model's keys in the order a story file writes them; the optional ones only when set. */
const FRONT_KEYS = ["status", "epic", "priority", "after", "related", "supersedes", "from", "effort", "model", "size", "defer_until", "reload", "cloud", "global", "areas", "skipRetro", "kind", "standing", "scope", "audit", "opportunity"] as const;
const OPTIONAL_KEYS: readonly string[] = ["supersedes", "from", "effort", "model", "reload", "cloud", "global", "areas", "skipRetro", "kind", "standing", "scope", "audit", "opportunity"];

/**
 * A story's file text in its one canonical shape: the frontmatter as `JSON.stringify(front, null, 2)`, then the body.
 * `created` is no key of a file and is left out.
 */
export function storyText(story: Story): string {
  const { id: _id, body, created: _created, ...rest } = story;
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

// ---------------------------------------------------------------------------
// Epics

function epicText(root: Checkout, epic: string): string | null {
  const file = findEpic(root, epicFile(epic));
  return file ? readFileSync(file, "utf8") : null;
}

function headerLine(text: string, label: string): string | null {
  const m = text.match(new RegExp(`^\\*\\*${label}:\\*\\*(.*)$`, "m"));
  return m ? m[1]! : null;
}

/** The backtick `*.md` names on epic `epic`'s **Depends on:** line; none when it has no such line or no such file. */
export function epicDependencies(root: Checkout, epic: string): string[] {
  const line = headerLine(epicText(root, epic) ?? "", "Depends on");
  return line ? [...line.matchAll(/`([^`\s]+\.md)`/g)].map((m) => m[1]!) : [];
}

/** Whether epic `epic` has landed: deleted, so no epic folder and not `rejected/` holds a file of that name. */
export function landed(root: Checkout, epic: string): boolean {
  return findEpic(root, epicFile(epic)) === null && !existsSync(join(root, REJECTED_DIR, epicFile(epic)));
}

/**
 * Whether epic `epic` is finished (`docs/meta/procedures/backlog.md`, *Finished epics*): false while a story naming it
 * is not done, apart from story `doneNow` (the one being merged), while no story names it, while its keyword is not
 * `READY`, and for a standing epic. A finished epic is closed (`closeFinishedEpic`), whatever its Status line holds.
 */
export function finishedEpic(backlog: Backlog, epic: string, doneNow?: string): boolean {
  const name = epicFile(epic);
  const stories = backlog.stories.filter((s) => s.epic !== null && epicFile(s.epic) === name);
  if (stories.length === 0 || stories.some((s) => s.status !== "done" && s.id !== doneNow)) return false;
  const info = backlog.epics.get(name) ?? epicInfo(backlog.root, name);
  return info.status === "READY" && !info.standing;
}

/** An epic a backlog does not list, read as `loadBacklog` reads one: its file, and its priority from its record. */
function epicInfo(root: Checkout, epic: string): EpicInfo {
  const name = epicFile(epic);
  const { epics } = recordsOf(root, [], [name]).records;
  const record = Object.hasOwn(epics, name) ? epics[name]! : null;
  return { ...readEpicFile(root, name), priority: record?.priority?.value ?? null, created: record?.created ?? null };
}

const AGENT_DECISIONS_HEADER = [
  "# Agent decisions to review",
  "",
  "Each finished epic's *Decided by agent* entries, and each lone story's plan's, moved here when the epic was deleted or the plan removed, so a review never holds up a **Depends on:** line ([agent decisions](../meta/procedures/backlog.md#agent-decisions)). Review a section, then delete it; revert a decision by its commit.",
  "",
].join("\n");

/**
 * Appends `entries` (*Decided by agent* text) to the audit log (`AGENT_DECISIONS_FILE`) under a heading naming `from`
 * and `date`, creating the log when it is missing; returns the log's path from `root`. `source` is the repo path of the
 * file the entries came from, so each link in them still resolves in the log (`movedLinks`).
 */
export function logAgentDecisions(root: Checkout, from: string, date: string, entries: string, source: string): string {
  const path = join(root, AGENT_DECISIONS_FILE);
  mkdirSync(dirname(path), { recursive: true });
  const text = existsSync(path) ? readFileSync(path, "utf8") : AGENT_DECISIONS_HEADER;
  writeFileSync(path, `${text.trimEnd()}\n\n## ${from}, ${date}\n\n${movedLinks(entries.trim(), source, AGENT_DECISIONS_FILE)}\n`);
  return AGENT_DECISIONS_FILE;
}

/**
 * Markdown `text` moved from repo file `from` to repo file `to`, with each link that the move would break kept working:
 * an in-page link `[label](#id)` becomes the label and a cite of `from`'s section, `` label (`from.md#id`) ``, since a
 * backlog or plan file is cited by name, never linked (AGENTS.md); a relative link is rebased from `from`'s folder to
 * `to`'s. A link with a scheme or a site path (`/clause`) stays as it is.
 */
export function movedLinks(text: string, from: string, to: string): string {
  return text.replace(/\[([^\]]*)\]\(([^)\s]+)\)/g, (whole, label: string, target: string) => {
    if (target.startsWith("#")) return `${label} (\`${basename(from)}${target}\`)`;
    if (target.startsWith("/") || /^[a-z][a-z0-9+.-]*:/i.test(target)) return whole;
    const at = target.indexOf("#");
    const [path, hash] = at < 0 ? [target, ""] : [target.slice(0, at), target.slice(at)];
    const rebased = relative(dirname(to), join(dirname(from), path)).replace(/\\/g, "/");
    return `[${label}](${rebased}${hash})`;
  });
}

/** The headings of the audit log's sections, each one source still to review; empty when there is no log. */
export function agentDecisionSections(root: Checkout): string[] {
  const path = join(root, AGENT_DECISIONS_FILE);
  if (!existsSync(path)) return [];
  return readFileSync(path, "utf8").split("\n").filter((l) => l.startsWith("## ")).map((l) => l.slice(3).trim());
}

/**
 * Closes epic `epic` (`backlog.md#finished-epics`): moves the *Decided by agent* part of its **Status:** paragraph,
 * if it has one, to the audit log (`logAgentDecisions`), then deletes its file. Returns the changed paths from `root`
 * and whether entries moved; nothing when the epic has no file.
 */
export function closeFinishedEpic(root: Checkout, epic: string, date: string): { files: string[]; moved: boolean } {
  const file = findEpic(root, epicFile(epic));
  if (file === null) return { files: [], moved: false };
  const entries = decidedByAgentText(readFileSync(file, "utf8"));
  const source = relative(root, file).replace(/\\/g, "/");
  const files = entries === null ? [] : [logAgentDecisions(root, `epic \`${basename(file)}\``, date, entries, source)];
  rmSync(file);
  return { files: [...files, relative(root, file).replace(/\\/g, "/")], moved: entries !== null };
}

/** The **Status:** paragraph of an epic's text: its line and the lines after it up to a blank line; empty when it has none. */
function statusParagraph(text: string): string {
  const lines = text.replace(/\r\n/g, "\n").split("\n");
  const at = lines.findIndex((l) => l.startsWith("**Status:**"));
  if (at < 0) return "";
  const end = lines.findIndex((l, i) => i > at && l.trim() === "");
  return lines.slice(at, end < 0 ? undefined : end).join("\n");
}

/**
 * The *Decided by agent* entries on the **Status:** line of a plan's or an epic's text, as they stand after the marker
 * and its `(file)`, up to the paragraph's next `**Field:**` line (docs/meta/procedures/conducting.md#consolidate); null
 * when it holds none.
 */
export function decidedByAgent(text: string): string | null {
  const own = decidedByAgentText(text);
  if (own === null) return null;
  const entries = own.replace(/^\*?Decided by agent\*?(\s*\([^)\n]*\))?\s*:?\s*/i, "").trim();
  return entries || null;
}

/**
 * The **Status:** paragraph's text from its first *Decided by agent* marker on, marker and `(file)` kept, up to the
 * paragraph's next `**Field:**` line; null when it holds none.
 */
function decidedByAgentText(text: string): string | null {
  const [status = "", ...rest] = statusParagraph(text).split("\n");
  const field = rest.findIndex((l) => l.startsWith("**"));
  const own = [status, ...(field < 0 ? rest : rest.slice(0, field))].join("\n");
  const at = own.search(/\*?Decided by agent\*?/i);
  return at < 0 ? null : own.slice(at).trim();
}

// ---------------------------------------------------------------------------
// Loading

/**
 * The backlog of the checkout at `root`: every story, each epic a story names, and each standing epic, as the folder's
 * files joined with the records of its store. A story's status, priority and `skipRetro` and an epic's priority come
 * from the record. Never throws on content: a record that does not parse is a problem, and so is a file that still
 * holds state of its own (`BacklogFiles.legacy`), which is read past. `now` is the caller's clock, whose day `defer_until`
 * is read against. Throws what `storeFor` throws for a root with no
 * store. `git` finds the store when none is open, the real one by default.
 */
export function loadBacklog(root: Checkout, now: Date, git?: GitRun): Backlog {
  const files = loadFiles(root, now);
  const { records, bad } = recordsOf(root, files.stories.map((s) => s.id), [...files.epics.keys()], git);
  // A story whose record does not parse has no status to show, so it is left out as a file that does not parse is.
  const unread = new Set(bad.filter((b) => b.subject.kind === "story").map((b) => b.subject.id));
  const backlog = joinBacklog({ ...files, stories: files.stories.filter((s) => !unread.has(s.id)) }, records);
  for (const { subject, problem } of bad) backlog.problems.push(`${subject.kind} \`${subject.id}\`: its record does not parse: ${problem}`);
  for (const file of files.legacy) backlog.problems.push(`\`${file}\`: holds state that is the store's now (a story file's ${LEGACY_KEYS.map((key) => `\`${key}\``).join(", ")}, an epic's **Priority:** line); take it out of the file`);
  backlog.unparsed.push(...unread);
  backlog.records = records;
  return backlog;
}

// ---------------------------------------------------------------------------
// Readiness

export type Readiness = { ready: true } | { ready: false; blocks: Block[] };

/** The texts of the `priority` blocks: a missing priority, the story's own or its epic's. */
export const NO_PRIORITY = "no priority";
export const EPIC_NO_PRIORITY = "epic has no priority";
/** Each block's kind, most urgent first (`block-kinds.ts`). */
export { type Block, block, BLOCK_KINDS, type BlockKind } from "./block-kinds.ts";

/** The block of a story with no Done list for the handoff check to read (`hasDone`). */
export const NO_DONE = "no Definition of Done";

/**
 * Whether `story` has a Done list: a bullet of its top-level `## Definition of Done`, or, for a refill story (a
 * `standing` front field), one of its standing epic's `### Definition of Done` under `## Refill`, the list the handoff
 * check reads in its place (`refillDone`). An inline `**Definition of Done:**` paragraph or a `###` section is none.
 */
export function hasDone(root: Checkout, story: Story): boolean {
  if (doneItems(story.body).length > 0) return true;
  if (typeof story.standing !== "string") return false;
  const file = findEpic(root, epicFile(story.standing));
  return file !== null && refillDone(readFileSync(file, "utf8"), story.id).length > 0;
}

/**
 * `readiness` with the priority blocks set aside: what a cloud launch asks, and the cloud run's planning, since a
 * priority orders the runner's picks and a launch by hand picks its own story. The runner's `forceNext` story asks it
 * too, for the same reason.
 */
export function cloudReadiness(backlog: Backlog, story: Story): Readiness {
  return withoutPriority(readiness(backlog, story));
}

/** `r` with the priority blocks set aside (`cloudReadiness`). */
export function withoutPriority(r: Readiness): Readiness {
  if (r.ready) return r;
  const blocks = r.blocks.filter((b) => b.kind !== "priority");
  return blocks.length ? { ready: false, blocks } : { ready: true };
}

/** Whether a body has a **Design authority:** line. */
const hasDesignAuthority = (body: string): boolean => /^\*\*Design authority:\*\*/m.test(body);

/**
 * Whether a body has an open **Open decisions** section (a heading or a bold lead). The section runs to the next heading
 * or the next `**X:**` line at column 0; an indented bold line (**User decision**, **Recommendation**) stays in it. When
 * it holds numbered items (`1.`, `2.` … at column 0), it is open while any item has no line under it, before the next
 * item, that starts `**User decision` after any indent; with no numbered items, it is open when anything but *none* is left.
 */
export function hasOpenDecision(body: string): boolean {
  const lines = body.split("\n");
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]!;
    const heading = /^#+\s+Open decisions\s*$/i.test(line);
    const lead = line.match(/^\*\*Open decisions:?\*\*:?\s*(.*)$/i);
    if (!heading && !lead) continue;
    const content: string[] = lead?.[1] ? [lead[1]] : [];
    for (let j = i + 1; j < lines.length && !/^#+\s/.test(lines[j]!) && !/^\*\*[^*]+:?\*\*/.test(lines[j]!); j++) content.push(lines[j]!);
    const items: boolean[] = [];
    for (const l of content) {
      if (/^\d+\.\s/.test(l)) items.push(false);
      else if (items.length && /^\s*\*\*User decision/.test(l)) items[items.length - 1] = true;
    }
    if (items.length) {
      if (items.includes(false)) return true;
      continue;
    }
    const text = content.join(" ").replace(/[*_.]/g, "").trim().toLowerCase();
    if (text && text !== "none") return true;
  }
  return false;
}

/** The unanswered decisions of `park`, as a block's count. */
const openDecisions = (park: Park): string => `${park.decisions.filter((d) => d.answer === undefined).length} open decisions`;

/**
 * The blocks the store's parks give `story`: its own park and its epic's, each unless lifted, read through `blockers`.
 * A story with no record is blocked by its epic's park alone.
 */
function parkBlocks(backlog: Backlog, story: Story): Block[] {
  const name = story.epic === null ? null : epicFile(story.epic);
  const epic = name === null ? null : (backlog.records?.epics[name] ?? null);
  const record = backlog.records?.stories[story.id];
  const found = record ? blockers(record, epic) : story.status !== "done" && epic?.park !== undefined && epic.park.lifted === undefined ? [{ kind: "parked" as const, on: "epic" as const, park: epic.park }] : [];
  return found.flatMap((b) => (b.kind !== "parked" ? [] : b.on === "story" ? [block("decision", `parked: ${openDecisions(b.park)}`)] : [block("decision", `epic ${name} parked: ${openDecisions(b.park)}`)]));
}

/**
 * Whether `story` is ready (`docs/meta/procedures/backlog.md#ready-and-next`), or each block with its kind and, as its text,
 * a reason in the shape of the `next --explain` log, without its `blocked` lead (`after grammar-tables-numbers (todo)`,
 * `epic refining`); an `after` block names its story as `on`.
 */
export function readiness(backlog: Backlog, story: Story): Readiness {
  const blocks: Block[] = [];
  const byId = new Map<string, Story>(backlog.stories.map((s) => [s.id, s]));
  if (story.status !== "todo") blocks.push(block("status", `status ${story.status}`));
  if (story.priority === null) blocks.push(block("priority", NO_PRIORITY));
  if (!hasDone(backlog.root, story)) blocks.push(block("incomplete", NO_DONE));
  for (const id of story.after) {
    const other = byId.get(id);
    if (!other) blocks.push(block("broken", `after ${id} (no such story)`, id));
    else if (other.status !== "done") blocks.push(block("waiting", `after ${id} (${other.status})`, id));
  }
  if (story.defer_until && backlog.today < story.defer_until) blocks.push(block("deferred", `deferred until ${story.defer_until}`));
  blocks.push(...parkBlocks(backlog, story));
  if (story.epic !== null) {
    const epic = backlog.epics.get(epicFile(story.epic)) ?? epicInfo(backlog.root, story.epic);
    if (!epic.found) blocks.push(block("broken", `epic ${epic.name} not found`));
    else {
      if (epic.status === "REFINING") blocks.push(block("incomplete", EPIC_REFINING));
      else if (epic.status === null) blocks.push(block("broken", `epic ${epic.name} has no **Status:** keyword`));
      if (epic.priority === null) blocks.push(block("priority", EPIC_NO_PRIORITY));
      for (const dep of epic.dependsOn) if (!landed(backlog.root, dep)) blocks.push(block("waiting", `epic depends on ${dep} (not landed)`));
    }
  } else if (!hasDesignAuthority(story.body)) blocks.push(block("incomplete", "no **Design authority:** line"));
  if (hasOpenDecision(story.body)) blocks.push(block("decision", "user decision open"));
  return blocks.length ? { ready: false, blocks } : { ready: true };
}

/**
 * The stop the status views show for `story`: its state's stop, or null when it has none. A park is no stop, so a
 * parked story shows its stop only when a step failed too.
 */
export function shownStop(_backlog: Backlog, _story: Story, state: StoryState): StoryState["stop"] | null {
  return state.stop ?? null;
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
 * `follow` follows renames, for an epic that moved between folders; an open story's file does not move (a done one
 * moves to `docs/backlog/done/`), and following a small file can mistake a similar story for its origin. `run` runs
 * the `git log`.
 */
export function firstCommit(root: string, file: string, follow = false, run: GitRun = git): number | null {
  const key = `${follow}\0${root}\0${file}`;
  const known = firstCommits.get(key);
  if (known !== undefined) return known;
  const log = run(root, "log", ...(follow ? ["--follow"] : []), "--format=%ct", "--", relative(root, file));
  const lines = log.ok ? log.out.split("\n").filter(Boolean) : [];
  const found = lines.length ? Number(lines[lines.length - 1]) : null;
  if (found !== null) firstCommits.set(key, found);
  return found;
}

/**
 * Each first commit `firstCommit` has found, by `follow`, root and file, so a process that asks again (the runner UI's
 * backlog poll, the runner's picks) runs no git for it. A file's first commit never changes once it has one; a file
 * with none yet is asked again.
 */
const firstCommits = new Map<string, number>();

/** Older first; a file git has no commit of counts as newest. */
const byAge = (a: number | null, b: number | null): number => (a ?? Infinity) - (b ?? Infinity) || 0;

/**
 * A story's or an epic's age for `byAge`, in seconds: its `created` time where that is set and a time, else its file's
 * first commit, which `commit` asks git for.
 */
function ageOf(created: string | null | undefined, commit: () => number | null): number | null {
  const at = created ? Date.parse(created) : NaN;
  return Number.isNaN(at) ? commit() : at / 1000;
}

/** One story's line in an item's report. */
export type StoryReport = { id: string; priority: number | null; status: StoryStatus; blocks: Block[]; unblocks: number };

/**
 * A top-level item: an epic and its open stories, or a lone story. A standing epic's report has `standing`: how many of
 * its stories await review, and, when it was passed over with none ready, the reason (`standing, nothing ready`).
 */
export type ItemReport = { kind: "epic" | "story"; name: string; priority: number | null; stories: StoryReport[]; standing?: { awaiting: number; reason?: string } };

export type NextResult = {
  /** The story to run next; null when no story anywhere is ready. */
  story: Story | null;
  /** The item `story` belongs to, with every open story in it. */
  item: ItemReport | null;
  /** The items with a priority passed over before it, in priority order, with each story's blocks. */
  passedOver: ItemReport[];
  /** The open items with no priority, not ready yet. */
  noPriority: ItemReport[];
};

/**
 * What `next` is told beyond the backlog: `exclude` gives the reason a story may not run now (as when another slot's
 * story holds it), or null; `git` runs the `git log` of an item's first commit (`firstCommit`), the real one by default.
 */
export type NextOptions = { exclude?: (s: Story) => string | null; git?: GitRun };

function storyReport(backlog: Backlog, story: Story, exclude?: (s: Story) => string | null): StoryReport {
  const r = readiness(backlog, story);
  const blocks = r.ready ? [] : [...r.blocks];
  const held = exclude?.(story) ?? null;
  if (held !== null) blocks.push(block("waiting", held));
  return { id: story.id, priority: story.priority, status: story.status, blocks, unblocks: unblocks(backlog, story.id).length };
}

/**
 * Stories tied on priority within an epic: a carryover, then the one that unblocks most, then the older one by
 * `created` (a story with none, or with one that is no time, counts as newest), then the id.
 */
function storyOrder(backlog: Backlog): (a: Story, b: Story) => number {
  const count = new Map(backlog.stories.map((s) => [s.id, unblocks(backlog, s.id).length]));
  const age = (s: Story) => ageOf(s.created, () => null);
  return (a, b) =>
    (a.priority ?? Infinity) - (b.priority ?? Infinity) ||
    Number(!a.from) - Number(!b.from) ||
    count.get(b.id)! - count.get(a.id)! ||
    byAge(age(a), age(b)) ||
    a.id.localeCompare(b.id);
}

/**
 * The story to run next (`docs/meta/procedures/backlog.md#ready-and-next`): the open top-level items (lone
 * stories not done, and epics holding one) by priority, ties to the older one (`ageOf`) and then the name; for an epic,
 * its best ready story; an item with open stories but none ready is passed over. An item with no priority is never next.
 * A standing epic is an item even with no open story, ranked by its stories; with none ready, it is passed over with
 * the reason `standing, nothing ready`. A refill story is a lone story, ranked by its own priority
 * (`standing-epics.md#refill`). A story `options.exclude` gives a reason for is not ready, the reason one of its blocks.
 * Writes nothing.
 */
export function next(backlog: Backlog, options: NextOptions = {}): NextResult {
  const { exclude } = options;
  const open = backlog.stories.filter((s) => s.status !== "done");
  // One answer per file within this call.
  const commits = new Map<string, number | null>();
  const order = storyOrder(backlog);
  type Item = { kind: "epic" | "story"; name: string; priority: number | null; file: string | null; created: string | null; stories: Story[] };
  const items: Item[] = [];
  const epics = new Map<string, Item>();
  for (const s of open) {
    if (s.epic === null) {
      items.push({ kind: "story", name: s.id, priority: s.priority, file: storyFile(backlog.root, s.id), created: s.created ?? null, stories: [s] });
      continue;
    }
    const name = epicFile(s.epic);
    let item = epics.get(name);
    if (!item) {
      const info = backlog.epics.get(name);
      item = { kind: "epic", name, priority: info?.priority ?? null, file: findEpic(backlog.root, name), created: info?.created ?? null, stories: [] };
      epics.set(name, item);
      items.push(item);
    }
    item.stories.push(s);
  }
  for (const [name, info] of backlog.epics) {
    if (!info.standing || epics.has(name)) continue;
    const item: Item = { kind: "epic", name, priority: info.priority, file: findEpic(backlog.root, epicFile(name)), created: info.created ?? null, stories: [] };
    epics.set(name, item);
    items.push(item);
  }
  const firstOf = (file: string, follow: boolean): number | null => {
    if (!commits.has(file)) commits.set(file, firstCommit(backlog.root, file, follow, options.git));
    return commits.get(file)!;
  };
  const age = (i: Item) => ageOf(i.created, () => (i.file ? firstOf(i.file, i.kind === "epic") : null));
  items.sort((a, b) => (a.priority ?? Infinity) - (b.priority ?? Infinity) || byAge(age(a), age(b)) || a.name.localeCompare(b.name));
  const report = (i: Item): ItemReport => ({ kind: i.kind, name: i.name, priority: i.priority, stories: [...i.stories].sort(order).map((s) => storyReport(backlog, s, exclude)) });
  const result: NextResult = { story: null, item: null, passedOver: [], noPriority: [] };
  for (const item of items) {
    const standing = item.kind === "epic" ? (backlog.epics.get(epicFile(item.name))?.standing ?? null) : null;
    if (item.priority === null) {
      result.noPriority.push({ ...report(item), ...(standing ? { standing: { awaiting: 0 } } : {}) });
      continue;
    }
    if (result.story) continue;
    const ready = item.stories.filter((s) => readiness(backlog, s).ready && (exclude?.(s) ?? null) === null).sort(order);
    if (ready.length) {
      result.story = ready[0]!;
      result.item = report(item);
    } else if (!standing) result.passedOver.push(report(item));
    else result.passedOver.push({ ...report(item), standing: { awaiting: awaitingReview(backlog, item.name).length, reason: "standing, nothing ready" } });
  }
  return result;
}

const p = (n: number | null): string => (n === null ? "no priority" : `p${n}`);

/**
 * The `next --explain` log of a result: each passed-over item, the chosen one, then the items with no priority. A
 * standing epic's head says so, and passed over with none ready it ends `standing, nothing ready`.
 */
export function explainNext(result: NextResult): string {
  const out: string[] = [];
  const blockLines = (r: StoryReport) => r.blocks.map((b, i) => `  ${(i ? "" : r.id).padEnd(32)} blocked ${b.text}`);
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
  if (result.item) {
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

/**
 * The backlog's problems as messages (`docs/meta/procedures/backlog.md#commands-and-checks`); a missing priority is not
 * one. First the problems `backlog` was loaded with: a file or a record that does not parse, and a file that still
 * holds state of its own. Then what the files alone show (`validateFiles`), read again from the checkout.
 */
export function validate(backlog: Backlog): string[] {
  const listed = new Set(backlog.problems);
  return [...backlog.problems, ...validateFiles(loadFiles(backlog.root, new Date(backlog.today))).filter((message) => !listed.has(message))];
}
