/**
 * The runner's park steps: whether a parked story's decision is settled, carrying the decision into a resumed phase,
 * and the stopping-early move of a story's run state onto its run branch.
 */
import { readFileSync, writeFileSync, existsSync, readdirSync, mkdirSync, renameSync } from "node:fs";
import { relative, join } from "node:path";
import { mergeJsonl, sessionKey } from "../fold-run-state.ts";
import type { QueueRun } from "../run-queue.ts";
import { readiness, loadBacklog, storyParked } from "./backlog.ts";
import { planFile, runStateDir } from "./plan-paths.ts";
import { settledStatusLine } from "./run-queue-blocked.ts";
import { type StoryRun, storyOf, phaseOf } from "./run-queue-life.ts";
import { rebaseOntoMain, skipGonePhase } from "./run-queue-phases.ts";
import { planText } from "./run-queue-planning.ts";
import { planPhases } from "./run-queue-state.ts";

/**
 * Whether a parked story's decision is settled, read on main: for a story parked before planning, its readiness; for
 * one parked mid-run, its story file with no `parked` flag left (`queues.md#a-parked-story`).
 */
export function settled(tr: QueueRun, r: StoryRun): boolean {
  if (r.life.status === "todo") return readiness(loadBacklog(tr.deps.root), storyOf(r)).ready;
  return !storyParked(tr.deps.root, r.id);
}

/**
 * On taking up a story a phase's `BLOCKED` parked, before the phase reruns with `--rest`: rebases the run branch
 * onto main, where the user's decision is in the story's body (a conflict goes to the run merger), then notes the
 * restart on the plan's Status line and commits the plan alone in the run worktree
 * (docs/meta/procedures/runs.md#resuming-a-stopped-run). When the plan no longer lists the parked phase (its
 * conductor folded it away), the next phase the story has not finished starts fresh instead, and the note says so
 * (docs/meta/procedures/queues.md#a-parked-story). A rest after `PARTIAL` takes no such rebase.
 */
export async function carryDecision(tr: QueueRun, id: string): Promise<void> {
  const cwd = tr.deps.worktree(id);
  const parked = phaseOf(tr.get(id).life);
  // A cloud run never rewrites the branch it pushed; the landing's rebase takes main in.
  if (tr.mode.rebasesOnResume) await rebaseOntoMain(tr, id, cwd, `rebase before phase ${parked}, the user's decisions`, { parked: true });
  tr.spend(id);
  const text = planText(cwd, id);
  const fresh = text === null ? null : await skipGonePhase(tr, id, planPhases(text));
  const phase = phaseOf(tr.get(id).life);
  const file = planFile(cwd, id);
  // `skipGonePhase` removed a plan its last phase left behind: nothing is left to restart, and the story merges.
  if (file === null && text !== null) return;
  if (file === null) return tr.stop(id, `the run worktree holds no plan of ${id} to note the restart of phase ${phase} in`);
  const plan = readFileSync(file, "utf8");
  if (!/^\*\*Status:\*\*/m.test(plan)) await tr.stop(id, `the plan of ${id} has no Status line to note the restart of phase ${phase} in`);
  writeFileSync(file, settledStatusLine(plan, id, phase!, tr.deps.now().toISOString().slice(0, 10), fresh ? parked : undefined));
  const commit = tr.deps.git(cwd, "commit", "-m", `${id}.md: the user's decisions are recorded, phase ${phase} ${fresh ? "starts" : "restarts"}`, "--", relative(cwd, file));
  if (!commit.ok) await tr.stop(id, `committing the plan's Status note before phase ${phase} failed: ${commit.out.trim()}`);
}

/**
 * The stopping-early move (docs/meta/procedures/runs.md#stopping-early), on the run branch: the story's launch-log
 * lines merge into the run-state copy by session, as `fold-run-state` merges them, so a second stop adds no
 * duplicate. Null once committed (or with nothing to move); git's message when the `add` or `commit` fails.
 */
export function moveRunState(tr: QueueRun, id: string): string | null {
  const cwd = tr.deps.worktree(id);
  const reports = join(cwd, "tmp", "state", "full-runs");
  if (!existsSync(reports)) return null;
  const mine = readdirSync(reports).filter((f) => f.startsWith(`${id}-phase-`) && f.endsWith(".md"));
  if (!mine.length) return null;
  const dest = runStateDir(cwd, id);
  mkdirSync(dest, { recursive: true });
  const moved = mine.map((f) => {
    renameSync(join(reports, f), join(dest, f));
    return relative(cwd, join(dest, f));
  });
  const log = join(cwd, "tmp", "state", "full-runs.jsonl");
  if (existsSync(log)) {
    const lines = readFileSync(log, "utf8")
      .split("\n")
      .filter((l) => l.includes(`"proposal":"${id}.md"`));
    const copy = join(dest, "full-runs.jsonl");
    const had = existsSync(copy) ? readFileSync(copy, "utf8").split("\n") : [];
    const merged = mergeJsonl([had, lines], "start", sessionKey);
    writeFileSync(copy, merged.map((l) => `${l}\n`).join(""));
    moved.push(relative(cwd, copy));
  }
  const add = tr.deps.git(cwd, "add", "--", ...moved);
  if (!add.ok) return add.out.trim();
  const commit = tr.deps.git(cwd, "commit", "-m", `run state of ${id}.md, stopped by the runner`, "--", ...moved);
  if (!commit.ok && !/nothing (added )?to commit|no changes added to commit/.test(commit.out)) return commit.out.trim();
  return null;
}
