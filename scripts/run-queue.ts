// Plans and runs the stories of the product backlog one after another, unattended (docs/meta/procedures/queues.md).
//
// Run: npm run run-queue -- [--resume] [--ceiling PERCENT] [--stories N] [--skip-retro] [--phase-price N]
//        [--parallel N] [--planner MODEL/EFFORT] [--checker MODEL/EFFORT] [--fable-override|--no-fable-override]
//        [--stop-at HH:MM]   run the backlog's ready stories, the one
//        `next` names before each (scripts/lib/backlog.ts), in the foreground: after its launch checks it starts itself
//        again as a child and copies the child's output to the terminal and to tmp/logs/queue/runner.log (appended to
//        by each launch), exiting with its code; a child that exits RELOAD_EXIT is started again, on the code as it now stands
//      npm run run-queue -- --stop [now|after-story [<id>]|clear]   ask the running runner to stop: `now` (the default)
//        sets the file's `stories` to 0; `after-story` lowers it to the stories under way; `after-story <id>` writes
//        `stopAfter` (whether or not the runner runs) and leaves `stories`; `clear` sets `stories` to null and clears `stopAfter`
//      npm run run-queue -- --reload      ask the running runner to start again at its next phase or story
//      npm run run-queue -- --status      print the product backlog by top-level item, any stop, the standing settings and the limits
//      npm run run-queue -- --help (-h)   print this and exit
//   --resume   clear the stop recorded on the stopped story and carry on with it, then with each parked story whose
//              decision is settled, before asking `next` again (a story parked mid-run is taken up without it too)
//   --ceiling PERCENT  the share of the 7-day window the runner may fill, for this run: the planner plans to it, a plan
//              whose forecast would pass it does not start, and a phase whose forecast would pass it does not start.
//              The only ceiling: no tracked file holds one. Default with only a stories limit: the 7-day use at launch
//              plus 20, at most 98.
//   --stories N  merge at most N stories in this run, then exit 0 before planning the next story; no stop is recorded.
//              No cap when absent (needs --ceiling). The budget checks still stop the runner sooner when they would.
//              The runner lowers the file's `stories` by one at each merge, so it always says how many more may merge;
//              at 0 each slot ends at its next step boundary (Graceful stop).
//              `--ceiling` or `--stories` replaces the file's run keys `ceiling`, `stories` and `skipRetro` (a limit not
//              passed is unset) and keeps `stopAt` and `stopAfter`; with neither, the file's limits stand.
//   --skip-retro  skip each merge's retro and optimize: sets the file's `skipRetro`, which `--resume` and a reload
//              keep and a launch without `--resume` clears unless the flag is passed again.
//   --stop-at HH:MM  set the file's `stopAt` to the next time that local time of day comes round (at most 24 hours
//              ahead): from then no new story starts, and the run exits 0 once no slot is busy.
//   --phase-price N  the 7-day window points one phase is forecast to cost (default 1).
//   --planner MODEL/EFFORT  the planner's model and effort (default opus/high).
//   --checker MODEL/EFFORT  the model and effort of the run merger, the auditor and the retro (default opus/high).
//   --parallel N  how many stories may be under way at once, 1 (the default) to 5: another starts in its own slot when
//              `next` finds one that shares no epic and no `after` path with any story under way, and no refill story
//              runs beside another story. Each slot gets the whole unit cap; the slots' writes in the main checkout and their
//              merges go one at a time. A stop in one slot stops the runner once the other stories' running steps finish.
//   --fable-override, --no-fable-override  set the standing key `fableOverride` on or off (the later one wins): when on,
//              each `opus` launch runs on `fable`, except a `planner` or `checker` the file sets.
//   --phase-price, --parallel, --planner, --checker and the fable flags each set the standing key of that name, which
//              carries over to later launches.
//
// Every setting lives in the settings file, tmp/state/queues/runner.settings.json (scripts/lib/run-queue-settings.ts):
// the standing keys (`planner`, `checker`, `phasePrice`, `parallel`, `fableOverride`, `haltOnPark`; null or missing is the default) and the run keys.
// `--ceiling` and `--stories` only write the run keys (as `--stories` says above), each
// standing flag only its own key, every launch clears the reload and sets a `stories` of 0 to null (a launch a reload
// made keeps the 0), `--stop` writes its `stories`, and `--reload` its reload. The running runner reads it again at each
// point that checks a limit or uses a standing setting, so an edit takes effect there; a file that does not parse is
// logged and the last good settings stand. A run needs a limit in the file or a flag.
//
// Before each story the runner carries on a story already under way (a stopped one only with --resume), then a story parked mid-run whose decisions are settled, else asks
// `next`, logging each item passed over with its blocks; with open stories and none ready it prints them and exits 3,
// with none open it exits 0. For each story: make the run worktree, plan the story
// (the planner agent), check the plan with a script, run the plan budget check on the 7-day window (a small
// story's one phase skips it), run each phase through `conduct` with the runner's phase budget check and checks, rebasing onto main
// before each phase when main has moved, then rebase, merge into main, fold the run state and remove the worktree. Before the rebase, in that worktree: the retro, and after a
// retro that exits 0 `npm run optimize -- --in-place <id>` (output in tmp/logs/queue/optimize-<id>.log), so the merge
// carries both. Each status change commits the story file and its state file alone in the main checkout; git writes
// there retry while the launcher holds its index.lock. Any stop records its reason in the story's state file, commits
// it, and exits 3; `--resume` clears the stop and carries on from where the story stood. A blocking decision (the
// planner's, or a phase's `BLOCKED`) parks the story instead: the stop is recorded as parked, and the runner goes on
// with the next story. A phase's `BLOCKED` first lands on main in one commit: the run state and the report's open
// decisions in the story's body, with its `parked` flag set; the epic stays in ready/. A story parked before planning
// comes back through `next` once its decision is settled on main; one parked mid-run, at the runner's next pick
// (`--resume` or not) once the user deletes the flag: the runner rebases the run branch onto main, notes the restart
// on the plan's Status line and reruns the phase with --rest. `--status`, and the runner
// when it exits, end with the optimization ledger's open opportunities.
//
// Graceful stop: `stories` 0 ends each slot at its next step boundary (a phase, the retro, the merge; planning is one
// step, from the planner's start until its plan is accepted) or the run between stories, and 1 after the next merge,
// exiting 0 with no stop recorded, so the next launch carries the story on without --resume (`--stop now` writes 0,
// `--stop after-story` lowers it to the stories under way, and the runner's own count reaches it at the last merge).
// The end line says which: `N stories merged, no story left in the stories limit`, or that the run was stopped on
// request. The first SIGINT or SIGTERM (`kill -TERM <pid>`) makes this process read `stories` as 0 from then on, without
// writing the file. A second signal ends every child process group and exits at once. The settings' `stopAt` (a time)
// and `stopAfter` (a story) end no slot: from the time, or once the marked story is under way, no new story starts
// (a story taken up still does), and once no slot is busy the run exits 0, clearing a `stopAfter` that fired. With the
// standing key `haltOnPark` on, a park holds new stories the same way, and the run exits 3 once no slot is busy.
//
// Reload: `reload` in the settings file ends the child at the next phase boundary (before the next phase or the run's
// budget check, after a PARTIAL phase's rest), or between stories, never at the other step boundaries, with no stop recorded and the story's state file saved; the child leaves the lock to the launcher (its pid, with the run's start and the stories merged so
// far, for `--status`; the stories left are in the settings file), and the launcher starts a new child with no flags, which keeps the settings file's `stories`.
// A story's `"reload": true` ends the child between stories the same way. Nothing else reloads it: a merge that
// changes a file in the runner's import closure, at any `parallel`, only makes the runner log `run-queue: <id> changed
// the runner's code (<files>); no reload without the story's reload flag, so the runner goes on with its launch code
// until a reload (--reload or the runner UI)` and keep a stale-code note in the lock, which
// `--status` and the runner UI show as `runner code changed since launch (by <id>: <files>); reload to pick it up`
// until any reload, whose new child starts a fresh lock.
import { AsyncLocalStorage } from "node:async_hooks";
import { type ChildProcess, spawn } from "node:child_process";
import { createWriteStream, existsSync, mkdirSync, readFileSync, readdirSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { constants as osConstants } from "node:os";
import { dirname, join, relative } from "node:path";
import { pathToFileURL } from "node:url";

import { REPO_ROOT } from "../src/repo-paths.js";
import { assertNever } from "./lib/assert-never.ts";
import { allUnderWay, underWayNow } from "./lib/backlog-queue.ts";
import { mainCheckout, type MainCheckout, type RunCheckout } from "./lib/checkouts.ts";
import { cloudReadiness, explainNext, loadBacklog, next, readiness, storyParked, type Backlog, type NextResult, type Readiness, type Story, type StoryState, type StoryStatus } from "./lib/backlog.ts";
import { DONE_STORIES_DIR, epicFile, planFile, RUN_STATE_DIR, runStateDir, STORIES_DIR, storyFile, storyStateFile } from "./lib/plan-paths.ts";
import { blockerOnMain, settledStatusLine } from "./lib/run-queue-blocked.ts";
import { type PlanCheck } from "./lib/plan-check.ts";
import { queueDeps } from "./lib/run-queue-deps.ts";
import { annotateStep } from "./lib/run-queue-lines.ts";
import {
  agentLogPath,
  killActive,
  readUsage,
  type AgentLaunch,
  type AgentRun,
  type GitResult,
  type PhaseRun,
  type Reading,
  type SubagentSpan,
} from "./lib/run-queue-procs.ts";
import {
  DEFAULT_CEILING_HEADROOM,
  DEFAULT_CEILING_MAX,
  defaultCeiling,
  duration,
  backlogSpentLine,
  dollars,
  planPhases,
  stepCost,
  type StepCost,
  validCeiling,
} from "./lib/run-queue-state.ts";
import { addCloudLog, heldOf, phaseOf, RunError, saveParts, stopOf, storyOf, type StoryRun } from "./lib/run-queue-life.ts";
import { pathsLeft, RunStore, sendWithLog } from "./lib/run-queue-store.ts";
import type { Command } from "./lib/backlog-commands.ts";
import { parseStoryFile } from "./lib/backlog-files.ts";
import { storeFor } from "./lib/backlog-store-for.ts";
import type { StoryRecord, Who } from "./lib/backlog-record.ts";
import {
  clearedStops,
  launchSettings,
  leftoverKeys,
  limitsLine,
  markStopAfter,
  NO_RUN_KEYS,
  NO_STANDING,
  parseSettings,
  readSettings,
  runKeys,
  settingsPath,
  settingsStatusLines,
  standingKeys,
  standingLine,
  standingOf,
  storyStanding,
  writeSettings,
  type LaunchFlags,
  type QueueSettings,
  type RunnerSettings,
} from "./lib/run-queue-settings.ts";
import { nextTimeOfDay } from "./lib/runner-stops.ts";
import { Mutex, carried, exceptCloudHolders, heldReason, parallelBlock, slotBlock, stopHold, stopsEnd, takenUp, underWayOutside, waitingStories, workersLine } from "./lib/run-queue-slots.ts";
import { cloudHeldBy, cloudRecords, inCloud } from "./lib/run-story-record.ts";
import { opportunitySummary, statusLines } from "./lib/run-queue-status.ts";
import { unitCap } from "./lib/unit-cap.ts";
import { askReload, askStop, launchRefusal, lockPath, QUEUE_CHILD_ENV, QUEUE_RELOAD_ENV, readLock, runnerLogPath, takeLock, type EndStep } from "./lib/runner-lock.ts";
import { heldHeavySlots, mainCheckoutRoot } from "./lib/heavy-lock.mjs";
import { machineLoadLog, startSampler } from "./lib/machine-load.ts";
import { launchSync, realNpmCi } from "./lib/node-modules-sync.ts";
import { runnerLine, runnerStatus } from "./lib/runner-status.ts";
import { plan, checkPlanBudget, planText } from "./lib/run-queue-planning.ts";
import { countMerge, rebaseBeforePhase, rebaseOntoMain, runPhases, merge, cloudFinish, skipGonePhase } from "./lib/run-queue-phases.ts";
import { type QueueArgs, headerHelp, parseArgs, logStamp, wantsHelp } from "./lib/run-queue-args.ts";
import { mergeJsonl, sessionKey } from "./fold-run-state.ts";

// ── Dependencies ──

/** Everything the loop does outside its own state, so a test can put fakes in its place. */
export type Deps = {
  /** The main checkout: the story files and their state files, and the commits of them. */
  root: MainCheckout;
  now(): Date;
  log(line: string): void;
  usage(cwd: string, label: string): Reading | null;
  /** The dollar cost each finished session of story `id` has recorded in checkout `cwd`, by session (`readCosts`). */
  costs(cwd: string, id: string): Map<string, number>;
  /** Story `id`'s run worktree (in the cloud, the clone). */
  worktree(id: string): RunCheckout;
  makeWorktree(id: string): GitResult;
  agent(launch: AgentLaunch): Promise<AgentRun>;
  /** Runs phase `phase`'s conductor on `model`, with `--fable-override` when `fableOverride` is on. */
  phase(cwd: string, id: string, phase: string, rest: boolean, model: string, fableOverride: boolean): Promise<PhaseRun>;
  git(cwd: string, ...args: string[]): GitResult;
  /** `git` with its stdout untrimmed: the run for the readers (`statusEntries`, `changedFiles`), whose first field may open with a space. */
  gitRaw(cwd: string, ...args: string[]): GitResult;
  npm(cwd: string, script: string, ...args: string[]): Promise<boolean>;
  /** Runs `npm ci` in `checkout`, its output in `log` (scripts/lib/node-modules-sync.ts); false when it fails. */
  npmCi(checkout: string, log: string): Promise<boolean>;
  /** Runs a process and waits for it, its output in `log`; its exit code, or null when it did not start. */
  runLogged(cwd: string, log: string, command: string, args: string[]): Promise<number | null>;
  /** Runs a process in `cwd` and waits for it: its exit code (null when it did not start), its stdout and its stderr. */
  capture(cwd: string, command: string, args: string[]): Promise<{ code: number | null; stdout: string; stderr: string }>;
  /** Waits `ms` before a retry. */
  pause(ms: number): void;
  /** True once a graceful stop was asked for by a signal. */
  stopRequested(): boolean;
  /** The settings file's text, or null when there is none. */
  limits(): string | null;
  /** Writes the settings file: the runner does so only to count a merged story off `stories`. */
  writeLimits(text: string): void;
  /** Told the story's id each time this run merges a plan. */
  merged(id: string): void;
  /** Told the stories under way, one per slot, each time that list changes; empty once none is. */
  stories(ids: string[]): void;
  /** Told the end-of-story step a story under way is in (audit, retro, optimize, merge); null when it leaves them. */
  step(id: string, step: EndStep | null): void;
  /** Told the runner files merge `id` changed with no reload at `parallel` above 1 (the lock's stale-code note). */
  staleCode(id: string, files: string[]): void;
  /** Told the `stopAfter` story once it is seen under way (the lock's fired mark, `stop-after`); null clears it. */
  stopAfter(id: string | null): void;
  /** This machine's unit cap (scripts/lib/unit-cap.ts): the most units a phase's wave may hold. */
  unitCap: number;
  /** The scripted plan check of the ticket's plan in the worktree `cwd` (scripts/lib/plan-check.ts). */
  planCheck(cwd: string, id: string): PlanCheck;
  /** The subagents an agent's session started since `since` (a planner's research units), for the log. */
  subagents(cwd: string, session: string, since: Date): SubagentSpan[];
  /** The runner's own code, as paths relative to `root` (`runnerCode` of run-queue-reload.ts), read once at launch. */
  runnerCode(): string[];
};

/**
 * How a slot ends other than by merging, thrown as a `SlotEnd`:
 * - `stop`: a stop is recorded and the run ends once no slot is busy;
 * - `parked`: the story waits on a user decision, and the runner goes on with the next one;
 * - `reload`: at a phase boundary the settings file asks for a reload; nothing is half done and no stop is recorded;
 * - `no-stories-left`: at a step boundary the runner's own count of merges has brought `stories` to 0; the run ends
 *   there, no stop recorded;
 * - `requested`: at a step boundary `stories` reads 0 for another reason (a `--stop`, the runner UI, a hand edit, or a
 *   signal); the run ends there as for `no-stories-left`, no stop recorded;
 * - `halted`: at a boundary in one slot once a stop in another ends the run; the state is saved, no stop recorded;
 * - `held`: at a boundary the story is held for another under way; it gives up its slot and waits off it, no stop recorded.
 */
type SlotEndKind = "stop" | "parked" | "reload" | "no-stories-left" | "requested" | "halted" | "held";

/** `n` stories, as the merged count of a log line: `1 story`, `2 stories`. */
const mergedWord = (n: number): string => `${n} ${n === 1 ? "story" : "stories"}`;

/** The control-flow error that ends a slot's `advance` early, with how it ended (`SlotEndKind`). */
class SlotEnd extends Error {
  readonly kind: SlotEndKind;
  constructor(kind: SlotEndKind, message: string = kind) {
    super(message);
    this.kind = kind;
  }
}

/**
 * A story under way in a slot: its id, its run read from the store (`QueueRun.get`) at each use; `seq`, the order it was
 * first taken up (`QueueRun.seqOf`, from its state file's `takenUp`), which a held story keeps when it comes back and a
 * reload keeps too; and its `advance` settling to whether it merged or the error that ended it.
 */
export type Slot = { id: string; seq: number; done: Promise<{ slot: Slot; ok: boolean; error: unknown }> };

/** A story under way, in a slot or held off one, its run as the store held it when read, with the order it was first taken up (`Slot.seq`). */
export type UnderWay = { story: StoryRun; seq: number };

/** The child's exit code that asks the launcher to start the runner again, on the code as it now stands. */
export const RELOAD_EXIT = 75;

/** How often a git write in the main checkout is retried while another process holds its index.lock, and how far apart. */
export const INDEX_LOCK_RETRIES = 3;
export const INDEX_LOCK_PAUSE_MS = 2000;

/** In a cloud run (`CloudMode`), how often the push at the end and a stop's push are retried, and how far apart. */
export const PUSH_RETRIES = 3;
export const PUSH_PAUSE_MS = 5000;
/** The most runner log lines a cloud run keeps in its story's state file (`cloudLog`). */
export const CLOUD_LOG_LINES = 200;

/** The `next --explain` lines of each item `next` passed over, but a story under way (`inSlot`) and an epic of only such. */
function passedOverLines(result: NextResult, inSlot: ReadonlySet<string>): string[] {
  const passedOver = result.passedOver.flatMap((i) => {
    const stories = i.stories.filter((s) => !inSlot.has(s.id));
    return stories.length || !i.stories.length ? [{ ...i, stories }] : [];
  });
  if (!passedOver.length) return [];
  // With no item chosen, the log ends in its "no story is ready" line, which the caller says its own way.
  return explainNext({ story: null, item: null, passedOver, noPriority: [] }).split("\n").slice(0, -1);
}

/**
 * Each step the local runner and a cloud session's single-story run take differently, decided in one place for each
 * mode (`LocalMode`, `CloudMode`), so a new step that differs between them has to be decided in both.
 */
export interface RunMode {
  /** The story to take up next, or null when none is. */
  pick(tr: QueueRun, backlog: Backlog): string | null;
  /** The run's exit when `pick` gives no story and no slot is busy. */
  none(tr: QueueRun, backlog: Backlog): number;
  /** The run's exit once a slot ended, as `ok` or by `error`; null when the loop handles the end and goes on. */
  exit(ok: boolean, error: unknown): number | null;
  /** Whether story `spec` is ready to plan. */
  readiness(backlog: Backlog, spec: Story): Readiness;
  /** Whether the run may write story `id`'s state file in its checkout. */
  mayWriteState(id: string): boolean;
  /** The story whose `cloudLog` takes each log line (`QueueRun.copyLine`); null while none does. */
  logStory(): string | null;
  /** Whether a resumed story's run branch is rebased onto main (`checkPlanBudget`, `carryDecision`). */
  readonly rebasesOnResume: boolean;
  /** The rebase onto main before phase `phase` starts. */
  rebaseBeforePhase(tr: QueueRun, id: string, cwd: string, phase: string): Promise<void>;
  /** At the end of each pass of a phase, once the state names the phase to run next. */
  phaseEnded(tr: QueueRun, id: string, message: string): Promise<void>;
  /** Pushes `run/<id>`; a `final` push is the push at the end or a stop's. True when it went through. */
  push(tr: QueueRun, id: string, final?: boolean): boolean;
  /** The step at `finishing`. */
  finishEnd(tr: QueueRun, id: string): Promise<void>;
}

/** The local runner: the backlog's stories, each rebased onto main as it goes and merged at `finishing`; nothing is pushed. */
export class LocalMode implements RunMode {
  readonly rebasesOnResume = true;
  pick(tr: QueueRun, backlog: Backlog): string | null {
    return tr.pickNext(backlog);
  }
  none(tr: QueueRun, backlog: Backlog): number {
    return tr.noneReady(backlog);
  }
  exit(): null {
    return null;
  }
  readiness(backlog: Backlog, spec: Story): Readiness {
    return readiness(backlog, spec);
  }
  mayWriteState(): boolean {
    return true;
  }
  logStory(): null {
    return null;
  }
  rebaseBeforePhase(tr: QueueRun, id: string, cwd: string, phase: string): Promise<void> {
    return rebaseBeforePhase(tr, id, cwd, phase);
  }
  async phaseEnded(): Promise<void> {}
  push(): boolean {
    return true;
  }
  finishEnd(tr: QueueRun, id: string): Promise<void> {
    return merge(tr, id);
  }
}

/**
 * The single-story mode of a cloud session (`run-story-in-cloud.md#3-run-npm-run-run-story------in-cloud----ceiling-n`):
 * the one story `id`, which `pick` takes up once whatever its status; the run ends after it, each step is pushed, and
 * `finishing` ends in `cloudFinish` instead of a merge. It never rewrites the branch it pushed: the landing's rebase takes
 * main in.
 */
export class CloudMode implements RunMode {
  readonly rebasesOnResume = false;
  /** The story's id once `pick` took it up: each log line is copied into its `cloudLog`. */
  private taken: string | null = null;
  /** True once the push at the end or a stop's push failed after its retries: the run then exits 1. */
  private pushFailed = false;
  constructor(readonly id: string) {}

  /** The story while it is not `done`, whatever its status and whatever `next` says, and nothing once it was taken up. */
  pick(_tr: QueueRun, backlog: Backlog): string | null {
    const spec = this.taken !== null ? undefined : backlog.stories.find((s) => s.id === this.id && s.status !== "done");
    if (!spec) return null;
    this.taken = spec.id;
    return spec.id;
  }

  /** Nothing to run: 0 when the story is done, 1 when the backlog has no such story. */
  none(tr: QueueRun, backlog: Backlog): number {
    if (backlog.stories.some((s) => s.id === this.id)) {
      tr.deps.log(`run-queue: ${this.id} is done; nothing to run`);
      return 0;
    }
    tr.deps.log(`run-queue: no story ${this.id} in the backlog`);
    return 1;
  }

  /**
   * The run's exit once its story's slot ends: 0 when it reached `finishing` and `cloudFinish` ran, or the stories
   * limit's count ended it; 3 when it stopped, parked, or was stopped on request (a signal, the session ending, or a
   * `stories` 0 the runner did not write), so a stop on request never reads as a finished story; 1 when the push at the
   * end or a stop's push failed. No story is counted off the settings.
   */
  exit(ok: boolean, error: unknown): number {
    let exit: number;
    if (ok) exit = 0;
    else if (!(error instanceof SlotEnd)) throw error;
    else {
      switch (error.kind) {
        case "stop":
        case "parked":
        case "requested":
        case "halted":
        case "held":
          exit = 3;
          break;
        case "reload":
          exit = RELOAD_EXIT;
          break;
        case "no-stories-left":
          exit = 0;
          break;
        default:
          return assertNever(error.kind, "slot end");
      }
    }
    return this.pushFailed ? 1 : exit;
  }

  /** The story needs no priority, as its launch does not. */
  readiness(backlog: Backlog, spec: Story): Readiness {
    return cloudReadiness(backlog, spec);
  }

  /** Only its own story's: its checkout is the run's, where another story's state file left changed would block the run as dirty. */
  mayWriteState(id: string): boolean {
    return id === this.id;
  }

  logStory(): string | null {
    return this.taken;
  }

  async rebaseBeforePhase(): Promise<void> {}

  /** Flushes the log, commits the state and pushes, so a lost session loses at most one phase. */
  async phaseEnded(tr: QueueRun, id: string, message: string): Promise<void> {
    tr.flush(id);
    await tr.commitStory(id, message);
    this.push(tr, id);
  }

  /**
   * A failed push is logged and the run goes on. A `final` push is retried `PUSH_RETRIES` times, `PUSH_PAUSE_MS` apart,
   * and when the last try fails too, the run exits 1.
   */
  push(tr: QueueRun, id: string, final = false): boolean {
    const retries = final ? PUSH_RETRIES : 0;
    for (let attempt = 0; ; attempt++) {
      const r = tr.deps.git(tr.deps.root, "push", "origin", `run/${id}`);
      if (r.ok) return true;
      tr.deps.log(`run-queue: push failed: ${r.out.trim().split("\n")[0] ?? ""}`);
      if (attempt >= retries) break;
      tr.deps.pause(PUSH_PAUSE_MS);
    }
    if (final) this.pushFailed = true;
    return false;
  }

  finishEnd(tr: QueueRun, id: string): Promise<void> {
    return cloudFinish(tr, id);
  }
}

// ── The loop ──

export class QueueRun {
  /** The story this process ran last, for the next planner. */
  previous: string | null = null;
  resume: boolean;
  /**
   * The stories parked in this process with no `parked` flag in their story file (a stop kept parked, such as a refused
   * rebase on taking one up): none goes on again before the next launch. A flagged one waits on its flag instead.
   */
  readonly parkedNow = new Set<string>();
  /** The last good settings read from the settings file, and the text they were read from. */
  current: RunnerSettings = { ...NO_STANDING, ...NO_RUN_KEYS };
  /**
   * Stories merged in this run, counting those merged by the processes a reload replaced, for the log and `--status`.
   * The stories limit counts down in the settings file itself (`countMerge`), so a reload carries it with no help.
   */
  merged: number;
  limitsText: string | null | undefined = undefined;
  readonly deps: Deps;
  /** The ceiling while the settings file sets none: fixed at launch, so it does not climb with the window. */
  readonly defaultCeiling: number;
  /** Each story's step being measured, from its `before` reading, by story id: closed by `spend`, or by a stop. */
  readonly open = new Map<string, { id: string; cwd: string; step: string; since: Date; before: Reading | null; costs: Map<string, number>; shared: boolean; budget?: number | undefined }>();
  /** The forecast, in points, of each story's phase while it runs, by story id: each other slot's phase budget check adds it. */
  readonly running = new Map<string, number>();
  /** The id of the story whose `advance` the running code belongs to, for the log's prefix with more than one slot. */
  readonly slot = new AsyncLocalStorage<string>();
  /** The one lock every write in the main checkout takes (`onMain`), so no two slots write there at once. */
  readonly mainLock = new Mutex();
  /** True inside `onMain`'s held section, so a write nested in it runs at once instead of waiting on itself. */
  readonly holding = new AsyncLocalStorage<boolean>();
  /** The runner's code as it stood at launch: a merge that changes one of these files leaves a stale-code note. */
  readonly runnerFiles: ReadonlySet<string>;
  /** The merged story that asks for a reload before the next story, and why; null when none does. */
  reloadAfter: { id: string; reason: string } | null = null;
  /** The stories under way when a merge set `reloadAfter`: each ends at its next phase, as a reload asked in the file ends it. */
  readonly reloadSlots = new Set<string>();
  /** The stories under way, one per slot, in the order they were first taken up (`seq`). */
  readonly busy: Slot[] = [];
  /** The order each story was first taken up, by id (`seqOf`): its `takenUp` in milliseconds; a held story keeps its place. */
  readonly seqs = new Map<string, number>();
  /** The latest `takenUp` known, in milliseconds, so a new one comes after it (`nextTakenUp`); null until first needed. */
  private lastTakenUp: number | null = null;
  /** True once a stop in one slot ends the run: every other slot ends at its next boundary with no stop recorded. */
  stopping = false;
  /**
   * True while the settings' `stories` 0 is the runner's own count (`countMerge` brought it there), so the end line
   * says the limit ran out rather than that the run was stopped on request; a new file the runner did not write clears it.
   */
  countedOut = false;
  /** The last line `logHold` wrote, so a hold is logged once; cleared once a free slot may take a story again. */
  held: string | null = null;
  /** The `stopAfter` story once seen under way in a slot (`stopHold`), as the lock records it; a reload's child reads it back. */
  fired: string | null;
  /** The local runner's steps, or a cloud session's single-story run's (`RunMode`). */
  readonly mode: RunMode;
  /** The log lines `copyLine` took for the cloud story's `cloudLog` since its last write; its next write (`apply`, `update`) carries them. */
  private cloudLines: string[] = [];
  /** Who this run's commands are applied as (`apply`): the runner, or the watcher for its landing. */
  readonly writer: Who;

  /**
   * The settings come from `base.limits()`, read again at each check; `resume` clears the stopped story's stop, and
   * each parked story's whose decision is settled;
   * `merged` is the stories this run merged before a reload; `defaultCeiling` is the ceiling while the settings file sets
   * none, fixed at launch (`defaultCeiling` of run-queue-state.ts), the max when not given; `single`, the one story a
   * cloud session runs (`CloudMode`), the local runner (`LocalMode`) when not given; `fired`, the `stopAfter` story a
   * reload's lock recorded as seen under way, none when not given; `writer`, who `apply` writes as, `runner` when not given.
   */
  constructor(base: Deps, options: { resume: boolean; merged?: number; defaultCeiling?: number; single?: string; fired?: string | null; writer?: Who }) {
    this.mode = options.single === undefined ? new LocalMode() : new CloudMode(options.single);
    this.writer = options.writer ?? "runner";
    this.deps = this.logged(base);
    this.resume = options.resume;
    this.merged = options.merged ?? 0;
    this.fired = options.fired ?? null;
    this.defaultCeiling = options.defaultCeiling ?? DEFAULT_CEILING_MAX;
    this.runnerFiles = new Set(base.runnerCode());
    this.refreshLimits();
  }

  /**
   * Reads the settings file again. A changed file's limits and standing settings are logged and stand from here on; a
   * missing or bad one is logged once and the last good settings stand. The workers line is logged when `parallel`
   * becomes a new value above 1: at launch (the constructor's first read, after `main()`'s settings lines) and on a change mid-run.
   * Once a signal asked for a graceful stop, `stories` reads 0 from then on, so every check, `fill` and the hold reasons
   * end the run as a `stories` 0 would; the file is not written, and `current` keeps what it holds.
   */
  refreshLimits(): RunnerSettings {
    const read = this.readLimits();
    return this.deps.stopRequested() ? { ...read, stories: 0 } : read;
  }

  /** `refreshLimits` without the signal's `stories` 0: the settings as the file, or the last good one, holds them. */
  private readLimits(): RunnerSettings {
    const text = this.deps.limits();
    if (text === this.limitsText) return this.current;
    this.limitsText = text;
    const parsed = text === null ? "the file is missing" : parseSettings(text);
    if (typeof parsed === "string") {
      this.deps.log(`run-queue: the settings file is not usable (${parsed}); keeping ${limitsLine(this.current, this.defaultCeiling)}; ${standingLine(this.current)}`);
      return this.current;
    }
    if (JSON.stringify(runKeys(parsed)) !== JSON.stringify(runKeys(this.current))) this.deps.log(`run-queue: limits: ${limitsLine(parsed, this.defaultCeiling)}`);
    if (JSON.stringify(standingKeys(parsed)) !== JSON.stringify(standingKeys(this.current))) this.deps.log(`run-queue: settings: ${standingLine(parsed)}`);
    const parallel = standingOf(parsed).parallel;
    if (parallel > 1 && standingOf(this.current).parallel !== parallel) this.deps.log(`run-queue: ${workersLine(parallel, this.deps.unitCap)}`);
    this.current = parsed;
    this.countedOut = false;
    return parsed;
  }

  /**
   * Why `stories` reads 0, for a slot's end line and how the slot ends: the runner's own count of merges
   * (`no-stories-left`), or a stop on request (`requested`): a signal, or a 0 the runner did not write.
   */
  storiesEnd(): { kind: "no-stories-left" | "requested"; why: string } {
    if (this.deps.stopRequested()) return { kind: "requested", why: `the run was stopped on request (a signal), ${mergedWord(this.merged)} merged` };
    if (this.countedOut) return { kind: "no-stories-left", why: `${mergedWord(this.merged)} merged, no story left in the stories limit` };
    return { kind: "requested", why: `the run was stopped on request (stories 0 in the settings file), ${mergedWord(this.merged)} merged` };
  }

  /**
   * `base` with every agent and npm run announced when it starts and when it ends, with its log path and elapsed
   * time, so a long step shows what is running. Every planner, checker, merger and retro launch, and the verify,
   * pass through here. An agent that started subagents (a planner's research units) then has them listed.
   */
  logged(base: Deps): Deps {
    const elapsed = (since: Date) => duration(base.now().getTime() - since.getTime());
    const log = (line: string) => {
      const shown = this.slotLine(line);
      base.log(shown);
      this.copyLine(shown);
    };
    const out: Deps = {
      ...base,
      log,
      agent: async (launch) => {
        const what = `${launch.id} ${launch.role}${launch.tag ? `[${launch.tag}]` : ""}`;
        const since = base.now();
        log(`run-queue: ${what} starts (${launch.model}, ${launch.effort}), log ${relative(base.root, agentLogPath(launch, base.root))}`);
        const run = await base.agent(launch);
        log(`run-queue: ${what} finished, exit ${run.exit}${run.result === null ? ", no result file" : ""}, ${elapsed(since)}`);
        this.logSubagents(out, what, since, base.subagents(launch.cwd, run.session, since));
        return run;
      },
      npm: async (cwd, script, ...args) => {
        const what = `npm run ${[script, ...args].join(" ")}`;
        const since = base.now();
        log(`run-queue: ${what} running in ${relative(base.root, cwd) || "the main checkout"}`);
        const ok = await base.npm(cwd, script, ...args);
        log(`run-queue: ${what} ${ok ? "PASS" : "FAIL"}, ${elapsed(since)}`);
        return ok;
      },
      phase: async (cwd, id, phase, rest, model, fableOverride) => {
        const since = base.now();
        const run = await base.phase(cwd, id, phase, rest, model, fableOverride);
        log(`run-queue: ${id} phase ${phase} conductor ${run.ok ? "finished" : "FAILED"}, ${elapsed(since)}`);
        return run;
      },
    };
    return out;
  }

  /**
   * Once the mode names a story to log to (`RunMode.logStory`, a cloud run's story once taken up), appends `line` to
   * its `cloudLog`, kept to the last `CLOUD_LOG_LINES`; the story's next write carries it, so the landing can show it.
   */
  copyLine(line: string): void {
    if (this.mode.logStory() === null) return;
    this.cloudLines.push(line);
    if (this.cloudLines.length > CLOUD_LOG_LINES) this.cloudLines.splice(0, this.cloudLines.length - CLOUD_LOG_LINES);
  }

  /** Story `id`'s run: its story file, with its record in the backlog's store for the priority, `skipRetro` and the lifecycle (`todo` with no record). Throws a `RunError` when either does not read. */
  get(id: string): StoryRun {
    const { root } = this.deps;
    const path = storyFile(root, id);
    try {
      const { done: _done, ...front } = parseStoryFile(id, readFileSync(path, "utf8"), dirname(path) === join(root, DONE_STORIES_DIR)).file;
      const record = storeFor(root).story(id);
      const spec = { ...front, priority: record?.priority?.value ?? null, created: record?.created ?? null, ...(record?.skipRetro ? { skipRetro: true as const } : {}) };
      return { id, spec, life: record?.life ?? { status: "todo" } };
    } catch (e) {
      // A store that reads the story's files throws their own `RunError` wrapped: that one is thrown as it is.
      throw e instanceof Error && e.cause instanceof RunError ? e.cause : new RunError({ file: relative(root, path), issues: [e instanceof Error ? e.message : String(e)] });
    }
  }

  /**
   * Story `id`'s run changed by `change` through the store, with the cloud story's log lines since its last write
   * (`copyLine`). Returns the run written and the paths of the files a status change left, to commit.
   */
  update(id: string, change: (run: StoryRun) => StoryRun): { run: StoryRun; left: string[] } {
    const lines = id === this.mode.logStory() ? this.cloudLines.splice(0) : [];
    try {
      return new RunStore(this.deps.root).update(id, (run) => lines.reduce((r, line) => addCloudLog(r, line, CLOUD_LOG_LINES), change(run)));
    } catch (e) {
      this.cloudLines.unshift(...lines);
      throw e;
    }
  }

  /**
   * Sends `command` to the backlog's store as this run's `writer`, after the cloud story's log lines since its last
   * write (`copyLine`) as a command of their own when `command` names that story. Returns the record, after it, of the
   * story the command names by `id` (null for one about a `subject`). Throws a `RunError` on a refusal, which changes nothing.
   */
  apply(command: Command): StoryRecord | null {
    return sendWithLog(this.deps.root, command, this.writer, { story: this.mode.logStory(), lines: this.cloudLines, max: CLOUD_LOG_LINES });
  }

  /** Writes the cloud story's log lines since its last write, at a boundary where the story ends its slot. */
  flush(id: string): void {
    if (id !== this.mode.logStory() || !this.cloudLines.length) return;
    const lines = this.cloudLines.splice(0);
    try {
      this.apply({ kind: "cloud-log-added", id, lines, max: CLOUD_LOG_LINES });
    } catch (e) {
      this.cloudLines.unshift(...lines);
      throw e;
    }
  }

  /**
   * A log line with the story id of the running slot after its leading `run-queue: `, while a story is under way and
   * `parallel` is above 1, so the shared log says which slot wrote it. The setting is the last read one: reading the file
   * again here would log a changed file's lines ahead of the line that read it.
   */
  slotLine(line: string): string {
    const id = this.slot.getStore();
    const lead = "run-queue: ";
    if (id === undefined || standingOf(this.current).parallel <= 1 || !line.startsWith(lead)) return line;
    return `${lead}[${id}] ${line.slice(lead.length)}`;
  }

  /**
   * Runs `fn` holding the main checkout's lock: every git write there, and every file the runner writes there to
   * commit, goes through here. A call made inside the held section runs at once, as part of it.
   */
  onMain<T>(fn: () => Promise<T> | T): Promise<T> {
    if (this.holding.getStore()) return Promise.resolve().then(fn);
    return this.mainLock.run(() => this.holding.run(true, fn));
  }

  /**
   * One line for the subagents an agent started: how many, the span from the first start to the last end, and the
   * agent's own time before the first; then one line each, with its start counted from the agent's launch and its
   * own length, so the log shows whether research units ran side by side and what the agent did around them.
   */
  logSubagents(base: Deps, what: string, since: Date, units: SubagentSpan[]): void {
    if (!units.length) return;
    const first = units[0]!.start.getTime();
    const last = Math.max(...units.map((u) => u.end.getTime()));
    base.log(`run-queue: ${what} ran ${units.length} subagent(s): ${duration(last - first)} from the first start to the last end, the first started after ${duration(first - since.getTime())}`);
    for (const u of units) {
      const desc = u.description ? ` "${u.description}"` : "";
      base.log(`run-queue: ${what} subagent ${u.type}${desc}: started at +${duration(u.start.getTime() - since.getTime())}, ran ${duration(u.end.getTime() - u.start.getTime())}`);
    }
  }

  /** The standing settings, defaults filled in, read again from the settings file at each use. */
  get settings(): QueueSettings {
    return standingOf(this.refreshLimits());
  }

  /** The phase price and the ceiling the planner's budget, the plan budget check and the phase budget check use. */
  get limits(): { phasePrice: number; ceiling: number } {
    const s = this.refreshLimits();
    return { phasePrice: standingOf(s).phasePrice, ceiling: s.ceiling ?? this.defaultCeiling };
  }

  /**
   * Runs stories until none is open, or `stories` reads 0 (the limit counted down, a stop on request, or a signal),
   * which ends each slot at its next step boundary or the run between stories, with no stop recorded (0); it stops
   * (3), no open story is ready (3, with no stop recorded), or a reload in the settings file ends it at a phase or story
   * boundary (RELOAD_EXIT). Up to `parallel` stories run at once, one per slot (`fill`); the loop waits for whichever
   * slot finishes first and handles its end (`settle`). Once a slot's end ends the run, no new story starts, and the
   * run returns when no slot is busy.
   */
  async run(): Promise<number> {
    /** The code the run ends with once no slot is busy; null while new stories may start. */
    let exit: number | null = null;
    /** Whether the end logs the backlog's use so far, as a stop and the stories limit do. */
    let spent = false;
    for (;;) {
      if (exit === null) exit = await this.fill();
      if (!this.busy.length) {
        if (spent) this.deps.log(`run-queue: the backlog has used ${this.spentLine()} so far`);
        return exit!;
      }
      const { slot, ok, error } = await Promise.race(this.busy.map((s) => s.done));
      // Read while the ended story is still in its slot, so a `stopAfter` it carries fires whatever ended it.
      stopHold(this, null);
      this.busy.splice(this.busy.indexOf(slot), 1);
      try {
        const ended = this.mode.exit(ok, error);
        if (ended !== null) return ended;
        if (ok) {
          this.merged++;
          this.deps.merged(slot.id);
          await countMerge(this);
          continue;
        }
        if (!(error instanceof SlotEnd)) throw error;
        switch (error.kind) {
          case "stop":
            exit = 3;
            spent = true;
            break;
          case "parked":
            // With `haltOnPark` on, a park ends the run as a stop does, but gracefully: no new story starts, and the
            // stories under way go on to their merge.
            if (this.settings.haltOnPark && exit === null) {
              this.deps.log(`run-queue: ${slot.id} parked and haltOnPark is on; no new story starts${this.busy.length ? `, and the runner exits once ${this.busy.map((s) => s.id).join(", ")} ${this.busy.length > 1 ? "end" : "ends"}` : ""}`);
              exit = 3;
              spent = true;
            }
            break;
          case "halted":
          case "held":
            break;
          case "reload":
            exit ??= RELOAD_EXIT;
            break;
          case "no-stories-left":
          case "requested":
            if (exit === null) spent = true;
            exit ??= 0;
            break;
          default:
            assertNever(error.kind, "slot end");
        }
      } finally {
        this.deps.stories(this.busy.map((s) => s.id));
      }
    }
  }

  /**
   * Starts stories while a slot is free: the first always, another while fewer than `parallel` (read again here) are
   * busy and `stories`, when set, is above the number busy (a signal reads it as 0), and while the settings file asks
   * for no reload and no merge asked for one. A passed `stopAt` or a fired `stopAfter` holds a start but never a story
   * taken up (`stopHold`, `takenUp`). Returns null once no more may start now, or the run's exit code when it ends here:
   * with none busy, as a lone runner ends between stories (0 when `stories` reads 0, its end line saying why, as
   * `checkStop`'s does; 0 when a stop holds the start, `stopsEnd`); with some busy, when the story picked is stopped and
   * `--resume` was not given (3, the busy slots ending at their next boundary).
   */
  async fill(): Promise<number | null> {
    for (;;) {
      const busy = this.busy.length;
      if (busy) {
        const { stories, reload } = this.refreshLimits();
        const full = busy >= this.settings.parallel;
        if (full || (stories !== null && stories <= busy) || reload || this.reloadAfter) {
          if (!full) this.logHold(heldReason(reload, this.reloadAfter, stories));
          return null;
        }
      }
      const backlog = loadBacklog(this.deps.root);
      const id = this.mode.pick(this, backlog);
      if (!id) return busy ? null : this.mode.none(this, backlog);
      if (!busy) {
        // Checked before the next story's stop too, so a stopped story is left as it is. Between stories nothing is
        // half done, so `stories` 0 ends the run here with no stop recorded.
        const { stories, reload } = this.refreshLimits();
        if (stories === 0) {
          this.deps.log(`run-queue: ${this.storiesEnd().why}; ${id} is next`);
          this.deps.log(`run-queue: the backlog has used ${this.spentLine()} so far`);
          return 0;
        }
        // A stopped story waits for --resume, which the reloaded runner would not carry: it reloads at the next boundary.
        // A merged story's reload flag reloads here too, so the next story runs on its code.
        if ((reload || this.reloadAfter) && !stopOf(this.get(id).life)) {
          if (this.reloadAfter) this.deps.log(`run-queue: reload after ${this.reloadAfter.id}: ${this.reloadAfter.reason}`);
          if (reload) this.deps.log(`run-queue: reload in the settings file; starting again before ${id}`);
          return RELOAD_EXIT;
        }
      }
      let resumed = false;
      const { status } = this.get(id).life;
      const stop = stopOf(this.get(id).life);
      // A story a phase's `BLOCKED` parked: its decision is on main, and the run branch takes it before the phase reruns.
      const unblocked = stop?.parked === true && status !== "todo";
      // A passed `stopAt` or a fired `stopAfter` holds a start; a story taken up goes on whatever holds.
      const hold = stopHold(this, backlog);
      if (hold !== null && !takenUp(status, stop, this.resume)) {
        if (!busy) return stopsEnd(this, hold, id);
        this.logHold(hold);
        return null;
      }
      this.held = null;
      if (stop) {
        // A parked story comes back once its decision is settled: one parked before planning through `next`, like any
        // ready story, and one parked mid-run through `pick`'s settled check.
        if (!this.resume && !stop.parked) {
          this.deps.log(`run-queue: ${id} is stopped (${stop.reason}); answer it, then run again with --resume`);
          // The busy slots end at their next boundary, as after a stop in one of them.
          this.stopping = true;
          return 3;
        }
        this.deps.log(`run-queue: resuming ${id} at status ${status} (was: ${stop.reason})`);
        this.apply({ kind: "stop-cleared", id });
        resumed = true;
      }
      this.start(id, resumed, unblocked);
    }
  }

  /**
   * Logs why a free slot starts no story, naming the stories under way, once per reason: the same reason at the next
   * `fill` logs nothing, so the log does not stop silently after a merge and does not repeat itself either.
   */
  logHold(reason: string): void {
    const line = `run-queue: a slot is free, but no story starts beside ${this.busy.map((s) => s.id).join(", ")}: ${reason}`;
    if (line === this.held) return;
    this.held = line;
    this.deps.log(line);
  }

  /**
   * Starts `story`'s `advance` in a new slot, its log lines prefixed with its id (`slotLine`). A held story coming back
   * keeps its first `seq`, so the slots stay in the order their stories were first taken up.
   */
  start(id: string, resumed: boolean, unblocked: boolean): void {
    const slot: Slot = { id, seq: this.seqOf(id), done: undefined as unknown as Slot["done"] };
    // In the list before any of its code runs, so its own first steps see it under way.
    const at = this.busy.findIndex((s) => s.seq > slot.seq);
    this.busy.splice(at < 0 ? this.busy.length : at, 0, slot);
    this.deps.stories(this.busy.map((s) => s.id));
    slot.done = this.slot
      .run(id, async () => {
        if (unblocked) await this.carryDecision(id);
        await this.advance(id, resumed);
      })
      .then(
        () => ({ slot, ok: true, error: undefined }),
        (error: unknown) => ({ slot, ok: false, error }),
      );
  }

  /**
   * The story to run: one already under way (past `todo`, or stopped) and not in a slot first, so a stop or a reload
   * carries on where it was, and `--resume` takes up each of several; then a story a phase's `BLOCKED` parked whose
   * decisions are settled on main, and with `--resume` also one parked before planning whose readiness holds; else `next`'s, after logging each item it passed over with its blocks. While a slot is busy, a story
   * `slotBlock` holds back is passed over with its reason: no story starts beside a refill story under way, and a refill
   * story waits while any story is under way, a held one that waits included. A global story is passed over while
   * `parallel` is above 1 (`parallelBlock`), whatever is busy. A parked story is never under way.
   * A held story that waits (`waitingStories`) is never taken up, and counts as under way for the slot checks; among
   * the stories under way, one with no hold comes first, so a held one finds the story it is held for in its slot.
   * A held cloud record (the record's `held`, not the state file's) counts as under way too, but never holds back a
   * story named in its own `by` (`exceptCloudHolders`), so a parked blocker it waits for can still be resumed.
   * Null when no story is ready. The local runner's `pick` (`LocalMode`). The carried and resumed stories are taken
   * up; any other, a refill story included, is a start, which `fill` holds back while a stop holds (`takenUp`).
   */
  pickNext(backlog: Backlog): string | null {
    const busy = this.busy.map((s) => storyOf(this.get(s.id)));
    const inSlot = new Set(busy.map((s) => s.id));
    // A story in the cloud is never taken up here, and counts as under way for the slot checks, a slot busy or not.
    const cloud = inCloud(this.deps.root);
    // The cloud records' `held` (a launch waiting on the slot checks), not the state file's: each one's `by`.
    const cloudHeld = cloudHeldBy(this.deps.root);
    const runs = backlog.stories.filter((s) => s.status !== "done" && !inSlot.has(s.id)).map((s) => this.get(s.id));
    const stateOf = (s: Story) => saveParts(runs.find((r) => r.id === s.id) ?? this.get(s.id)).state;
    const waiting = waitingStories(backlog, inSlot, stateOf);
    // Each held story that waits keeps its place ahead of any story taken up after it (`earlier`).
    for (const id of waiting.keys()) this.seqOf(id);
    // The stories under way as the launch and `next --slots` count them (`underWayNow`), the busy slots' own runs first.
    const cloudIds = new Set(cloudRecords(this.deps.root).map((c) => c.id));
    const others = allUnderWay(underWayNow(backlog, [...inSlot], stateOf, cloudIds)).filter((s) => !inSlot.has(s.id));
    const underWay = [...busy, ...others];
    const carry = runs.filter((r) => carried(r.life.status, stopOf(r.life)) && cloud(storyOf(r)) === null && !waiting.has(r.id));
    const under = carry.find((r) => !heldOf(r.life)) ?? carry[0];
    if (under) return under.id;
    const parallel = this.settings.parallel;
    const held = (s: Story): string | null =>
      cloud(s) ?? parallelBlock(s, parallel) ?? (inSlot.has(s.id) ? "under way in another slot" : waiting.has(s.id) ? `held for ${waiting.get(s.id)}` : slotBlock(backlog, s, exceptCloudHolders(underWay, cloudHeld, s)));
    // A story parked mid-run comes back once its `parked` flag is gone, in this launch or a later one, `--resume` or not;
    // one parked before planning comes through `next`.
    const back = runs.find((r) => stopOf(r.life)?.parked && (this.resume || r.life.status !== "todo") && !this.parkedNow.has(r.id) && held(storyOf(r)) === null && this.settled(r));
    if (back) return back.id;
    const result = next(backlog, { exclude: held });
    // With none ready and no slot busy, `noneReady` logs the whole explanation, the passed-over items included.
    if (result.story || busy.length) for (const line of passedOverLines(result, inSlot)) this.deps.log(`run-queue: ${line}`);
    return result.story?.id ?? null;
  }

  /**
   * Whether a parked story's decision is settled, read on main: for a story parked before planning, its readiness; for
   * one parked mid-run, its story file with no `parked` flag left (`queues.md#a-parked-story`).
   */
  settled(r: StoryRun): boolean {
    if (r.life.status === "todo") return readiness(loadBacklog(this.deps.root), storyOf(r)).ready;
    return !storyParked(this.deps.root, r.id);
  }

  /**
   * On taking up a story a phase's `BLOCKED` parked, before the phase reruns with `--rest`: rebases the run branch
   * onto main, where the user's decision is in the story's body (a conflict goes to the run merger), then notes the
   * restart on the plan's Status line and commits the plan alone in the run worktree
   * (docs/meta/procedures/runs.md#resuming-a-stopped-run). When the plan no longer lists the parked phase (its
   * conductor folded it away), the next phase the story has not finished starts fresh instead, and the note says so
   * (docs/meta/procedures/queues.md#a-parked-story). A rest after `PARTIAL` takes no such rebase.
   */
  async carryDecision(id: string): Promise<void> {
    const cwd = this.deps.worktree(id);
    const parked = phaseOf(this.get(id).life);
    // A cloud run never rewrites the branch it pushed; the landing's rebase takes main in.
    if (this.mode.rebasesOnResume) await rebaseOntoMain(this, id, cwd, `rebase before phase ${parked}, the user's decisions`, { parked: true });
    this.spend(id);
    const text = planText(cwd, id);
    const fresh = text === null ? null : await skipGonePhase(this, id, planPhases(text));
    const phase = phaseOf(this.get(id).life);
    const file = planFile(cwd, id);
    // `skipGonePhase` removed a plan its last phase left behind: nothing is left to restart, and the story merges.
    if (file === null && text !== null) return;
    if (file === null) return this.stop(id, `the run worktree holds no plan of ${id} to note the restart of phase ${phase} in`);
    const plan = readFileSync(file, "utf8");
    if (!/^\*\*Status:\*\*/m.test(plan)) await this.stop(id, `the plan of ${id} has no Status line to note the restart of phase ${phase} in`);
    writeFileSync(file, settledStatusLine(plan, id, phase!, this.deps.now().toISOString().slice(0, 10), fresh ? parked : undefined));
    const commit = this.deps.git(cwd, "commit", "-m", `${id}.md: the user's decisions are recorded, phase ${phase} ${fresh ? "starts" : "restarts"}`, "--", relative(cwd, file));
    if (!commit.ok) await this.stop(id, `committing the plan's Status note before phase ${phase} failed: ${commit.out.trim()}`);
  }

  /**
   * With no ready story: exits 3 printing each parked story and why each open story waits, or 0 when none is open or
   * each open one is in the cloud or, ready otherwise, held back beside one (`slotBlock`). A held cloud record (the
   * record's `held`) holds back each story beside it but those named in its own `by` (`exceptCloudHolders`), as in `pick`.
   */
  noneReady(backlog: Backlog): number {
    if (!backlog.stories.some((s) => s.status !== "done")) {
      this.deps.log("run-queue: the backlog is done, no open story");
      this.deps.log(`run-queue: the backlog used ${this.spentLine()} in all`);
      return 0;
    }
    const parked = backlog.stories.filter((s) => s.status !== "done").map((s) => this.get(s.id)).filter((r) => stopOf(r.life)?.parked);
    for (const r of parked) this.deps.log(`run-queue: ${r.id} is parked (${r.life.status}): ${stopOf(r.life)!.reason}`);
    if (parked.some((r) => r.life.status !== "todo")) this.deps.log(`run-queue: a story parked mid-run goes on once ${STORIES_DIR}/<id>.md on main has a **User decision (date):** line under each decision and no \`parked\` flag: add the lines, delete the flag, and launch again (no --resume needed)`);
    // As in `pick`: a story in the cloud, and one the slot checks hold back beside it, is passed over with its reason.
    const cloud = inCloud(this.deps.root);
    const inCloudNow = cloudRecords(this.deps.root).flatMap((c) => backlog.stories.filter((s) => s.id === c.id && s.status !== "done"));
    const cloudHeld = cloudHeldBy(this.deps.root);
    const beside = (s: Story): string | null => {
      const around = exceptCloudHolders(inCloudNow, cloudHeld, s);
      return around.length ? slotBlock(backlog, s, around) : null;
    };
    const parallel = this.settings.parallel;
    const exclude = (s: Story): string | null => cloud(s) ?? parallelBlock(s, parallel) ?? beside(s);
    // A story in the cloud lands by itself: when every open story is there or waits only on one, nothing waits on the user.
    const cloudOnly = !parked.length && backlog.stories.every((s) => s.status === "done" || cloud(s) !== null || (beside(s) !== null && readiness(backlog, s).ready));
    if (cloudOnly) this.deps.log("run-queue: open stories, but each is in the cloud or waits on one; launch again once it lands:");
    else this.deps.log("run-queue: open stories, but none ready; settle their blocks and launch again (no --resume needed):");
    for (const line of explainNext(next(backlog, { exclude })).split("\n")) this.deps.log(`run-queue:   ${line}`);
    return cloudOnly ? 0 : 3;
  }

  /** The usage over every story's state file. */
  spentLine(): string {
    return backlogSpentLine(loadBacklog(this.deps.root).stories.map((s) => saveParts(this.get(s.id)).state));
  }

  /** The other stories' runs, for the phase forecast and the `left:` line. */
  others(id: string): StoryRun[] {
    return loadBacklog(this.deps.root)
      .stories.filter((s) => s.id !== id)
      .map((s) => this.get(s.id));
  }

  /** The open stories the runner would take after story `id`: those under way, then those ready. */
  after(id: string): StoryRun[] {
    const backlog = loadBacklog(this.deps.root);
    return this.others(id).filter((r) => r.life.status !== "done" && !stopOf(r.life)?.parked && (r.life.status !== "todo" || readiness(backlog, storyOf(r)).ready));
  }

  /**
   * Moves story `id` on to another status through the store, by `change` (a transition: `toRunning`, `toDone`, ..., or
   * a command for `apply`), and commits its story file and state file, where they are and were; `also` adds paths.
   */
  setStatus(id: string, change: ((run: StoryRun) => StoryRun) | Command, message: string, also: string[] = []): Promise<void> {
    return this.onMain(async () => {
      const left = typeof change === "function" ? this.update(id, change).left.map((f) => relative(this.deps.root, f)) : pathsLeft(this.deps.root, id, () => void this.apply(change));
      await this.commitStory(id, message, [...left, ...also]);
    });
  }

  /**
   * Starts measuring the story's step usage from `before`, a reading already taken, or else from a new one. The labels
   * pair as `before <id>.md <step>` / `after <id>.md <step>`, so `usage-window --deltas` shows the step too. A phase
   * passes its forecast as `budget`, which `spend` writes onto its lines.
   */
  begin(id: string, cwd: string, step: string, before?: Reading | null, since = this.deps.now(), budget?: number): void {
    this.open.set(id, { id, cwd, step, since, before: before === undefined ? this.deps.usage(cwd, `before ${id}.md ${step}`) : before, costs: this.deps.costs(cwd, id), shared: this.otherSlots(id).length > 0, budget });
  }

  /** Every slot busy with a story other than story `id`, in the order they started; empty when none is. */
  otherSlots(id: string): Slot[] {
    return this.busy.filter((s) => s.id !== id);
  }

  /** Story `id`'s state file's part of its run, as the store reads it, for the slot checks. */
  stateOf(id: string): StoryState {
    return saveParts(this.get(id)).state;
  }

  // ── Held stories ──

  /**
   * The order story `id` was first taken up: its state file's `takenUp`, in milliseconds, kept across a reload and
   * `--resume`. A story with none is given one now and written through the store (`writeTakenUp`). Only a story the
   * mode may write the state of is written (`RunMode.mayWriteState`).
   */
  seqOf(id: string): number {
    const known = this.seqs.get(id);
    if (known !== undefined) return known;
    const takenUp = this.get(id).life.takenUp;
    let seq = takenUp === undefined ? NaN : Date.parse(takenUp);
    if (Number.isNaN(seq)) {
      seq = this.nextTakenUp();
      this.seqs.set(id, seq);
      if (this.mode.mayWriteState(id)) this.writeTakenUp(id);
    } else if (this.lastTakenUp !== null) this.lastTakenUp = Math.max(this.lastTakenUp, seq);
    this.seqs.set(id, seq);
    return seq;
  }

  /** Writes story `id`'s `seq` as its `takenUp`; a story with a `takenUp` keeps it. */
  writeTakenUp(id: string): void {
    const seq = this.seqs.get(id);
    if (seq === undefined) return;
    this.apply({ kind: "taken-up", id, at: new Date(seq).toISOString() });
  }

  /**
   * A new `takenUp`, in milliseconds: now, or just after the latest any open story's state file holds, when that is
   * later (two stories taken up in one millisecond, or a clock that stands still).
   */
  private nextTakenUp(): number {
    if (this.lastTakenUp === null) {
      const { root } = this.deps;
      const open = loadBacklog(root).stories.filter((s) => s.status !== "done");
      const stamps = open.map((s) => Date.parse(this.get(s.id).life.takenUp ?? "")).filter((n) => !Number.isNaN(n));
      this.lastTakenUp = Math.max(-Infinity, ...stamps, ...this.seqs.values());
    }
    this.lastTakenUp = Math.max(this.deps.now().getTime(), this.lastTakenUp + 1);
    return this.lastTakenUp;
  }

  /**
   * Every story under way: each slot's, and each held story that waits off a slot (`waitingStories`), read through the
   * store, in the order they were first taken up.
   */
  underWay(): UnderWay[] {
    const backlog = loadBacklog(this.deps.root);
    const inSlot = new Set(this.busy.map((s) => s.id));
    const waiting = waitingStories(backlog, inSlot, (s) => this.stateOf(s.id));
    const off = backlog.stories.filter((s) => waiting.has(s.id)).map((s) => ({ story: this.get(s.id), seq: this.seqOf(s.id) }));
    return [...this.busy.map((s) => ({ story: this.get(s.id), seq: s.seq })), ...off].sort((a, b) => a.seq - b.seq);
  }

  /** The stories under way that were first taken up before story `id`, in that order: the plans its plan keeps off. */
  earlier(id: string): StoryRun[] {
    const mine = this.seqOf(id);
    return this.underWay()
      .filter((u) => u.seq < mine && u.story.id !== id)
      .map((u) => u.story);
  }

  /**
   * Whether story `id`, held for story `by`, must wait for it: `by` is in a slot (and not held for `id` in turn), or
   * under way off one (`underWayOutside`), held itself or not yet taken up again.
   */
  waitsFor(id: string, by: string): boolean {
    if (this.busy.some((s) => s.id === by)) return heldOf(this.get(by).life)?.by !== id;
    const spec = loadBacklog(this.deps.root).stories.find((s) => s.id === by);
    return underWayOutside(spec, spec ? this.stateOf(by) : {}, id);
  }

  /**
   * Ends story `id`'s slot at `next` while it is held for story `by`: its step is measured and written with the
   * hold, and no stop recorded. The slot is free for another story; `pick` takes this one up again once `by` merges.
   */
  async yieldSlot(id: string, by: string, next: string): Promise<never> {
    if (this.open.has(id)) this.spend(id);
    this.flush(id);
    this.deps.log(`run-queue: ${id} waits off its slot for ${by} to merge, then goes on with ${next}; the slot is free for another story`);
    throw new SlotEnd("held");
  }

  /**
   * Ends the story's step being measured: takes the `after` reading, writes the step's points to the story's `spent`
   * through the store (null when a reading failed or the window reset in between) with its dollar cost, and logs the
   * cost with the step's wall-clock time and the window's reading. The cost is what the story's sessions in the step's
   * checkout recorded during the step (`stepCost`). A step during which another slot was busy, at its begin or now, is
   * marked `shared`. With `write` false the entry is only handed back, as `entry`, to go inside a later command.
   */
  spend(id: string, write = true): { after: Reading | null; points: number | null; entry: StepCost | null } {
    const o = this.open.get(id);
    if (!o) return { after: null, points: null, entry: null };
    this.open.delete(id);
    const after = this.deps.usage(o.cwd, `after ${o.id}.md ${o.step}`);
    try {
      const runId = `${o.id}@${this.get(o.id).life.takenUp ?? o.since.toISOString()}`;
      annotateStep({ ...o, after, runId, otherCwds: [...this.open.values()].map((e) => e.cwd), mainRoot: this.deps.root, now: this.deps.now() });
    } catch (e) {
      this.deps.log(`run-queue: ${o.id} ${o.step}: its lines were not annotated: ${e instanceof Error ? e.message : String(e)}`);
    }
    const used = o.before && after && after.resetsAt === o.before.resetsAt ? Math.round((after.used - o.before.used) * 10) / 10 : null;
    const cost = stepCost(o.costs, this.deps.costs(o.cwd, o.id));
    const entry = { step: o.step, points: used, usd: cost, ...(o.shared || this.otherSlots(o.id).length > 0 ? { shared: true as const } : {}) };
    const took = duration(this.deps.now().getTime() - o.since.getTime());
    const window = used !== null ? `7d ${after!.used}%` : `7d not measured: ${o.before && after ? "the window reset during it" : "a usage reading failed"}`;
    this.deps.log(`run-queue: ${o.id} ${o.step} cost ${dollars(cost)} in ${took}; ${window}`);
    if (write) this.apply({ kind: "spend-recorded", id, spent: entry });
    return { after, points: used, entry };
  }

  /**
   * Commits the story's file and its state file alone in the main checkout, with `also` when given. A path neither on
   * disk nor tracked is left out: a pathspec matching nothing makes `git add` and `git commit` refuse every path, so
   * the move to `done` of a cloud story, whose state file in `stories/` was never tracked, would commit nothing. A
   * refusal other than an empty commit is logged. A failed `ls-files` throws with git's message, which ends the run:
   * its output is git's error, not paths.
   */
  commitStory(id: string, message: string, also: string[] = []): Promise<void> {
    const { root } = this.deps;
    const listed = [relative(root, storyFile(root, id)), relative(root, storyStateFile(root, id)), ...also];
    return this.onMain(() => {
      const missing = listed.filter((p) => !existsSync(join(root, p)));
      const files = missing.length ? this.gitMain("ls-files", "--", ...missing) : null;
      if (files && !files.ok) throw new Error(`${id} commit "${message}": git ls-files in the main checkout failed: ${files.out.trim()}`);
      const tracked = new Set(files ? files.out.split("\n").map((l) => l.trim()) : []);
      const paths = listed.filter((p) => !missing.includes(p) || tracked.has(p));
      if (!paths.length) return;
      const add = this.gitMain("add", "--", ...paths);
      const commit = add.ok ? this.gitMain("commit", "-m", `${id}: ${message}`, "--", ...paths) : add;
      if (!commit.ok && !/nothing (added )?to commit|no changes added to commit/.test(commit.out)) {
        this.deps.log(`run-queue: ${id} commit "${message}" failed, its files are left uncommitted: ${commit.out.trim()}`);
      }
    });
  }

  /**
   * A git command that writes in the main checkout, retried while another process holds its index.lock: the
   * `npm run optimize` a retro started may be landing on main at the same moment. A merge refused for changes in the
   * index is retried the same way, since another process (the runner beside a landing) may be between its `git add`
   * and its `git commit`; changes that stay there still stop the merge after the retries.
   */
  gitMain(...args: string[]): GitResult {
    for (let retry = 0; ; retry++) {
      const r = this.deps.git(this.deps.root, ...args);
      if (r.ok || r.reason !== "busy" || retry === INDEX_LOCK_RETRIES) return r;
      this.deps.pause(INDEX_LOCK_PAUSE_MS);
    }
  }

  /**
   * Records a stop, moves a started run's state into git, commits the story's state file and ends the loop; a
   * `parked` stop (a blocking decision) ends only this story, and the loop goes on with the next.
   */
  async stop(id: string, reason: string, parked = false): Promise<never> {
    // The step the stop ends still used the window: record it, so the commit below carries it.
    if (this.open.has(id)) this.spend(id);
    // A finishing story is already consolidated, so its run state would land on main: only a running one moves.
    const unmoved = this.get(id).life.status === "running" ? this.moveRunState(id) : null;
    // A run state left uncommitted on the run branch needs the user, so it stops the runner even on a parked stop.
    if (unmoved !== null) {
      reason = `${reason}; committing its run state on the run branch failed: ${unmoved}`;
      parked = false;
    }
    const { status } = this.apply({ kind: "stopped", id, reason, ...(parked ? { parked } : {}) })!.life;
    // Set before the commit, so every other slot ends at its next boundary even while it waits on the main checkout.
    if (!parked) this.stopping = true;
    await this.commitStory(id, `${parked ? "parked" : "stopped"}: ${reason}`);
    // A cloud run's stop lives on its branch: the landing reads it there.
    this.mode.push(this, id, true);
    if (!parked) {
      this.deps.log(`run-queue: STOPPED at ${id} (${status}): ${reason}`);
      this.deps.log("run-queue: resume with npm run run-queue -- --resume");
      throw new SlotEnd("stop", reason);
    }
    const flagged = storyParked(this.deps.root, id);
    if (!flagged) this.parkedNow.add(id);
    this.deps.log(`run-queue: PARKED ${id} (${status}): ${reason}`);
    const back =
      status === "todo"
        ? "it is taken up again once its decision is settled"
        : flagged
          ? `add a **User decision (date):** line under each decision in ${STORIES_DIR}/${id}.md on main, then delete its \`parked\` flag, and the runner takes it up again at its next pick (no --resume needed)`
          : "the next launch takes it up again (no --resume needed)";
    this.deps.log(`run-queue: going on with the next story; ${back}`);
    throw new SlotEnd("parked", reason);
  }

  /**
   * The graceful stop: between steps, never inside one (planning is one step, from the planner's start to `accept`).
   * `stories` 0, whether the runner's count, the file or a signal (`refreshLimits`) set it, ends the slot at any step:
   * its step is measured, its state file saved with it at `next`, and no stop recorded, so the next launch carries it
   * on from there; the end line says why (`storiesEnd`), and the run exits 0 once no slot is busy. 1 waits for the top
   * of the loop, after the merge has counted it down. A reload waits for a phase (`phase` true): the story's state
   * file already holds it at that phase, so the reloaded runner starts it, and so does a merge in another slot that
   * asks for one (`reloadSlots`). Once a stop in another slot ends the run, any step ends this slot, with no stop
   * recorded (`halt`).
   */
  async checkStop(id: string, next: string, phase = false): Promise<void> {
    if (this.stopping) await this.halt(id, next);
    const { stories, reload } = this.refreshLimits();
    if (stories === 0) {
      if (this.open.has(id)) this.spend(id);
      this.flush(id);
      const end = this.storiesEnd();
      this.deps.log(`run-queue: ${end.why}; ${id} goes on at ${next}`);
      throw new SlotEnd(end.kind);
    }
    if (reload && phase) {
      this.flush(id);
      this.deps.log(`run-queue: reload in the settings file; starting again before ${id} ${next}`);
      throw new SlotEnd("reload");
    }
    if (this.reloadAfter && this.reloadSlots.has(id) && phase) {
      this.flush(id);
      this.deps.log(`run-queue: reload after ${this.reloadAfter.id}: ${this.reloadAfter.reason}; starting again before ${id} ${next}`);
      throw new SlotEnd("reload");
    }
  }

  /**
   * Ends `story`'s slot at a boundary once a stop in another slot ends the run (`stopping`): its step is measured,
   * its state file saved with it at `next`, and no stop recorded, so the next launch carries it on from there.
   */
  async halt(id: string, next: string): Promise<never> {
    if (this.open.has(id)) this.spend(id);
    this.flush(id);
    this.deps.log(`run-queue: the runner is stopping; ${id} goes on at ${next}, with no stop recorded`);
    throw new SlotEnd("halted");
  }

  /**
   * A phase's `BLOCKED`: the run state moves on the run branch, then one commit on main holds it and the report's
   * open decisions in the story's body (`blockerOnMain`), and the story parks. The epic stays where it is.
   */
  async blocked(id: string, cwd: string, phase: string): Promise<never> {
    const unmoved = this.moveRunState(id);
    if (unmoved !== null) return this.stop(id, `phase ${phase} BLOCKED; committing its run state on the run branch failed: ${unmoved}`);
    try {
      await this.onMain(() => blockerOnMain({ git: (...a) => this.gitMain(...a), root: this.deps.root, worktree: cwd, id: id, phase }));
    } catch (e) {
      return this.stop(id, `phase ${phase} BLOCKED, but recording it on main failed: ${e instanceof Error ? e.message : String(e)}`);
    }
    return this.stop(id,`phase ${phase} BLOCKED; read its report in ${RUN_STATE_DIR}/${id}/ and its Open decisions in ${STORIES_DIR}/${id}.md`, true);
  }

  /**
   * The stopping-early move (docs/meta/procedures/runs.md#stopping-early), on the run branch: the story's launch-log
   * lines merge into the run-state copy by session, as `fold-run-state` merges them, so a second stop adds no
   * duplicate. Null once committed (or with nothing to move); git's message when the `add` or `commit` fails.
   */
  moveRunState(id: string): string | null {
    const cwd = this.deps.worktree(id);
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
    const add = this.deps.git(cwd, "add", "--", ...moved);
    if (!add.ok) return add.out.trim();
    const commit = this.deps.git(cwd, "commit", "-m", `run state of ${id}.md, stopped by the runner`, "--", ...moved);
    if (!commit.ok && !/nothing (added )?to commit|no changes added to commit/.test(commit.out)) return commit.out.trim();
    return null;
  }

  /**
   * Carries story `id` on from its status, a step per status, each moving it on to the next, until it is `done` or a step
   * leaves its status as it was (a cloud run's `finishing`, which the landing merges).
   */
  async advance(id: string, resumed: boolean): Promise<void> {
    for (let before: StoryStatus | null = null; this.get(id).life.status !== before; ) {
      const status = (before = this.get(id).life.status);
      switch (status) {
        case "todo":
          await plan(this, id);
          break;
        case "planned":
          await checkPlanBudget(this, id, resumed);
          break;
        case "running":
          await runPhases(this, id);
          break;
        case "finishing":
          await this.mode.finishEnd(this, id);
          break;
        case "done":
          return;
        default:
          assertNever(status, "story status");
      }
    }
  }

  /** The story run before this one: the last this process ran, else the story a carryover came from. */
  previousId(id: string): string | null {
    return this.previous ?? this.get(id).spec.from ?? null;
  }

}

// ── Command line ──

/** The run's default ceiling, fixed by the launcher from its reading at launch, so every child, reloaded or not, keeps it. */
const QUEUE_DEFAULT_CEILING_ENV = "RUN_QUEUE_DEFAULT_CEILING";

/** The default ceiling and the reason for it, from one usage reading at launch. */
function launchCeiling(): { ceiling: number; why: string } {
  const reading = readUsage(REPO_ROOT, "queue launch");
  const ceiling = defaultCeiling(reading?.used ?? null);
  const why = reading ? `7d ${reading.used}% at launch + ${DEFAULT_CEILING_HEADROOM}, at most ${DEFAULT_CEILING_MAX}%` : `no usage reading at launch, so ${DEFAULT_CEILING_MAX}%`;
  return { ceiling, why };
}

export { opportunitySummary, statusLines };

async function main(): Promise<void> {
  let args: QueueArgs;
  let cap: number;
  if (wantsHelp(process.argv.slice(2))) {
    process.stdout.write(headerHelp(readFileSync(new URL(import.meta.url), "utf8")));
    process.exit(0);
  }
  try {
    args = parseArgs(process.argv.slice(2));
    cap = unitCap();
  } catch (e) {
    console.error(`run-queue: ${(e as Error).message}`);
    process.exit(2);
  }
  const name = "the runner";
  const reloaded = process.env[QUEUE_RELOAD_ENV] === "1";
  if (args.mode === "status") {
    const backlog = loadBacklog(REPO_ROOT);
    for (const line of statusLines(backlog)) console.log(line);
    for (const line of settingsStatusLines(REPO_ROOT)) console.log(line);
    console.log(runnerLine(runnerStatus(REPO_ROOT, process.env, process.ppid, { backlog })));
    return;
  }
  if (args.mode === "stop" && args.stopAfter !== undefined) {
    const marked = markStopAfter(REPO_ROOT, args.stopAfter, storyStanding(loadBacklog(REPO_ROOT), args.stopAfter) === "open");
    if (typeof marked === "string") {
      console.error(marked);
      process.exit(2);
    }
    console.log(`run-queue: stop after ${args.stopAfter}, in ${relative(REPO_ROOT, settingsPath(REPO_ROOT))}: ${limitsLine(marked)}`);
    return;
  }
  if (args.mode === "reload" || args.mode === "stop") {
    const asked = args.mode === "reload" ? askReload(REPO_ROOT) : askStop(REPO_ROOT, args.when ?? "now");
    if (!asked.ok) {
      console.error(asked.message);
      process.exit(2);
    }
    console.log(asked.message);
    return;
  }
  const flags: LaunchFlags = { ceiling: args.ceiling, stories: args.stories, skipRetro: args.skipRetro, phasePrice: args.phasePrice, parallel: args.parallel, planner: args.planner, checker: args.checker, fableOverride: args.fableOverride };
  const refusal = launchRefusal(REPO_ROOT, flags, reloaded);
  if (refusal) {
    console.error(refusal);
    process.exit(2);
  }
  const settingsFile = settingsPath(REPO_ROOT);
  const settingsRel = relative(REPO_ROOT, settingsFile);
  const existing = readSettings(settingsFile);
  // launchRefusal passed, so there is a limit to run with.
  let limits = launchSettings(typeof existing === "string" ? null : existing, flags, reloaded, args.resume)!;
  if (process.env[QUEUE_CHILD_ENV] !== "1") {
    // The runner runs in the foreground, in a child whose output (its children's included) this process copies to the
    // terminal and to the runner's log; the checks above already ran here. A child that exits RELOAD_EXIT is started
    // again with no arguments, so it loads the code as it now stands and keeps the settings file as it is.
    const log = runnerLogPath();
    mkdirSync(dirname(log), { recursive: true });
    const out = createWriteStream(log, { flags: "a" });
    const emit = (text: string | Buffer) => {
      process.stdout.write(text);
      out.write(text);
    };
    out.write(`\n${logStamp()} run-queue: launch: npm run run-queue -- ${process.argv.slice(2).join(" ")}\n`);
    // The main checkout is brought in step here only, at a launch or resume: a reload restarts the child below.
    const unsynced = await launchSync({ log: (line) => emit(`${logStamp()} ${line}\n`), npmCi: realNpmCi }, REPO_ROOT);
    if (unsynced) {
      console.error(unsynced);
      await new Promise<void>((done) => out.end(`${unsynced}\n`, done));
      process.exit(2);
    }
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
  const lock = lockPath(REPO_ROOT);
  const held = takeLock(REPO_ROOT, reloaded);
  const mergedBefore = held.lock.merged.length;
  // The launcher's reading at launch, so the default ceiling stays fixed across reloads.
  const runCeiling = Number(process.env[QUEUE_DEFAULT_CEILING_ENV]);
  const cleared = clearedStops(limits, { now: new Date(), reloaded, storyStatus: (id) => storyStanding(loadBacklog(REPO_ROOT), id) });
  for (const note of cleared.notes) console.log(`run-queue: ${settingsRel}: ${note}`);
  limits = cleared.limits;
  if (args.stopAt !== undefined) limits.stopAt = nextTimeOfDay(args.stopAt, new Date())!.toISOString();
  if (typeof existing !== "string" && existing?.stories === 0 && limits.stories === null) console.log(`run-queue: ${settingsRel} held stories 0; this launch set it to null (no cap)`);
  const leftover = existsSync(settingsFile) ? leftoverKeys(readFileSync(settingsFile, "utf8")) : [];
  if (leftover.length) console.log(`run-queue: dropped ${leftover.join(", ")} from ${settingsRel}: this runner no longer reads ${leftover.length === 1 ? "it" : "them"}`);
  // With neither limit left (a stories 0 taken back, or a file whose only limit was a leftover plans), the file takes
  // the run's default ceiling, so the user sees the ceiling the run keeps to.
  if (limits.ceiling === null && limits.stories === null && validCeiling(runCeiling)) limits.ceiling = runCeiling;
  writeSettings(REPO_ROOT, limits);
  console.log(`run-queue: settings in ${settingsRel}: ${standingLine(limits)}`);
  console.log(`run-queue: limits in ${settingsRel}: ${limitsLine(limits, runCeiling)}`);
  let asked = false;
  // Set once the sampler starts, just before the run.
  let stopSampler = (): void => {};
  const onSignal = (signal: NodeJS.Signals) => {
    if (asked) {
      console.log(`run-queue: second ${signal}, ending every running process now`);
      stopSampler();
      killActive();
      rmSync(lock, { force: true });
      process.exit(130);
    }
    asked = true;
    console.log(`run-queue: ${signal}: stopping once the running step finishes (send it again to stop now)`);
  };
  process.on("SIGINT", onSignal);
  process.on("SIGTERM", onSignal);
  const deps = queueDeps(mainCheckout(REPO_ROOT), { merged: held.merged, stories: held.stories, step: held.step, staleCode: held.staleCode, stopAfter: held.stopAfter, stopRequested: () => asked, unitCap: cap });
  let code = 1;
  // The machine's load every 30 s while this child runs, in the main checkout's log (scripts/lib/machine-load.ts).
  stopSampler = startSampler({ file: machineLoadLog(mainCheckoutRoot(REPO_ROOT) ?? REPO_ROOT), stories: () => readLock(REPO_ROOT)?.stories ?? [], slotsHeld: () => heldHeavySlots(REPO_ROOT) });
  try {
    code = await new QueueRun(deps, { resume: args.resume, merged: mergedBefore, defaultCeiling: runCeiling, fired: held.lock.stopAfter ?? null }).run();
  } finally {
    stopSampler();
    if (code === RELOAD_EXIT) {
      // The launcher holds the lock until the next child takes it, keeping the run's start and the stories merged so far.
      held.handOver(process.ppid);
    } else {
      rmSync(lock, { force: true });
      for (const line of opportunitySummary()) console.log(line);
    }
  }
  process.exit(code);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) void main();
