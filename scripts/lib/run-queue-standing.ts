/**
 * The runner's part in standing epics (`standing-epics.md#refill`, docs/meta/procedures/queues.md#the-loop): the
 * refill story and its plan, written in place of a planner's; the audit after a refill's phases, which finds the
 * stories the refill added and records its outcome; and the ledger opportunity a done story closes. `run-queue.ts`
 * makes the git commits and the agent launch; this module writes the files and builds the messages.
 */
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { basename, dirname, join, relative } from "node:path";

import { REPO_ROOT } from "../../src/repo-paths.js";
import { LEDGER_PATH, setOpportunityStatus } from "../optimization-ledger.ts";
import { parseStoryText, type Story, type StoryState } from "./backlog.ts";
import { refillPlanText } from "./backlog-standing.ts";
import { epicFile, newPlanFile, STORIES_DIR, storyFile } from "./plan-paths.ts";
import type { BranchChange } from "./run-queue-branch-files.ts";
import { changedFiles, type GitResult } from "./run-queue-procs.ts";

/** A refill's outcome, as its story's state file keeps it for the refinement report's last-refill line and the runner UI. */
export type RefillOutcome = NonNullable<StoryState["refill"]>;

/**
 * Writes the refill story's plan in the run worktree `cwd`, from its standing epic's `## Refill` section
 * (`refillPlanText`; the epic is its `standing` field, or its `epic` on a refill story written without one), and returns its repo-relative path with the message of the commit that holds it alone. Throws when the epic is missing
 * or has no `## Refill` section.
 */
export function writeRefillPlan(cwd: string, story: Story, date: string): { file: string; message: string } {
  const epic = story.standing ?? story.epic;
  const file = epic === null ? null : epicFile(cwd, epic);
  if (epic === null || file === null) throw new Error(`the refill story's epic \`${epic ?? "none"}\` is not in the run worktree`);
  const plan = newPlanFile(cwd, story.id);
  mkdirSync(dirname(plan), { recursive: true });
  writeFileSync(plan, refillPlanText(epic, readFileSync(file, "utf8"), story.id, date));
  return { file: relative(cwd, plan), message: `${story.id}: plan written from the Refill section of ${epic}` };
}

/**
 * The ids of the stories added on the run branch in `cwd` since it forked from `main`, in the order git lists them;
 * `git` runs in that worktree. The refill story itself was written on `main`, so it is never among them. None when the
 * branch has no merge base with `main`; throws when the diff fails.
 */
export function refillAdded(git: (...args: string[]) => GitResult, refillId: string): string[] {
  const base = git("merge-base", "main", "HEAD");
  if (!base.ok || !base.out.trim()) return [];
  return changedFiles("", ["--diff-filter=A", base.out.trim(), "HEAD", "--", STORIES_DIR], (_cwd, ...args) => git(...args))
    .filter((l) => l.endsWith(".md"))
    .map((l) => basename(l, ".md"))
    .filter((id) => id !== refillId);
}

/**
 * The refill's outcome, read before the audit: the date it ended (`at`, an ISO date), the stories it added, and how
 * many of those it labelled `auto`. A story whose file does not parse counts as written and not `auto`.
 */
export function refillOutcome(cwd: string, added: string[], at: Date): RefillOutcome {
  const auto = added.filter((id) => {
    try {
      return parseStoryText(readFileSync(storyFile(cwd, id), "utf8")).front.audit === "auto";
    } catch {
      return false;
    }
  }).length;
  return { at: at.toISOString().slice(0, 10), written: added.length, auto };
}

/** The auditor's last non-empty line of its log, the `audit: passed N, moved to review N` it ends with; null when it wrote none. */
export function auditorLastLine(log: string): string | null {
  if (!existsSync(log)) return null;
  const lines = readFileSync(log, "utf8")
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);
  return lines[lines.length - 1] ?? null;
}

/** The runner's log line for an audit that ran: its result line, or why it has none. */
export function auditLogLine(id: string, run: { exit: number; log: string }): string {
  const last = auditorLastLine(run.log);
  if (run.exit !== 0) return `auditor for ${id} FAILED (exit ${run.exit}, log ${run.log}); the stories it did not pass keep no priority`;
  if (last === null || !/^audit: passed \d+, moved to review \d+/.test(last)) return `auditor for ${id} exit 0 but no result line (log ${run.log})`;
  return `auditor for ${id}: ${last.slice("audit: ".length)}`;
}

/** The optimization ledger in the checkout at `root`. */
export function ledgerFile(root: string): string {
  return join(root, relative(REPO_ROOT, LEDGER_PATH));
}

/**
 * What `act` changes among the files `paths`, each relative to the checkout at `root`, as the changes a commit on the
 * run's branch carries (`commitChanges`): a file it wrote or rewrote, and one it removed. The files are put back as
 * they were before the changes are returned, also when `act` throws, so the commit alone makes them.
 */
export function changesBy(root: string, paths: readonly string[], act: () => void): BranchChange[] {
  const read = (path: string): string | null => (existsSync(join(root, path)) ? readFileSync(join(root, path), "utf8") : null);
  const before = paths.map((path) => ({ path, was: read(path) }));
  try {
    act();
    return before.flatMap(({ path, was }): BranchChange[] => {
      const now = read(path);
      if (now === was) return [];
      return [now === null ? { kind: "delete", path } : { kind: "write", path, content: now }];
    });
  } finally {
    for (const { path, was } of before) {
      if (was === null) rmSync(join(root, path), { force: true });
      else if (read(path) !== was) {
        mkdirSync(dirname(join(root, path)), { recursive: true });
        writeFileSync(join(root, path), was);
      }
    }
  }
}

/**
 * The ledger opportunity of story `story`, if it names one, set to `done` in the checkout at `root`, as the change the
 * story's last commit on its run branch carries (the ledger written whole; none when it reads `done` already), with a
 * line for the runner's log. The ledger itself is left as it was. A ledger that refuses the change gives no change and
 * says why.
 */
export function closeOpportunity(root: string, story: Story): { changes: BranchChange[]; line: string | null } {
  const key = story.opportunity;
  if (!key) return { changes: [], line: null };
  const file = ledgerFile(root);
  try {
    const changes = changesBy(root, [relative(root, file)], () => setOpportunityStatus(key, "done", file));
    return { changes, line: changes.length ? `${story.id}: ledger opportunity ${key} set to done` : null };
  } catch (e) {
    return { changes: [], line: `${story.id}: could not set ledger opportunity ${key} to done: ${(e as Error).message}` };
  }
}
