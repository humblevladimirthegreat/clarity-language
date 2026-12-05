// Plans and runs the tickets of a queue one after another, unattended (docs/meta/procedures/queues.md).
//
// Run: npm run run-queue -- <queue> [--resume] [--ceiling PERCENT] [--plans N]   run the queue from its first ticket not done,
//        in the foreground: after its launch checks it starts itself again as a child and copies the child's output
//        to the terminal and to tmp/logs/queue/<queue>.log (appended to by each launch), exiting with its code;
//        a child that exits RELOAD_EXIT is started again, on the code as it now stands
//      npm run run-queue -- <queue> --stop [now|after-phase|after-plan]   ask a running queue to stop (default now)
//      npm run run-queue -- <queue> --reload      ask a running queue to start again at its next phase or ticket
//      npm run run-queue -- <queue> --status      print each ticket's status, any stop, and the limits
//   <queue>    a queue file in the queues folder (QUEUES_DIR of scripts/lib/plan-paths.ts), by name (`grammar-tables`) or path
//   --resume   clear the stop recorded on the current ticket and carry on
//   --ceiling  the share of the 7-day window the queue may fill, for this run: the planner plans to it, a plan
//              whose forecast would pass it does not start, and a phase whose forecast would pass it does not start.
//              The only ceiling: a queue file holds none.
//   --plans    merge at most N plans in this run, then exit 0 before planning the next ticket; no stop is recorded.
//              No cap when absent (needs --ceiling). The budget checks still stop the queue sooner when they would.
//              The queue lowers the file's `plans` by one at each merge, so it always says how many more may merge.
//
// The limits live in the limits file, tmp/state/queues/<queue>.limits.json (scripts/lib/run-queue-limits.ts):
// `--ceiling` and `--plans` only write it (replacing it whole; with neither, its limits stand), every launch clears its
// stop and reload (a launch a reload made keeps the stop), `--stop` writes its stop or lowers its plans, and `--reload` its reload. The running queue reads it again at each point that checks a limit, so an edit
// takes effect there; a file that does not parse is logged and the last good limits stand. A run needs a limit in
// the file or a flag; with only plans the ceiling is the 7-day use at launch plus 20, at most 98.
//
// For each ticket: make the run worktree, plan the ticket's proposal or part (the planner agent, with a planner
// trial while one is pending), check the plan, run the plan budget check on the 7-day window, run each phase
// through `conduct` with the runner's phase budget check and checks, rebasing onto main before each phase when main
// has moved, then rebase, merge into main, fold the
// run state and remove the worktree. Before the rebase, in that worktree: the retro, and after a retro that exits 0
// `npm run optimize -- --in-place <id>` (output in tmp/logs/queue/optimize-<id>.log), so the merge carries both. Git writes in the main checkout
// retry while the launcher holds its index.lock. Any stop records its reason in the queue file, commits it,
// and exits 3; `--resume` clears the stop and carries on from where the ticket stood. `--status`, and the queue
// when it exits, end with the optimization ledger's open opportunities.
//
// Graceful stop: the first SIGINT or SIGTERM (`kill -TERM <pid>`), or `stop` true in the limits file, lets the running phase or agent
// finish, then stops before anything new starts and records the stop. Ending sooner without a stop is the plans
// count's: `plans` 0 ends the run at the next phase boundary and 1 after the next merge, exiting 0 (`--stop
// after-phase` and `--stop after-plan` write those). A second signal ends every child process group and exits at once.
//
// Reload: `reload` in the limits file ends the child where `plans` 0 would, or between tickets, with no
// stop recorded and the queue file saved; the child leaves the lock to the launcher (its pid, with the plans merged so
// far, for `--status`; the plans left are in the limits file), and the launcher starts a new child with only the queue's name, which keeps the limits file's stop.
import { type ChildProcess, spawn } from "node:child_process";
import { appendFileSync, createWriteStream, existsSync, mkdirSync, readFileSync, readdirSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { constants as osConstants } from "node:os";
import { basename, dirname, join, relative, resolve } from "node:path";
import { pathToFileURL } from "node:url";

import { REPO_ROOT } from "../src/repo-paths.js";
import { tmpRel } from "../src/tmp-paths.ts";
import { PROPOSALS_DRAFT_DIR, PROPOSALS_ACCEPTED_DIR, RUN_STATE_DIR, newPlanFile, planFile, proposalFile, queueFile, runStateDir } from "./lib/plan-paths.ts";
import { checkPrompt, mergerPrompt, plannerPrompt, retroPrompt, type PlanAsk } from "./lib/run-queue-prompts.ts";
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
  runPhase,
  runLogged,
  worktreePath,
  type AgentLaunch,
  type AgentRun,
  type Git,
  type PhaseRun,
  type Reading,
} from "./lib/run-queue-procs.ts";
import {
  DEFAULT_CEILING_HEADROOM,
  DEFAULT_CEILING_MAX,
  defaultCeiling,
  PHASE_LIMIT,
  blockingDirtyPaths,
  buildReads,
  insertCarryover,
  loadQueue,
  nextTicket,
  phaseForecast,
  planBudgetCheck,
  planPhases,
  plannerBudget,
  points,
  proposalName,
  queueSpentLine,
  reportInefficient,
  reportOutcome,
  remainingLine,
  reportUnits,
  saveQueue,
  ticketSpentLine,
  validCeiling,
  type AgentSetting,
  type Carryover,
  type Queue,
  type Ticket,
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
import { LEDGER_PATH, opportunityLines, parseLedger } from "./optimization-ledger.ts";
import { UNIT_CAP_ENV, overCap, unitCap } from "./lib/unit-cap.ts";

// ── Dependencies ──

/** Everything the loop does outside its own state, so a test can put fakes in its place. */
export type Deps = {
  /** The main checkout. */
  root: string;
  queueFile: string;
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
  /** Writes the limits file: the queue does so only to count a merged plan off `plans`. */
  writeLimits(text: string): void;
  /** Told the count each time this run merges a plan. */
  merged(count: number): void;
  /** This machine's unit cap (scripts/lib/unit-cap.ts): the most units a phase's wave may hold. */
  unitCap: number;
};

type PlannerResult = { outcome: "planned" | "blocked"; carryover?: Carryover | null; blocking?: string };
type CheckResult = { verdict: "pass" | "revise"; issues?: string[]; winner?: "A" | "B"; reason?: string };
type CheckRounds = { ok: true; result: PlannerResult; rounds: number } | { ok: false; why: string };
type TrialSide = Extract<CheckRounds, { ok: true }> | { ok: false; why: string; blocked?: PlannerResult };
type MergerResult = { outcome: "rebased" | "stopped"; note?: string };

class Stop extends Error {}
/** Thrown at a phase boundary when the limits file asks for a reload: nothing is half done and no stop is recorded. */
class Reload extends Error {}
/** Thrown at a phase boundary when the limits file has no plan left: the run ends there, and no stop is recorded. */
class NoPlansLeft extends Error {}

/** The child's exit code that asks the launcher to start the queue again, on the code as it now stands. */
export const RELOAD_EXIT = 75;

/** How often a git write in the main checkout is retried while another process holds its index.lock, and how far apart. */
export const INDEX_LOCK_RETRIES = 3;
export const INDEX_LOCK_PAUSE_MS = 2000;

/** The plan's text in a worktree, ready or active; null once it was deleted. */
function planText(cwd: string, id: string): string | null {
  const file = planFile(cwd, id);
  return file === null ? null : readFileSync(file, "utf8");
}

// ── The queue loop ──

export class QueueRun {
  private queue: Queue;
  private readonly name: string;
  private resume: boolean;
  /** The last good limits read from the limits file, and the text they were read from. */
  private current: RunLimits = { ceiling: null, plans: null, stop: false, reload: false };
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
  private open:{ ticket: Ticket; cwd: string; step: string; before: Reading | null } | null = null;

  /**
   * The limits come from `base.limits()`, read again at each check; `resume` clears the current ticket's stop;
   * `merged` is the plans this run merged before a reload; `defaultCeiling` is the ceiling while the limits file sets
   * none, fixed at launch (`defaultCeiling` of run-queue-state.ts), the max when not given.
   */
  constructor(base: Deps, options: { resume: boolean; merged?: number; defaultCeiling?: number }) {
    this.deps = this.logged(base);
    this.queue = loadQueue(base.queueFile);
    this.name = basename(base.queueFile).replace(/\.json$/, "");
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
   * pass through here.
   */
  private logged(base: Deps): Deps {
    const elapsed = (since: Date) => {
      const s = Math.round((base.now().getTime() - since.getTime()) / 1000);
      return s < 60 ? `${s}s` : `${Math.floor(s / 60)}m${String(s % 60).padStart(2, "0")}s`;
    };
    return {
      ...base,
      agent: async (launch) => {
        const what = `${launch.id} ${launch.role}${launch.tag ? `[${launch.tag}]` : ""}`;
        const since = base.now();
        base.log(`run-queue: ${what} starts (${launch.model}, ${launch.effort}), log ${relative(base.root, agentLogPath(launch, base.root))}`);
        const run = await base.agent(launch);
        base.log(`run-queue: ${what} finished, exit ${run.exit}${run.result === null ? ", no result file" : ""}, ${elapsed(since)}`);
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

  /** The phase price and the ceiling the planner's budget, the plan budget check and the phase budget check use. */
  private get limits(): { phasePrice: number; ceiling: number } {
    return { phasePrice: this.queue.settings.phasePrice, ceiling: this.refreshLimits().ceiling ?? this.defaultCeiling };
  }

  /**
   * Runs tickets until the queue is done, `plans` tickets have merged or a stop asks to end between plans (0), it
   * stops (3), or a reload in the limits file ends it at a phase or ticket boundary (RELOAD_EXIT).
   */
  async run(): Promise<number> {
    for (;;) {
      const ticket = nextTicket(this.queue);
      if (!ticket) {
        this.deps.log(`run-queue: ${this.name} done, every ticket merged`);
        this.deps.log(`run-queue: ${this.name} used ${queueSpentLine(this.queue)} in all`);
        return 0;
      }
      // Checked before the next ticket's stop too, so a stopped ticket is left as it is. Between plans nothing is
      // half done, so any stop in the limits file ends the run here with no stop recorded.
      const { plans, stop, reload } = this.refreshLimits();
      const end = plans === 0 ? `${this.merged} plan(s) merged, no plan left in the plans limit` : stop ? "stop in the limits file" : null;
      if (end) {
        this.deps.log(`run-queue: ${end}; ${ticket.id} is next`);
        this.deps.log(`run-queue: ${this.name} has used ${queueSpentLine(this.queue)} so far`);
        return 0;
      }
      // A stopped ticket waits for --resume, which the reloaded queue would not carry: it reloads at the next boundary.
      if (reload && !ticket.stop) {
        this.deps.log(`run-queue: reload in the limits file; starting again before ${ticket.id}`);
        return RELOAD_EXIT;
      }
      let resumed = false;
      if (ticket.stop) {
        if (!this.resume) {
          this.deps.log(`run-queue: ${ticket.id} is stopped (${ticket.stop.reason}); answer it, then run again with --resume`);
          return 3;
        }
        this.deps.log(`run-queue: resuming ${ticket.id} at status ${ticket.status} (was: ${ticket.stop.reason})`);
        delete ticket.stop;
        this.resume = false;
        resumed = true;
        this.save();
      }
      try {
        await this.advance(ticket, resumed);
        this.merged++;
        this.deps.merged(this.merged);
        this.countMerge();
      } catch (e) {
        if (e instanceof Stop) {
          this.deps.log(`run-queue: ${this.name} has used ${queueSpentLine(this.queue)} so far`);
          return 3;
        }
        if (e instanceof Reload) return RELOAD_EXIT;
        if (e instanceof NoPlansLeft) {
          this.deps.log(`run-queue: ${this.name} has used ${queueSpentLine(this.queue)} so far`);
          return 0;
        }
        throw e;
      }
    }
  }

  private save(): void {
    saveQueue(this.deps.queueFile, this.queue);
  }

  /**
   * Starts measuring a step's usage from `before`, a reading already taken, or else from a new one. The labels
   * pair as `before <id>.md <step>` / `after <id>.md <step>`, so `usage-window --deltas` shows the step too.
   */
  private begin(ticket: Ticket, cwd: string, step: string, before?: Reading | null): void {
    this.open = { ticket, cwd, step, before: before === undefined ? this.deps.usage(cwd, `before ${ticket.id}.md ${step}`) : before };
  }

  /**
   * Ends the step being measured: takes the `after` reading, records the step's points in `ticket.spent` (null when
   * a reading failed or the window reset in between) and logs them. The caller's next save writes them.
   */
  private spend(): { after: Reading | null; points: number | null } {
    const o = this.open;
    if (!o) return { after: null, points: null };
    this.open = null;
    const after = this.deps.usage(o.cwd, `after ${o.ticket.id}.md ${o.step}`);
    const used = o.before && after && after.resetsAt === o.before.resetsAt ? Math.round((after.used - o.before.used) * 10) / 10 : null;
    (o.ticket.spent ??= []).push({ step: o.step, points: used });
    if (used !== null) this.deps.log(`run-queue: ${o.ticket.id} ${o.step} used ${points(used)} points; 7d ${after!.used}%`);
    else this.deps.log(`run-queue: ${o.ticket.id} ${o.step} usage not measured: ${o.before && after ? "the 7-day window reset during it" : "a usage reading failed"}`);
    return { after, points: used };
  }

  /** Commits the queue file alone in the main checkout. */
  private commitQueue(message: string): void {
    const rel = relative(this.deps.root, this.deps.queueFile);
    this.gitMain("add", "--", rel);
    this.gitMain("commit", "-m", `queue ${this.name}: ${message} [skip-cd]`, "--", rel);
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

  /** Records a stop, moves a started run's state into git, commits the queue file and ends the loop. */
  private stop(ticket: Ticket, reason: string): never {
    // The step the stop ends still used the window: record it, so the commit below carries it.
    if (this.open?.ticket === ticket) this.spend();
    ticket.stop = { reason, at: this.deps.now().toISOString() };
    // A merging run's proposal is already consolidated, so its run state would land on main: only a running one moves.
    if (ticket.status === "running") this.moveRunState(ticket);
    this.save();
    this.commitQueue(`stopped at ${ticket.id}: ${reason}`);
    this.deps.log(`run-queue: STOPPED at ${ticket.id} (${ticket.status}): ${reason}`);
    this.deps.log(`run-queue: resume with npm run run-queue -- ${this.name} --resume`);
    throw new Stop(reason);
  }

  /**
   * The graceful stop: between steps, never inside one. A signal or the limits file's `stop` stops at any step and
   * records it. `plans` 0 ends the run, with no stop recorded, only where `next` starts a phase (`phase` true); 1 waits
   * for the top of the loop, after the merge has counted it down. A reload also waits for a phase: the queue file
   * already holds the ticket at that phase, so the reloaded queue, or the next launch after `plans` 0, starts it.
   */
  private checkStop(ticket: Ticket, next: string, phase = false): void {
    if (this.deps.stopRequested()) this.stop(ticket, `stopped on request, before ${next}`);
    const { plans, stop, reload } = this.refreshLimits();
    if (stop) this.stop(ticket, `stopped on request (stop in the limits file), before ${next}`);
    if (plans === 0 && phase) {
      this.save();
      this.deps.log(`run-queue: ${this.merged} plan(s) merged, no plan left in the plans limit; ${ticket.id} goes on at ${next}`);
      throw new NoPlansLeft();
    }
    if (reload && phase) {
      this.save();
      this.deps.log(`run-queue: reload in the limits file; starting again before ${ticket.id} ${next}`);
      throw new Reload();
    }
  }

  /** The stopping-early move (docs/meta/procedures/runs.md#stopping-early), on the run branch. */
  private moveRunState(ticket: Ticket): void {
    const cwd = this.deps.worktree(ticket.id);
    const reports = join(cwd, "tmp", "state", "full-runs");
    if (!existsSync(reports)) return;
    const mine = readdirSync(reports).filter((f) => f.startsWith(`${ticket.id}-phase-`) && f.endsWith(".md"));
    if (!mine.length) return;
    const dest = runStateDir(cwd, ticket.id);
    mkdirSync(dest, { recursive: true });
    const moved = mine.map((f) => {
      renameSync(join(reports, f), join(dest, f));
      return relative(cwd, join(dest, f));
    });
    const log = join(cwd, "tmp", "state", "full-runs.jsonl");
    if (existsSync(log)) {
      const lines = readFileSync(log, "utf8")
        .split("\n")
        .filter((l) => l.includes(`"proposal":"${ticket.id}.md"`));
      appendFileSync(join(dest, "full-runs.jsonl"), lines.map((l) => `${l}\n`).join(""));
      moved.push(relative(cwd, join(dest, "full-runs.jsonl")));
    }
    this.deps.git(cwd, "add", "--", ...moved);
    this.deps.git(cwd, "commit", "-m", `run state of ${ticket.id}.md, stopped by the queue [skip-cd]`, "--", ...moved);
  }

  private async advance(ticket: Ticket, resumed: boolean): Promise<void> {
    if (ticket.status === "todo") await this.plan(ticket);
    if (ticket.status === "planned") await this.checkPlanBudget(ticket, resumed);
    if (ticket.status === "running") await this.runPhases(ticket);
    if (ticket.status === "merging") await this.merge(ticket);
  }

  private previousId(ticket: Ticket): string | null {
    const i = this.queue.tickets.indexOf(ticket);
    return i > 0 ? this.queue.tickets[i - 1]!.id : null;
  }

  /** One planner launch; `resume` goes on with the planner session that wrote the plan (a revision). */
  private planner(ticket: Ticket, ask: PlanAsk, model: string, cwd: string, tag?: string, resume?: string): Promise<AgentRun> {
    const s = this.queue.settings;
    const prompt = plannerPrompt({
      queueFile: this.deps.queueFile,
      ticket,
      previous: this.previousId(ticket),
      settings: { ...s, ...this.limits },
      unitCap: this.deps.unitCap,
      ask,
      cwd,
      result: resultPath(cwd, { id: ticket.id, role: "planner", tag }),
    });
    return this.deps.agent({ role: "planner", id: ticket.id, tag, model, effort: s.planner.effort, prompt, cwd, ...(resume ? { resume } : {}) });
  }

  private async checkPlan(ticket: Ticket, cwd: string, maxPhases: number, plans: [string] | [string, string], tag?: string, by: AgentSetting = this.queue.settings.checker): Promise<CheckResult | null> {
    const result = resultPath(cwd, { id: ticket.id, role: "plan-checker", tag });
    const run = await this.deps.agent({ role: "plan-checker", id: ticket.id, tag, model: by.model, effort: by.effort, cwd, prompt: checkPrompt({ ticket, maxPhases, unitCap: this.deps.unitCap, cwd, result, plans }) });
    this.session(ticket, run.session);
    const r = run.result as CheckResult | null;
    return r && (r.verdict === "pass" || r.verdict === "revise") ? r : null;
  }

  /** Why each phase of the ticket's plan is over the unit cap; empty when every wave fits. */
  private capIssues(cwd: string, id: string): string[] {
    return planPhases(planText(cwd, id) ?? "").flatMap((p) => overCap(p.name, p.wave, this.deps.unitCap) ?? []);
  }

  /** Records a session the ticket started, once: a resumed planner's session is already on record. */
  private session(ticket: Ticket, session: string | null): void {
    if (!session || ticket.sessions?.includes(session)) return;
    (ticket.sessions ??= []).push(session);
  }

  private planned(run: AgentRun, cwd: string, id: string): PlannerResult | null {
    const r = run.result as PlannerResult | null;
    if (!r || (r.outcome !== "planned" && r.outcome !== "blocked")) return null;
    if (r.outcome === "planned" && planText(cwd, id) === null) return null;
    return r;
  }

  /** Plans the ticket: trial or single planner, then the plan check with one revision, then the carryover ticket. */
  private async plan(ticket: Ticket): Promise<void> {
    this.checkStop(ticket, "planning");
    this.checkProposalReady(ticket);
    const made = this.deps.makeWorktree(ticket.id);
    if (!made.ok) this.stop(ticket, `could not make the run worktree: ${made.out}`);
    const cwd = this.deps.worktree(ticket.id);
    this.deps.log(`run-queue: ${ticket.id} planning starts; run worktree ${relative(this.deps.root, cwd)}`);
    // A worktree kept from a blocked stop carries no commits, so it catches up with the user's answer on main.
    // One whose branch has commits of its own refuses the fast-forward and stays as it was.
    this.deps.git(cwd, "merge", "--ff-only", "main");
    const reading = this.deps.usage(cwd, `before ${ticket.id}.md planning`);
    if (!reading) this.stop(ticket, "the usage reading failed before planning");
    this.begin(ticket, cwd, "planning", reading);
    const budget = plannerBudget(reading.used, this.limits);
    this.deps.log(`run-queue: ${ticket.id} planning: 7d ${reading.used}%, at most ${budget.maxPhases} phase(s) of at most ${this.deps.unitCap} unit(s)`);
    const ask: PlanAsk = { mode: "plan", ...budget };
    const s = this.queue.settings;
    let result: PlannerResult;
    let session = "";
    // A trial's winning plan has already passed its own side's plan check.
    let checked = false;
    if (s.trial?.status === "pending") {
      result = await this.trial(ticket, cwd, ask, s.trial);
      checked = result.outcome === "planned";
    } else {
      const run = await this.planner(ticket, ask, s.planner.model, cwd);
      this.session(ticket, run.session);
      const r = this.planned(run, cwd, ticket.id);
      if (!r) this.stop(ticket, `the planner wrote no plan or no result (exit ${run.exit}, log ${run.log})`);
      result = r;
      session = run.session;
    }
    if (result.outcome === "blocked") {
      const where = this.draftOnMain(ticket, cwd);
      this.stop(ticket, `blocking decision before the first phase, in the proposal's Open decisions (\`${where}\` on main): ${result.blocking ?? "see the planner's log"}`);
    }
    if (!checked) result = await this.checked(ticket, cwd, ask, result, session);
    // Before `accept`, whose queue commit then carries what planning used.
    this.spend();
    this.accept(ticket, cwd, result);
  }

  /**
   * A blocked planner's proposal moves to draft/ on main, with the Open decisions the planner wrote in the run
   * worktree, in one commit of those two paths alone; the run branch carries neither, so the planner's edit is
   * undone there. Returns the draft path.
   */
  private draftOnMain(ticket: Ticket, cwd: string): string {
    const name = proposalName(ticket.proposal);
    const from = `${PROPOSALS_ACCEPTED_DIR}/${name}`;
    const to = `${PROPOSALS_DRAFT_DIR}/${name}`;
    const edited = join(cwd, from);
    if (!existsSync(edited)) this.stop(ticket, `the planner reported a blocking decision but \`${from}\` is not in the run worktree; read the planner's log`);
    const root = this.deps.root;
    mkdirSync(join(root, PROPOSALS_DRAFT_DIR), { recursive: true });
    writeFileSync(join(root, to), readFileSync(edited, "utf8"));
    rmSync(join(root, from));
    this.gitMain("add", "--", from, to);
    this.gitMain("commit", "-m", `queue ${this.name}: ${name} waits on a user decision, moved to draft [skip-cd]`, "--", from, to);
    this.deps.git(cwd, "checkout", "--", from);
    return to;
  }

  /** A ticket names a ready proposal: stops when the main checkout has the ticket's proposal in no folder or only in draft. */
  private checkProposalReady(ticket: Ticket): void {
    const file = proposalFile(this.deps.root, ticket.proposal);
    if (file !== null && dirname(file) === join(this.deps.root, PROPOSALS_ACCEPTED_DIR)) return;
    const where = file === null ? "no proposal folder has it" : `it is in ${relative(this.deps.root, dirname(file))}/`;
    this.stop(ticket, `the proposal \`${proposalName(ticket.proposal)}\` is not in ${PROPOSALS_ACCEPTED_DIR}/ (${where}): settle its open decisions and move it there, or fix the ticket's \`proposal\``);
  }

  /**
   * Two planners from one commit, each plan checked by the other model (with one revision, as `checked`); the
   * trial's judge (else the checker's setting) picks between the plans that passed, and the queue keeps the winner's
   * planner model. With `every`, the trial stays pending, the models swap sides each trial, and the outcome joins
   * `results`. A planned result has passed its check.
   */
  private async trial(ticket: Ticket, cwd: string, ask: PlanAsk, trial: Extract<Trial, { status: "pending" }>): Promise<PlannerResult> {
    const swap = trial.every && (trial.results?.length ?? 0) % 2 === 1;
    const models: [string, string] = swap ? [trial.models[1], trial.models[0]] : trial.models;
    const judge = trial.judge ?? this.queue.settings.checker;
    const effort = this.queue.settings.checker.effort;
    const trialId = `${ticket.id}-trial`;
    const made = this.deps.makeWorktree(trialId);
    if (!made.ok) this.stop(ticket, `could not make the trial worktree: ${made.out}`);
    const trialCwd = this.deps.worktree(trialId);
    this.deps.log(`run-queue: ${ticket.id} planner trial: a=${models[0]} plan, ${models[1]} check; b=${models[1]} plan, ${models[0]} check; in parallel`);
    const [a, b] = await Promise.all([
      this.trialSide(ticket, ask, cwd, "a", models[0], { model: models[1], effort }),
      this.trialSide(ticket, ask, trialCwd, "b", models[1], { model: models[0], effort }),
    ]);
    let winner: "A" | "B";
    let reason: string;
    if (a.ok && b.ok) {
      const plans: [string, string] = [newPlanFile(cwd, ticket.id), newPlanFile(trialCwd, ticket.id)];
      const verdict = await this.checkPlan(ticket, cwd, ask.maxPhases, plans, "trial", judge);
      if (!verdict?.winner) this.stop(ticket, "the planner trial's judge picked no plan");
      winner = verdict.winner;
      reason = verdict.reason ?? "";
    } else if (a.ok || b.ok) {
      winner = a.ok ? "A" : "B";
      reason = !a.ok ? a.why : !b.ok ? b.why : "";
    } else {
      const blocked = a.blocked ?? b.blocked;
      if (blocked) return blocked;
      this.stop(ticket, `neither trial plan passed its check: ${a.why}; ${b.why}`);
    }
    if (winner === "B") this.deps.git(cwd, "reset", "--hard", `run/${trialId}`);
    this.deps.git(this.deps.root, "worktree", "remove", "--force", trialCwd);
    this.deps.git(this.deps.root, "branch", "-D", `run/${trialId}`);
    const model = winner === "A" ? models[0] : models[1];
    const date = this.deps.now().toISOString().slice(0, 10);
    if (trial.every) {
      const judged = a.ok && b.ok ? judge.model : "none";
      const rounds: [number | null, number | null] = [a.ok ? a.rounds : null, b.ok ? b.rounds : null];
      (trial.results ??= []).push({ ticket: ticket.id, a: models[0], b: models[1], checkedBy: [models[1], models[0]], rounds, winner: model, judge: judged, date, reason });
    } else this.queue.settings.trial = { status: "done", winner: model, date, reason };
    // The winner's model revises the plan when a later plan check (after a trim) asks for it.
    this.queue.settings.planner.model = model;
    this.save();
    this.commitQueue(`planner trial on ${ticket.id}: ${model} (${reason})`);
    this.deps.log(`run-queue: planner trial on ${ticket.id}: ${model} plan wins (${reason})`);
    const won = winner === "A" ? a : b;
    if (!won.ok) throw new Error("unreachable: the trial's winner did not pass");
    return won.result;
  }

  /** One side of a trial: `planner` plans in `cwd`, then `checker` checks the plan, with one revision by `planner`. */
  private async trialSide(ticket: Ticket, ask: PlanAsk, cwd: string, side: "a" | "b", planner: string, checker: AgentSetting): Promise<TrialSide> {
    const name = side.toUpperCase();
    const run = await this.planner(ticket, ask, planner, cwd, side);
    this.session(ticket, run.session);
    const r = this.planned(run, cwd, ticket.id);
    if (!r) return { ok: false, why: `planner ${name} wrote no plan or no result (log ${run.log})` };
    if (r.outcome === "blocked") return { ok: false, why: `planner ${name} met a blocking decision`, blocked: r };
    const c = await this.checkRounds(ticket, cwd, ask, r, { planner, checker, side, session: run.session });
    return c.ok ? c : { ok: false, why: `plan ${name} failed its check: ${c.why}` };
  }

  /** The plan check, with one revision on `revise` by the planner session `session`; stops on a second `revise`. */
  private async checked(ticket: Ticket, cwd: string, ask: PlanAsk, first: PlannerResult, session: string): Promise<PlannerResult> {
    const s = this.queue.settings;
    const c = await this.checkRounds(ticket, cwd, ask, first, { planner: s.planner.model, checker: s.checker, session });
    if (!c.ok) this.stop(ticket, c.why);
    return c.result;
  }

  /**
   * The plan check rounds: `checker` checks, `planner` revises once on `revise`, going on with `session`, the planner
   * session that wrote the plan (a fresh one when it is empty). Returns why it failed in place of stopping, so a
   * trial's side can lose; `side` tags its agents and log lines.
   */
  private async checkRounds(ticket: Ticket, cwd: string, ask: PlanAsk, first: PlannerResult, by: { planner: string; checker: AgentSetting; side?: "a" | "b"; session: string }): Promise<CheckRounds> {
    let result = first;
    const plan = planFile(cwd, ticket.id) ?? newPlanFile(cwd, ticket.id);
    const who = by.side ? ` plan ${by.side.toUpperCase()}` : "";
    for (let round = 0; ; round++) {
      this.checkStop(ticket, "the plan check");
      const tag = [by.side, round ? `r${round}` : ""].filter(Boolean).join("-") || undefined;
      // A phase over the unit cap goes back to the planner without spending a checker on it.
      const capped = this.capIssues(cwd, ticket.id);
      const verdict = capped.length ? { verdict: "revise" as const, issues: capped } : await this.checkPlan(ticket, cwd, ask.maxPhases, [plan], tag, by.checker);
      if (!verdict) return { ok: false, why: "the plan checker wrote no verdict" };
      this.deps.log(`run-queue: ${ticket.id}${who} plan check round ${round + 1}: ${verdict.verdict}${verdict.verdict === "revise" ? ` (${(verdict.issues ?? []).length} issue(s))` : ""}`);
      if (verdict.verdict === "pass") return { ok: true, result, rounds: round + 1 };
      if (round >= 1) return { ok: false, why: `the plan still fails the plan check after one revision: ${(verdict.issues ?? []).join("; ")}` };
      this.deps.log(`run-queue: ${ticket.id}${who} planner revising the plan`);
      const revise: PlanAsk = { mode: "revise", maxPhases: ask.maxPhases, fresh: ask.fresh, issues: verdict.issues ?? [], resumed: !!by.session };
      const run = await this.planner(ticket, revise, by.planner, cwd, by.side ? `${by.side}-revise` : "revise", by.session || undefined);
      this.session(ticket, run.session);
      const r = this.planned(run, cwd, ticket.id);
      if (!r || r.outcome !== "planned") return { ok: false, why: `the planner's revision failed (log ${run.log})` };
      result = { ...r, carryover: r.carryover === undefined ? result.carryover : r.carryover };
    }
  }

  /** Takes a checked plan: its phases, and its carryover ticket as the next ticket. */
  private accept(ticket: Ticket, cwd: string, result: PlannerResult): void {
    const phases = planPhases(planText(cwd, ticket.id) ?? "");
    if (!phases.length) this.stop(ticket, "the plan has no phase list `npm run brief` can read");
    ticket.phases = phases.map((p) => p.name);
    ticket.phase = ticket.phases[0];
    ticket.rest = false;
    ticket.status = "planned";
    let note = `${phases.length} phase(s)`;
    if (result.carryover?.id && result.carryover.part) {
      const added = insertCarryover(this.queue, ticket.id, result.carryover);
      note += `, carryover ticket queued as ${added.id}`;
    }
    this.save();
    this.commitQueue(`planned ${ticket.id}: ${note}`);
    this.deps.log(`run-queue: planned ${ticket.id}: ${note}`);
  }

  /** The plan budget check; trims the plan once when part of it would fit, and stops when not even one phase does. */
  private async checkPlanBudget(ticket: Ticket, resumed: boolean): Promise<void> {
    const cwd = this.deps.worktree(ticket.id);
    if (resumed && !this.deps.git(this.deps.root, "merge-base", "--is-ancestor", "main", `run/${ticket.id}`).ok) {
      if (!this.deps.git(cwd, "rebase", "main").ok) {
        this.deps.git(cwd, "rebase", "--abort");
        this.stop(ticket, "main moved while the queue was stopped, and the plan does not rebase onto it cleanly");
      }
      const before = this.deps.usage(cwd, `before ${ticket.id}.md plan check`);
      this.begin(ticket, cwd, "plan check", before);
      const budget = plannerBudget(before?.used ?? 0, this.limits);
      // The planner's session read the tree before main moved, so a revision here starts a fresh one.
      const r = await this.checked(ticket, cwd, { mode: "plan", ...budget }, { outcome: "planned" }, "");
      this.spend();
      this.accept(ticket, cwd, r);
    }
    for (;;) {
      this.checkStop(ticket, "the run", true);
      const reading = this.deps.usage(cwd, `before ${ticket.id}.md run`);
      if (!reading) this.stop(ticket, "the usage reading failed before the run");
      const phases = ticket.phases ?? [];
      const g = planBudgetCheck(reading.used, phases.length, this.limits);
      if (g.fits) {
        this.deps.log(`run-queue: ${ticket.id} plan budget ok: ${phases.length} phase(s) forecast at ${g.forecast} points; 7d ${reading.used}%, ceiling ${this.limits.ceiling}%`);
        break;
      }
      const why = `${phases.length} phase(s) forecast at ${g.forecast} points; the 7-day window is at ${reading.used}%, ceiling ${this.limits.ceiling}%`;
      if (g.room < 1 || ticket.trimmed) this.stop(ticket, `window: ${why}. The plan is kept; resume after the window frees up`);
      ticket.trimmed = true;
      this.save();
      this.deps.log(`run-queue: ${ticket.id} plan over budget (${why}); trimming to ${g.room} phase(s)`);
      this.begin(ticket, cwd, "trim");
      const run = await this.planner(ticket, { mode: "trim", maxPhases: g.room, fresh: false, issues: [why] }, this.queue.settings.planner.model, cwd, "trim");
      this.session(ticket, run.session);
      const r = this.planned(run, cwd, ticket.id);
      if (!r || r.outcome !== "planned") this.stop(ticket, `the planner could not trim the plan (log ${run.log})`);
      const checked = await this.checked(ticket, cwd, { mode: "plan", maxPhases: g.room, fresh: false }, r, run.session);
      this.spend();
      this.accept(ticket, cwd, checked);
    }
    ticket.status = "running";
    this.save();
  }

  private earlierCosts(ticket: Ticket) {
    return this.queue.tickets.filter((e) => e !== ticket).flatMap((e) => e.costs ?? []);
  }

  /** Each phase through `conduct`, as the runner does it (docs/meta/procedures/runs.md#after-each-phase). */
  private async runPhases(ticket: Ticket): Promise<void> {
    const cwd = this.deps.worktree(ticket.id);
    let partial = false;
    for (;;) {
      const text = planText(cwd, ticket.id);
      if (text === null) {
        ticket.status = "merging";
        this.save();
        return;
      }
      const phases = planPhases(text);
      const at = phases.findIndex((p) => p.name === ticket.phase);
      if (at < 0) this.stop(ticket, `the plan has no phase ${ticket.phase} any more`);
      const phase = phases[at]!;
      // A plan made on a machine with a higher cap must not run its wider phases here.
      const capped = overCap(phase.name, phase.wave, this.deps.unitCap);
      if (capped) this.stop(ticket, `${capped}; run it where ${UNIT_CAP_ENV} is at least ${phase.wave}, or replan the phase`);
      // A graceful stop lets a partial phase finish its rest: only a new phase waits.
      if (!partial) this.checkStop(ticket, `phase ${phase.name}`, true);
      partial = false;
      await this.rebaseBeforePhase(ticket, cwd, phase.name);
      const before = this.deps.usage(cwd, `before ${ticket.id}.md phase ${phase.name}`);
      if (!before) this.stop(ticket, `the usage reading failed before phase ${phase.name}`);
      const forecast = phaseForecast(phase.units, ticket.costs ?? [], this.earlierCosts(ticket));
      // The ceiling binds each phase too, so lowering it in the limits file stops a running plan at its next phase.
      const { ceiling } = this.limits;
      const over = before.used + forecast >= PHASE_LIMIT ? `limit ${PHASE_LIMIT}%` : before.used + forecast > ceiling ? `ceiling ${ceiling}%` : null;
      if (over) this.stop(ticket, `phase budget check: the 7-day window is at ${before.used}%, and phase ${phase.name} is forecast at ${forecast.toFixed(1)} points; ${over}`);
      // The total is the accepted plan's: consolidation drops finished phases from the plan file.
      const total = Math.max(ticket.phases?.length ?? 0, phases.length);
      this.deps.log(`run-queue: ${ticket.id} phase ${phase.name} of ${total}${ticket.rest ? " (rest)" : ""} starts: ${phase.units} unit(s), forecast ${forecast.toFixed(1)} points, 7d ${before.used}% (ceiling ${ceiling}%, limit ${PHASE_LIMIT}%)`);
      this.begin(ticket, cwd, `phase ${phase.name}`, before);
      const run = await this.deps.phase(cwd, ticket.id, phase.name, ticket.rest ?? false);
      this.session(ticket, run.session);
      ticket.rest = true;
      const { after } = this.spend();
      this.save();
      if (!run.ok || run.report === null) this.stop(ticket, `phase ${phase.name} failed: ${run.line}`);
      if (after && after.resetsAt === before.resetsAt) {
        (ticket.costs ??= []).push({ phase: phase.name, units: reportUnits(run.report), delta: after.used - before.used });
      }
      const dirty = blockingDirtyPaths(this.deps.git(cwd, "status", "--short").out, ticket.id, planText(cwd, ticket.id) ?? text);
      if (dirty.length) this.stop(ticket, `the run worktree is dirty after phase ${phase.name}: ${dirty.join(", ")}`);
      const outcome = reportOutcome(run.report);
      if (outcome === null) this.stop(ticket, `the report of phase ${phase.name} has no Outcome`);
      if (outcome === "BLOCKED") this.stop(ticket, `phase ${phase.name} BLOCKED; read its report in ${RUN_STATE_DIR}/${ticket.id}/`);
      this.deps.log(`run-queue: ${ticket.id} phase ${phase.name} ${outcome}`);
      const now = planText(cwd, ticket.id);
      const next = now === null ? [] : planPhases(now);
      // Consolidation drops a finished phase from the list (conducting.md#consolidate): the next one is then the first left.
      const i = next.findIndex((p) => p.name === phase.name);
      // A PARTIAL phase runs again, so it counts as left.
      const left = i < 0 ? next.length : next.length - i - (outcome === "PARTIAL" ? 0 : 1);
      this.deps.log(`run-queue: ${remainingLine(this.queue, ticket, left, this.plansLimitNote(ticket))}`);
      if (outcome === "PARTIAL") {
        partial = true;
        continue;
      }
      ticket.rest = false;
      if (now === null) continue;
      const following = i < 0 ? next[0] : next[i + 1];
      if (!following) this.stop(ticket, `phase ${phase.name} was the last, but the plan was not consolidated away`);
      ticket.phase = following.name;
      this.save();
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

  /** When the plans limit ends this run before the plans after `ticket`, the note that says so; else empty. */
  private plansLimitNote(ticket: Ticket): string {
    const { plans } = this.refreshLimits();
    const after = this.queue.tickets.filter((t) => t !== ticket && t.status !== "done").length;
    const more = plans === null ? after : Math.max(0, plans - 1);
    if (more >= after) return "";
    return more ? `; the plans limit lets ${more} more merge in this run` : `; the plans limit ends this run after ${ticket.id}`;
  }

  /** The end of a run in a worktree (docs/meta/procedures/runs.md#running-in-a-worktree, step 5). */
  private async merge(ticket: Ticket): Promise<void> {
    const { root } = this.deps;
    const cwd = this.deps.worktree(ticket.id);
    const branch = `run/${ticket.id}`;
    // The retro and the optimize run in the run worktree, so the merge below carries their commits to main.
    await this.retro(ticket, cwd);
    await this.optimize(ticket, cwd);
    if (this.mainMoved(ticket)) {
      this.checkStop(ticket, "the rebase onto main");
      const changed = await this.rebaseOntoMain(ticket, cwd, "rebase");
      if (buildReads(changed)) {
        this.checkStop(ticket, "the verify after the rebase");
        if (!(await this.deps.npm(cwd, "verify"))) this.stop(ticket, "the full verify failed after the rebase onto main; see tmp/logs/verify-last.log in the run worktree");
      }
      // In the worktree, before the fold, so both readings land in main's usage history with the run's others.
      this.spend();
      this.save();
    }
    // A merge commit groups the run on main (`git log --first-parent`, `git revert -m 1`); main must still be an
    // ancestor, so the commit adds nothing the verify did not see.
    if (!this.deps.git(root, "merge-base", "--is-ancestor", "main", branch).ok) this.stop(ticket, `main moved past ${branch} after the rebase; resume to rebase again`);
    this.deps.log(`run-queue: ${ticket.id} merging ${branch} into main`);
    const merge = this.gitMain("merge", "--no-ff", "--no-edit", "-m", `${ticket.id}: merge ${branch} [skip-cd]`, branch);
    if (!merge.ok) this.stop(ticket, `git merge --no-ff ${branch} refused: ${merge.out}`);
    await this.deps.npm(root, "fold-run-state", relative(root, cwd));
    for (const args of [
      ["worktree", "remove", cwd],
      ["branch", "-d", branch],
    ]) {
      const r = this.deps.git(root, ...args);
      if (!r.ok) this.stop(ticket, `git ${args.join(" ")} refused: ${r.out}`);
    }
    this.deps.log(`run-queue: ${ticket.id} run state folded into main, worktree and branch removed`);
    ticket.status = "done";
    delete ticket.phase;
    delete ticket.rest;
    this.save();
    this.commitQueue(`${ticket.id} merged`);
    this.deps.log(`run-queue: ${ticket.id} merged into main`);
  }

  /** Whether local main has commits the run branch lacks. */
  private mainMoved(ticket: Ticket): boolean {
    return !this.deps.git(this.deps.root, "merge-base", "--is-ancestor", "main", `run/${ticket.id}`).ok;
  }

  /**
   * Rebases the run branch onto local main, measured as `step`; on a conflict the run-merger agent settles it, or the
   * queue stops for the user. Returns the paths main changed since the branch's old base. The caller ends the step.
   */
  private async rebaseOntoMain(ticket: Ticket, cwd: string, step: string): Promise<string[]> {
    const branch = `run/${ticket.id}`;
    this.deps.log(`run-queue: ${ticket.id} rebasing ${branch} onto main (${step})`);
    this.begin(ticket, cwd, step);
    const base = this.deps.git(cwd, "merge-base", "main", "HEAD").out;
    const changed = this.deps.git(this.deps.root, "diff", "--name-only", base, "main").out.split("\n");
    if (!this.deps.git(cwd, "rebase", "main").ok) {
      this.deps.git(cwd, "rebase", "--abort");
      this.deps.log(`run-queue: ${ticket.id} rebase conflicted; the run-merger agent takes over`);
      const result = resultPath(cwd, { id: ticket.id, role: "run-merger" });
      const s = this.queue.settings;
      const run = await this.deps.agent({ role: "run-merger", id: ticket.id, model: s.checker.model, effort: s.checker.effort, cwd, prompt: mergerPrompt(ticket.id, cwd, result) });
      this.session(ticket, run.session);
      const r = run.result as MergerResult | null;
      if (r?.outcome !== "rebased") this.stop(ticket, `the rebase onto main needs the user: ${r?.note ?? `see ${run.log}`}`);
    }
    return changed;
  }

  /**
   * The rebase between phases (docs/meta/procedures/runs.md#after-each-phase): before a phase starts, never before a
   * partial phase's rest, whose unit worktrees may still branch from the old commits. No verify follows: the next
   * conductor's baseline takes main's changes in. A tracked change left in the worktree defers it to the next phase.
   */
  private async rebaseBeforePhase(ticket: Ticket, cwd: string, phase: string): Promise<void> {
    if (ticket.rest || !this.mainMoved(ticket)) return;
    const dirty = this.deps.git(cwd, "status", "--porcelain", "--untracked-files=no").out.trim();
    if (dirty) {
      this.deps.log(`run-queue: ${ticket.id} main moved, but the run worktree has uncommitted changes; the rebase waits for a later phase`);
      return;
    }
    await this.rebaseOntoMain(ticket, cwd, `rebase before phase ${phase}`);
    this.spend();
    this.save();
  }

  private stepDone(ticket: Ticket, step: string): boolean {
    return (ticket.spent ?? []).some((e) => e.step === step);
  }

  /**
   * The retro, in the run worktree before the rebase and the merge, so its idea reaches main with the run and the
   * next planner reads it. A resumed ticket that already has the step recorded skips it.
   */
  private async retro(ticket: Ticket, cwd: string): Promise<void> {
    if (this.stepDone(ticket, "retro")) return;
    const reports = join(cwd, "tmp", "state", "full-runs");
    const inefficient = existsSync(reports)
      ? readdirSync(reports)
          .filter((f) => f.startsWith(`${ticket.id}-phase-`) && f.endsWith(".md"))
          .map((f) => `${f}: ${reportInefficient(readFileSync(join(reports, f), "utf8"))}`)
      : [];
    const s = this.queue.settings;
    this.checkStop(ticket, "the retro");
    this.begin(ticket, cwd, "retro");
    const run = await this.deps.agent({ role: "retro", id: ticket.id, model: s.checker.model, effort: s.checker.effort, cwd, prompt: retroPrompt(ticket.id, ticket.sessions ?? [], inefficient, ticketSpentLine(ticket)) });
    this.deps.log(`run-queue: retro for ${ticket.id} exit ${run.exit}, log ${run.log}`);
    this.retroExit = run.exit;
    this.spend();
    this.save();
    this.deps.log(`run-queue: ${ticketSpentLine(ticket)}`);
  }

  /**
   * When the retro exited 0, applies its tips in the run worktree (`npm run optimize -- --in-place`), waited for:
   * the applier's commits sit on the run's branch and the merge lands them. A failure is logged and does not stop the queue.
   */
  private async optimize(ticket: Ticket, cwd: string): Promise<void> {
    if (this.stepDone(ticket, "optimize") || (this.retroExit !== null && this.retroExit !== 0)) return;
    const { root } = this.deps;
    const log = tmpRel("logs", "queue", `optimize-${ticket.id}.log`);
    this.begin(ticket, cwd, "optimize");
    this.deps.log(`run-queue: optimize for ${ticket.id} started in ${relative(root, cwd)}, log ${log}`);
    const exit = await this.deps.runLogged(cwd, join(root, log), "npm", ["run", "-s", "optimize", "--", "--in-place", ticket.id]);
    this.deps.log(exit === null ? `run-queue: optimize for ${ticket.id} did not start` : `run-queue: optimize for ${ticket.id} exit ${exit}, log ${log}`);
    this.spend();
    this.save();
    this.deps.log(`run-queue: ${ticketSpentLine(ticket)}`);
  }
}

// ── Command line ──

/** The queue file a name or path names. */
export function queuePath(arg: string, root = REPO_ROOT): string {
  if (arg.includes("/")) return resolve(root, arg);
  return queueFile(root, arg);
}

function lockPath(name: string): string {
  return join(REPO_ROOT, "tmp", "state", "queues", `${name}.lock`);
}

/** Set in the queue child's environment, so it runs the queue instead of starting another child. */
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

/** The queue's log, which a run's output goes to: tmp/logs/queue/<queue>.log. */
export function queueLogPath(name: string, root = REPO_ROOT): string {
  return join(root, tmpRel("logs", "queue", `${name}.log`));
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

/** The ledger's open opportunities under an `opportunities:` line, or `opportunities: none`. */
export function opportunitySummary(ledgerFile = LEDGER_PATH): string[] {
  const lines = existsSync(ledgerFile) ? opportunityLines(parseLedger(readFileSync(ledgerFile, "utf8"))) : [];
  return lines.length ? ["opportunities:", ...lines.map((l) => `  ${l}`)] : ["opportunities: none"];
}

/** What `--status` prints before the lock's line: each ticket, the planner, and the open opportunities. */
export function statusLines(queue: Queue, ledgerFile = LEDGER_PATH): string[] {
  const out: string[] = [];
  for (const e of queue.tickets) out.push(`${e.id}: ${e.status}${e.phase ? ` at phase ${e.phase}${e.rest ? " (rest)" : ""}` : ""}${e.stop ? `, stopped: ${e.stop.reason}` : ""}`);
  const t = queue.settings.trial;
  const trialNote = !t ? "" : t.status === "done" ? `, trial won by ${t.winner}` : t.every ? `, trial on every ticket (${(t.results ?? []).map((r) => `${r.ticket}: ${r.winner}`).join(", ") || "none yet"})` : ", trial pending";
  out.push(`planner ${queue.settings.planner.model}/${queue.settings.planner.effort}${trialNote}`);
  return [...out, ...opportunitySummary(ledgerFile)];
}

export type QueueArgs = { queue: string; mode: "run" | "stop" | "reload" | "status"; resume: boolean; ceiling?: number; plans?: number; when?: StopWhen };

const USAGE = `Usage: npm run run-queue -- <queue> [--resume] [--ceiling PERCENT] [--plans N] | --stop [${STOP_WHENS.join("|")}] | --reload | --status`;

/** Parses the command line; throws an Error whose message names the problem and the usage. */
export function parseArgs(argv: string[]): QueueArgs {
  const positional: string[] = [];
  const out: Omit<QueueArgs, "queue"> = { mode: "run", resume: false };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i]!;
    if (arg === "--resume") out.resume = true;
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
    else positional.push(arg);
  }
  if (positional.length !== 1) throw new Error(`expected one queue, got ${positional.length}\n${USAGE}`);
  return { queue: positional[0]!, ...out };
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
  const file = queuePath(args.queue);
  if (!existsSync(file)) {
    console.error(`run-queue: no queue file ${relative(REPO_ROOT, file)}`);
    process.exit(2);
  }
  const name = basename(file).replace(/\.json$/, "");
  const lock = lockPath(name);
  // The lock holds the pid, then `merged N` once this run has merged a plan.
  const [pidLine = "", mergedLine = ""] = existsSync(lock) ? readFileSync(lock, "utf8").split("\n") : [];
  const holder = Number(pidLine.trim()) || 0;
  // A child a reload started finds the lock still held by its launcher, which waits on it.
  const reloaded = process.env[QUEUE_RELOAD_ENV] === "1";
  const running = holder > 0 && alive(holder) && !(reloaded && holder === process.ppid);
  const mergedSoFar = Number(/^merged (\d+)$/.exec(mergedLine.trim())?.[1] ?? 0);
  const limitsFile = limitsPath(REPO_ROOT, name);
  const limitsRel = relative(REPO_ROOT, limitsFile);
  const limitsText = existsSync(limitsFile) ? readFileSync(limitsFile, "utf8") : null;
  const existing = limitsText === null ? null : parseLimits(limitsText);
  if (args.mode === "status") {
    for (const line of statusLines(loadQueue(file))) console.log(line);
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
      console.error(`run-queue: ${limitsRel} is ${existing === null ? "missing" : `not usable (${existing})`}; a queue reloads only through it: fix it, or stop the queue and start it again`);
      process.exit(2);
    }
    writeFileSync(limitsFile, formatLimits({ ...existing, reload: true }));
    console.log(`run-queue: asked ${name} (pid ${holder}) to reload at its next phase or ticket, in ${limitsRel}`);
    return;
  }
  if (args.mode === "stop") {
    const when = args.when ?? "now";
    if (!running) {
      console.log(`run-queue: ${name} is not running`);
      return;
    }
    if (existing === null) {
      // A queue started before the limits file existed reads no file: it stops on a signal instead.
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
  const flags = { ceiling: args.ceiling, plans: args.plans };
  if (typeof existing === "string" && flags.ceiling === undefined && flags.plans === undefined) {
    console.error(`run-queue: ${limitsRel} is not usable (${existing}); fix it, or pass --plans N or --ceiling PERCENT\n${USAGE}`);
    process.exit(2);
  }
  const limits = launchLimits(typeof existing === "string" ? null : existing, flags, reloaded);
  if (!limits) {
    console.error(`run-queue: set a limit: --plans N or --ceiling PERCENT (no ${limitsRel} to take them from)\n${USAGE}`);
    process.exit(2);
  }
  // The last run merged every plan its limit allowed; a reload's child still starts, and ends at its next ticket.
  if (limits.plans === 0 && !reloaded) {
    console.error(`run-queue: ${limitsRel} has no plan left (plans 0); pass --plans N to run more\n${USAGE}`);
    process.exit(2);
  }
  if (process.env[QUEUE_CHILD_ENV] !== "1") {
    // The queue runs in the foreground, in a child whose output (its children's included) this process copies to the
    // terminal and to the queue's log; the checks above already ran here. A child that exits RELOAD_EXIT is started
    // again with only the queue's name, so it loads the code as it now stands and keeps the limits file as it is.
    const log = queueLogPath(name);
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
          console.error(`run-queue: could not start the queue: ${e.message}`);
          done(1);
        });
        c.on("close", (exit, signal) => done(exit ?? (signal ? 128 + (osConstants.signals[signal] ?? 0) : 1)));
      });
      if (code !== RELOAD_EXIT) break;
      emit(`${logStamp()} run-queue: ${name} reloading: starting the queue again on the current code\n`);
      argv = [args.queue];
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
    queueFile: file,
    unitCap: cap,
    now: () => new Date(),
    log: (line) => console.log(`${logStamp()} ${line}`),
    usage: readUsage,
    worktree: (id) => worktreePath(id),
    makeWorktree: (id) => makeWorktree(id),
    agent: runAgent,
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
