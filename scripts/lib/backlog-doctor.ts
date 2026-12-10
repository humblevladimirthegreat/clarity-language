/**
 * The backlog's doctor: compares the store with what is on disk and in git, and gives each mismatch as a line naming
 * the command that settles it. `npm run backlog -- doctor` prints the lines; the runner reads them at each start and
 * resume. Each check reads git and files only through its deps, so a test builds its fixture from fakes.
 */
import { existsSync } from "node:fs";
import { join, relative } from "node:path";

import type { BacklogRecords, Command } from "./backlog-commands.ts";
import type { StoryRecord } from "./backlog-record.ts";
import { JOURNAL_STEPS, type JournalEntry, type JournalStep } from "./backlog-schemas.ts";
import { storeFor } from "./backlog-store-for.ts";
import { DONE_STORIES_DIR, PLAN_DIRS, STORIES_DIR } from "./plan-paths.ts";
import { git, type GitRun, worktreePath } from "./run-queue-procs.ts";

/** What a doctor line compares: a record with its story file's folder or existence, a story under way with its worktree, branch or plan, or a journal entry with git. */
export type DoctorCheck = "folder" | "story-file" | "worktree" | "branch" | "plan" | "journal";

/**
 * One mismatch: the check that found it, its subject (a story id), what is wrong, the command line that settles it
 * (`fix`), and a store command the runner may apply itself (`settle`). The runner stops on a `stop` line and goes on
 * past a `note`.
 */
export type DoctorLine = { check: DoctorCheck; subject: string; problem: string; fix: string; settle?: Command; severity: "stop" | "note" };

/** What the doctor reads: git (trimmed stdout), whether a path exists, and the store's records. */
export type DoctorDeps = { git: GitRun; exists: (path: string) => boolean; records: () => BacklogRecords };

/** The steps of a story's end that come before its merge commit. */
const BEFORE_MERGE: readonly JournalStep[] = JOURNAL_STEPS.slice(0, JOURNAL_STEPS.indexOf("merge"));

/** The steps of a story's end that come after its merge commit, so a store that names one says main holds the merge. */
const AFTER_MERGE: readonly JournalStep[] = JOURNAL_STEPS.slice(JOURNAL_STEPS.indexOf("merge") + 1);

/** The merge steps of `life.merge` that say the merge commit is on main. */
const MERGED_STEPS = new Set(["merged", "folded", "cleaned"]);

const short = (commit: string): string => commit.slice(0, 12);

/** The statuses whose run has a worktree and a branch. */
const UNDER_WAY = new Set(["planned", "running", "finishing"]);

/** What one check reads: the root, its deps, and a cache of the git reads several checks share. */
type Ctx = { root: string; deps: DoctorDeps; tips: Map<string, string | null> };

/** The commit branch `run/<id>` is at, or null when there is no such branch. */
function branchTip(ctx: Ctx, id: string): string | null {
  if (!ctx.tips.has(id)) {
    const r = ctx.deps.git(ctx.root, "rev-parse", "--verify", "--quiet", `refs/heads/run/${id}^{commit}`);
    ctx.tips.set(id, r.ok && r.out ? r.out : null);
  }
  return ctx.tips.get(id) ?? null;
}

/** Whether `main` holds `commit`. */
const inMain = (ctx: Ctx, commit: string): boolean => ctx.deps.git(ctx.root, "merge-base", "--is-ancestor", commit, "main").ok;

/** The command that brings a deleted file at `rel` back from the last commit that had it. */
const restoreCommand = (rel: string): string => `git checkout "$(git rev-list -1 HEAD -- ${rel})^" -- ${rel}`;

/** Each record's status against its story file's folder, and each record against a story file that exists. */
function storyFiles(ctx: Ctx, id: string, record: StoryRecord): DoctorLine[] {
  const open = `${STORIES_DIR}/${id}.md`;
  const done = `${DONE_STORIES_DIR}/${id}.md`;
  const inOpen = ctx.deps.exists(join(ctx.root, open));
  const inDone = ctx.deps.exists(join(ctx.root, done));
  const status = record.life.status;
  if (!inOpen && !inDone) {
    const rel = status === "done" ? done : open;
    const severity = UNDER_WAY.has(status) ? "stop" : "note";
    return [{ check: "story-file", subject: id, problem: `the store holds a ${status} record of ${id}, and neither ${STORIES_DIR}/ nor ${DONE_STORIES_DIR}/ has its file`, fix: restoreCommand(rel), severity }];
  }
  if (status === "done" && !inDone) {
    return [{ check: "folder", subject: id, problem: `${id} is done in the store, and its file is in ${STORIES_DIR}/`, fix: `git mv ${open} ${done}`, severity: "note" }];
  }
  if (status !== "done" && !inOpen) {
    // A finishing story's merge moves its file before the store records it done: the runner carries that end on.
    if (status === "finishing") return [{ check: "folder", subject: id, problem: `${id} is finishing in the store, and its file is in ${DONE_STORIES_DIR}/: its merge landed before the store recorded it done`, fix: "npm run run-queue", severity: "note" }];
    return [{ check: "folder", subject: id, problem: `${id} is ${status} in the store, and its file is in ${DONE_STORIES_DIR}/`, fix: `git mv ${done} ${open}`, severity: "note" }];
  }
  return [];
}

/** Whether a finishing story's merge commit is on main by the store's account or by git's: past it, its worktree and branch may be gone. */
function mergeLanded(ctx: Ctx, id: string, record: StoryRecord): boolean {
  const life = record.life;
  if (life.status !== "finishing") return false;
  if (life.merge && MERGED_STEPS.has(life.merge)) return true;
  if (life.end && AFTER_MERGE.includes(life.end.step)) return true;
  const tip = branchTip(ctx, id) ?? life.end?.tip;
  return tip !== undefined && inMain(ctx, tip);
}

/** A story planned, running or finishing against its worktree, its branch `run/<id>` and, while running, its plan. */
function underWay(ctx: Ctx, id: string, record: StoryRecord): DoctorLine[] {
  const life = record.life;
  if (!UNDER_WAY.has(life.status) || mergeLanded(ctx, id, record)) return [];
  const wt = worktreePath(id, ctx.root);
  const wtRel = relative(ctx.root, wt);
  const branch = `run/${id}`;
  const hasWorktree = ctx.deps.exists(wt);
  const tip = branchTip(ctx, id);
  const out: DoctorLine[] = [];
  // A finishing story's journal entry has the tip to rebuild a lost branch from, and the journal check reports it.
  const journaled = life.status === "finishing" && life.end !== undefined;
  if (tip === null && !journaled) {
    const fix = hasWorktree ? `git -C ${wtRel} switch -c ${branch}` : `git branch ${branch} <commit> (the run's last commit, from \`git reflog\`)`;
    out.push({ check: "branch", subject: id, problem: `${id} is ${life.status} in the store, and there is no branch ${branch}`, fix, severity: "stop" });
  }
  if (!hasWorktree) {
    // With the branch gone too, its own line settles that first.
    out.push({ check: "worktree", subject: id, problem: `${id} is ${life.status} in the store, and its worktree ${wtRel} is missing`, fix: `git worktree add ${wtRel} ${branch}`, severity: "stop" });
    return out;
  }
  if (life.status === "running" && !PLAN_DIRS.some((dir) => ctx.deps.exists(join(wt, dir, `${id}.md`)))) {
    const rel = `${PLAN_DIRS[0]}/${id}.md`;
    out.push({ check: "plan", subject: id, problem: `${id} is running in the store, and its worktree has no plan ${id}.md in ${PLAN_DIRS.join(" or ")}`, fix: `git -C ${wtRel} checkout "$(git -C ${wtRel} rev-list -1 HEAD -- ${rel})^" -- ${rel}`, severity: "stop" });
  }
  return out;
}

/** A finishing story's journal entry against git: whether main holds the merge, and where the branch is. */
function journal(ctx: Ctx, id: string, end: JournalEntry): DoctorLine[] {
  const branch = `run/${id}`;
  const tip = branchTip(ctx, id);
  const merged = inMain(ctx, tip ?? end.tip);
  const began = `the journal has ${end.step} about to run (begun ${end.at})`;
  if (AFTER_MERGE.includes(end.step)) {
    if (merged) return [];
    return [{ check: "journal", subject: id, problem: `${began}, past the merge, and main does not hold ${tip === null ? short(end.tip) : branch}`, fix: `git merge --no-ff ${tip === null ? end.tip : branch}`, severity: "stop" }];
  }
  if (merged) {
    const what = end.step === "merge" ? "its record" : "the steps before it";
    return [{ check: "journal", subject: id, problem: `${began}, and main already holds ${branch}: the merge landed before ${what}`, fix: "npm run run-queue", severity: "note" }];
  }
  if (tip === null) {
    return [{ check: "journal", subject: id, problem: `${began}, and there is no branch ${branch}, nor does main hold its tip ${short(end.tip)}`, fix: `git branch ${branch} ${end.tip}`, severity: "stop" }];
  }
  if (tip !== end.tip) {
    return [{ check: "journal", subject: id, problem: `${began} with ${branch} at ${short(end.tip)}, and it is at ${short(tip)}: the step moved the branch and did not end`, fix: "npm run run-queue", severity: "note" }];
  }
  return [];
}

/** The deps of the checkout at `root`: its git, its files, and its store. */
export function doctorDeps(root: string): DoctorDeps {
  return { git, exists: existsSync, records: () => storeFor(root).all() };
}

/**
 * Every mismatch between the store of the checkout at `root` and its files and git, story by story in id order;
 * empty on a clean backlog. A deps field not given is the checkout's own (`doctorDeps`).
 */
export function doctor(root: string, deps: Partial<DoctorDeps> = {}): DoctorLine[] {
  const ctx: Ctx = { root, deps: { ...doctorDeps(root), ...deps }, tips: new Map() };
  const { stories } = ctx.deps.records();
  const out: DoctorLine[] = [];
  for (const id of Object.keys(stories).sort()) {
    const record = stories[id]!;
    out.push(...storyFiles(ctx, id, record));
    // A story in the cloud has its run there, with no worktree or branch here.
    if (record.cloud) continue;
    out.push(...underWay(ctx, id, record));
    if (record.life.status === "finishing" && record.life.end) out.push(...journal(ctx, id, record.life.end));
  }
  return out;
}

/** A doctor line as the CLI prints it: its severity, check and subject, the problem, then the fix on its own line. */
export function doctorText(line: DoctorLine): string[] {
  return [`${line.severity} ${line.check} ${line.subject}: ${line.problem}`, `  fix: ${line.fix}`];
}
