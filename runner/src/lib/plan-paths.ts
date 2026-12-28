/**
 * The one module that names where ideas, epics, stories, plans and run state live
 * (`workflow-terminology.md`, P1). Every tool that builds or tests such a path reads it from here,
 * and it takes the three folders from the project's settings (`folders`), so moving one is a change there and nothing else.
 *
 * The backlog lives in one folder (`docs/backlog/` here): ideas, rejected files, epics in `epics/` (each one's **Status:** keyword,
 * not its folder, says whether a user decision is open), stories in `stories/` until they are done, then in `done/`.
 * Only this module names an epic folder (`epic-folders.test.ts`); other code asks `findEpic`, `epicFiles` or `epicPath`.
 * Handoffs live in `active/` of the plans' folder, with run state in `<RUN_STATE_DIR>/<id>/`. Both roots are editor-note
 * and no-link folders. It also holds the parse-once names the runner passes around (`StoryId`, `EpicFile`, `RunBranch`,
 * `PhaseName`), each made by its one constructor below.
 *
 * Folder constants are repo-relative, with forward slashes and no trailing slash; the `*_ROOTS`
 * prefixes end in `/`. Helpers that return a file take the checkout's root as a `Checkout` (checkouts.ts; a run or unit
 * worktree is a checkout of its own) and return an absolute path.
 */
import { existsSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { RUNNER_DIR } from "./checkout-root.ts";
import type { Checkout } from "./checkouts.js";
import { PROJECT } from "./this-project.ts";

const { backlog: BACKLOG, plans: PLANS, runState, notes: NOTES } = PROJECT.folders;

/** Ideas, including `ideas/optimization/` and `ideas/agent-created/`. */
export const IDEAS_DIR = `${BACKLOG}/ideas`;
/** Rejected ideas and epics. */
export const REJECTED_DIR = `${BACKLOG}/rejected`;
/** An older run's plan that no phase had started: read only at past commits (`planAt`), since phase owners write only handoffs. */
export const PLANS_READY_DIR = `${PLANS}/ready`;
/** A plan with a phase under way or stopped partway. */
export const PLANS_ACTIVE_DIR = `${PLANS}/active`;
/** Plan folders at a past commit, in the order `planAt` (`old-plans.ts`) tries them; `planFile` reads the active one only. */
export const PLAN_DIRS = [PLANS_ACTIVE_DIR, PLANS_READY_DIR] as const;
/** Run state: one folder per plan, `<RUN_STATE_DIR>/<plan>/`. */
export const RUN_STATE_DIR: string = runState;

/** The folder that holds the backlog: ideas, epics, rejected files and stories. */
export const BACKLOG_ROOT = `${BACKLOG}/`;
/** Every epic, `<EPICS_DIR>/<name>.md`, ready or refining by its **Status:** keyword (`epic-status.ts`). */
export const EPICS_DIR = `${BACKLOG}/epics`;
/** The old folder of an epic with a user decision open: read by the store's upgrade and the doctor only, written by nothing. */
export const EPICS_REFINING_DIR = `${BACKLOG}/epics/refining`;
/** The old folder of an epic with no user decision open: read by the store's upgrade and the doctor only, written by nothing. */
export const EPICS_READY_DIR = `${BACKLOG}/epics/ready`;
/** The old epic folders, which the store's upgrade to version 5 empties (`backlog-epic-move.ts`) and the doctor reports on a run branch. */
export const OLD_EPIC_DIRS = [EPICS_READY_DIR, EPICS_REFINING_DIR] as const;
/** Stories not done, `<STORIES_DIR>/<id>.md`. */
export const STORIES_DIR = `${BACKLOG}/stories`;
/** Done stories: a story's file moves here when its status becomes `done`. */
export const DONE_STORIES_DIR = `${BACKLOG}/done`;
/** Story folders, in the order `storyFile` tries them. */
export const STORY_DIRS = [STORIES_DIR, DONE_STORIES_DIR] as const;
/** The open follow-ups (`backlog.md#follow-ups`). */
export const FOLLOW_UPS_FILE = `${BACKLOG}/follow-ups.md`;
/** Every tracked `<id>.state.json` a backlog of an older layout has, as a git pathspec. */
export const STATE_FILES = `:(glob)${BACKLOG}/**/*.state.json`;
/** The agent decisions ledger (`refinement.md#agent-decisions`): one line per decision an agent settled for the user's later review; its cells are `DECISION_COLUMNS` of `agent-decisions.ts`. */
export const AGENT_DECISIONS_LEDGER = `${BACKLOG}/agent-decisions.tsv`;

/** The folder that holds plans and their run state. */
export const PLANS_ROOT = `${PLANS}/`;
/** Folders whose files move between subfolders: named by backtick filename, never linked. */
export const NO_LINK_ROOTS = [BACKLOG_ROOT, PLANS_ROOT] as const;
/** Editor notes: no build job reads them, and no page the project publishes names them. */
export const EDITOR_NOTE_ROOTS = [`${NOTES}/`, `${RUNNER_DIR}/docs/`, BACKLOG_ROOT, PLANS_ROOT] as const;

const slash = (rel: string): string => rel.replace(/\\/g, "/").replace(/^\.\//, "");

/** A story's id, the name of its file without `.md`: what the store keys a story by. Made only by `storyId`. */
export type StoryId = string & { readonly __name: "story" };
/** An epic's file name, with `.md`: what the store keys an epic by. Made only by `epicFile`. */
export type EpicFile = string & { readonly __name: "epic" };
/** A story's run branch, `run/<id>`. Made only by `runBranch`. */
export type RunBranch = string & { readonly __name: "run-branch" };
/** A phase as a phase owner's run records it in `phase`, `phases` and `finished`: its number, `2`. Made only by `phaseName`; `formatPhase` writes it. */
export type PhaseName = string & { readonly __name: "phase" };

/** Throws unless `name` is one path segment with no spaces. */
function segment(what: string, name: string): string {
  if (name === "" || /[\s/\\]/.test(name)) throw new Error(`not ${what}: \`${name}\``);
  return name;
}

/** Story id `id`, as typed or read: one path segment, without `.md`. */
export function storyId(id: string): StoryId {
  if (id.endsWith(".md")) throw new Error(`not a story id: \`${id}\` (a story id has no \`.md\`)`);
  return segment("a story id", id) as StoryId;
}

/** Epic file `name`, with or without `.md` as typed: one path segment, `.md` added when missing. */
export function epicFile(name: string): EpicFile {
  return segment("an epic file", name.endsWith(".md") ? name : `${name}.md`) as EpicFile;
}

/** The run branch of story `id`: `run/<id>`. */
export function runBranch(id: string): RunBranch {
  return `run/${segment("a story id", id)}` as RunBranch;
}

/** Phase `name` as stored, `2`, from `2` or `P2` (a letter after the number is kept, `2a`); throws on any other name. */
export function phaseName(name: string | number): PhaseName {
  const m = /^P?(\d+[a-z]?)$/.exec(String(name).trim());
  if (!m) throw new Error(`not a phase name: \`${name}\``);
  return m[1] as PhaseName;
}

/** Phase `phase` as the runner shows it: `P2`. The one formatter, so `2` and `P2` never stand side by side. */
export function formatPhase(phase: PhaseName): string {
  return `P${phase}`;
}

/** The handoff `name` (with or without `.md`) in the checkout at `root`, in the active folder; null when it has none. */
export function planFile(root: Checkout, name: string): string | null {
  const file = join(root, PLANS_ACTIVE_DIR, name.endsWith(".md") ? name : `${name}.md`);
  return existsSync(file) ? file : null;
}

/** Where epic `file` is, or is written, in the checkout at `root`. */
export function epicPath(root: Checkout, file: EpicFile): string {
  return join(root, epicRel(file));
}

/** Epic `file`'s path from a checkout's root: `docs/backlog/epics/<file>`. */
export function epicRel(file: EpicFile): string {
  return `${EPICS_DIR}/${file}`;
}

/** Epic `file` in the checkout at `root`: its `epicPath` when it exists; null when it does not. */
export function findEpic(root: Checkout, file: EpicFile): string | null {
  const path = epicPath(root, file);
  return existsSync(path) ? path : null;
}

/** The old epic folders, for a reader of a branch from before the move (the doctor): no live lookup reads them. */
export function oldEpicFolders(): readonly string[] {
  return OLD_EPIC_DIRS;
}

/** Where the epic at repo-relative `rel`, in an old folder, belongs: the one folder, from the root. */
export function movedEpicPath(rel: string): string {
  return epicRel(epicFile(rel.slice(rel.lastIndexOf("/") + 1)));
}

/** Every epic file in the checkout at `root`, sorted by name, each with its path from `root`. */
export function epicFiles(root: Checkout): { name: EpicFile; rel: string }[] {
  const abs = join(root, EPICS_DIR);
  if (!existsSync(abs)) return [];
  return readdirSync(abs, { withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name.endsWith(".md"))
    .map((entry) => epicFile(entry.name))
    .sort((a, b) => (a < b ? -1 : a > b ? 1 : 0))
    .map((name) => ({ name, rel: epicRel(name) }));
}

/** The folder a story's file is in: `done/` for a done story, else `stories/`. */
export function storyDir(done: boolean): string {
  return done ? DONE_STORIES_DIR : STORIES_DIR;
}

/** The story file of `id`: open first, then done; where a new story is written when neither has it. */
export function storyFile(root: Checkout, id: string): string {
  for (const dir of STORY_DIRS) {
    const file = join(root, dir, `${id}.md`);
    if (existsSync(file)) return file;
  }
  return join(root, STORIES_DIR, `${id}.md`);
}

/** Where story `id`'s `<id>.state.json` is, beside its story file, in a checkout whose files still hold the stories' state: what the migration and its readers look for. */
export function storyStateFile(root: Checkout, id: string): string {
  return join(dirname(storyFile(root, id)), `${id}.state.json`);
}

/** The run-state folder of plan `name` (without `.md`). */
export function runStateDir(root: Checkout, name: string): string {
  return join(root, RUN_STATE_DIR, name.replace(/\.md$/, ""));
}

/** Story `id`'s record file on its run branch: the store a cloud session reads and writes, as one JSON dump. */
export function runRecordFile(root: Checkout, id: string): string {
  return join(runStateDir(root, id), "record.json");
}

/** Story `id`'s log file on its run branch: the last lines of its cloud session's runner log. */
export function runLogFile(root: Checkout, id: string): string {
  return join(runStateDir(root, id), "cloud.log");
}

/** Whether repo-relative `rel` is an editor note: in the notes' folder or `runner/docs/`, or in the backlog's or the plans' folder. */
export function isEditorNote(rel: string): boolean {
  const path = slash(rel);
  return EDITOR_NOTE_ROOTS.some((root) => path.startsWith(root) || path === root.slice(0, -1));
}

/** Whether repo-relative `rel` is under a folder no page may link into (the backlog's, the plans'). */
export function isNoLinkPath(rel: string): boolean {
  const path = slash(rel);
  return NO_LINK_ROOTS.some((root) => path.startsWith(root) || path === root.slice(0, -1));
}
