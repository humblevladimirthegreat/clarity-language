/**
 * The one module that names where ideas, proposals, plans, run state and queues live
 * (`workflow-terminology.md`, P1). Every tool that builds or tests such a path reads it from here,
 * so moving the folders is a change to the constants below and nothing else.
 *
 * The values are the current layout: plans and proposals share `docs/proposals/ready/`, a plan
 * with a phase under way sits in `docs/proposals/in-progress/`, run state in
 * `docs/proposals/run-state/<plan>/`, queue files in `docs/proposals/queues/`. `docs/plans/` is
 * already an editor-note folder and a no-link folder, so the tools accept it before it exists.
 *
 * Folder constants are repo-relative, with forward slashes and no trailing slash; the `*_ROOTS`
 * prefixes end in `/`. Helpers that return a file take the checkout's root (a run or unit
 * worktree is a checkout of its own) and return an absolute path.
 */
import { existsSync } from "node:fs";
import { join } from "node:path";

/** Ideas, including `ideas/optimization/`. */
export const IDEAS_DIR = "docs/proposals/ideas";
/** Rejected ideas and proposals. */
export const REJECTED_DIR = "docs/proposals/rejected";
/** A proposal with a user decision open. */
export const PROPOSALS_DRAFT_DIR = "docs/proposals/draft";
/** A proposal with no user decision open. */
export const PROPOSALS_READY_DIR = "docs/proposals/ready";
/** Proposal folders, in the order `proposalFile` tries them. */
export const PROPOSAL_DIRS = [PROPOSALS_READY_DIR, PROPOSALS_DRAFT_DIR] as const;
/** A plan no phase has started yet; a planner writes new plans here. */
export const PLANS_READY_DIR = "docs/proposals/ready";
/** A plan with a phase under way or stopped partway. */
export const PLANS_ACTIVE_DIR = "docs/proposals/in-progress";
/** Plan folders, in the order `planFile` tries them. */
export const PLAN_DIRS = [PLANS_ACTIVE_DIR, PLANS_READY_DIR] as const;
/** Run state: one folder per plan, `<RUN_STATE_DIR>/<plan>/`. */
export const RUN_STATE_DIR = "docs/proposals/run-state";
/** Queue files, `<QUEUES_DIR>/<name>.json`. */
export const QUEUES_DIR = "docs/proposals/queues";

/** The folder that holds ideas, proposals and rejected files. */
export const PROPOSALS_ROOT = "docs/proposals/";
/** The folder that holds plans, their run state and queues once the layout moves. */
export const PLANS_ROOT = "docs/plans/";
/** Folders whose files move between subfolders: named by backtick filename, never linked. */
export const NO_LINK_ROOTS = [PROPOSALS_ROOT, PLANS_ROOT] as const;
/** Editor notes: no build job reads them, and grammar pages never name them. */
export const EDITOR_NOTE_ROOTS = ["docs/meta/", PROPOSALS_ROOT, PLANS_ROOT] as const;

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

/** The proposal `name` (with or without `.md`) in the checkout at `root`: ready first, then draft; null when neither has it. */
export function proposalFile(root: string, name: string): string | null {
  for (const dir of PROPOSAL_DIRS) {
    const file = join(root, dir, md(name));
    if (existsSync(file)) return file;
  }
  return null;
}

/** The run-state folder of plan `name` (without `.md`). */
export function runStateDir(root: string, name: string): string {
  return join(root, RUN_STATE_DIR, name.replace(/\.md$/, ""));
}

/** The queue file `name` (with or without `.json`). */
export function queueFile(root: string, name: string): string {
  return join(root, QUEUES_DIR, name.endsWith(".json") ? name : `${name}.json`);
}

/** Whether repo-relative `rel` is an editor note: under `docs/meta/`, `docs/proposals/` or `docs/plans/`. */
export function isEditorNote(rel: string): boolean {
  const path = slash(rel);
  return EDITOR_NOTE_ROOTS.some((root) => path.startsWith(root) || path === root.slice(0, -1));
}

/** Whether repo-relative `rel` is under a folder no page may link into (`docs/proposals/`, `docs/plans/`). */
export function isNoLinkPath(rel: string): boolean {
  const path = slash(rel);
  return NO_LINK_ROOTS.some((root) => path.startsWith(root) || path === root.slice(0, -1));
}
