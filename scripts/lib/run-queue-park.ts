/**
 * The runner's park steps: whether a parked story's decision is settled, carrying the decision into a resumed phase,
 * and the stopping-early move of a story's run state onto its run branch.
 */
import { readFileSync, writeFileSync, existsSync, readdirSync, mkdirSync, renameSync } from "node:fs";
import { relative, join } from "node:path";
import { mergeJsonl, sessionKey } from "../fold-run-state.ts";
import type { QueueRun } from "../run-queue.ts";
import { type Backlog, readiness, loadBacklog } from "./backlog.ts";
import { planFile, runStateDir } from "./plan-paths.ts";
import { phaseDecisions, settledStatusLine } from "./run-queue-blocked.ts";
import { type Life, type StoryRun, storyOf, parkOf, phaseOf, stopOf } from "./run-queue-life.ts";
import { rebaseOntoMain, skipGonePhase } from "./run-queue-phases.ts";
import { planText } from "./run-queue-planning.ts";
import { planPhases } from "./run-queue-state.ts";

/**
 * Whether a parked story's decisions are settled: with a park in the backlog's store, once each of its decisions is
 * answered (`lifted`); for a story a stop parked before planning, its readiness; for one a stop parked mid-run, at once.
 */
export function settled(tr: QueueRun, r: StoryRun): boolean {
  const park = parkOf(r.life);
  if (park !== undefined) return park.lifted !== undefined;
  return r.life.status !== "todo" || readiness(loadBacklog(tr.deps.root), storyOf(r)).ready;
}

/** Whether `life` has a park with a decision still unanswered. */
export function openPark(life: Life): boolean {
  const park = parkOf(life);
  return park !== undefined && park.lifted === undefined;
}

/** A log line on the park on `life`: what raised it and how many decisions are open; null with no park. */
export function parkLine(life: Life): string | null {
  const park = parkOf(life);
  if (park === undefined) return null;
  const open = park.decisions.filter((d) => d.answer === undefined).length;
  return `parked by ${park.phase === undefined ? `the ${park.by}` : `phase ${park.phase}`} since ${park.at}, ${open} of ${park.decisions.length} decisions open`;
}

/**
 * With `--resume`: clears the stop of each story whose park still waits on a decision, which no pick takes up while
 * it waits; its park stays. A story parked in this process (`parkedNow`) keeps its stop.
 */
export function clearParkedStops(tr: QueueRun, backlog: Backlog): void {
  for (const s of backlog.stories) {
    if (s.status === "done" || tr.parkedNow.has(s.id)) continue;
    const { life } = tr.get(s.id);
    const stop = stopOf(life);
    if (stop === undefined || !openPark(life)) continue;
    tr.deps.log(`run-queue: --resume clears the stop of ${s.id} (was: ${stop.reason}); it stays parked until each decision is answered`);
    tr.apply({ kind: "stop-cleared", id: s.id });
  }
}

/**
 * On taking up a story a phase's `BLOCKED` parked, before the phase reruns with `--rest`: rebases the run branch
 * onto main, which may have moved while it waited (a conflict goes to the run merger), then notes the
 * restart on the plan's Status line and commits the plan alone in the run worktree
 * (docs/meta/procedures/runs.md#resuming-a-stopped-run). When the plan no longer lists the parked phase (its
 * conductor folded it away), the next phase the story has not finished starts fresh instead, and the note says so
 * (docs/meta/procedures/queues.md#a-parked-story). A rest after `PARTIAL` takes no such rebase.
 */
export async function carryDecision(tr: QueueRun, id: string): Promise<void> {
  const cwd = tr.deps.worktree(id);
  const parked = phaseOf(tr.get(id).life);
  // A cloud run never rewrites the branch it pushed; the landing's rebase takes main in. A refused rebase records a
  // plain stop.
  if (tr.mode.rebasesOnResume) await rebaseOntoMain(tr, id, cwd, `rebase before phase ${parked}, the user's decisions`);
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

/**
 * A phase's `BLOCKED`: the story parks in the backlog's store on the open decisions of the phase's report
 * (`phaseDecisions`), and its run state moves on the run branch, where the report stays. Nothing is written on main.
 */
export async function blocked(tr: QueueRun, id: string, cwd: string, phase: string): Promise<never> {
  const name = `${id}-phase-${phase}.md`;
  const report = [join(cwd, "tmp", "state", "full-runs", name), join(runStateDir(cwd, id), name)].find((f) => existsSync(f));
  const decisions = phaseDecisions(report === undefined ? null : readFileSync(report, "utf8"));
  return tr.park(id, { at: tr.deps.now().toISOString(), by: "phase", phase, decisions });
}
