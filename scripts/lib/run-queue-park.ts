/**
 * The runner's park steps: whether a parked story's decision is settled, carrying the decision into a resumed phase,
 * and the stopping-early move of a story's run state onto its run branch.
 */
import { readFileSync, writeFileSync, existsSync, readdirSync, mkdirSync, renameSync } from "node:fs";
import { relative, join } from "node:path";
import { mergeJsonl, sessionKey } from "../fold-run-state.ts";
import type { QueueRun } from "../run-queue.ts";
import type { Backlog } from "./backlog.ts";
import { rebaseStep } from "./backlog-schemas.ts";
import { type PhaseName, runStateDir } from "./plan-paths.ts";
import { phaseDecisions, phaseDepartures } from "./run-queue-blocked.ts";
import { type Life, type StoryRun, parkOf, phaseOf, stopOf } from "./run-queue-life.ts";
import { rebaseOntoMain } from "./run-queue-phases.ts";
import type { RunCheckout } from "./checkouts.ts";

/** Whether a parked story's decisions are settled: once each decision of its park is answered (`lifted`). */
export function settled(r: StoryRun): boolean {
  return parkOf(r.life)?.lifted !== undefined;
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
    if (stop === undefined || !openPark(life) || !tr.resumable(s.id)) continue;
    tr.deps.log(`run-queue: --resume clears the stop of ${s.id} (was: ${stop.reason}); it stays parked until each decision is answered`);
    tr.apply({ kind: "stop-cleared", id: s.id });
  }
}

/**
 * On taking up a story a phase parked (`PARKED`, an older `BLOCKED`, or the phase cap), before the phase reruns with
 * `--rest`: rebases the run branch onto main, which may have moved while it waited and where `decide` committed the
 * user's answers into the story file (a conflict goes to the run merger), then clears the park once the rebase has gone
 * through (a refused one leaves its stop beside the lifted park, and `--resume` takes it up again with its rebase)
 * (docs/meta/procedures/runs.md#resuming-a-stopped-run). The phase's rest reads the answers in the story file.
 */
export async function carryDecision(tr: QueueRun, id: string): Promise<void> {
  const cwd = tr.deps.worktree(id);
  const parked = phaseOf(tr.get(id).life);
  // A cloud run never rewrites the branch it pushed; the landing's rebase takes main in. A refused rebase records a
  // stop, and the park stays.
  if (tr.mode.rebasesOnResume && parked !== undefined) await rebaseOntoMain(tr, id, cwd, rebaseStep(parked, true));
  if (parkOf(tr.get(id).life) !== undefined) tr.apply({ kind: "park-cleared", id });
  tr.spend(id);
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
 * A phase's `PARKED` (an older `BLOCKED`): the story parks in the backlog's store on the open decisions of the phase's report
 * (`phaseDecisions`), and its run state moves on the run branch, where the report stays. Nothing is written on main.
 * A report whose open decisions depart from the shape (`phaseDepartures`) parks nothing: it stops the story with the
 * check's reasons, as a report with no outcome does.
 */
export async function blocked(tr: QueueRun, id: string, cwd: RunCheckout, phase: PhaseName): Promise<never> {
  const name = `${id}-phase-${phase}.md`;
  const report = [join(cwd, "tmp", "state", "full-runs", name), join(runStateDir(cwd, id), name)].find((f) => existsSync(f));
  const text = report === undefined ? null : readFileSync(report, "utf8");
  const departures = phaseDepartures(text);
  if (departures.length) return tr.stop(id, `the report of phase ${phase} parks on open decisions that fail the shape check: ${departures.join("; ")}`, "story");
  const decisions = phaseDecisions(text);
  return tr.park(id, { at: tr.deps.now().toISOString(), by: "phase", phase, decisions });
}
