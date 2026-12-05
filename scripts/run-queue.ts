// Plans and runs the stories of the product backlog one after another, unattended (docs/meta/procedures/queues.md).
//
// Run: npm run run-queue -- [--resume] [--ceiling PERCENT] [--plans N]   run the backlog's ready stories, the one
//        `next` names before each (scripts/lib/backlog.ts), in the foreground: after its launch checks it starts itself
//        again as a child and copies the child's output to the terminal and to tmp/logs/queue/runner.log (appended to
//        by each launch), exiting with its code; a child that exits RELOAD_EXIT is started again, on the code as it now stands
//      npm run run-queue -- --stop [now|after-phase|after-plan]   ask the running runner to stop (default now)
//      npm run run-queue -- --reload      ask the running runner to start again at its next phase or story
//      npm run run-queue -- --status      print the product backlog by top-level item, any stop, and the limits
//   --resume   clear the stop recorded on the stopped story and carry on with it before asking `next` again
//   --ceiling  the share of the 7-day window the runner may fill, for this run: the planner plans to it, a plan
//              whose forecast would pass it does not start, and a phase whose forecast would pass it does not start.
//              The only ceiling: `queue.json` holds none.
//   --plans    merge at most N plans in this run, then exit 0 before planning the next story; no stop is recorded.
//              No cap when absent (needs --ceiling). The budget checks still stop the runner sooner when they would.
//              The runner lowers the file's `plans` by one at each merge, so it always says how many more may merge.
//
// The limits live in the limits file, tmp/state/queues/runner.limits.json (scripts/lib/run-queue-limits.ts):
// `--ceiling` and `--plans` only write it (replacing it whole; with neither, its limits stand), every launch clears its
// stop and reload (a launch a reload made keeps the stop), `--stop` writes its stop or lowers its plans, and `--reload` its reload. The running runner reads it again at each point that checks a limit, so an edit
// takes effect there; a file that does not parse is logged and the last good limits stand. A run needs a limit in
// the file or a flag; with only plans the ceiling is the 7-day use at launch plus 20, at most 98.
//
// Before each story the runner carries on a story already under way (a stopped one only with --resume), else asks
// `next`, logging each item passed over with its blocks; with open stories and none ready it prints them and exits 3,
// with none open it exits 0. For each story, under `queue.json`'s settings: make the run worktree, plan the story
// (the planner agent, with a planner trial while one is pending), check the plan, run the plan budget check on the
// 7-day window, run each phase through `conduct` with the runner's phase budget check and checks, rebasing onto main
// before each phase when main has moved, then rebase, merge into main, fold the run state and remove the worktree. Before the rebase, in that worktree: the retro, and after a
// retro that exits 0 `npm run optimize -- --in-place <id>` (output in tmp/logs/queue/optimize-<id>.log), so the merge
// carries both. Each status change commits the story file and its state file alone in the main checkout; git writes
// there retry while the launcher holds its index.lock. Any stop records its reason in the story's state file, commits
// it, and exits 3; `--resume` clears the stop and carries on from where the story stood. `--status`, and the runner
// when it exits, end with the optimization ledger's open opportunities.
//
// Graceful stop: the first SIGINT or SIGTERM (`kill -TERM <pid>`), or `stop` true in the limits file, lets the running phase or agent
// finish, then stops before anything new starts and records the stop. Ending sooner without a stop is the plans
// count's: `plans` 0 ends the run at the next phase boundary and 1 after the next merge, exiting 0 (`--stop
// after-phase` and `--stop after-plan` write those). A second signal ends every child process group and exits at once.
//
// Reload: `reload` in the limits file ends the child where `plans` 0 would, or between stories, with no
// stop recorded and the story's state file saved; the child leaves the lock to the launcher (its pid, with the plans merged so
// far, for `--status`; the plans left are in the limits file), and the launcher starts a new child with no flags, which keeps the limits file's stop.
import { type ChildProcess, spawn } from "node:child_process";
import { appendFileSync, createWriteStream, existsSync, mkdirSync, readFileSync, readdirSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { constants as osConstants } from "node:os";
import { dirname, join, relative } from "node:path";
import { pathToFileURL } from "node:url";

import { REPO_ROOT } from "../src/repo-paths.js";
import { tmpRel } from "../src/tmp-paths.ts";
import { explainNext, loadBacklog, next, parseStoryText, readiness, readStory, readStoryState, setStoryStatus, writeStory, writeStoryState, type Backlog, type NextResult, type QueueSettings, type StoryStatus } from "./lib/backlog.ts";
import { BACKLOG_QUEUE_FILE, epicFile, EPICS_READY_DIR, EPICS_REFINING_DIR, newPlanFile, planFile, RUN_STATE_DIR, runStateDir, storyFile, storyStateFile } from "./lib/plan-paths.ts";
import { REFILL_KIND } from "./lib/backlog-standing.ts";
import { auditorPrompt, checkPrompt, mergerPrompt, plannerPrompt, retroPrompt, type PlanAsk } from "./lib/run-queue-prompts.ts";
import {
  agentLogPath,
  git,
  killActive,
  makeWorktree,
  npmRun,
  pause,
  readUsage,
  resultPath,
  runAgent,
  subagentSpans,
  runPhase,
  runLogged,
  worktreePath,
  type AgentLaunch,
  type AgentRun,
  type Git,
  type PhaseRun,
  type Reading,
  type SubagentSpan,
} from "./lib/run-queue-procs.ts";
import {
  DEFAULT_CEILING_HEADROOM,
  DEFAULT_CEILING_MAX,
  defaultCeiling,
  duration,
  PHASE_LIMIT,
  backlogSpentLine,
  blockingDirtyPaths,
  buildReads,
  phaseForecast,
  planBudgetCheck,
  planPhases,
  plannerBudget,
  points,
  reportInefficient,
  reportOutcome,
  remainingLine,
  reportUnits,
  runState,
  storyRun,
  storySpentLine,
  validCeiling,
  writeCarryover,
  writeTrial,
  type AgentSetting,
  type Carryover,
  type StoryRun,
  type Trial,
} from "./lib/run-queue-state.ts";
import {
  formatLimits,
  isStopWhen,
  launchLimits,
  limitsLine,
  limitsPath,
  parseLimits,
  STOP_WHENS,
  stopLimits,
  type RunLimits,
  type StopWhen,
} from "./lib/run-queue-limits.ts";
import { auditLogLine, closeOpportunity, refillAdded, refillOutcome, refillStory, writeRefillPlan, writeRefillStory } from "./lib/run-queue-standing.ts";
import { opportunitySummary, statusLines } from "./lib/run-queue-status.ts";
import { UNIT_CAP_ENV, overCap, unitCap } from "./lib/unit-cap.ts";

// ── Dependencies ──

/** Everything the loop does outside its own state, so a test can put fakes in its place. */
export type Deps = {
  /** The main checkout. */
  root: string;
  now(): Date;
  log(line: string): void;
  usage(cwd: string, label: string): Reading | null;
  worktree(id: string): string;
  makeWorktree(id: string): Git;
  agent(launch: AgentLaunch): Promise<AgentRun>;
  phase(cwd: string, id: string, phase: string, rest: boolean): Promise<PhaseRun>;
  git(cwd: string, ...args: string[]): Git;
  npm(cwd: string, script: string, ...args: string[]): Promise<boolean>;
  /** Runs a process and waits for it, its output in `log`; its exit code, or null when it did not start. */
  runLogged(cwd: string, log: string, command: string, args: string[]): Promise<number | null>;
  /** Waits `ms` before a retry. */
  pause(ms: number): void;
  /** True once a graceful stop was asked for by a signal. */
  stopRequested(): boolean;
  /** The limits file's text, or null when there is none. */
  limits(): string | null;
  /** Writes the limits file: the runner does so only to count a merged plan off `plans`. */
  writeLimits(text: string): void;
  /** Told the count each time this run merges a plan. */
  merged(count: number): void;
  /** This machine's unit cap (scripts/lib/unit-cap.ts): the most units a phase's wave may hold. */
  unitCap: number;
  /** The scripted plan check of the ticket's plan in the worktree `cwd` (scripts/lib/plan-check.ts). */
  planCheck(cwd: string, id: string): PlanCheck;
  /** The subagents an agent's session started since `since` (a planner's research units), for the log. */
  subagents(cwd: string, session: string, since: Date): SubagentSpan[];
};

/** `small`: the planner judged the whole ticket one phase of units that need no order between them. */
type PlannerResult = { outcome: "planned" | "blocked"; carryover?: Carryover | null; small?: boolean; blocking?: string };
type MergerResult = { outcome: "rebased" | "stopped"; note?: string };

class Stop extends Error {}
/** Thrown at a phase boundary when the limits file asks for a reload: nothing is half done and no stop is recorded. */
class Reload extends Error {}
/** Thrown at a phase boundary when the limits file has no plan left: the run ends there, and no stop is recorded. */
class NoPlansLeft extends Error {}

/** The child's exit code that asks the launcher to start the runner again, on the code as it now stands. */
export const RELOAD_EXIT = 75;

/** How often a git write in the main checkout is retried while another process holds its index.lock, and how far apart. */
export const INDEX_LOCK_RETRIES = 3;
export const INDEX_LOCK_PAUSE_MS = 2000;

/** The plan's text in a worktree, ready or active; null once it was deleted. */
function planText(cwd: string, id: string): string | null {
  const file = planFile(cwd, id);
  return file === null ? null : readFileSync(file, "utf8");
}

/** The `next --explain` lines of each item `next` passed over, with each story's blocks; none when it passed none. */
function passedOverLines(result: NextResult): string[] {
  if (!result.passedOver.length) return [];
  // With no item chosen, the log ends in its "no story is ready" line, which the caller says its own way.
  return explainNext({ story: null, refill: null, item: null, passedOver: result.passedOver, noPriority: [] }).split("\n").slice(0, -1);
}

// ── The loop ──

export class QueueRun {
  /** `queue.json`'s settings, read again before each story. */
  private settings!: QueueSettings;
  /** The story this process ran last, for the next planner. */
  private previous: string | null = null;
  private resume: boolean;
  /** The last good limits read from the limits file, and the text they were read from. */
  private current: RunLimits = { ceiling: null, plans: null, stop: false, reload: false, skipRetro: false };
  /**
   * Plans merged in this run, counting those merged by the processes a reload replaced, for the log and `--status`.
   * The plans limit counts down in the limits file itself (`countMerge`), so a reload carries it with no help.
   */
  private merged: number;
  private limitsText: string | null | undefined = undefined;
  private readonly deps: Deps;
  /** The step being measured, from its `before` reading: closed by `spend`, or by a stop. */
  /** The retro's exit in this process; null when it ran in an earlier one (optimize then finds no tips if it failed). */
  private retroExit: number | null = null;
  /** The ceiling while the limits file sets none: fixed at launch, so it does not climb with the window. */
  private readonly defaultCeiling: number;
  private open: { story: StoryRun; cwd: string; step: string; before: Reading | null } | null = null;

  /**
   * The limits come from `base.limits()`, read again at each check; `resume` clears the current story's stop;
   * `merged` is the plans this run merged before a reload; `defaultCeiling` is the ceiling while the limits file sets
   * none, fixed at launch (`defaultCeiling` of run-queue-state.ts), the max when not given.
   */
  constructor(base: Deps, options: { resume: boolean; merged?: number; defaultCeiling?: number }) {
    this.deps = this.logged(base);
    this.resume = options.resume;
    this.merged = options.merged ?? 0;
    this.defaultCeiling = options.defaultCeiling ?? DEFAULT_CEILING_MAX;
    this.refreshLimits();
  }

  /**
   * Reads the limits file again. A changed file's limits are logged and stand from here on; a missing or bad one is
   * logged once and the last good limits stand.
   */
  private refreshLimits(): RunLimits {
    const text = this.deps.limits();
    if (text === this.limitsText) return this.current;
    this.limitsText = text;
    const parsed = text === null ? "the file is missing" : parseLimits(text);
    if (typeof parsed === "string") {
      this.deps.log(`run-queue: the limits file is not usable (${parsed}); keeping ${limitsLine(this.current, this.defaultCeiling)}`);
      return this.current;
    }
    if (formatLimits(parsed) !== formatLimits(this.current)) this.deps.log(`run-queue: limits: ${limitsLine(parsed, this.defaultCeiling)}`);
    this.current = parsed;
    return parsed;
  }

  /**
   * `base` with every agent and npm run announced when it starts and when it ends, with its log path and elapsed
   * time, so a long step shows what is running. Every planner, checker, merger and retro launch, and the verify,
   * pass through here. An agent that started subagents (a planner's research units) then has them listed.
   */
  private logged(base: Deps): Deps {
    const elapsed = (since: Date) => duration(base.now().getTime() - since.getTime());
    return {
      ...base,
      agent: async (launch) => {
        const what = `${launch.id} ${launch.role}${launch.tag ? `[${launch.tag}]` : ""}`;
        const since = base.now();
        base.log(`run-queue: ${what} starts (${launch.model}, ${launch.effort}), log ${relative(base.root, agentLogPath(launch, base.root))}`);
        const run = await base.agent(launch);
        base.log(`run-queue: ${what} finished, exit ${run.exit}${run.result === null ? ", no result file" : ""}, ${elapsed(since)}`);
        this.logSubagents(base, what, since, base.subagents(launch.cwd, run.session, since));
        return run;
      },
      npm: async (cwd, script, ...args) => {
        const what = `npm run ${[script, ...args].join(" ")}`;
        const since = base.now();
        base.log(`run-queue: ${what} running in ${relative(base.root, cwd) || "the main checkout"}`);
        const ok = await base.npm(cwd, script, ...args);
        base.log(`run-queue: ${what} ${ok ? "PASS" : "FAIL"}, ${elapsed(since)}`);
        return ok;
      },
      phase: async (cwd, id, phase, rest) => {
        const since = base.now();
        const run = await base.phase(cwd, id, phase, rest);
        base.log(`run-queue: ${id} phase ${phase} conductor ${run.ok ? "finished" : "FAILED"}, ${elapsed(since)}`);
        return run;
      },
    };
  }

  /**
   * One line for the subagents an agent started: how many, the span from the first start to the last end, and the
   * agent's own time before the first; then one line each, with its start counted from the agent's launch and its
   * own length, so the log shows whether research units ran side by side and what the agent did around them.
   */
  private logSubagents(base: Deps, what: string, since: Date, units: SubagentSpan[]): void {
    if (!units.length) return;
    const first = units[0]!.start.getTime();
    const last = Math.max(...units.map((u) => u.end.getTime()));
    base.log(`run-queue: ${what} ran ${units.length} subagent(s): ${duration(last - first)} from the first start to the last end, the first started after ${duration(first - since.getTime())}`);
    for (const u of units) {
      const desc = u.description ? ` "${u.description}"` : "";
      base.log(`run-queue: ${what} subagent ${u.type}${desc}: started at +${duration(u.start.getTime() - since.getTime())}, ran ${duration(u.end.getTime() - u.start.getTime())}`);
    }
  }

  /** The phase price and the ceiling the planner's budget, the plan budget check and the phase budget check use. */
  private get limits(): { phasePrice: number; ceiling: number } {
    return { phasePrice: this.settings.phasePrice, ceiling: this.refreshLimits().ceiling ?? this.defaultCeiling };
  }

  /**
   * Runs stories until none is open, `plans` stories have merged or a stop asks to end between plans (0), it stops
   * (3), no open story is ready (3, with no stop recorded), or a reload in the limits file ends it at a phase or story
   * boundary (RELOAD_EXIT). Before each story it reads the backlog again.
   */
  async run(): Promise<number> {
    for (;;) {
      const backlog = loadBacklog(this.deps.root);
      if (!backlog.settings) {
        this.deps.log(`run-queue: ${BACKLOG_QUEUE_FILE} is not usable: ${backlog.problems.find((p) => p.startsWith("queue.json")) ?? "the file is missing"}`);
        return 2;
      }
      this.settings = backlog.settings;
      const story = this.pick(backlog);
      if (!story) return this.noneReady(backlog);
      // Checked before the next story's stop too, so a stopped story is left as it is. Between plans nothing is
      // half done, so any stop in the limits file ends the run here with no stop recorded.
      const { plans, stop, reload } = this.refreshLimits();
      const end = plans === 0 ? `${this.merged} plan(s) merged, no plan left in the plans limit` : stop ? "stop in the limits file" : null;
      if (end) {
        this.deps.log(`run-queue: ${end}; ${story.id} is next`);
        this.deps.log(`run-queue: the backlog has used ${this.spentLine()} so far`);
        return 0;
      }
      // A stopped story waits for --resume, which the reloaded runner would not carry: it reloads at the next boundary.
      if (reload && !story.stop) {
        this.deps.log(`run-queue: reload in the limits file; starting again before ${story.id}`);
        return RELOAD_EXIT;
      }
      let resumed = false;
      if (story.stop) {
        if (!this.resume) {
          this.deps.log(`run-queue: ${story.id} is stopped (${story.stop.reason}); answer it, then run again with --resume`);
          return 3;
        }
        this.deps.log(`run-queue: resuming ${story.id} at status ${story.spec.status} (was: ${story.stop.reason})`);
        delete story.stop;
        this.resume = false;
        resumed = true;
        this.save(story);
      }
      try {
        await this.advance(story, resumed);
        this.merged++;
        this.deps.merged(this.merged);
        this.countMerge();
      } catch (e) {
        if (e instanceof Stop) {
          this.deps.log(`run-queue: the backlog has used ${this.spentLine()} so far`);
          return 3;
        }
        if (e instanceof Reload) return RELOAD_EXIT;
        if (e instanceof NoPlansLeft) {
          this.deps.log(`run-queue: the backlog has used ${this.spentLine()} so far`);
          return 0;
        }
        throw e;
      }
    }
  }

  /**
   * The story to run: one already under way (past `todo`, or stopped) first, so a stop or a reload carries on where it
   * was; else `next`'s, after logging each item it passed over with its blocks. Null when no story is ready.
   */
  private pick(backlog: Backlog): StoryRun | null {
    const runs = backlog.stories.filter((s) => s.status !== "done").map((s) => storyRun(this.deps.root, s));
    const under = runs.find((r) => r.spec.status !== "todo" || r.stop);
    if (under) return under;
    const result = next(backlog);
    // With none ready, `noneReady` logs the whole explanation, the passed-over items included.
    if (result.story || result.refill) for (const line of passedOverLines(result)) this.deps.log(`run-queue: ${line}`);
    // A refill's story is written when it starts (`planRefill`), so a run that ends before it leaves nothing behind.
    if (result.refill) return storyRun(this.deps.root, refillStory(result.refill));
    return result.story ? runs.find((r) => r.id === result.story!.id)! : null;
  }

  /** With no ready story: exits 3 printing why each open story waits, or 0 when none is open. */
  private noneReady(backlog: Backlog): number {
    if (!backlog.stories.some((s) => s.status !== "done")) {
      this.deps.log("run-queue: the backlog is done, no open story");
      this.deps.log(`run-queue: the backlog used ${this.spentLine()} in all`);
      return 0;
    }
    this.deps.log("run-queue: open stories, but none ready; settle their blocks and launch again (no --resume needed):");
    for (const line of explainNext(next(backlog)).split("\n")) this.deps.log(`run-queue:   ${line}`);
    return 3;
  }

  /** The usage over every story's state file. */
  private spentLine(): string {
    return backlogSpentLine(loadBacklog(this.deps.root).stories.map((s) => readStoryState(this.deps.root, s.id)));
  }

  /** The other open stories' state files, for the phase forecast and the `left:` line. */
  private others(story: StoryRun): StoryRun[] {
    return loadBacklog(this.deps.root)
      .stories.filter((s) => s.id !== story.id)
      .map((s) => storyRun(this.deps.root, s));
  }

  /** The open stories the runner would take after `story`: those under way, then those ready. */
  private after(story: StoryRun): StoryRun[] {
    const backlog = loadBacklog(this.deps.root);
    return this.others(story).filter((r) => r.spec.status !== "done" && (r.spec.status !== "todo" || readiness(backlog, r.spec).ready));
  }

  private save(story: StoryRun): void {
    writeStoryState(this.deps.root, story.id, runState(story));
  }

  /** Sets the story's status in its file and commits it with the state file; `also` adds paths to the commit. */
  private setStatus(story: StoryRun, status: StoryStatus, message: string, also: string[] = []): void {
    setStoryStatus(this.deps.root, story.id, status);
    story.spec.status = status;
    this.save(story);
    this.commitStory(story, message, also);
  }

  /**
   * Starts measuring a step's usage from `before`, a reading already taken, or else from a new one. The labels
   * pair as `before <id>.md <step>` / `after <id>.md <step>`, so `usage-window --deltas` shows the step too.
   */
  private begin(story: StoryRun, cwd: string, step: string, before?: Reading | null): void {
    this.open = { story, cwd, step, before: before === undefined ? this.deps.usage(cwd, `before ${story.id}.md ${step}`) : before };
  }

  /**
   * Ends the step being measured: takes the `after` reading, records the step's points in `story.spent` (null when
   * a reading failed or the window reset in between) and logs them. The caller's next save writes them.
   */
  private spend(): { after: Reading | null; points: number | null } {
    const o = this.open;
    if (!o) return { after: null, points: null };
    this.open = null;
    const after = this.deps.usage(o.cwd, `after ${o.story.id}.md ${o.step}`);
    const used = o.before && after && after.resetsAt === o.before.resetsAt ? Math.round((after.used - o.before.used) * 10) / 10 : null;
    (o.story.spent ??= []).push({ step: o.step, points: used });
    if (used !== null) this.deps.log(`run-queue: ${o.story.id} ${o.step} used ${points(used)} points; 7d ${after!.used}%`);
    else this.deps.log(`run-queue: ${o.story.id} ${o.step} usage not measured: ${o.before && after ? "the 7-day window reset during it" : "a usage reading failed"}`);
    return { after, points: used };
  }

  /** Commits the story's file and its state file alone in the main checkout, with `also` when given. */
  private commitStory(story: StoryRun, message: string, also: string[] = []): void {
    const { root } = this.deps;
    const paths = [relative(root, storyFile(root, story.id)), relative(root, storyStateFile(root, story.id)), ...also];
    this.gitMain("add", "--", ...paths);
    this.gitMain("commit", "-m", `${story.id}: ${message} [skip-cd]`, "--", ...paths);
  }

  /**
   * A git command that writes in the main checkout, retried while another process holds its index.lock: the
   * `npm run optimize` a retro started may be landing on main at the same moment.
   */
  private gitMain(...args: string[]): Git {
    for (let retry = 0; ; retry++) {
      const r = this.deps.git(this.deps.root, ...args);
      if (r.ok || !r.out.includes("index.lock") || retry === INDEX_LOCK_RETRIES) return r;
      this.deps.pause(INDEX_LOCK_PAUSE_MS);
    }
  }

  /** Records a stop, moves a started run's state into git, commits the story's state file and ends the loop. */
  private stop(story: StoryRun, reason: string): never {
    // The step the stop ends still used the window: record it, so the commit below carries it.
    if (this.open?.story === story) this.spend();
    story.stop = { reason, at: this.deps.now().toISOString() };
    // A merging story is already consolidated, so its run state would land on main: only a running one moves.
    if (story.spec.status === "running") this.moveRunState(story);
    this.save(story);
    this.commitStory(story, `stopped: ${reason}`);
    this.deps.log(`run-queue: STOPPED at ${story.id} (${story.spec.status}): ${reason}`);
    this.deps.log("run-queue: resume with npm run run-queue -- --resume");
    throw new Stop(reason);
  }

  /**
   * The graceful stop: between steps, never inside one. A signal or the limits file's `stop` stops at any step and
   * records it. `plans` 0 ends the run, with no stop recorded, only where `next` starts a phase (`phase` true); 1 waits
   * for the top of the loop, after the merge has counted it down. A reload also waits for a phase: the story's state
   * file already holds it at that phase, so the reloaded runner, or the next launch after `plans` 0, starts it.
   */
  private checkStop(story: StoryRun, next: string, phase = false): void {
    if (this.deps.stopRequested()) this.stop(story, `stopped on request, before ${next}`);
    const { plans, stop, reload } = this.refreshLimits();
    if (stop) this.stop(story, `stopped on request (stop in the limits file), before ${next}`);
    if (plans === 0 && phase) {
      this.save(story);
      this.deps.log(`run-queue: ${this.merged} plan(s) merged, no plan left in the plans limit; ${story.id} goes on at ${next}`);
      throw new NoPlansLeft();
    }
    if (reload && phase) {
      this.save(story);
      this.deps.log(`run-queue: reload in the limits file; starting again before ${story.id} ${next}`);
      throw new Reload();
    }
  }

  /** The stopping-early move (docs/meta/procedures/runs.md#stopping-early), on the run branch. */
  private moveRunState(story: StoryRun): void {
    const cwd = this.deps.worktree(story.id);
    const reports = join(cwd, "tmp", "state", "full-runs");
    if (!existsSync(reports)) return;
    const mine = readdirSync(reports).filter((f) => f.startsWith(`${story.id}-phase-`) && f.endsWith(".md"));
    if (!mine.length) return;
    const dest = runStateDir(cwd, story.id);
    mkdirSync(dest, { recursive: true });
    const moved = mine.map((f) => {
      renameSync(join(reports, f), join(dest, f));
      return relative(cwd, join(dest, f));
    });
    const log = join(cwd, "tmp", "state", "full-runs.jsonl");
    if (existsSync(log)) {
      const lines = readFileSync(log, "utf8")
        .split("\n")
        .filter((l) => l.includes(`"proposal":"${story.id}.md"`));
      appendFileSync(join(dest, "full-runs.jsonl"), lines.map((l) => `${l}\n`).join(""));
      moved.push(relative(cwd, join(dest, "full-runs.jsonl")));
    }
    this.deps.git(cwd, "add", "--", ...moved);
    this.deps.git(cwd, "commit", "-m", `run state of ${story.id}.md, stopped by the runner [skip-cd]`, "--", ...moved);
  }

  private async advance(story: StoryRun, resumed: boolean): Promise<void> {
    if (story.spec.status === "todo") await this.plan(story);
    if (story.spec.status === "planned") await this.checkPlanBudget(story, resumed);
    if (story.spec.status === "running") await this.runPhases(story);
    if (story.spec.status === "merging") await this.merge(story);
  }

  /** The story run before this one: the last this process ran, else the story a carryover came from. */
  private previousId(story: StoryRun): string | null {
    return this.previous ?? story.spec.from ?? null;
  }

  /** One planner launch; `resume` goes on with the planner session that wrote the plan (a revision). */
  private planner(story: StoryRun, ask: PlanAsk, model: string, cwd: string, tag?: string, resume?: string): Promise<AgentRun> {
    const s = this.settings;
    const prompt = plannerPrompt({
      story: story.spec,
      previous: this.previousId(story),
      settings: { ...s, ...this.limits },
      unitCap: this.deps.unitCap,
      ask,
      cwd,
      result: resultPath(cwd, { id: story.id, role: "planner", tag }),
    });
    return this.deps.agent({ role: "planner", id: story.id, tag, model, effort: s.planner.effort, prompt, cwd, ...(resume ? { resume } : {}) });
  }

  private async checkPlan(story: StoryRun, cwd: string, maxPhases: number, plans: [string] | [string, string], tag?: string, by: AgentSetting = this.settings.checker): Promise<CheckResult | null> {
    const result = resultPath(cwd, { id: story.id, role: "plan-checker", tag });
    const run = await this.deps.agent({ role: "plan-checker", id: story.id, tag, model: by.model, effort: by.effort, cwd, prompt: checkPrompt({ story: story.spec, maxPhases, unitCap: this.deps.unitCap, cwd, result, plans }) });
    this.session(story, run.session);
    const r = run.result as CheckResult | null;
    return r && (r.verdict === "pass" || r.verdict === "revise") ? r : null;
  }

  /** Why each phase of the story's plan is over the unit cap; empty when every wave fits. */
  private capIssues(cwd: string, id: string): string[] {
    return planPhases(planText(cwd, id) ?? "").flatMap((p) => overCap(p.name, p.wave, this.deps.unitCap) ?? []);
  }

  /** Records a session the story started, once: a resumed planner's session is already on record. */
  private session(story: StoryRun, session: string | null): void {
    if (!session || story.sessions?.includes(session)) return;
    (story.sessions ??= []).push(session);
  }

  private planned(run: AgentRun, cwd: string, id: string): PlannerResult | null {
    const r = run.result as PlannerResult | null;
    if (!r || (r.outcome !== "planned" && r.outcome !== "blocked")) return null;
    if (r.outcome === "planned" && planText(cwd, id) === null) return null;
    return r;
  }

  /** Plans the story: trial or single planner, then the plan check with one revision, then the carryover story. */
  private async plan(story: StoryRun): Promise<void> {
    if (story.spec.kind === REFILL_KIND) return this.planRefill(story);
    this.checkStop(story, "planning");
    this.checkReady(story);
    const made = this.deps.makeWorktree(story.id);
    if (!made.ok) this.stop(story, `could not make the run worktree: ${made.out}`);
    const cwd = this.deps.worktree(story.id);
    this.deps.log(`run-queue: ${story.id} planning starts; run worktree ${relative(this.deps.root, cwd)}`);
    // A worktree kept from a blocked stop carries no commits, so it catches up with the user's answer on main.
    // One whose branch has commits of its own refuses the fast-forward and stays as it was.
    this.deps.git(cwd, "merge", "--ff-only", "main");
    const reading = this.deps.usage(cwd, `before ${story.id}.md planning`);
    if (!reading) this.stop(story, "the usage reading failed before planning");
    this.begin(story, cwd, "planning", reading);
    const budget = plannerBudget(reading.used, this.limits);
    this.deps.log(`run-queue: ${story.id} planning: 7d ${reading.used}%, at most ${budget.maxPhases} phase(s) of at most ${this.deps.unitCap} unit(s)`);
    const ask: PlanAsk = { mode: "plan", ...budget };
    const s = this.settings;
    let result: PlannerResult;
    let session = "";
    // A trial's winning plan has already passed its own side's plan check.
    let checked = false;
    if (s.trial?.status === "pending") {
      result = await this.trial(story, cwd, ask, s.trial);
      checked = result.outcome === "planned";
    } else {
      const run = await this.planner(story, ask, s.planner.model, cwd);
      this.session(story, run.session);
      const r = this.planned(run, cwd, story.id);
      if (!r) this.stop(story, `the planner wrote no plan or no result (exit ${run.exit}, log ${run.log})`);
      result = r;
      session = run.session;
    }
    if (result.outcome === "blocked") {
      const where = story.spec.epic === null ? this.decisionOnMain(story, cwd) : this.refiningOnMain(story, story.spec.epic, cwd);
      this.stop(story, `blocking decision before the first phase, in the Open decisions of \`${where}\` on main: ${result.blocking ?? "see the planner's log"}`);
    }
    if (!checked) result = await this.checked(story, cwd, ask, result, session);
    // Before `accept`, whose status commit then carries what planning used.
    this.spend();
    this.accept(story, cwd, result);
  }

  /**
   * A blocked planner's epic moves to refining/ on main, with the Open decisions the planner wrote in the run
   * worktree, in one commit of those two paths alone; the run branch carries neither, so the planner's edit is
   * undone there. Returns the epic's new path.
   */
  private refiningOnMain(story: StoryRun, epic: string, cwd: string): string {
    const name = epic.endsWith(".md") ? epic : `${epic}.md`;
    const from = `${EPICS_READY_DIR}/${name}`;
    const to = `${EPICS_REFINING_DIR}/${name}`;
    const edited = join(cwd, from);
    if (!existsSync(edited)) this.stop(story, `the planner reported a blocking decision but \`${from}\` is not in the run worktree; read the planner's log`);
    const root = this.deps.root;
    mkdirSync(join(root, EPICS_REFINING_DIR), { recursive: true });
    writeFileSync(join(root, to), readFileSync(edited, "utf8"));
    rmSync(join(root, from));
    this.gitMain("add", "--", from, to);
    this.gitMain("commit", "-m", `${story.id}: ${name} waits on a user decision, moved to refining [skip-cd]`, "--", from, to);
    this.deps.git(cwd, "checkout", "--", from);
    return to;
  }

  /**
   * A blocked planner's lone story: the decision the planner wrote into the story's body in the run worktree goes
   * into the story's body on main, in a commit of that file alone, where it keeps the story from being ready; the run
   * branch's copy is undone. Returns the story file's path.
   */
  private decisionOnMain(story: StoryRun, cwd: string): string {
    const root = this.deps.root;
    const rel = relative(root, storyFile(root, story.id));
    const edited = join(cwd, rel);
    let body: string | null = null;
    try {
      body = parseStoryText(readFileSync(edited, "utf8")).body;
    } catch {
      body = null;
    }
    if (body === null || body === story.spec.body) this.stop(story, `the planner reported a blocking decision but did not write it into \`${rel}\` in the run worktree; read the planner's log`);
    writeStory(root, { ...readStory(root, story.id), body });
    story.spec.body = body;
    this.gitMain("add", "--", rel);
    this.gitMain("commit", "-m", `${story.id}: waits on a user decision, in its body [skip-cd]`, "--", rel);
    this.deps.git(cwd, "checkout", "--", rel);
    return rel;
  }

  /**
   * The story is ready to plan (`docs/meta/procedures/backlog.md#ready-and-next`): a resumed story whose epic is still in
   * refining/, or whose decision is still open, stops here with its blocks.
   */
  private checkReady(story: StoryRun): void {
    const backlog = loadBacklog(this.deps.root);
    const spec = backlog.stories.find((s) => s.id === story.id) ?? story.spec;
    const r = readiness(backlog, spec);
    if (!r.ready) this.stop(story, `the story is not ready to plan: ${r.blocks.join("; ")}`);
  }

  /**
   * A refill story's planning (docs/meta/procedures/queues.md#the-loop, step 2): its story file, committed alone on main
   * when it starts; the run worktree; its plan from the epic's `## Refill` section, committed there; no planner and no
   * plan check. The story is then `planned` as any other.
   */
  private planRefill(story: StoryRun): void {
    const written = writeRefillStory(this.deps.root, story.spec);
    if (written) {
      this.gitMain("add", "--", written.file);
      this.gitMain("commit", "-m", written.message, "--", written.file);
      this.deps.log(`run-queue: refill story ${story.id} written for ${story.spec.epic}`);
    }
    this.checkStop(story, "planning");
    this.checkReady(story);
    const made = this.deps.makeWorktree(story.id);
    if (!made.ok) this.stop(story, `could not make the run worktree: ${made.out}`);
    const cwd = this.deps.worktree(story.id);
    this.deps.git(cwd, "merge", "--ff-only", "main");
    let plan: { file: string; message: string };
    try {
      plan = writeRefillPlan(cwd, story.spec, this.deps.now().toISOString().slice(0, 10));
    } catch (e) {
      this.stop(story, `could not write the refill plan: ${(e as Error).message}`);
    }
    this.deps.git(cwd, "add", "--", plan.file);
    this.deps.git(cwd, "commit", "-m", plan.message, "--", plan.file);
    this.deps.log(`run-queue: ${story.id} refill plan written from ${story.spec.epic}; no planner, no plan check`);
    this.accept(story, cwd, { outcome: "planned", carryover: null }, ", refill plan from the epic");
  }

  /**
   * Two planners from one commit, each plan checked by the other model (with one revision, as `checked`); the
   * trial's judge (else the checker's setting) picks between the plans that passed, and `queue.json` keeps the
   * winner's planner model. With `every`, the trial stays pending, the models swap sides each trial (counted by the
   * stories whose state file holds a trial), and the outcome goes in the story's state file. A planned result has
   * passed its check.
   */
  private async trial(story: StoryRun, cwd: string, ask: PlanAsk, trial: Extract<Trial, { status: "pending" }>): Promise<PlannerResult> {
    const swap = trial.every && this.others(story).filter((r) => r.trial).length % 2 === 1;
    const models: [string, string] = swap ? [trial.models[1], trial.models[0]] : trial.models;
    const judge = trial.judge ?? this.settings.checker;
    const effort = this.settings.checker.effort;
    const trialId = `${story.id}-trial`;
    const made = this.deps.makeWorktree(trialId);
    if (!made.ok) this.stop(story, `could not make the trial worktree: ${made.out}`);
    const trialCwd = this.deps.worktree(trialId);
    this.deps.log(`run-queue: ${story.id} planner trial: a=${models[0]} plan, ${models[1]} check; b=${models[1]} plan, ${models[0]} check; in parallel`);
    const [a, b] = await Promise.all([
      this.trialSide(story, ask, cwd, "a", models[0], { model: models[1], effort }),
      this.trialSide(story, ask, trialCwd, "b", models[1], { model: models[0], effort }),
    ]);
    let winner: "A" | "B";
    let reason: string;
    if (a.ok && b.ok) {
      const plans: [string, string] = [newPlanFile(cwd, story.id), newPlanFile(trialCwd, story.id)];
      const verdict = await this.checkPlan(story, cwd, ask.maxPhases, plans, "trial", judge);
      if (!verdict?.winner) this.stop(story, "the planner trial's judge picked no plan");
      winner = verdict.winner;
      reason = verdict.reason ?? "";
    } else if (a.ok || b.ok) {
      winner = a.ok ? "A" : "B";
      reason = !a.ok ? a.why : !b.ok ? b.why : "";
    } else {
      const blocked = a.blocked ?? b.blocked;
      if (blocked) return blocked;
      this.stop(story, `neither trial plan passed its check: ${a.why}; ${b.why}`);
    }
    if (winner === "B") this.deps.git(cwd, "reset", "--hard", `run/${trialId}`);
    this.deps.git(this.deps.root, "worktree", "remove", "--force", trialCwd);
    this.deps.git(this.deps.root, "branch", "-D", `run/${trialId}`);
    const model = winner === "A" ? models[0] : models[1];
    const date = this.deps.now().toISOString().slice(0, 10);
    const judged = a.ok && b.ok ? judge.model : "none";
    const rounds: [number | null, number | null] = [a.ok ? a.rounds : null, b.ok ? b.rounds : null];
    story.trial = { story: story.id, a: models[0], b: models[1], checkedBy: [models[1], models[0]], rounds, winner: model, judge: judged, date, reason };
    if (!trial.every) this.settings.trial = { status: "done", winner: model, date, reason };
    // The winner's model revises the plan when a later plan check (after a trim) asks for it.
    this.settings.planner = { ...this.settings.planner, model };
    writeTrial(this.deps.root, this.settings.trial!, this.settings.planner);
    this.save(story);
    this.commitStory(story, `planner trial: ${model} (${reason})`, [BACKLOG_QUEUE_FILE]);
    this.deps.log(`run-queue: planner trial on ${story.id}: ${model} plan wins (${reason})`);
    const won = winner === "A" ? a : b;
    if (!won.ok) throw new Error("unreachable: the trial's winner did not pass");
    return won.result;
  }

  /** One side of a trial: `planner` plans in `cwd`, then `checker` checks the plan, with one revision by `planner`. */
  private async trialSide(story: StoryRun, ask: PlanAsk, cwd: string, side: "a" | "b", planner: string, checker: AgentSetting): Promise<TrialSide> {
    const name = side.toUpperCase();
    const run = await this.planner(story, ask, planner, cwd, side);
    this.session(story, run.session);
    const r = this.planned(run, cwd, story.id);
    if (!r) return { ok: false, why: `planner ${name} wrote no plan or no result (log ${run.log})` };
    if (r.outcome === "blocked") return { ok: false, why: `planner ${name} met a blocking decision`, blocked: r };
    const c = await this.checkRounds(story, cwd, ask, r, { planner, checker, side, session: run.session });
    return c.ok ? c : { ok: false, why: `plan ${name} failed its check: ${c.why}` };
  }

  /** The plan check, with one revision on `revise` by the planner session `session`; stops on a second `revise`. */
  private async checked(story: StoryRun, cwd: string, ask: PlanAsk, first: PlannerResult, session: string): Promise<PlannerResult> {
    const s = this.settings;
    const c = await this.checkRounds(story, cwd, ask, first, { planner: s.planner.model, checker: s.checker, session });
    if (!c.ok) this.stop(story, c.why);
    return c.result;
  }

  /**
   * Takes a checked plan: its phases, and its carryover ticket as the next ticket. A plan the planner calls small
   * counts as small only when it is one phase with nothing handed back.
   */
  private async checkRounds(story: StoryRun, cwd: string, ask: PlanAsk, first: PlannerResult, by: { planner: string; checker: AgentSetting; side?: "a" | "b"; session: string }): Promise<CheckRounds> {
    let result = first;
    const plan = planFile(cwd, story.id) ?? newPlanFile(cwd, story.id);
    const who = by.side ? ` plan ${by.side.toUpperCase()}` : "";
    for (let round = 0; ; round++) {
      this.checkStop(story, "the plan check");
      const tag = [by.side, round ? `r${round}` : ""].filter(Boolean).join("-") || undefined;
      // A phase over the unit cap goes back to the planner without spending a checker on it.
      const capped = this.capIssues(cwd, story.id);
      const verdict = capped.length ? { verdict: "revise" as const, issues: capped } : await this.checkPlan(story, cwd, ask.maxPhases, [plan], tag, by.checker);
      if (!verdict) return { ok: false, why: "the plan checker wrote no verdict" };
      this.deps.log(`run-queue: ${story.id}${who} plan check round ${round + 1}: ${verdict.verdict}${verdict.verdict === "revise" ? ` (${(verdict.issues ?? []).length} issue(s))` : ""}`);
      if (verdict.verdict === "pass") return { ok: true, result, rounds: round + 1 };
      if (round >= 1) return { ok: false, why: `the plan still fails the plan check after one revision: ${(verdict.issues ?? []).join("; ")}` };
      this.deps.log(`run-queue: ${story.id}${who} planner revising the plan`);
      const revise: PlanAsk = { mode: "revise", maxPhases: ask.maxPhases, fresh: ask.fresh, issues: verdict.issues ?? [], resumed: !!by.session };
      const run = await this.planner(story, revise, by.planner, cwd, by.side ? `${by.side}-revise` : "revise", by.session || undefined);
      this.session(story, run.session);
      const r = this.planned(run, cwd, story.id);
      if (!r || r.outcome !== "planned") return { ok: false, why: `the planner's revision failed (log ${run.log})` };
      result = { ...r, carryover: r.carryover === undefined ? result.carryover : r.carryover };
    }
  }

  /** Takes a checked plan: its phases, and its carryover story, written beside the story and committed with it. */
  private accept(story: StoryRun, cwd: string, result: PlannerResult, what = ""): void {
    const phases = planPhases(planText(cwd, story.id) ?? "");
    if (!phases.length) this.stop(story, "the plan has no phase list `npm run brief` can read");
    story.phases = phases.map((p) => p.name);
    story.phase = story.phases[0];
    story.rest = false;
    let note = `${phases.length} phase(s)${what}`;
    let also: string[] = [];
    if (result.carryover?.id && result.carryover.part) {
      const added = writeCarryover(this.deps.root, story.spec, result.carryover);
      note += `, carryover story written as ${added.story.id}`;
      also = added.files;
    }
    this.setStatus(story, "planned", `planned: ${note}`, also);
    this.deps.log(`run-queue: planned ${story.id}: ${note}`);
  }

  /** The plan budget check; trims the plan once when part of it would fit, and stops when not even one phase does. */
  private async checkPlanBudget(story: StoryRun, resumed: boolean): Promise<void> {
    const cwd = this.deps.worktree(story.id);
    if (resumed && !this.deps.git(this.deps.root, "merge-base", "--is-ancestor", "main", `run/${story.id}`).ok) {
      if (!this.deps.git(cwd, "rebase", "main").ok) {
        this.deps.git(cwd, "rebase", "--abort");
        this.stop(story, "main moved while the runner was stopped, and the plan does not rebase onto it cleanly");
      }
      const before = this.deps.usage(cwd, `before ${story.id}.md plan check`);
      this.begin(story, cwd, "plan check", before);
      const budget = plannerBudget(before?.used ?? 0, this.limits);
      // The planner's session read the tree before main moved, so a revision here starts a fresh one.
      const r = await this.checked(story, cwd, { mode: "plan", ...budget }, { outcome: "planned" }, "");
      this.spend();
      this.accept(story, cwd, r);
    }
    for (;;) {
      this.checkStop(story, "the run", true);
      const reading = this.deps.usage(cwd, `before ${story.id}.md run`);
      if (!reading) this.stop(story, "the usage reading failed before the run");
      const phases = story.phases ?? [];
      const g = planBudgetCheck(reading.used, phases.length, this.limits);
      if (g.fits) {
        this.deps.log(`run-queue: ${story.id} plan budget ok: ${phases.length} phase(s) forecast at ${g.forecast} points; 7d ${reading.used}%, ceiling ${this.limits.ceiling}%`);
        break;
      }
      const why = `${phases.length} phase(s) forecast at ${g.forecast} points; the 7-day window is at ${reading.used}%, ceiling ${this.limits.ceiling}%`;
      if (g.room < 1 || story.trimmed) this.stop(story, `window: ${why}. The plan is kept; resume after the window frees up`);
      story.trimmed = true;
      this.save(story);
      this.deps.log(`run-queue: ${story.id} plan over budget (${why}); trimming to ${g.room} phase(s)`);
      this.begin(story, cwd, "trim");
      const run = await this.planner(story, { mode: "trim", maxPhases: g.room, fresh: false, issues: [why] }, this.settings.planner.model, cwd, "trim");
      this.session(story, run.session);
      const r = this.planned(run, cwd, story.id);
      if (!r || r.outcome !== "planned") this.stop(story, `the planner could not trim the plan (log ${run.log})`);
      const checked = await this.checked(story, cwd, { mode: "plan", maxPhases: g.room, fresh: false }, r, run.session);
      this.spend();
      this.accept(story, cwd, checked);
    }
    this.setStatus(story, "running", "running");
  }

  private earlierCosts(story: StoryRun) {
    return this.others(story).flatMap((e) => e.costs ?? []);
  }

  /** Each phase through `conduct`, as the runner does it (docs/meta/procedures/runs.md#after-each-phase). */
  private async runPhases(story: StoryRun): Promise<void> {
    const cwd = this.deps.worktree(story.id);
    let partial = false;
    for (;;) {
      const text = planText(cwd, story.id);
      if (text === null) {
        this.setStatus(story, "merging", "merging");
        return;
      }
      const phases = planPhases(text);
      const at = phases.findIndex((p) => p.name === story.phase);
      if (at < 0) this.stop(story, `the plan has no phase ${story.phase} any more`);
      const phase = phases[at]!;
      // A plan made on a machine with a higher cap must not run its wider phases here.
      const capped = overCap(phase.name, phase.wave, this.deps.unitCap);
      if (capped) this.stop(story, `${capped}; run it where ${UNIT_CAP_ENV} is at least ${phase.wave}, or replan the phase`);
      // A graceful stop lets a partial phase finish its rest: only a new phase waits.
      if (!partial) this.checkStop(story, `phase ${phase.name}`, true);
      partial = false;
      await this.rebaseBeforePhase(story, cwd, phase.name);
      const before = this.deps.usage(cwd, `before ${story.id}.md phase ${phase.name}`);
      if (!before) this.stop(story, `the usage reading failed before phase ${phase.name}`);
      const forecast = phaseForecast(phase.units, story.costs ?? [], this.earlierCosts(story));
      // The ceiling binds each phase too, so lowering it in the limits file stops a running plan at its next phase.
      const { ceiling } = this.limits;
      const over = before.used + forecast >= PHASE_LIMIT ? `limit ${PHASE_LIMIT}%` : before.used + forecast > ceiling ? `ceiling ${ceiling}%` : null;
      if (over) this.stop(story, `phase budget check: the 7-day window is at ${before.used}%, and phase ${phase.name} is forecast at ${forecast.toFixed(1)} points; ${over}`);
      // The total is the accepted plan's: consolidation drops finished phases from the plan file.
      const total = Math.max(story.phases?.length ?? 0, phases.length);
      this.deps.log(`run-queue: ${story.id} phase ${phase.name} of ${total}${story.rest ? " (rest)" : ""} starts: ${phase.units} unit(s), forecast ${forecast.toFixed(1)} points, 7d ${before.used}% (ceiling ${ceiling}%, limit ${PHASE_LIMIT}%)`);
      this.begin(story, cwd, `phase ${phase.name}`, before);
      const run = await this.deps.phase(cwd, story.id, phase.name, story.rest ?? false);
      this.session(story, run.session);
      story.rest = true;
      const { after } = this.spend();
      this.save(story);
      if (!run.ok || run.report === null) this.stop(story, `phase ${phase.name} failed: ${run.line}`);
      if (after && after.resetsAt === before.resetsAt) {
        (story.costs ??= []).push({ phase: phase.name, units: reportUnits(run.report), delta: after.used - before.used });
      }
      const dirty = blockingDirtyPaths(this.deps.git(cwd, "status", "--short").out, story.id, planText(cwd, story.id) ?? text);
      if (dirty.length) this.stop(story, `the run worktree is dirty after phase ${phase.name}: ${dirty.join(", ")}`);
      const outcome = reportOutcome(run.report);
      if (outcome === null) this.stop(story, `the report of phase ${phase.name} has no Outcome`);
      if (outcome === "BLOCKED") this.stop(story, `phase ${phase.name} BLOCKED; read its report in ${RUN_STATE_DIR}/${story.id}/`);
      this.deps.log(`run-queue: ${story.id} phase ${phase.name} ${outcome}`);
      const now = planText(cwd, story.id);
      const next = now === null ? [] : planPhases(now);
      // Consolidation drops a finished phase from the list (conducting.md#consolidate): the next one is then the first left.
      const i = next.findIndex((p) => p.name === phase.name);
      // A PARTIAL phase runs again, so it counts as left.
      const left = i < 0 ? next.length : next.length - i - (outcome === "PARTIAL" ? 0 : 1);
      this.deps.log(`run-queue: ${remainingLine(this.after(story), story.id, left, this.plansLimitNote(story))}`);
      if (outcome === "PARTIAL") {
        partial = true;
        continue;
      }
      story.rest = false;
      if (now === null) continue;
      const following = i < 0 ? next[0] : next[i + 1];
      if (!following) this.stop(story, `phase ${phase.name} was the last, but the plan was not consolidated away`);
      story.phase = following.name;
      this.save(story);
    }
  }

  /**
   * Counts a merged plan off the limits file's `plans`, so the file says how many more this run may merge. The
   * user's latest edit is read first and kept. A file that does not parse is left for the user to fix, and the count
   * drops in the last good limits only.
   */
  private countMerge(): void {
    const { plans } = this.refreshLimits();
    if (plans === null) return;
    const next: RunLimits = { ...this.current, plans: Math.max(0, plans - 1) };
    const text = this.deps.limits();
    if (text !== null && typeof parseLimits(text) !== "string") {
      const out = formatLimits(next);
      this.deps.writeLimits(out);
      this.limitsText = out;
    }
    this.current = next;
    this.deps.log(`run-queue: plans limit: ${next.plans} more plan(s) may merge in this run`);
  }

  /** When the plans limit ends this run before the plans after `story`, the note that says so; else empty. */
  private plansLimitNote(story: StoryRun): string {
    const { plans } = this.refreshLimits();
    const after = this.after(story).length;
    const more = plans === null ? after : Math.max(0, plans - 1);
    if (more >= after) return "";
    return more ? `; the plans limit lets ${more} more merge in this run` : `; the plans limit ends this run after ${story.id}`;
  }

  /** The end of a run in a worktree (docs/meta/procedures/runs.md#running-in-a-worktree, step 5). */
  private async merge(story: StoryRun): Promise<void> {
    const { root } = this.deps;
    const cwd = this.deps.worktree(story.id);
    const branch = `run/${story.id}`;
    // The audit, the retro and the optimize run in the run worktree, so the merge below carries their commits to main.
    if (story.spec.kind === REFILL_KIND) await this.audit(story, cwd);
    await this.retro(story, cwd);
    await this.optimize(story, cwd);
    if (this.mainMoved(story)) {
      this.checkStop(story, "the rebase onto main");
      const changed = await this.rebaseOntoMain(story, cwd, "rebase");
      if (buildReads(changed)) {
        this.checkStop(story, "the verify after the rebase");
        if (!(await this.deps.npm(cwd, "verify"))) this.stop(story, "the full verify failed after the rebase onto main; see tmp/logs/verify-last.log in the run worktree");
      }
      // In the worktree, before the fold, so both readings land in main's usage history with the run's others.
      this.spend();
      this.save(story);
    }
    // A merge commit groups the run on main (`git log --first-parent`, `git revert -m 1`); main must still be an
    // ancestor, so the commit adds nothing the verify did not see.
    if (!this.deps.git(root, "merge-base", "--is-ancestor", "main", branch).ok) this.stop(story, `main moved past ${branch} after the rebase; resume to rebase again`);
    this.deps.log(`run-queue: ${story.id} merging ${branch} into main`);
    const merge = this.gitMain("merge", "--no-ff", "--no-edit", "-m", `${story.id}: merge ${branch} [skip-cd]`, branch);
    if (!merge.ok) this.stop(story, `git merge --no-ff ${branch} refused: ${merge.out}`);
    await this.deps.npm(root, "fold-run-state", relative(root, cwd));
    for (const args of [
      ["worktree", "remove", cwd],
      ["branch", "-d", branch],
    ]) {
      const r = this.deps.git(root, ...args);
      if (!r.ok) this.stop(story, `git ${args.join(" ")} refused: ${r.out}`);
    }
    this.deps.log(`run-queue: ${story.id} run state folded into main, worktree and branch removed`);
    delete story.phase;
    delete story.rest;
    this.previous = story.id;
    const ledger = closeOpportunity(root, story.spec);
    if (ledger.line) this.deps.log(`run-queue: ${ledger.line}`);
    this.setStatus(story, "done", ledger.files.length ? `merged, opportunity ${story.spec.opportunity} done` : "merged", ledger.files);
    this.deps.log(`run-queue: ${story.id} merged into main`);
  }

  /** Whether local main has commits the run branch lacks. */
  private mainMoved(story: StoryRun): boolean {
    return !this.deps.git(this.deps.root, "merge-base", "--is-ancestor", "main", `run/${story.id}`).ok;
  }

  /**
   * Rebases the run branch onto local main, measured as `step`; on a conflict the run-merger agent settles it, or the
   * runner stops for the user. Returns the paths main changed since the branch's old base. The caller ends the step.
   */
  private async rebaseOntoMain(story: StoryRun, cwd: string, step: string): Promise<string[]> {
    const branch = `run/${story.id}`;
    this.deps.log(`run-queue: ${story.id} rebasing ${branch} onto main (${step})`);
    this.begin(story, cwd, step);
    const base = this.deps.git(cwd, "merge-base", "main", "HEAD").out;
    const changed = this.deps.git(this.deps.root, "diff", "--name-only", base, "main").out.split("\n");
    if (!this.deps.git(cwd, "rebase", "main").ok) {
      this.deps.git(cwd, "rebase", "--abort");
      this.deps.log(`run-queue: ${story.id} rebase conflicted; the run-merger agent takes over`);
      const result = resultPath(cwd, { id: story.id, role: "run-merger" });
      const s = this.settings;
      const run = await this.deps.agent({ role: "run-merger", id: story.id, model: s.checker.model, effort: s.checker.effort, cwd, prompt: mergerPrompt(story.id, cwd, result) });
      this.session(story, run.session);
      const r = run.result as MergerResult | null;
      if (r?.outcome !== "rebased") this.stop(story, `the rebase onto main needs the user: ${r?.note ?? `see ${run.log}`}`);
    }
    return changed;
  }

  /**
   * The rebase between phases (docs/meta/procedures/runs.md#after-each-phase): before a phase starts, never before a
   * partial phase's rest, whose unit worktrees may still branch from the old commits. No verify follows: the next
   * conductor's baseline takes main's changes in. A tracked change left in the worktree defers it to the next phase.
   */
  private async rebaseBeforePhase(story: StoryRun, cwd: string, phase: string): Promise<void> {
    if (story.rest || !this.mainMoved(story)) return;
    const dirty = this.deps.git(cwd, "status", "--porcelain", "--untracked-files=no").out.trim();
    if (dirty) {
      this.deps.log(`run-queue: ${story.id} main moved, but the run worktree has uncommitted changes; the rebase waits for a later phase`);
      return;
    }
    await this.rebaseOntoMain(story, cwd, `rebase before phase ${phase}`);
    this.spend();
    this.save(story);
  }

  private stepDone(story: StoryRun, step: string): boolean {
    return (story.spent ?? []).some((e) => e.step === step);
  }

  /**
   * A refill's audit (`standing-epics.md#the-auditor`), after its phases and before the retro: the auditor, on the
   * stories the run branch added, then the refill's outcome in its story's state file for the back-off. An auditor
   * that fails is logged, and the runner goes on. A resumed story that already has the step recorded skips it.
   */
  private async audit(story: StoryRun, cwd: string): Promise<void> {
    if (this.stepDone(story, "audit") || story.refill) return;
    const added = refillAdded((...args) => this.deps.git(cwd, ...args), story.id);
    // Counted before the auditor, which turns an `auto` story that fails to `review`.
    const outcome = refillOutcome(cwd, added, this.deps.now());
    if (added.length) {
      const s = this.settings;
      this.checkStop(story, "the audit");
      this.begin(story, cwd, "audit");
      const run = await this.deps.agent({ role: "auditor", id: story.id, model: s.checker.model, effort: s.checker.effort, cwd, prompt: auditorPrompt(story.spec.epic ?? "", story.id, added, cwd) });
      this.session(story, run.session);
      this.deps.log(`run-queue: ${auditLogLine(story.id, run)}`);
      this.spend();
    } else this.deps.log(`run-queue: the refill ${story.id} added no story; no audit`);
    story.refill = outcome;
    this.save(story);
    this.deps.log(`run-queue: refill ${story.id}: ${outcome.written} story(ies) written, ${outcome.auto} auto`);
  }

  /**
   * The retro, in the run worktree before the rebase and the merge, so its idea reaches main with the run and the
   * next planner reads it. A resumed story that already has the step recorded skips it.
   */
  private async retro(story: StoryRun, cwd: string): Promise<void> {
    if (this.stepDone(story, "retro")) return;
    const reports = join(cwd, "tmp", "state", "full-runs");
    const inefficient = existsSync(reports)
      ? readdirSync(reports)
          .filter((f) => f.startsWith(`${story.id}-phase-`) && f.endsWith(".md"))
          .map((f) => `${f}: ${reportInefficient(readFileSync(join(reports, f), "utf8"))}`)
      : [];
    const s = this.settings;
    this.checkStop(story, "the retro");
    this.begin(story, cwd, "retro");
    const run = await this.deps.agent({ role: "retro", id: story.id, model: s.checker.model, effort: s.checker.effort, cwd, prompt: retroPrompt(story.id, story.sessions ?? [], inefficient, storySpentLine(story)) });
    this.deps.log(`run-queue: retro for ${story.id} exit ${run.exit}, log ${run.log}`);
    this.retroExit = run.exit;
    this.spend();
    this.save(story);
    this.deps.log(`run-queue: ${storySpentLine(story)}`);
  }

  /**
   * When the retro exited 0, applies its tips in the run worktree (`npm run optimize -- --in-place`), waited for:
   * the applier's commits sit on the run's branch and the merge lands them. A failure is logged and does not stop the runner.
   */
  private async optimize(story: StoryRun, cwd: string): Promise<void> {
    if (this.stepDone(story, "optimize") || (this.retroExit !== null && this.retroExit !== 0)) return;
    const { root } = this.deps;
    const log = tmpRel("logs", "queue", `optimize-${story.id}.log`);
    this.begin(story, cwd, "optimize");
    this.deps.log(`run-queue: optimize for ${story.id} started in ${relative(root, cwd)}, log ${log}`);
    const exit = await this.deps.runLogged(cwd, join(root, log), "npm", ["run", "-s", "optimize", "--", "--in-place", story.id]);
    this.deps.log(exit === null ? `run-queue: optimize for ${story.id} did not start` : `run-queue: optimize for ${story.id} exit ${exit}, log ${log}`);
    this.spend();
    this.save(story);
    this.deps.log(`run-queue: ${storySpentLine(story)}`);
  }
}

// ── Command line ──

/** The runner's lock: its pid, then `merged N` once this run has merged a plan. */
function lockPath(): string {
  return join(REPO_ROOT, tmpRel("state", "queues", "runner.lock"));
}

/** Set in the runner child's environment, so it runs the loop instead of starting another child. */
const QUEUE_CHILD_ENV = "RUN_QUEUE_CHILD";
/** Set in the environment of a child a reload started: the lock is its launcher's, and the limits file's stop stands. */
const QUEUE_RELOAD_ENV = "RUN_QUEUE_RELOADED";
/** The run's default ceiling, fixed by the launcher from its reading at launch, so every child, reloaded or not, keeps it. */
const QUEUE_DEFAULT_CEILING_ENV = "RUN_QUEUE_DEFAULT_CEILING";

/** The default ceiling and the reason for it, from one usage reading at launch. */
function launchCeiling(): { ceiling: number; why: string } {
  const reading = readUsage(REPO_ROOT, "queue launch");
  const ceiling = defaultCeiling(reading?.used ?? null);
  const why = reading ? `7d ${reading.used}% at launch + ${DEFAULT_CEILING_HEADROOM}, at most ${DEFAULT_CEILING_MAX}%` : `no usage reading at launch, so ${DEFAULT_CEILING_MAX}%`;
  return { ceiling, why };
}

/** The runner's log, which a run's output goes to: tmp/logs/queue/runner.log. */
export function runnerLogPath(root = REPO_ROOT): string {
  return join(root, tmpRel("logs", "queue", "runner.log"));
}

const STAMP_PARTS = new Intl.DateTimeFormat("en-US", {
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
  timeZoneName: "shortGeneric",
});

/** A log line's time stamp in the machine's local time zone, to the minute, with the zone's generic code: 2026-12-05 10:34 ET. */
export function logStamp(at = new Date()): string {
  const part = Object.fromEntries(STAMP_PARTS.formatToParts(at).map((p) => [p.type, p.value]));
  return `${part.year}-${part.month}-${part.day} ${part.hour}:${part.minute} ${part.timeZoneName}`;
}

function alive(pid: number): boolean {
  try {
    process.kill(pid, 0);
    return true;
  } catch {
    return false;
  }
}

export { opportunitySummary, statusLines };

export type QueueArgs = { mode: "run" | "stop" | "reload" | "status"; resume: boolean; ceiling?: number; plans?: number; when?: StopWhen };

const USAGE = `Usage: npm run run-queue -- [--resume] [--ceiling PERCENT] [--plans N] | --stop [${STOP_WHENS.join("|")}] | --reload | --status`;

/** Parses the command line; throws an Error whose message names the problem and the usage. */
export function parseArgs(argv: string[]): QueueArgs {
  const out: QueueArgs = { mode: "run", resume: false };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i]!;
    if (arg === "--resume") out.resume = true;
    else if (arg === "--skip-retro") out.skipRetro = true;
    else if (arg === "--stop") {
      out.mode = "stop";
      if (isStopWhen(argv[i + 1] ?? "")) out.when = argv[++i] as StopWhen;
    }
    else if (arg === "--status") out.mode = "status";
    else if (arg === "--reload") out.mode = "reload";
    else if (arg === "--ceiling") {
      const n = Number(argv[++i]);
      if (!validCeiling(n)) throw new Error(`--ceiling needs a percentage of the 7-day window, above 0 and at most 100\n${USAGE}`);
      out.ceiling = n;
    } else if (arg === "--plans") {
      const n = Number(argv[++i]);
      if (!Number.isInteger(n) || n < 1) throw new Error(`--plans needs a whole number of plans, at least 1\n${USAGE}`);
      out.plans = n;
    } else if (arg.startsWith("--")) throw new Error(`unknown option ${arg}\n${USAGE}`);
    else throw new Error(`the runner takes no queue name (there is one queue, the product backlog): ${arg}\n${USAGE}`);
  }
  return out;
}

async function main(): Promise<void> {
  let args: QueueArgs;
  let cap: number;
  try {
    args = parseArgs(process.argv.slice(2));
    cap = unitCap();
  } catch (e) {
    console.error(`run-queue: ${(e as Error).message}`);
    process.exit(2);
  }
  if (args.mode !== "status" && !existsSync(join(REPO_ROOT, BACKLOG_QUEUE_FILE))) {
    console.error(`run-queue: no ${BACKLOG_QUEUE_FILE}`);
    process.exit(2);
  }
  const name = "the runner";
  const lock = lockPath();
  const [pidLine = "", mergedLine = ""] = existsSync(lock) ? readFileSync(lock, "utf8").split("\n") : [];
  const holder = Number(pidLine.trim()) || 0;
  // A child a reload started finds the lock still held by its launcher, which waits on it.
  const reloaded = process.env[QUEUE_RELOAD_ENV] === "1";
  const running = holder > 0 && alive(holder) && !(reloaded && holder === process.ppid);
  const mergedSoFar = Number(/^merged (\d+)$/.exec(mergedLine.trim())?.[1] ?? 0);
  const limitsFile = limitsPath(REPO_ROOT);
  const limitsRel = relative(REPO_ROOT, limitsFile);
  const limitsText = existsSync(limitsFile) ? readFileSync(limitsFile, "utf8") : null;
  const existing = limitsText === null ? null : parseLimits(limitsText);
  if (args.mode === "status") {
    for (const line of statusLines(loadBacklog(REPO_ROOT))) console.log(line);
    console.log(existing === null ? `limits: no ${limitsRel}` : typeof existing === "string" ? `limits: ${limitsRel} is not usable: ${existing}` : `limits: ${limitsLine(existing)}`);
    console.log(running ? `running, pid ${holder}, ${mergedSoFar} plan(s) merged in this run` : "not running");
    return;
  }
  if (args.mode === "reload") {
    if (!running) {
      console.log(`run-queue: ${name} is not running`);
      return;
    }
    if (existing === null || typeof existing === "string") {
      console.error(`run-queue: ${limitsRel} is ${existing === null ? "missing" : `not usable (${existing})`}; the runner reloads only through it: fix it, or stop the runner and start it again`);
      process.exit(2);
    }
    writeFileSync(limitsFile, formatLimits({ ...existing, reload: true }));
    console.log(`run-queue: asked ${name} (pid ${holder}) to reload at its next phase or story, in ${limitsRel}`);
    return;
  }
  if (args.mode === "stop") {
    const when = args.when ?? "now";
    if (!running) {
      console.log(`run-queue: ${name} is not running`);
      return;
    }
    if (existing === null) {
      // A runner started before the limits file existed reads no file: it stops on a signal instead.
      process.kill(holder, "SIGTERM");
      console.log(`run-queue: ${name} (pid ${holder}) has no limits file; sent SIGTERM, so it stops after its running step`);
      return;
    }
    if (typeof existing === "string") {
      console.error(`run-queue: ${limitsRel} is not usable (${existing}); fix it, then ask the stop again`);
      process.exit(2);
    }
    const asked = stopLimits(existing, when);
    writeFileSync(limitsFile, formatLimits(asked));
    console.log(`run-queue: asked ${name} (pid ${holder}) to stop ${when}, in ${limitsRel}: ${limitsLine(asked)}`);
    return;
  }
  if (running) {
    console.error(`run-queue: ${name} is already running, pid ${holder}`);
    process.exit(2);
  }
  const flags = { ceiling: args.ceiling, plans: args.plans, skipRetro: args.skipRetro };
  if (typeof existing === "string" && flags.ceiling === undefined && flags.plans === undefined) {
    console.error(`run-queue: ${limitsRel} is not usable (${existing}); fix it, or pass --plans N or --ceiling PERCENT\n${USAGE}`);
    process.exit(2);
  }
  const limits = launchLimits(typeof existing === "string" ? null : existing, flags, reloaded, args.resume);
  if (!limits) {
    console.error(`run-queue: set a limit: --plans N or --ceiling PERCENT (no ${limitsRel} to take them from)\n${USAGE}`);
    process.exit(2);
  }
  // The last run merged every plan its limit allowed; a reload's child still starts, and ends at its next story.
  if (limits.plans === 0 && !reloaded) {
    console.error(`run-queue: ${limitsRel} has no plan left (plans 0); pass --plans N to run more\n${USAGE}`);
    process.exit(2);
  }
  if (process.env[QUEUE_CHILD_ENV] !== "1") {
    // The runner runs in the foreground, in a child whose output (its children's included) this process copies to the
    // terminal and to the runner's log; the checks above already ran here. A child that exits RELOAD_EXIT is started
    // again with no arguments, so it loads the code as it now stands and keeps the limits file as it is.
    const log = runnerLogPath();
    mkdirSync(dirname(log), { recursive: true });
    const out = createWriteStream(log, { flags: "a" });
    const emit = (text: string | Buffer) => {
      process.stdout.write(text);
      out.write(text);
    };
    out.write(`\n${logStamp()} run-queue: launch: npm run run-queue -- ${process.argv.slice(2).join(" ")}\n`);
    const logLine = `run-queue: log ${relative(REPO_ROOT, log)}\n`;
    let child: ChildProcess | null = null;
    // Ctrl-C reaches the child through the terminal's process group, so this process only waits; a SIGTERM sent here is passed on.
    process.on("SIGINT", () => {});
    process.on("SIGTERM", () => child?.kill("SIGTERM"));
    let argv = process.argv.slice(2);
    // Read even when the file sets a ceiling, so a ceiling cleared mid-run falls back to this run's default.
    const fallback = launchCeiling();
    if (limits.ceiling === null) emit(`${logStamp()} run-queue: default ceiling ${fallback.ceiling}% (${fallback.why})\n`);
    let env: NodeJS.ProcessEnv = { ...process.env, [QUEUE_CHILD_ENV]: "1", [QUEUE_DEFAULT_CEILING_ENV]: String(fallback.ceiling) };
    let code: number;
    for (;;) {
      const c = spawn(process.execPath, [...process.execArgv, process.argv[1]!, ...argv], { cwd: process.cwd(), env, stdio: ["ignore", "pipe", "pipe"] });
      child = c;
      emit(`run-queue: ${name} running, pid ${c.pid}\n${logLine}`);
      c.stdout!.on("data", (chunk: Buffer) => emit(chunk));
      c.stderr!.on("data", (chunk: Buffer) => {
        process.stderr.write(chunk);
        out.write(chunk);
      });
      code = await new Promise<number>((done) => {
        c.on("error", (e) => {
          console.error(`run-queue: could not start the runner: ${e.message}`);
          done(1);
        });
        c.on("close", (exit, signal) => done(exit ?? (signal ? 128 + (osConstants.signals[signal] ?? 0) : 1)));
      });
      if (code !== RELOAD_EXIT) break;
      emit(`${logStamp()} run-queue: ${name} reloading: starting again on the current code\n`);
      argv = [];
      env = { ...env, [QUEUE_RELOAD_ENV]: "1" };
    }
    await new Promise<void>((done) => out.end(done));
    process.stdout.write(`run-queue: ${name} exited ${code}\n${logLine}`);
    process.exit(code);
  }
  mkdirSync(dirname(limitsFile), { recursive: true });
  writeFileSync(limitsFile, formatLimits(limits));
  // A child an older launcher started has no default from it, and takes its own reading.
  const passed = Number(process.env[QUEUE_DEFAULT_CEILING_ENV] ?? "");
  const runCeiling = process.env[QUEUE_DEFAULT_CEILING_ENV] && validCeiling(passed) ? passed : launchCeiling().ceiling;
  console.log(`run-queue: limits in ${limitsRel}: ${limitsLine(limits, runCeiling)}`);
  mkdirSync(dirname(lock), { recursive: true });
  const mergedBefore = reloaded ? mergedSoFar : 0;
  writeFileSync(lock, `${process.pid}\n${mergedBefore ? `merged ${mergedBefore}\n` : ""}`);
  let asked = false;
  const onSignal = (signal: NodeJS.Signals) => {
    if (asked) {
      console.log(`run-queue: second ${signal}, ending every running process now`);
      killActive();
      rmSync(lock, { force: true });
      process.exit(130);
    }
    asked = true;
    console.log(`run-queue: ${signal}: stopping once the running step finishes (send it again to stop now)`);
  };
  process.on("SIGINT", onSignal);
  process.on("SIGTERM", onSignal);
  const deps: Deps = {
    root: REPO_ROOT,
    unitCap: cap,
    planCheck: (cwd, id) => {
      const file = planFile(cwd, id);
      return file === null ? { issues: [], notes: [] } : planIssues(cwd, file);
    },
    now: () => new Date(),
    log: (line) => console.log(`${logStamp()} ${line}`),
    usage: readUsage,
    worktree: (id) => worktreePath(id),
    makeWorktree: (id) => makeWorktree(id),
    agent: runAgent,
    subagents: subagentSpans,
    phase: (cwd, id, phase, rest) => runPhase(cwd, id, phase, rest),
    git,
    npm: npmRun,
    runLogged,
    pause,
    stopRequested: () => asked,
    limits: () => (existsSync(limitsFile) ? readFileSync(limitsFile, "utf8") : null),
    writeLimits: (text) => writeFileSync(limitsFile, text),
    merged: (count) => writeFileSync(lock, `${process.pid}\nmerged ${count}\n`),
  };
  let code = 1;
  try {
    code = await new QueueRun(deps, { resume: args.resume, merged: mergedBefore, defaultCeiling: runCeiling }).run();
  } finally {
    if (code === RELOAD_EXIT) {
      // The launcher holds the lock until the next child takes it, keeping the plans merged so far.
      const kept = readFileSync(lock, "utf8").split("\n")[1] ?? "";
      writeFileSync(lock, `${process.ppid}\n${kept ? `${kept}\n` : ""}`);
    } else {
      rmSync(lock, { force: true });
      for (const line of opportunitySummary()) console.log(line);
    }
  }
  process.exit(code);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) void main();
