// Plans and runs the entries of a queue one after another, unattended (docs/meta/procedures/run-queue.md).
//
// Run: npm run run-queue -- <queue> [--resume] [--target PERCENT] [--plans N]   run the queue from its first entry not done
//      npm run run-queue -- <queue> --stop        ask a running queue to stop gracefully
//      npm run run-queue -- <queue> --status      print each entry's stage and any stop
//   <queue>    a queue file under docs/proposals/queues/, by name (`grammar-tables`) or path
//   --resume   clear the stop recorded on the current entry and carry on
//   --target   the share of the 7-day window the queue may fill, for this run: the planner plans to it, and a plan
//              whose forecast would pass it does not start. Overrides the queue file's `target`.
//   A run needs --plans, --target, or the queue file's `target`; with only --plans the target is 98.
//   --plans    merge at most N plans in this run, then exit 0 before planning the next entry; no stop is recorded.
//              No cap when absent (needs --target or the queue file target). The window gates still stop the queue sooner when they would.
//
// For each entry: make the run checkout, plan (the planner agent, with a planner trial while one is pending),
// review the plan, gate the whole plan on the 7-day window, run each phase through `phase-exec` with the
// runner's usage gate and checks, then rebase, merge into main, fold the run state, remove the checkout and
// start the run reviewer. Any stop records its reason in the queue file, commits it, and exits 3; `--resume`
// clears the stop and carries on from where the entry stood.
//
// Graceful stop: the first SIGINT or SIGTERM (or `--stop`, which sends SIGTERM to the pid in the lock file) lets
// the running phase or agent finish, then stops before anything new starts. A second one ends every child
// process group and exits at once.
import { appendFileSync, existsSync, mkdirSync, readFileSync, readdirSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { basename, dirname, join, relative, resolve } from "node:path";
import { pathToFileURL } from "node:url";

import { REPO_ROOT } from "../src/repo-paths.js";
import { mergerPrompt, plannerPrompt, reviewPrompt, runReviewerPrompt, type PlanAsk } from "./lib/run-queue-prompts.ts";
import {
  checkoutPath,
  git,
  killActive,
  makeCheckout,
  npmRun,
  readUsage,
  resultPath,
  runAgent,
  runPhase,
  type AgentLaunch,
  type AgentRun,
  type Git,
  type PhaseRun,
  type Reading,
} from "./lib/run-queue-procs.ts";
import {
  DEFAULT_TARGET,
  PHASE_LIMIT,
  blockingDirtyPaths,
  buildReads,
  insertAfter,
  loadQueue,
  nextEntry,
  phaseForecast,
  planPhases,
  plannerBudget,
  reportInefficient,
  reportOutcome,
  reportUnits,
  saveQueue,
  validTarget,
  wholePlanGate,
  type Queue,
  type QueueEntry,
} from "./lib/run-queue-state.ts";

/** Everything the loop does outside its own state, so a test can put fakes in its place. */
export type Deps = {
  /** The main checkout. */
  root: string;
  queueFile: string;
  now(): Date;
  log(line: string): void;
  usage(cwd: string, label: string): Reading | null;
  checkout(id: string): string;
  makeCheckout(id: string): Git;
  agent(launch: AgentLaunch): Promise<AgentRun>;
  phase(cwd: string, id: string, phase: string, rest: boolean): Promise<PhaseRun>;
  git(cwd: string, ...args: string[]): Git;
  npm(cwd: string, script: string, ...args: string[]): Promise<boolean>;
  /** True once a graceful stop was asked for. */
  stopRequested(): boolean;
};

type PlannerResult = { outcome: "planned" | "blocked"; remainder?: { id: string; brief: string } | null; blocking?: string };
type ReviewResult = { verdict: "pass" | "revise"; issues?: string[]; winner?: "A" | "B"; reason?: string };
type MergerResult = { outcome: "rebased" | "stopped"; note?: string };

class Stop extends Error {}

const PLAN_DIRS = ["ready", "in-progress"];

/** The plan's text in a checkout, from ready/ or in-progress/; null once it was deleted or turned back into an idea. */
function planText(cwd: string, id: string): string | null {
  for (const dir of PLAN_DIRS) {
    const file = join(cwd, "docs", "proposals", dir, `${id}.md`);
    if (existsSync(file)) return readFileSync(file, "utf8");
  }
  return null;
}

export class QueueRun {
  private queue: Queue;
  private readonly name: string;
  private resume: boolean;
  private readonly target: number;
  private readonly plans: number;

  /**
   * `target` (the `--target` option) overrides the queue file's target for this run; neither given means 98%.
   * `plans` (the `--plans` option) caps the entries merged in this run; absent means no cap.
   */
  constructor(
    private readonly deps: Deps,
    options: { resume: boolean; target?: number; plans?: number },
  ) {
    this.queue = loadQueue(deps.queueFile);
    this.name = basename(deps.queueFile).replace(/\.json$/, "");
    this.resume = options.resume;
    this.target = options.target ?? this.queue.settings.target ?? DEFAULT_TARGET;
    this.plans = options.plans ?? Infinity;
  }

  /** The phase cost and the target the planner's budget and the whole-plan gate use. */
  private get limits(): { phaseCost: number; target: number } {
    return { phaseCost: this.queue.settings.phaseCost, target: this.target };
  }

  /** Runs entries until the queue is done or `plans` entries have merged (0), or it stops (3). */
  async run(): Promise<number> {
    let merged = 0;
    for (;;) {
      const entry = nextEntry(this.queue);
      if (!entry) {
        this.deps.log(`run-queue: ${this.name} done, every entry merged`);
        return 0;
      }
      // Checked before the next entry's stop too, so a stopped entry is left as it is.
      if (merged >= this.plans) {
        this.deps.log(`run-queue: ${merged} plan(s) merged, the --plans limit; ${entry.id} is next`);
        return 0;
      }
      let resumed = false;
      if (entry.stop) {
        if (!this.resume) {
          this.deps.log(`run-queue: ${entry.id} is stopped (${entry.stop.reason}); answer it, then run again with --resume`);
          return 3;
        }
        this.deps.log(`run-queue: resuming ${entry.id} at stage ${entry.stage} (was: ${entry.stop.reason})`);
        delete entry.stop;
        this.resume = false;
        resumed = true;
        this.save();
      }
      try {
        await this.advance(entry, resumed);
        merged++;
      } catch (e) {
        if (e instanceof Stop) return 3;
        throw e;
      }
    }
  }

  private save(): void {
    saveQueue(this.deps.queueFile, this.queue);
  }

  /** Commits the queue file alone in the main checkout. */
  private commitQueue(message: string): void {
    const rel = relative(this.deps.root, this.deps.queueFile);
    this.deps.git(this.deps.root, "add", "--", rel);
    this.deps.git(this.deps.root, "commit", "-m", `queue ${this.name}: ${message} [skip-cd]`, "--", rel);
  }

  /** Records a stop, moves a started run's state into git, commits the queue file and ends the loop. */
  private stop(entry: QueueEntry, reason: string): never {
    entry.stop = { reason, at: this.deps.now().toISOString() };
    // A merging run's proposal is already consolidated, so its run state would land on main: only a running one moves.
    if (entry.stage === "running") this.moveRunState(entry);
    this.save();
    this.commitQueue(`stopped at ${entry.id}: ${reason}`);
    this.deps.log(`run-queue: STOPPED at ${entry.id} (${entry.stage}): ${reason}`);
    this.deps.log(`run-queue: resume with npm run run-queue -- ${this.name} --resume`);
    throw new Stop(reason);
  }

  /** The graceful stop: between steps, never inside one. */
  private checkStop(entry: QueueEntry, next: string): void {
    if (this.deps.stopRequested()) this.stop(entry, `stopped on request, before ${next}`);
  }

  /** The stopping-early move (docs/meta/procedures/full-execution.md#stopping-early), on the run branch. */
  private moveRunState(entry: QueueEntry): void {
    const cwd = this.deps.checkout(entry.id);
    const reports = join(cwd, "tmp", "state", "full-runs");
    if (!existsSync(reports)) return;
    const mine = readdirSync(reports).filter((f) => f.startsWith(`${entry.id}-phase-`) && f.endsWith(".md"));
    if (!mine.length) return;
    const dest = join(cwd, "docs", "proposals", "run-state", entry.id);
    mkdirSync(dest, { recursive: true });
    const moved = mine.map((f) => {
      renameSync(join(reports, f), join(dest, f));
      return join("docs", "proposals", "run-state", entry.id, f);
    });
    const log = join(cwd, "tmp", "state", "full-runs.jsonl");
    if (existsSync(log)) {
      const lines = readFileSync(log, "utf8")
        .split("\n")
        .filter((l) => l.includes(`"proposal":"${entry.id}.md"`));
      appendFileSync(join(dest, "full-runs.jsonl"), lines.map((l) => `${l}\n`).join(""));
      moved.push(join("docs", "proposals", "run-state", entry.id, "full-runs.jsonl"));
    }
    this.deps.git(cwd, "add", "--", ...moved);
    this.deps.git(cwd, "commit", "-m", `run state of ${entry.id}.md, stopped by the queue [skip-cd]`, "--", ...moved);
  }

  private async advance(entry: QueueEntry, resumed: boolean): Promise<void> {
    if (entry.stage === "todo") await this.plan(entry);
    if (entry.stage === "planned") await this.gate(entry, resumed);
    if (entry.stage === "running") await this.runPhases(entry);
    if (entry.stage === "merging") await this.merge(entry);
  }

  private previousId(entry: QueueEntry): string | null {
    const i = this.queue.entries.indexOf(entry);
    return i > 0 ? this.queue.entries[i - 1]!.id : null;
  }

  private planner(entry: QueueEntry, ask: PlanAsk, model: string, cwd: string, tag?: string): Promise<AgentRun> {
    const s = this.queue.settings;
    const prompt = plannerPrompt({
      queueFile: this.deps.queueFile,
      entry,
      previous: this.previousId(entry),
      settings: { ...s, ...this.limits },
      ask,
      cwd,
      result: resultPath(cwd, { id: entry.id, role: "planner", tag }),
    });
    return this.deps.agent({ role: "planner", id: entry.id, tag, model, effort: s.planner.effort, prompt, cwd });
  }

  private async review(entry: QueueEntry, cwd: string, maxPhases: number, plans: [string] | [string, string], tag?: string): Promise<ReviewResult | null> {
    const s = this.queue.settings;
    const result = resultPath(cwd, { id: entry.id, role: "plan-reviewer", tag });
    const run = await this.deps.agent({ role: "plan-reviewer", id: entry.id, tag, model: s.reviewer.model, effort: s.reviewer.effort, cwd, prompt: reviewPrompt({ entry, maxPhases, cwd, result, plans }) });
    this.session(entry, run.session);
    const r = run.result as ReviewResult | null;
    return r && (r.verdict === "pass" || r.verdict === "revise") ? r : null;
  }

  private session(entry: QueueEntry, session: string | null): void {
    if (!session) return;
    (entry.sessions ??= []).push(session);
  }

  private planned(run: AgentRun, cwd: string, id: string): PlannerResult | null {
    const r = run.result as PlannerResult | null;
    if (!r || (r.outcome !== "planned" && r.outcome !== "blocked")) return null;
    if (r.outcome === "planned" && planText(cwd, id) === null) return null;
    return r;
  }

  /** Plans the entry: trial or single planner, then the review with one revision, then the remainder. */
  private async plan(entry: QueueEntry): Promise<void> {
    this.checkStop(entry, "planning");
    const made = this.deps.makeCheckout(entry.id);
    if (!made.ok) this.stop(entry, `could not make the run checkout: ${made.out}`);
    const cwd = this.deps.checkout(entry.id);
    const reading = this.deps.usage(cwd, `before ${entry.id}.md planning`);
    if (!reading) this.stop(entry, "the usage reading failed before planning");
    const budget = plannerBudget(reading.used, this.limits);
    const ask: PlanAsk = { mode: "plan", ...budget };
    const s = this.queue.settings;
    let result: PlannerResult;
    if (s.trial?.status === "pending") result = await this.trial(entry, cwd, ask, s.trial.models);
    else {
      const run = await this.planner(entry, ask, s.planner.model, cwd);
      this.session(entry, run.session);
      const r = this.planned(run, cwd, entry.id);
      if (!r) this.stop(entry, `the planner wrote no plan or no result (exit ${run.exit}, log ${run.log})`);
      result = r;
    }
    if (result.outcome === "blocked") this.stop(entry, `blocking decision before the first phase: ${result.blocking ?? "see the planner's log"}`);
    result = await this.reviewed(entry, cwd, ask, result);
    this.accept(entry, cwd, result);
    // Pairs with the `before` reading, so `usage-window --deltas` shows what planning cost.
    this.deps.usage(cwd, `after ${entry.id}.md planning`);
  }

  /** Two planners from one commit; the reviewer picks, and the queue keeps the winner's model. */
  private async trial(entry: QueueEntry, cwd: string, ask: PlanAsk, models: [string, string]): Promise<PlannerResult> {
    const trialId = `${entry.id}-trial`;
    const made = this.deps.makeCheckout(trialId);
    if (!made.ok) this.stop(entry, `could not make the trial checkout: ${made.out}`);
    const trialCwd = this.deps.checkout(trialId);
    const [a, b] = await Promise.all([this.planner(entry, ask, models[0], cwd, "a"), this.planner(entry, ask, models[1], trialCwd, "b")]);
    this.session(entry, a.session);
    this.session(entry, b.session);
    const ra = this.planned(a, cwd, entry.id);
    const rb = this.planned(b, trialCwd, entry.id);
    const okA = ra?.outcome === "planned";
    const okB = rb?.outcome === "planned";
    let winner: "A" | "B";
    let reason: string;
    if (okA && okB) {
      const plans: [string, string] = [join(cwd, "docs", "proposals", "ready", `${entry.id}.md`), join(trialCwd, "docs", "proposals", "ready", `${entry.id}.md`)];
      const verdict = await this.review(entry, cwd, ask.maxPhases, plans, "trial");
      if (!verdict?.winner) this.stop(entry, "the planner trial's reviewer picked no plan");
      winner = verdict.winner;
      reason = verdict.reason ?? "";
    } else if (okA || okB) {
      winner = okA ? "A" : "B";
      reason = `the other planner wrote no plan`;
    } else {
      const blocked = ra?.outcome === "blocked" ? ra : rb;
      if (blocked?.outcome === "blocked") return blocked;
      this.stop(entry, "neither trial planner wrote a plan");
    }
    if (winner === "B") this.deps.git(cwd, "reset", "--hard", `run/${trialId}`);
    this.deps.git(this.deps.root, "worktree", "remove", "--force", trialCwd);
    this.deps.git(this.deps.root, "branch", "-D", `run/${trialId}`);
    const model = winner === "A" ? models[0] : models[1];
    this.queue.settings.trial = { status: "done", winner: model, date: this.deps.now().toISOString().slice(0, 10), reason };
    this.queue.settings.planner.model = model;
    this.save();
    this.commitQueue(`planner trial on ${entry.id}: ${model} (${reason})`);
    this.deps.log(`run-queue: planner trial on ${entry.id}: ${model} wins (${reason})`);
    return (winner === "A" ? ra : rb)!;
  }

  /** The review, with one revision on `revise`; stops on a second `revise`. */
  private async reviewed(entry: QueueEntry, cwd: string, ask: PlanAsk, first: PlannerResult): Promise<PlannerResult> {
    let result = first;
    const plan = join(cwd, "docs", "proposals", "ready", `${entry.id}.md`);
    for (let round = 0; ; round++) {
      this.checkStop(entry, "the plan review");
      const verdict = await this.review(entry, cwd, ask.maxPhases, [plan], round ? `r${round}` : undefined);
      if (!verdict) this.stop(entry, "the plan reviewer wrote no verdict");
      if (verdict.verdict === "pass") return result;
      if (round >= 1) this.stop(entry, `the plan still fails review after one revision: ${(verdict.issues ?? []).join("; ")}`);
      const run = await this.planner(entry, { mode: "revise", maxPhases: ask.maxPhases, fresh: ask.fresh, issues: verdict.issues ?? [] }, this.queue.settings.planner.model, cwd, "revise");
      this.session(entry, run.session);
      const r = this.planned(run, cwd, entry.id);
      if (!r || r.outcome !== "planned") this.stop(entry, `the planner's revision failed (log ${run.log})`);
      result = { ...r, remainder: r.remainder === undefined ? result.remainder : r.remainder };
    }
  }

  /** Takes a reviewed plan: its phases, and its remainder as the next entry. */
  private accept(entry: QueueEntry, cwd: string, result: PlannerResult): void {
    const phases = planPhases(planText(cwd, entry.id) ?? "");
    if (!phases.length) this.stop(entry, "the plan has no phase list `npm run brief` can read");
    entry.phases = phases.map((p) => p.name);
    entry.phase = entry.phases[0];
    entry.rest = false;
    entry.stage = "planned";
    let note = `${phases.length} phase(s)`;
    if (result.remainder?.id && result.remainder.brief) {
      const added = insertAfter(this.queue, entry.id, result.remainder);
      note += `, remainder queued as ${added.id}`;
    }
    this.save();
    this.commitQueue(`planned ${entry.id}: ${note}`);
    this.deps.log(`run-queue: planned ${entry.id}: ${note}`);
  }

  /** The whole-plan gate; splits once when part of the plan would fit, and stops when not even one phase does. */
  private async gate(entry: QueueEntry, resumed: boolean): Promise<void> {
    const cwd = this.deps.checkout(entry.id);
    if (resumed && !this.deps.git(this.deps.root, "merge-base", "--is-ancestor", "main", `run/${entry.id}`).ok) {
      if (!this.deps.git(cwd, "rebase", "main").ok) {
        this.deps.git(cwd, "rebase", "--abort");
        this.stop(entry, "main moved while the queue was stopped, and the plan does not rebase onto it cleanly");
      }
      const budget = plannerBudget(this.deps.usage(cwd, `before ${entry.id}.md review`)?.used ?? 0, this.limits);
      const r = await this.reviewed(entry, cwd, { mode: "plan", ...budget }, { outcome: "planned" });
      this.accept(entry, cwd, r);
    }
    for (;;) {
      this.checkStop(entry, "the run");
      const reading = this.deps.usage(cwd, `before ${entry.id}.md run`);
      if (!reading) this.stop(entry, "the usage reading failed before the run");
      const phases = entry.phases ?? [];
      const g = wholePlanGate(reading.used, phases.length, this.limits);
      if (g.fits) break;
      const why = `${phases.length} phase(s) forecast at ${g.forecast} points; the 7-day window is at ${reading.used}%, target ${this.limits.target}%`;
      if (g.room < 1 || entry.resplit) this.stop(entry, `window: ${why}. The plan is kept; resume after the window frees up`);
      entry.resplit = true;
      this.save();
      const run = await this.planner(entry, { mode: "split", maxPhases: g.room, fresh: false, issues: [why] }, this.queue.settings.planner.model, cwd, "split");
      this.session(entry, run.session);
      const r = this.planned(run, cwd, entry.id);
      if (!r || r.outcome !== "planned") this.stop(entry, `the planner could not split the plan (log ${run.log})`);
      const reviewed = await this.reviewed(entry, cwd, { mode: "plan", maxPhases: g.room, fresh: false }, r);
      this.accept(entry, cwd, reviewed);
    }
    entry.stage = "running";
    this.save();
  }

  private earlierCosts(entry: QueueEntry) {
    return this.queue.entries.filter((e) => e !== entry).flatMap((e) => e.costs ?? []);
  }

  /** Each phase through `phase-exec`, as the runner does it (docs/meta/procedures/full-execution.md#after-each-phase). */
  private async runPhases(entry: QueueEntry): Promise<void> {
    const cwd = this.deps.checkout(entry.id);
    let split = false;
    for (;;) {
      const text = planText(cwd, entry.id);
      if (text === null) {
        entry.stage = "merging";
        this.save();
        return;
      }
      const phases = planPhases(text);
      const at = phases.findIndex((p) => p.name === entry.phase);
      if (at < 0) this.stop(entry, `the plan has no phase ${entry.phase} any more`);
      const phase = phases[at]!;
      // A graceful stop lets a split phase finish its rest: only a new phase waits.
      if (!split) this.checkStop(entry, `phase ${phase.name}`);
      split = false;
      const before = this.deps.usage(cwd, `before ${entry.id}.md phase ${phase.name}`);
      if (!before) this.stop(entry, `the usage reading failed before phase ${phase.name}`);
      const forecast = phaseForecast(phase.units, entry.costs ?? [], this.earlierCosts(entry));
      if (before.used + forecast >= PHASE_LIMIT) this.stop(entry, `usage gate: the 7-day window is at ${before.used}%, and phase ${phase.name} is forecast at ${forecast.toFixed(1)} points`);
      this.deps.log(`run-queue: ${entry.id} phase ${phase.name}${entry.rest ? " (rest)" : ""} starts; 7d ${before.used}%`);
      const run = await this.deps.phase(cwd, entry.id, phase.name, entry.rest ?? false);
      this.session(entry, run.session);
      entry.rest = true;
      this.save();
      const after = this.deps.usage(cwd, `after ${entry.id}.md phase ${phase.name}`);
      if (!run.ok || run.report === null) this.stop(entry, `phase ${phase.name} failed: ${run.line}`);
      if (after && after.resetsAt === before.resetsAt) (entry.costs ??= []).push({ phase: phase.name, units: reportUnits(run.report), delta: after.used - before.used });
      const dirty = blockingDirtyPaths(this.deps.git(cwd, "status", "--short").out, entry.id, planText(cwd, entry.id) ?? text);
      if (dirty.length) this.stop(entry, `the run checkout is dirty after phase ${phase.name}: ${dirty.join(", ")}`);
      const outcome = reportOutcome(run.report);
      if (outcome === null) this.stop(entry, `the report of phase ${phase.name} has no Outcome`);
      if (outcome === "STOPPED") this.stop(entry, `phase ${phase.name} STOPPED; read its report in docs/proposals/run-state/${entry.id}/`);
      this.deps.log(`run-queue: ${entry.id} phase ${phase.name} ${outcome}`);
      if (outcome === "SPLIT") {
        split = true;
        continue;
      }
      entry.rest = false;
      const now = planText(cwd, entry.id);
      if (now === null) continue;
      const next = planPhases(now);
      const i = next.findIndex((p) => p.name === phase.name);
      if (i < 0 || i + 1 >= next.length) this.stop(entry, `phase ${phase.name} was the last, but the plan was not consolidated away`);
      entry.phase = next[i + 1]!.name;
      this.save();
    }
  }

  /** The end of a run in a worktree (docs/meta/procedures/full-execution.md#running-in-a-worktree, step 5). */
  private async merge(entry: QueueEntry): Promise<void> {
    const { root } = this.deps;
    const cwd = this.deps.checkout(entry.id);
    const branch = `run/${entry.id}`;
    if (!this.deps.git(root, "merge-base", "--is-ancestor", "main", branch).ok) {
      this.checkStop(entry, "the rebase onto main");
      const base = this.deps.git(cwd, "merge-base", "main", "HEAD").out;
      const changed = this.deps.git(root, "diff", "--name-only", base, "main").out.split("\n");
      if (!this.deps.git(cwd, "rebase", "main").ok) {
        this.deps.git(cwd, "rebase", "--abort");
        const result = resultPath(cwd, { id: entry.id, role: "run-merger" });
        const s = this.queue.settings;
        const run = await this.deps.agent({ role: "run-merger", id: entry.id, model: s.reviewer.model, effort: s.reviewer.effort, cwd, prompt: mergerPrompt(entry.id, cwd, result) });
        this.session(entry, run.session);
        const r = run.result as MergerResult | null;
        if (r?.outcome !== "rebased") this.stop(entry, `the rebase onto main needs the user: ${r?.note ?? `see ${run.log}`}`);
      }
      if (buildReads(changed)) {
        this.checkStop(entry, "the verify after the rebase");
        if (!(await this.deps.npm(cwd, "verify"))) this.stop(entry, "the full verify failed after the rebase onto main; see tmp/logs/verify-last.log in the run checkout");
      }
    }
    // A merge commit groups the run on main (`git log --first-parent`, `git revert -m 1`); main must still be an
    // ancestor, so the commit adds nothing the verify did not see.
    if (!this.deps.git(root, "merge-base", "--is-ancestor", "main", branch).ok) this.stop(entry, `main moved past ${branch} after the rebase; resume to rebase again`);
    const merge = this.deps.git(root, "merge", "--no-ff", "--no-edit", "-m", `${entry.id}: merge ${branch} [skip-cd]`, branch);
    if (!merge.ok) this.stop(entry, `git merge --no-ff ${branch} refused: ${merge.out}`);
    await this.deps.npm(root, "fold-run-state", relative(root, cwd));
    for (const args of [
      ["worktree", "remove", cwd],
      ["branch", "-d", branch],
    ]) {
      const r = this.deps.git(root, ...args);
      if (!r.ok) this.stop(entry, `git ${args.join(" ")} refused: ${r.out}`);
    }
    entry.stage = "done";
    delete entry.phase;
    delete entry.rest;
    this.save();
    this.commitQueue(`${entry.id} merged`);
    this.deps.log(`run-queue: ${entry.id} merged into main`);
    await this.reviewRun(entry);
  }

  /** The run reviewer, in the main checkout, waited for so the next planner can read its idea. */
  private async reviewRun(entry: QueueEntry): Promise<void> {
    const reports = join(this.deps.root, "tmp", "state", "full-runs");
    const inefficient = existsSync(reports)
      ? readdirSync(reports)
          .filter((f) => f.startsWith(`${entry.id}-phase-`) && f.endsWith(".md"))
          .map((f) => `${f}: ${reportInefficient(readFileSync(join(reports, f), "utf8"))}`)
      : [];
    const s = this.queue.settings;
    const run = await this.deps.agent({ role: "run-reviewer", id: entry.id, model: s.reviewer.model, effort: s.reviewer.effort, cwd: this.deps.root, prompt: runReviewerPrompt(entry.id, entry.sessions ?? [], inefficient) });
    this.deps.log(`run-queue: run reviewer for ${entry.id} exit ${run.exit}, log ${run.log}`);
  }
}

/** The queue file a name or path names. */
export function queuePath(arg: string, root = REPO_ROOT): string {
  if (arg.includes("/")) return resolve(root, arg);
  return join(root, "docs", "proposals", "queues", `${arg.replace(/\.json$/, "")}.json`);
}

function lockPath(name: string): string {
  return join(REPO_ROOT, "tmp", "state", "queues", `${name}.lock`);
}

function alive(pid: number): boolean {
  try {
    process.kill(pid, 0);
    return true;
  } catch {
    return false;
  }
}

function status(queue: Queue): void {
  for (const e of queue.entries) console.log(`${e.id}: ${e.stage}${e.phase ? ` at phase ${e.phase}${e.rest ? " (rest)" : ""}` : ""}${e.stop ? `, STOPPED: ${e.stop.reason}` : ""}`);
  const t = queue.settings.trial;
  console.log(`planner ${queue.settings.planner.model}/${queue.settings.planner.effort}${t ? `, trial ${t.status === "done" ? `won by ${t.winner}` : "pending"}` : ""}`);
}

export type QueueArgs = { queue: string; mode: "run" | "stop" | "status"; resume: boolean; target?: number; plans?: number };

const USAGE = "Usage: npm run run-queue -- <queue> [--resume] [--target PERCENT] [--plans N] | --stop | --status";

/** Parses the command line; throws an Error whose message names the problem and the usage. */
export function parseArgs(argv: string[]): QueueArgs {
  const positional: string[] = [];
  const out: Omit<QueueArgs, "queue"> = { mode: "run", resume: false };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i]!;
    if (arg === "--resume") out.resume = true;
    else if (arg === "--stop") out.mode = "stop";
    else if (arg === "--status") out.mode = "status";
    else if (arg === "--target") {
      const n = Number(argv[++i]);
      if (!validTarget(n)) throw new Error(`--target needs a percentage of the 7-day window, above 0 and at most 100\n${USAGE}`);
      out.target = n;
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
  try {
    args = parseArgs(process.argv.slice(2));
  } catch (e) {
    console.error(`run-queue: ${(e as Error).message}`);
    process.exit(2);
  }
  const { target, plans } = args;
  const file = queuePath(args.queue);
  if (!existsSync(file)) {
    console.error(`run-queue: no queue file ${relative(REPO_ROOT, file)}`);
    process.exit(2);
  }
  const name = basename(file).replace(/\.json$/, "");
  const lock = lockPath(name);
  const holder = existsSync(lock) ? Number(readFileSync(lock, "utf8").trim()) : 0;
  if (args.mode === "status") {
    status(loadQueue(file));
    console.log(holder && alive(holder) ? `running, pid ${holder}` : "not running");
    return;
  }
  if (args.mode === "stop") {
    if (!holder || !alive(holder)) {
      console.log(`run-queue: ${name} is not running`);
      return;
    }
    process.kill(holder, "SIGTERM");
    console.log(`run-queue: asked ${name} (pid ${holder}) to stop after its running step`);
    return;
  }
  if (target === undefined && plans === undefined && loadQueue(file).settings.target === undefined) {
    console.error(`run-queue: set a limit: --plans N, --target PERCENT, or a target in the queue file\n${USAGE}`);
    process.exit(2);
  }
  if (holder && alive(holder)) {
    console.error(`run-queue: ${name} is already running, pid ${holder}`);
    process.exit(2);
  }
  mkdirSync(dirname(lock), { recursive: true });
  writeFileSync(lock, `${process.pid}\n`);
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
    now: () => new Date(),
    log: (line) => console.log(`${new Date().toISOString().slice(0, 16)} ${line}`),
    usage: readUsage,
    checkout: (id) => checkoutPath(id),
    makeCheckout: (id) => makeCheckout(id),
    agent: runAgent,
    phase: (cwd, id, phase, rest) => runPhase(cwd, id, phase, rest),
    git,
    npm: npmRun,
    stopRequested: () => asked,
  };
  let code = 1;
  try {
    code = await new QueueRun(deps, { resume: args.resume, target, plans }).run();
  } finally {
    rmSync(lock, { force: true });
  }
  process.exit(code);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) void main();
