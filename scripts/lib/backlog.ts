/**
 * The product backlog: stories and their epics, read from a checkout (`docs/meta/procedures/backlog.md`, *Stories*,
 * *The queue*, *Ready and next*). It reads and writes story files and their `.state.json`
 * execution state, decides which story is ready and which runs next, and checks the backlog for `npm test`. Every
 * function that reads files takes the checkout's root; the folders come from `plan-paths.ts`. No CLI.
 *
 * A story file is a JSON frontmatter block between `---` lines, then the body. A story's `epic` and `priority` may be
 * `null`: a lone story, and a story not ready yet. A story not done sits in `stories/`, a done one in `done/`; a missing
 * folder reads as holding no story.
 */
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { basename, dirname, join, relative } from "node:path";
import { z } from "zod";

import { AGENT_DECISIONS_FILE, EPICS_READY_DIR, EPICS_REFINING_DIR, epicFile, REJECTED_DIR, STORY_DIRS, storyDir, storyFile, storyStateFile } from "./plan-paths.ts";
import { epicStanding, refillDue, refillId, type Standing } from "./backlog-standing.ts";
import type { MainCheckout } from "./checkouts.ts";
import { PLAN_ID } from "./run-queue-state.ts";

export type StoryStatus = "todo" | "planned" | "running" | "finishing" | "done";
export const STORY_STATUSES: readonly StoryStatus[] = ["todo", "planned", "running", "finishing", "done"];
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
  /** `true` has the runner reload on its new code after this story merges; left out otherwise. */
  reload?: boolean;
  /** `true` marks the story safe to run in a cloud session (`queues.md#a-story-in-the-cloud`); left out, the cloud launch refuses it. */
  cloud?: boolean;
  /**
   * `true` marks a story whose change reaches across much of the repo (`backlog.md#stories`): the runner starts it only
   * with `parallel` at 1 and no other story under way, and starts no other story beside it; left out otherwise.
   */
  global?: boolean;
  /** `true` has the runner skip the story's retro and optimize, whatever the retro gate says (`backlog.md#stories`); left out otherwise. */
  skipRetro?: boolean;
  /**
   * `true` while the story waits on decisions the runner wrote into its body when it parked it (`queues.md#a-parked-story`):
   * the runner sets it, and whoever settles the last decision deletes it; left out otherwise.
   */
  parked?: boolean;
  /** The kind of story, a row of a standing epic's `## Kinds` table, or `refill` (`backlog.md#standing-epics`). */
  kind?: string | undefined;
  /** A refill story's standing epic, its file name (e.g. `optimization.md`); left out on every other story. */
  standing?: string;
  /** Whether the story may run unattended (`auto`) or waits for the user's review first. */
  audit?: StoryAudit;
  /** The optimization ledger's cause key the story acts on. */
  opportunity?: string | undefined;
  [extra: string]: unknown;
};

/** A story: its id (the file name without `.md`), its frontmatter and its body. */
export type Story = StoryFront & { id: string; body: string };

// ---------------------------------------------------------------------------
// The state file

/** One phase's cost: its units, the window it used, and the conductor's model (missing on older entries). */
export const phaseCostSchema = z.strictObject({
  phase: z.string(),
  units: z.number(),
  delta: z.number(),
  model: z.string().optional(),
});

/** One step's usage of the 7-day window and its dollar cost (`StepCost`, `run-queue-state.ts`). */
export const stepCostSchema = z.strictObject({
  step: z.string(),
  points: z.number().nullable(),
  usd: z.number().optional(),
  shared: z.literal(true).optional(),
  exit: z.number().optional(),
  /** Set on a `retro` entry the retro gate (`retro-gate.ts`) skipped: why, as `small story, no incident` or `skipRetro`. */
  skipped: z.string().optional(),
  /** A phase step's conductor model (`setSpentModel`, `run-queue-life.ts`). */
  model: z.string().optional(),
});

/**
 * Why the runner stopped on a story; cleared when the story goes on. `parked`: a blocking decision, which the runner
 * passes over to run the other stories until the decision is settled.
 */
export const stopSchema = z.strictObject({ reason: z.string(), at: z.string(), parked: z.boolean().optional() });

/** A refill story's outcome: when it ended (an ISO date), the stories it wrote, and how many of those it labelled `auto`. */
export const refillSchema = z.strictObject({ at: z.string(), written: z.number(), auto: z.number() });

/** Why a story waits for another: the hold a plan's footprint or its planner's `overlaps` makes, and the drift a phase finds. */
export const HOLD_WHYS = ["footprint", "overlaps", "drift"] as const;

/**
 * The story waits for story `by` to merge: its plan's footprint overlaps `by`'s on `paths` (`footprint`), or its
 * planner reported `overlaps` with those paths (`overlaps`), or the two branches' changes came to share `paths` after a
 * phase (`drift`), among `whys`; `at` is when it was held (an ISO date).
 */
export const heldSchema = <const W extends readonly [string, ...string[]]>(whys: W) => z.strictObject({ by: z.string(), paths: z.array(z.string()), why: z.enum(whys), at: z.string() });

/**
 * The last step of a merge that ended, in their order, so a resumed merge goes on from the step after it: a rebase onto
 * main whose verify is still owed (`unverified`: a resumed merge runs that verify first, with no rebase), the rebase
 * onto main with its verify done or not needed (`rebased`), the merge commit, the fold of the run state, and the
 * removal of the worktree and the branch. A rebase that main moved past again goes back from `rebased` to
 * `unverified` when its verify is owed.
 */
export const MERGE_STEPS = ["unverified", "rebased", "merged", "folded", "cleaned"] as const;

/**
 * A story's execution state, `<id>.state.json`, every field optional: what any status may hold. `lifeSchema`
 * (`run-queue-life.ts`) says which status holds which.
 */
export const stateFileSchema = z.strictObject({
  /** Phase names as the plan gives them, set when the plan passes the plan check. */
  phases: z.array(z.string()).optional(),
  /** The next phase to run, and whether it was started before (`--rest`). */
  phase: z.string().optional(),
  rest: z.boolean().optional(),
  /** Set when the plan was trimmed once to fit the window, so a second miss stops instead. */
  trimmed: z.boolean().optional(),
  /** Set when the planner called the story small and its plan is one phase with no carryover: it runs with no plan budget check. */
  small: z.boolean().optional(),
  costs: z.array(phaseCostSchema).optional(),
  /**
   * The phases this story has finished, by the names the plan gives them, so a phase the conductor did not fold away
   * is never run again: each phase whose report said `DONE`, and a phase the plan no longer lists once the runner
   * moves past it.
   */
  finished: z.array(z.string()).optional(),
  merge: z.enum(MERGE_STEPS).optional(),
  /** Every step's usage, in the order the steps ran. */
  spent: z.array(stepCostSchema).optional(),
  /** Every claude session the story started. */
  sessions: z.array(z.string()).optional(),
  stop: stopSchema.optional(),
  /** How many stops the runner recorded for the story, a cleared one too: a stop is an incident the retro gate reads. */
  stops: z.number().optional(),
  /** The id of the carryover story the planner handed back, when it handed one back. */
  carryover: z.string().optional(),
  refill: refillSchema.optional(),
  held: heldSchema(HOLD_WHYS).optional(),
  /**
   * When the runner first took the story up (an ISO time, unique among the stories under way): the order of the
   * stories under way, kept across a reload and `--resume`, so a hold points to a story taken up earlier.
   */
  takenUp: z.string().optional(),
  /** The story's own runner log lines from a cloud run, the last 200, so the landing can show them. */
  cloudLog: z.array(z.string()).optional(),
});

/** A story's execution state, `<id>.state.json`, as `stateFileSchema` reads and writes it. */
export type StoryState = z.infer<typeof stateFileSchema>;

/**
 * An epic a story names, or a standing epic: its folder (`null` when no epic folder has it), its **Priority:**, its
 * **Depends on:** names, and its **Standing:** line (null for an epic that is not standing, or not in `ready/`).
 */
export type EpicInfo = { name: string; folder: "ready" | "refining" | null; priority: number | null; dependsOn: string[]; standing: Standing | null };

export type Backlog = {
  root: string;
  stories: Story[];
  /** Each epic a story names, and each standing epic, by file name with `.md`. */
  epics: Map<string, EpicInfo>;
  /** Story files that did not parse, as `validate` messages. */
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
  const status = raw.status;
  if (!STORY_STATUSES.includes(status as StoryStatus)) fail(`status \`${String(status)}\` is not one of ${STORY_STATUSES.join(", ")}`);
  if (raw.epic !== null && (typeof raw.epic !== "string" || !raw.epic.trim())) fail("`epic` must be an epic's file name or null");
  if (raw.priority !== null && !(typeof raw.priority === "number" && Number.isFinite(raw.priority))) fail("`priority` must be a number or null");
  for (const key of ["after", "related"] as const) if (raw[key] !== undefined && !isStringArray(raw[key])) fail(`\`${key}\` must be a list of story ids`);
  if (raw.supersedes !== undefined && !isStringArray(raw.supersedes)) fail("`supersedes` must be a list of story ids");
  if (raw.from !== undefined && raw.from !== null && typeof raw.from !== "string") fail("`from` must be a story id or null");
  if (raw.size !== undefined && raw.size !== null && !(typeof raw.size === "number" && raw.size >= 0)) fail("`size` must be a number of phases or null");
  if (raw.defer_until !== undefined && raw.defer_until !== null && !(typeof raw.defer_until === "string" && ISO_DATE.test(raw.defer_until))) fail("`defer_until` must be an ISO date or null");
  if (raw.reload !== undefined && typeof raw.reload !== "boolean") fail("`reload` must be true or false, or left out");
  if (raw.cloud !== undefined && typeof raw.cloud !== "boolean") fail("`cloud` must be true or false, or left out");
  if (raw.global !== undefined && typeof raw.global !== "boolean") fail("`global` must be true or false, or left out");
  if (raw.skipRetro !== undefined && typeof raw.skipRetro !== "boolean") fail("`skipRetro` must be true or false, or left out");
  if (raw.parked !== undefined && raw.parked !== true) fail("`parked` must be true, or left out");
  if (raw.kind !== undefined && !(typeof raw.kind === "string" && raw.kind.trim())) fail("`kind` must be a kind's name, or left out");
  if (raw.standing !== undefined && !(typeof raw.standing === "string" && raw.standing.endsWith(".md"))) fail("standing must be an epic file name");
  if (raw.audit !== undefined && !STORY_AUDITS.includes(raw.audit as StoryAudit)) fail(`\`audit\` must be one of ${STORY_AUDITS.join(", ")}, or left out`);
  if (raw.opportunity !== undefined && !(typeof raw.opportunity === "string" && CAUSE_KEY.test(raw.opportunity))) fail("`opportunity` must be a ledger cause key, or left out");
  return {
    ...raw,
    status: status as StoryStatus,
    epic: raw.epic as string | null,
    priority: raw.priority as number | null,
    after: (raw.after as string[] | undefined) ?? [],
    related: (raw.related as string[] | undefined) ?? [],
    size: (raw.size as number | null | undefined) ?? null,
    defer_until: (raw.defer_until as string | null | undefined) ?? null,
  };
}

/** The model's keys in the order a story file writes them; the optional ones only when set. */
const FRONT_KEYS = ["status", "epic", "priority", "after", "related", "supersedes", "from", "size", "defer_until", "reload", "cloud", "global", "skipRetro", "parked", "kind", "standing", "audit", "opportunity"] as const;
const OPTIONAL_KEYS: readonly string[] = ["supersedes", "from", "reload", "cloud", "global", "skipRetro", "parked", "kind", "standing", "audit", "opportunity"];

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

/**
 * Writes a story file in the canonical shape, in the folder its status belongs in (`storyDir`), moving an existing
 * file and its state file there first; returns the paths they left, or none.
 */
export function writeStory(root: string, story: Story): string[] {
  const left = rehome(root, story.id, story.status);
  writeFileSync(join(root, storyDir(story.status), `${story.id}.md`), storyText(story));
  return left;
}

/**
 * Moves story `id`'s file and state file, where they exist, into the folder `status` belongs in, creating it; returns
 * the paths they left. A story with no file yet only gets its folder.
 */
function rehome(root: string, id: string, status: StoryStatus): string[] {
  const home = join(root, storyDir(status));
  mkdirSync(home, { recursive: true });
  const file = storyFile(root, id);
  if (dirname(file) === home) return [];
  const left: string[] = [];
  for (const from of [file, storyStateFile(root, id)]) {
    if (!existsSync(from)) continue;
    renameSync(from, join(home, basename(from)));
    left.push(from);
  }
  return left;
}

/**
 * Sets story `id`'s status, rewriting only the `status` value in its file. When the status crosses `done`, the story
 * file and its state file move to the folder that status belongs in (`storyDir`); returns the paths they left, for
 * the caller's commit, or none.
 */
export function setStoryStatus(root: MainCheckout, id: string, status: StoryStatus): string[] {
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
  return rehome(root, id, status);
}

/** A priority as a file writes it: a plain decimal (`2`, `1.5`, `-1`), the only shape an epic's **Priority:** line reads. */
const PRIORITY_TEXT = /^-?\d+(?:\.\d+)?$/;

/** The problem with `priority` as a value to write, or null when it is null or a plain decimal number. */
export function priorityProblem(priority: unknown): string | null {
  if (priority === null) return null;
  return typeof priority === "number" && Number.isFinite(priority) && PRIORITY_TEXT.test(String(priority)) ? null : "priority must be a plain decimal number, such as 2 or 1.5, or null";
}

/**
 * Sets story `id`'s priority (a number or null), rewriting only the `priority` value in its file; returns the
 * priority it had. Throws an Error naming the problem for a bad value or a file with no single `priority` key.
 */
export function setStoryPriority(root: string, id: string, priority: number | null): number | null {
  const problem = priorityProblem(priority);
  if (problem) throw new Error(`story \`${id}\`: ${problem}`);
  const file = storyFile(root, id);
  const text = readFileSync(file, "utf8");
  const was = storyFromText(id, text).priority;
  const end = text.indexOf("\n---", 3);
  const head = text.slice(0, end);
  const field = /("priority"\s*:\s*)(?:null|-?[\d.eE+-]+)/g;
  const count = head.match(field)?.length ?? 0;
  if (count !== 1) throw new Error(`story \`${id}\`: frontmatter has ${count} \`priority\` keys, not one`);
  const next = head.replace(field, `$1${priority === null ? "null" : String(priority)}`) + text.slice(end);
  storyFromText(id, next);
  writeFileSync(file, next);
  return was;
}

/**
 * Sets story `id`'s `skipRetro` (`"skipRetro": true` when `on`, the key dropped when not), rewriting its file in the
 * canonical shape (`storyText`); returns whether it was set. Throws an Error naming the story for a file that does not check.
 */
export function setStorySkipRetro(root: string, id: string, on: boolean): boolean {
  const story = readStory(root, id);
  const was = story.skipRetro === true;
  const next: Story = { ...story };
  if (on) next.skipRetro = true;
  else delete next.skipRetro;
  writeFileSync(storyFile(root, id), storyText(next));
  return was;
}

function storyFromText(id: string, text: string): Story {
  const { front, body } = parseStoryText(text);
  return { ...storyFront(front), id, body };
}

/** Story `id`'s state `value` checked against `stateFileSchema`: the parsed state, or an Error naming the file (relative to `root`) and zod's issues as `path: message`. */
function checkedState(root: string, id: string, value: unknown): StoryState {
  const parsed = stateFileSchema.safeParse(value);
  if (parsed.success) return parsed.data;
  const issues = parsed.error.issues.map((i) => `${i.path.map(String).join(".") || "(root)"}: ${i.message}`);
  throw new Error(`${relative(root, storyStateFile(root, id))}: ${issues.join("; ")}`);
}

/** Story `id`'s execution state; `{}` when it has no state file yet. A file that is not JSON or that `stateFileSchema` refuses throws, naming it. */
export function readStoryState(root: string, id: string): StoryState {
  const file = storyStateFile(root, id);
  if (!existsSync(file)) return {};
  let data: unknown;
  try {
    data = JSON.parse(readFileSync(file, "utf8"));
  } catch (e) {
    throw new Error(`${relative(root, file)}: not JSON: ${(e as Error).message}`);
  }
  return checkedState(root, id, data);
}

/** Writes story `id`'s execution state, which `stateFileSchema` must accept, so the runner never writes a file it would refuse to read. */
export function writeStoryState(root: MainCheckout, id: string, state: StoryState): void {
  checkedState(root, id, state);
  const file = storyStateFile(root, id);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, `${JSON.stringify(state, null, 2)}\n`);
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

/**
 * Sets epic `epic`'s priority, returning the one it had. A number replaces the number on its **Priority:** line, keeping
 * any words after it, or adds the line after the **Status:** paragraph (after the title when there is none); null
 * removes the line. Throws an Error for a bad value or an epic with no file.
 */
export function setEpicPriority(root: string, epic: string, priority: number | null): number | null {
  const problem = priorityProblem(priority);
  if (problem) throw new Error(`epic \`${epic}\`: ${problem}`);
  const file = epicFile(root, epic);
  if (file === null) throw new Error(`epic \`${epic}\`: no file in the epic folders`);
  const text = readFileSync(file, "utf8");
  const was = epicPriority(root, epic);
  const lines = text.split("\n");
  const at = lines.findIndex((l) => l.startsWith("**Priority:**"));
  if (priority === null) {
    // The line goes with the blank line after it, so the paragraphs around it keep one blank line between them.
    if (at >= 0) lines.splice(at, lines[at + 1]?.trim() === "" ? 2 : 1);
  } else if (at >= 0) {
    const tail = lines[at]!.slice("**Priority:**".length).replace(/^\s*(?:-?\d+(?:\.\d+)?\b)?/, "");
    lines[at] = `**Priority:** ${priority}${tail && !/^\s/.test(tail) ? " " : ""}${tail}`;
  } else {
    const status = lines.findIndex((l) => l.startsWith("**Status:**"));
    let end = status >= 0 ? status : lines.findIndex((l) => l.startsWith("# "));
    while (end >= 0 && end + 1 < lines.length && lines[end + 1]!.trim() !== "") end++;
    if (end < 0) lines.unshift(`**Priority:** ${priority}`, "");
    else lines.splice(end + 1, 0, "", `**Priority:** ${priority}`);
  }
  writeFileSync(file, lines.join("\n"));
  return was;
}

/** Whether epic `epic` has landed: deleted, so no epic folder and not `rejected/` holds a file of that name. */
export function landed(root: string, epic: string): boolean {
  return epicFile(root, epic) === null && !existsSync(join(root, REJECTED_DIR, md(epic)));
}

/**
 * Whether epic `epic` is finished (`docs/meta/procedures/backlog.md`, *Finished epics*): false while a story naming it
 * is not done, apart from story `doneNow` (the one being merged), while no story names it, while its file is not in
 * `ready/`, and for a standing epic. A finished epic is closed (`closeFinishedEpic`), whatever its Status line holds.
 */
export function finishedEpic(backlog: Backlog, epic: string, doneNow?: string): boolean {
  const name = md(epic);
  const stories = backlog.stories.filter((s) => s.epic !== null && md(s.epic) === name);
  if (stories.length === 0 || stories.some((s) => s.status !== "done" && s.id !== doneNow)) return false;
  const info = backlog.epics.get(name) ?? epicInfo(backlog.root, name);
  return info.folder === "ready" && !info.standing;
}

const AGENT_DECISIONS_HEADER = [
  "# Agent decisions to review",
  "",
  "Each finished epic's *Decided by agent* entries, and each lone story's plan's, moved here when the epic was deleted or the plan removed, so a review never holds up a **Depends on:** line ([agent decisions](../meta/procedures/backlog.md#agent-decisions)). Review a section, then delete it; revert a decision by its commit.",
  "",
].join("\n");

/**
 * Appends `entries` (*Decided by agent* text) to the audit log (`AGENT_DECISIONS_FILE`) under a heading naming `from`
 * and `date`, creating the log when it is missing; returns the log's path from `root`.
 */
export function logAgentDecisions(root: string, from: string, date: string, entries: string): string {
  const path = join(root, AGENT_DECISIONS_FILE);
  mkdirSync(dirname(path), { recursive: true });
  const text = existsSync(path) ? readFileSync(path, "utf8") : AGENT_DECISIONS_HEADER;
  writeFileSync(path, `${text.trimEnd()}\n\n## ${from}, ${date}\n\n${entries.trim()}\n`);
  return AGENT_DECISIONS_FILE;
}

/** The headings of the audit log's sections, each one source still to review; empty when there is no log. */
export function agentDecisionSections(root: string): string[] {
  const path = join(root, AGENT_DECISIONS_FILE);
  if (!existsSync(path)) return [];
  return readFileSync(path, "utf8").split("\n").filter((l) => l.startsWith("## ")).map((l) => l.slice(3).trim());
}

/**
 * Closes epic `epic` (`backlog.md#finished-epics`): moves the *Decided by agent* part of its **Status:** paragraph,
 * if it has one, to the audit log (`logAgentDecisions`), then deletes its file. Returns the changed paths from `root`
 * and whether entries moved; nothing when the epic has no file.
 */
export function closeFinishedEpic(root: string, epic: string, date: string): { files: string[]; moved: boolean } {
  const file = epicFile(root, epic);
  if (file === null) return { files: [], moved: false };
  const entries = decidedByAgentText(readFileSync(file, "utf8"));
  const files = entries === null ? [] : [logAgentDecisions(root, `epic \`${basename(file)}\``, date, entries)];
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

/** The backlog of the checkout at `root`: every story, each epic a story names, and each standing epic. Never throws on content. */
export function loadBacklog(root: string): Backlog {
  const backlog: Backlog = { root, stories: [], epics: new Map(), problems: [], unparsed: [], today: today() };
  const seen = new Map<string, string>();
  for (const folder of STORY_DIRS) {
    const dir = join(root, folder);
    const files = existsSync(dir) ? readdirSync(dir).filter((f) => f.endsWith(".md")).sort() : [];
    for (const file of files) {
      const id = file.slice(0, -3);
      const twin = seen.get(id);
      if (twin !== undefined) {
        backlog.problems.push(`story \`${id}\`: a file in both \`${twin}/\` and \`${folder}/\``);
        continue;
      }
      seen.set(id, folder);
      try {
        const story = storyFromText(id, readFileSync(join(dir, file), "utf8"));
        backlog.stories.push(story);
        if (folder !== storyDir(story.status)) backlog.problems.push(`story \`${id}\`: status \`${story.status}\` belongs in \`${storyDir(story.status)}/\`, not \`${folder}/\` (move it and its state file with \`git mv\`)`);
      } catch (e) {
        backlog.problems.push(`story \`${id}\`: ${(e as Error).message}`);
        backlog.unparsed.push(id);
      }
    }
  }
  // One order by file name across both folders, as a single folder's listing gives (`alpha-rest.md` before `alpha.md`).
  const name = (s: Story): string => `${s.id}.md`;
  backlog.stories.sort((a, b) => (name(a) < name(b) ? -1 : name(a) > name(b) ? 1 : 0));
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

/** The blocks that are only a missing priority, the story's own or its epic's. */
export const NO_PRIORITY = "no priority";
export const EPIC_NO_PRIORITY = "epic has no priority";
export const PRIORITY_BLOCKS: readonly string[] = [NO_PRIORITY, EPIC_NO_PRIORITY];

/**
 * `readiness` with the priority blocks set aside: what a cloud launch asks, and the cloud run's planning, since a
 * priority orders the runner's picks and a launch by hand picks its own story.
 */
export function cloudReadiness(backlog: Backlog, story: Story): Readiness {
  const r = readiness(backlog, story);
  if (r.ready) return r;
  const blocks = r.blocks.filter((b) => !PRIORITY_BLOCKS.includes(b));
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

/** The block a story's `parked` flag gives in `readiness` and the runner's logs. */
export const PARKED_BLOCK = "parked: settle its Open decisions, then delete `parked` from its frontmatter";

/**
 * Whether the story file at `root` still has `parked` set, read fresh from disk: false when the file is missing. The
 * runner reads it on `main` for a story a phase's `BLOCKED` parked; once the user deletes the flag, the runner takes
 * the story up again (`queues.md#a-parked-story`).
 */
export function storyParked(root: string, id: string): boolean {
  const file = storyFile(root, id);
  return existsSync(file) && storyFromText(id, readFileSync(file, "utf8")).parked === true;
}

/**
 * Whether `story` is ready (`docs/meta/procedures/backlog.md#ready-and-next`), or each block as a reason in the shape of the
 * `next --explain` log, without its `blocked` lead (`after grammar-tables-numbers (todo)`, `epic in refining/`).
 */
export function readiness(backlog: Backlog, story: Story): Readiness {
  const blocks: string[] = [];
  const byId = new Map(backlog.stories.map((s) => [s.id, s]));
  if (story.status !== "todo") blocks.push(`status ${story.status}`);
  if (story.priority === null) blocks.push(NO_PRIORITY);
  for (const id of story.after) {
    const other = byId.get(id);
    if (!other) blocks.push(`after ${id} (no such story)`);
    else if (other.status !== "done") blocks.push(`after ${id} (${other.status})`);
  }
  if (story.defer_until && backlog.today < story.defer_until) blocks.push(`deferred until ${story.defer_until}`);
  if (story.parked) blocks.push(PARKED_BLOCK);
  if (story.epic !== null) {
    const epic = backlog.epics.get(md(story.epic)) ?? epicInfo(backlog.root, story.epic);
    if (epic.folder === null) blocks.push(`epic ${epic.name} not found`);
    else {
      if (epic.folder === "refining") blocks.push(`epic in ${EPICS_REFINING_DIR.split("/").pop()}/`);
      if (epic.priority === null) blocks.push(EPIC_NO_PRIORITY);
      for (const dep of epic.dependsOn) if (!landed(backlog.root, dep)) blocks.push(`epic depends on ${dep} (not landed)`);
    }
  } else {
    if (!hasDesignAuthority(story.body)) blocks.push("no **Design authority:** line");
    if (hasOpenDecision(story.body)) blocks.push("user decision open");
  }
  return blocks.length ? { ready: false, blocks } : { ready: true };
}

/**
 * The stop the status views show for `story`: its state's stop, or null for a story parked before planning whose
 * readiness now holds, since `next` takes it again with no `--resume` (docs/meta/procedures/queues.md#a-parked-story),
 * and for one parked mid-run whose `parked` flag is gone, since the runner's next pick takes it up: the views then show
 * it as going on at its phase. One parked mid-run keeps its stop while the flag stays.
 */
export function shownStop(backlog: Backlog, story: Story, state: StoryState): StoryState["stop"] | null {
  if (!state.stop) return null;
  if (state.stop.parked && story.status === "todo" && readiness(backlog, story).ready) return null;
  if (state.stop.parked && story.status !== "todo" && !story.parked) return null;
  return state.stop;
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

/**
 * What `next` is told beyond the backlog: `exclude` gives the reason a story may not run now (as when another slot's
 * story holds it), or null; a non-null `refill` is the reason no refill may be chosen now (`a story is under way`).
 */
export type NextOptions = { exclude?: (s: Story) => string | null; refill?: string | null };

function storyReport(backlog: Backlog, story: Story, exclude?: (s: Story) => string | null): StoryReport {
  const r = readiness(backlog, story);
  const blocks = r.ready ? [] : [...r.blocks];
  const held = exclude?.(story) ?? null;
  if (held !== null) blocks.push(held);
  return { id: story.id, priority: story.priority, status: story.status, blocks, unblocks: unblocks(backlog, story.id).length };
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
 * so (`backlog.md#refill`), and is passed over with the reason when not. A story `options.exclude` gives a reason for is
 * not ready, the reason one of its blocks; a non-null `options.refill` passes a due refill over with that reason. Writes
 * nothing.
 */
export function next(backlog: Backlog, options: NextOptions = {}): NextResult {
  const { exclude, refill } = options;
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
  const report = (i: Item): ItemReport => ({ kind: i.kind, name: i.name, priority: i.priority, stories: [...i.stories].sort(order).map((s) => storyReport(backlog, s, exclude)) });
  const result: NextResult = { story: null, refill: null, item: null, passedOver: [], noPriority: [] };
  for (const item of items) {
    const standing = item.kind === "epic" ? (backlog.epics.get(item.name)?.standing ?? null) : null;
    if (item.priority === null) {
      result.noPriority.push({ ...report(item), ...(standing ? { standing: { awaiting: 0 } } : {}) });
      continue;
    }
    if (result.story || result.refill) continue;
    const ready = item.stories.filter((s) => readiness(backlog, s).ready && (exclude?.(s) ?? null) === null).sort(order);
    if (ready.length) {
      result.story = ready[0]!;
      result.item = report(item);
    } else if (!standing) result.passedOver.push(report(item));
    else {
      const due = refillDue(backlog, item.name, standing);
      if (due.due && refill != null) result.passedOver.push({ ...report(item), standing: { awaiting: due.awaiting, reason: refill } });
      else if (due.due) {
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
  out.push(...refillChecks(backlog));
  out.push(...afterCycles(backlog));
  return out;
}

/**
 * The refill rules on each story that is not done: a refill story has no epic and names a standing epic in `ready/`, no
 * other story has `standing`, and a standing epic has at most one refill story (`backlog.md#refill`).
 */
function refillChecks(backlog: Backlog): string[] {
  const out: string[] = [];
  const open = backlog.stories.filter((s) => s.status !== "done");
  for (const s of open) {
    if (s.kind !== "refill") {
      if (s.standing !== undefined) out.push(`story \`${s.id}\`: only a refill story has standing`);
      continue;
    }
    if (s.epic !== null) out.push(`story \`${s.id}\`: a refill story has no epic`);
    if (s.standing === undefined) out.push(`story \`${s.id}\`: a refill story names its standing epic`);
    else if (!epicInfo(backlog.root, s.standing).standing) out.push(`story \`${s.id}\`: standing names no standing epic in ready/`);
  }
  const refills = open.filter((s) => s.kind === "refill" && s.standing !== undefined);
  for (const epic of [...new Set(refills.map((s) => s.standing!))]) {
    const ids = refills.filter((s) => s.standing === epic).map((s) => s.id);
    if (ids.length > 1) out.push(`story \`${ids[0]}\`: standing epic \`${epic}\` has more than one refill story not done: ${ids.map((id) => `\`${id}\``).join(", ")}`);
  }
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
