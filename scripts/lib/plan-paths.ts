/**
 * The one module that names where ideas, epics, stories, plans and run state live
 * (`workflow-terminology.md`, P1). Every tool that builds or tests such a path reads it from here,
 * so moving the folders is a change to the constants below and nothing else.
 *
 * The backlog lives under `docs/backlog/`: ideas, rejected files, epics in `epics/` (each one's **Status:** keyword,
 * not its folder, says whether a user decision is open), stories in `stories/` until they are done, then in `done/`.
 * Only this module names an epic folder (`epic-folders.test.ts`); other code asks `epicFile`, `epicFiles` or `newEpicFile`.
 * Plans live under `docs/plans/` (`ready/`, then `active/` once a
 * phase starts), with run state in `docs/plans/run-state/<plan>/`. Both roots are editor-note and no-link folders.
 *
 * Folder constants are repo-relative, with forward slashes and no trailing slash; the `*_ROOTS`
 * prefixes end in `/`. Helpers that return a file take the checkout's root (a run or unit
 * worktree is a checkout of its own) and return an absolute path.
 */
import { existsSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";

/** Ideas, including `ideas/optimization/`. */
export const IDEAS_DIR = "docs/backlog/ideas";
/** Rejected ideas and epics. */
export const REJECTED_DIR = "docs/backlog/rejected";
/** An older run's plan that no phase had started; phase owners write only handoffs, in the active folder. */
export const PLANS_READY_DIR = "docs/plans/ready";
/** A plan with a phase under way or stopped partway. */
export const PLANS_ACTIVE_DIR = "docs/plans/active";
/** Plan folders, in the order `planFile` tries them. */
export const PLAN_DIRS = [PLANS_ACTIVE_DIR, PLANS_READY_DIR] as const;
/** Run state: one folder per plan, `<RUN_STATE_DIR>/<plan>/`. */
export const RUN_STATE_DIR = "docs/plans/run-state";

/** The folder that holds the backlog: ideas, epics, rejected files and stories. */
export const BACKLOG_ROOT = "docs/backlog/";
/** Every epic, `<EPICS_DIR>/<name>.md`, ready or refining by its **Status:** keyword (`epic-status.ts`). */
export const EPICS_DIR = "docs/backlog/epics";
/** The old folder of an epic with a user decision open: read until Part 5, written by nothing. */
export const EPICS_REFINING_DIR = "docs/backlog/epics/refining";
/** The old folder of an epic with no user decision open: read until Part 5, written by nothing. */
export const EPICS_READY_DIR = "docs/backlog/epics/ready";
/** The old epic folders, which the store's upgrade to version 5 empties (`backlog-epic-move.ts`). */
export const OLD_EPIC_DIRS = [EPICS_READY_DIR, EPICS_REFINING_DIR] as const;
/** Epic folders, in the order `epicFile` tries them: the one folder, then the old ones, so a run branch cut before the move still finds its epic. */
export const EPIC_DIRS = [EPICS_DIR, ...OLD_EPIC_DIRS] as const;
/** Stories not done, `<STORIES_DIR>/<id>.md`. */
export const STORIES_DIR = "docs/backlog/stories";
/** Done stories: a story's file moves here when its status becomes `done`. */
export const DONE_STORIES_DIR = "docs/backlog/done";
/** Story folders, in the order `storyFile` tries them. */
export const STORY_DIRS = [STORIES_DIR, DONE_STORIES_DIR] as const;
/**
 * The audit log of agent decisions (`backlog.md#agent-decisions`): each finished epic's, or each lone story's plan's,
 * *Decided by agent* entries, moved here so they never hold up a **Depends on:** line.
 */
export const AGENT_DECISIONS_FILE = "docs/backlog/agent-decisions.md";

/** The folder that holds plans and their run state. */
export const PLANS_ROOT = "docs/plans/";
/** Folders whose files move between subfolders: named by backtick filename, never linked. */
export const NO_LINK_ROOTS = [BACKLOG_ROOT, PLANS_ROOT] as const;
/** Editor notes: no build job reads them, and grammar pages never name them. */
export const EDITOR_NOTE_ROOTS = ["docs/meta/", BACKLOG_ROOT, PLANS_ROOT] as const;

const md = (name: string): string => (name.endsWith(".md") ? name : `${name}.md`);
const slash = (rel: string): string => rel.replace(/\\/g, "/").replace(/^\.\//, "");

/** The plan `name` (with or without `.md`) in the checkout at `root`: active first, then ready; null when neither has it. */
export function planFile(root: string, name: string): string | null {
  for (const dir of PLAN_DIRS) {
    const file = join(root, dir, md(name));
    if (existsSync(file)) return file;
  }
  return null;
}

/** Where a new plan `name` is written: the ready plans folder. */
export function newPlanFile(root: string, name: string): string {
  return join(root, PLANS_READY_DIR, md(name));
}

/** Where epic `name` (with or without `.md`) may be in the checkout at `root`, in the order `epicFile` tries them: absolute, or from the root when `root` is `""`. */
export function epicPaths(root: string, name: string): string[] {
  return EPIC_DIRS.map((dir) => join(root, dir, md(name)));
}

/** The epic `name` (with or without `.md`) in the checkout at `root`: the first of `epicPaths` that exists; null when none does. */
export function epicFile(root: string, name: string): string | null {
  return epicPaths(root, name).find((file) => existsSync(file)) ?? null;
}

/** Where a new epic `name` (with or without `.md`) is written: the one epic folder. */
export function newEpicFile(root: string, name: string): string {
  return join(root, EPICS_DIR, md(name));
}

/** Every epic file in the checkout at `root`, sorted by name (with `.md`): the file `epicFile` finds for each, as a path from `root`. */
export function epicFiles(root: string): { name: string; rel: string }[] {
  const found = new Map<string, string>();
  for (const dir of EPIC_DIRS) {
    const abs = join(root, dir);
    if (!existsSync(abs)) continue;
    for (const entry of readdirSync(abs, { withFileTypes: true })) {
      if (entry.isFile() && entry.name.endsWith(".md") && !found.has(entry.name)) found.set(entry.name, `${dir}/${entry.name}`);
    }
  }
  return [...found].sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)).map(([name, rel]) => ({ name, rel }));
}

/** The folder a story's file is in: `done/` for a done story, else `stories/`. */
export function storyDir(done: boolean): string {
  return done ? DONE_STORIES_DIR : STORIES_DIR;
}

/** The story file of `id`: open first, then done; where a new story is written when neither has it. */
export function storyFile(root: string, id: string): string {
  for (const dir of STORY_DIRS) {
    const file = join(root, dir, `${id}.md`);
    if (existsSync(file)) return file;
  }
  return join(root, STORIES_DIR, `${id}.md`);
}

/** Where story `id`'s `<id>.state.json` is, beside its story file, in a checkout whose files still hold the stories' state: what the migration and its readers look for. */
export function storyStateFile(root: string, id: string): string {
  return join(dirname(storyFile(root, id)), `${id}.state.json`);
}

/** The run-state folder of plan `name` (without `.md`). */
export function runStateDir(root: string, name: string): string {
  return join(root, RUN_STATE_DIR, name.replace(/\.md$/, ""));
}

/** Story `id`'s record file on its run branch: the store a cloud session reads and writes, as one JSON dump. */
export function runRecordFile(root: string, id: string): string {
  return join(runStateDir(root, id), "record.json");
}

/** Story `id`'s log file on its run branch: the last lines of its cloud session's runner log. */
export function runLogFile(root: string, id: string): string {
  return join(runStateDir(root, id), "cloud.log");
}

/** Whether repo-relative `rel` is an editor note: under `docs/meta/`, `docs/backlog/` or `docs/plans/`. */
export function isEditorNote(rel: string): boolean {
  const path = slash(rel);
  return EDITOR_NOTE_ROOTS.some((root) => path.startsWith(root) || path === root.slice(0, -1));
}

/** Whether repo-relative `rel` is under a folder no page may link into (`docs/backlog/`, `docs/plans/`). */
export function isNoLinkPath(rel: string): boolean {
  const path = slash(rel);
  return NO_LINK_ROOTS.some((root) => path.startsWith(root) || path === root.slice(0, -1));
}
