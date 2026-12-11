// Runs the stories of the product backlog one after another, unattended, one phase owner a phase (docs/meta/procedures/queues.md).
//
// Run: npm run run-queue -- [--resume] [--ceiling PERCENT] [--stories N] [--skip-retro]
//        [--parallel N] [--owner MODEL/EFFORT] [--checker MODEL/EFFORT] [--fable-override|--no-fable-override]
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
//   --resume   clear the stop recorded on the stopped story and carry on with it, and the stop beside each park, then
//              take up each parked story whose decisions are all answered, before asking `next` again (a story parked
//              mid-run is taken up without it too, when no stop is beside its park)
//   --ceiling PERCENT  the share of the 7-day window the runner may fill, for this run: no phase, a story's first
//              included, starts once the window's reading is at or past it. A phase already running finishes.
//              The only ceiling: no tracked file holds one. Default with only a stories limit: the 7-day use at launch
//              plus 20, at most 98.
//   --stories N  merge at most N stories in this run, then exit 0 before taking up the next story; no stop is recorded.
//              No cap when absent (needs --ceiling). The ceiling check still stops the runner sooner when it would.
//              The runner lowers the file's `stories` by one at each merge, so it always says how many more may merge;
//              at 0 each slot ends at its next step boundary (Graceful stop).
//              `--ceiling` or `--stories` replaces the file's run keys `ceiling`, `stories` and `skipRetro` (a limit not
//              passed is unset) and keeps `stopAt` and `stopAfter`; with neither, the file's limits stand.
//   --skip-retro  skip each merge's retro and optimize: sets the file's `skipRetro`, which `--resume` and a reload
//              keep and a launch without `--resume` clears unless the flag is passed again.
//   --stop-at HH:MM  set the file's `stopAt` to the next time that local time of day comes round (at most 24 hours
//              ahead): from then no new story starts, and the run exits 0 once no slot is busy.
//   --owner MODEL/EFFORT  the phase owner's model and effort (default opus/high).
//   --checker MODEL/EFFORT  the model and effort of the run merger, the auditor and the retro (default opus/high).
//   --parallel N  how many stories may be under way at once, 1 (the default) to 5: another starts in its own slot when
//              `next` finds one that shares no epic and no `after` path with any story under way, and no refill story
//              runs beside another story. Each slot gets the whole leaf cap; the slots' writes in the main checkout and their
//              merges go one at a time. A stop in one slot stops the runner once the other stories' running steps finish.
//   --fable-override, --no-fable-override  set the standing key `fableOverride` on or off (the later one wins): when on,
//              each `opus` launch runs on `fable`, except an `owner` or `checker` the file sets.
//   --parallel, --owner, --checker and the fable flags each set the standing key of that name, which
//              carries over to later launches.
//
// Every setting lives in the settings file, tmp/state/queues/runner.settings.json (scripts/lib/run-queue-settings.ts):
// the standing keys (`owner`, `checker`, `parallel`, `fableOverride`, `haltOnPark`, `phaseCap`, `contextThreshold`, `minSize`;
// null or missing is the default) and the run keys. A file that still holds an older runner's `planner` loads, the key ignored and logged.
// `--ceiling` and `--stories` only write the run keys (as `--stories` says above), each
// standing flag only its own key, every launch clears the reload and sets a `stories` of 0 to null (a launch a reload
// made keeps the 0), `--stop` writes its `stories`, and `--reload` its reload. The running runner reads it again at each
// point that checks a limit or uses a standing setting, so an edit takes effect there; a file that does not parse is
// logged and the last good settings stand. A run needs a limit in the file or a flag.
//
// Before each story the runner carries on a story already under way (a stopped one only with --resume), then a story parked mid-run whose decisions are settled, else asks
// `next`, logging each item passed over with its blocks; with open stories and none ready it prints them and exits 3,
// with none open it exits 0. For each story: make the run worktree, run each phase through `conduct` (a phase owner,
// `--agent phase-owner`) once the ceiling check passes (the 7-day window's reading below the ceiling), with the checks, until an owner reports DONE: after a HANDOFF the handoff check, one fix of a failed
// handoff, and the next phase on the handoff, up to `phaseCap` phases; rebasing onto main
// before each phase when main has moved, then rebase, merge into main, fold the run state and remove the worktree. Before the rebase, in that worktree: the retro, and after a
// retro that exits 0 `npm run optimize -- --in-place <id>` (output in tmp/logs/queue/optimize-<id>.log), so the merge
// carries both. Each status change writes the story's record in the store and commits nothing. Any stop records its
// reason in the story's record, commits nothing, and exits 3; `--resume` clears the stop and carries on from where the story stood. A blocking decision (a
// phase's `PARKED`, or the phase cap) parks the story instead: the park and its decisions go in the backlog's store, a
// started run's state moves on the run branch, nothing is written on main, and the runner goes on with the next story.
// A story parked before it was taken up comes back through `next` once each decision is answered (`npm run backlog --
// decide`); one parked mid-run, at the runner's next pick (`--resume` or not): the runner rebases the run branch onto
// main, clears the park and reruns the phase with --rest. `--status`, and the runner
// when it exits, end with the optimization ledger's open opportunities.
//
// Graceful stop: `stories` 0 ends each slot at its next step boundary (a phase, the retro, the merge) or the run
// between stories, and 1 after the next merge,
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
// start), or between stories, never at the other step boundaries, with no stop recorded and the story's record saved; the child leaves the lock to the launcher (its pid, with the run's start and the stories merged so
// far, for `--status`; the stories left are in the settings file), and the launcher starts a new child with no flags, which keeps the settings file's `stories`.
// A story's `"reload": true` ends the child between stories the same way. Nothing else reloads it: a merge that
// changes a file in the runner's import closure, at any `parallel`, only makes the runner log `run-queue: <id> changed
// the runner's code (<files>); no reload without the story's reload flag, so the runner goes on with its launch code
// until a reload (--reload or the runner UI)` and keep a stale-code note in the lock, which
// `--status` and the runner UI show as `runner code changed since launch (by <id>: <files>); reload to pick it up`
// until any reload, whose new child starts a fresh lock. Between the two children the launcher runs the UI's command at reload.
import { AsyncLocalStorage } from "node:async_hooks";
import { type ChildProcess, spawn } from "node:child_process";
import { createWriteStream, existsSync, mkdirSync, readFileSync, rmSync } from "node:fs";
import { constants as osConstants } from "node:os";
import { dirname, relative } from "node:path";
import { pathToFileURL } from "node:url";

import { REPO_ROOT } from "../src/repo-paths.js";
import { assertNever } from "./lib/assert-never.ts";
import { migrateToStore } from "./backlog.ts";
import { prepareStore } from "./lib/backlog-store-startup.ts";
import { runDoctor } from "./lib/run-queue-doctor.ts";
import { allUnderWay, areaFirst, underWayNow } from "./lib/backlog-queue.ts";
import { checkoutAt, mainCheckout, type MainCheckout, type RunCheckout } from "./lib/checkouts.ts";
import { explainNext, loadBacklog, next, readiness, type Backlog, type Story, type StoryState, type StoryStatus } from "./lib/backlog.ts";
import { type PhaseName, runLogFile } from "./lib/plan-paths.ts";
import { queueDeps } from "./lib/run-queue-deps.ts";
import { annotateStep } from "./lib/run-queue-lines.ts";
import {
  agentLogPath,
  killActive,
  readUsage,
  type AgentLaunch,
  type AgentRun,
  type PhaseRun,
  type Reading,
  type SubagentSpan,
} from "./lib/run-queue-procs.ts";
import { type GitResult } from "./lib/git-run.ts";
import {
  DEFAULT_CEILING_HEADROOM,
  DEFAULT_CEILING_MAX,
  defaultCeiling,
  duration,
  backlogSpentLine,
  dollars,
  stepCost,
  stepReading,
  type NewStepCost,
  validCeiling,
} from "./lib/run-queue-state.ts";
import { passedOverLines, sizedNext } from "./lib/run-queue-slots.ts";
import { heldOf, parkOf, saveParts, stopOf, storyOf, type StoryRun } from "./lib/run-queue-life.ts";
import type { NewPark, SpentStep } from "./lib/backlog-schemas.ts";
import { addLogLines, endOnVersionClash, runOf, sendWithLog, STORE_VERSION_EXIT } from "./lib/run-queue-store.ts";
import type { Command } from "./lib/backlog-commands.ts";
import { clearOwedReloads, owedReload, owedReloads, storeRaised } from "./lib/run-queue-reload.ts";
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
import { cloudHeldBy, cloudIds, inCloud } from "./lib/run-story-cloud.ts";
import { opportunitySummary, statusLines } from "./lib/run-queue-status.ts";
import { unitCap } from "./lib/unit-cap.ts";
import { askReload, askStop, launchRefusal, lockPath, QUEUE_CHILD_ENV, QUEUE_RELOAD_ENV, readLock, runnerLogPath, takeLock } from "./lib/runner-lock.ts";
import type { RunStep } from "./lib/story-stage.ts";
import { heldHeavySlots, mainCheckoutRoot } from "./lib/heavy-lock.mjs";
import { startSampler } from "./lib/machine-load.ts";
import { launchSync, realNpmCi } from "./lib/node-modules-sync.ts";
import { runReloadCommand } from "./lib/reload-command.ts";
import { runnerLine, runnerStatus } from "./lib/runner-status.ts";
import { plan, startRun } from "./lib/run-queue-planning.ts";
import { countMerge, type PhaseLaunch, runPhases } from "./lib/run-queue-phases.ts";
import { type QueueArgs, headerHelp, parseArgs, logStamp, wantsHelp } from "./lib/run-queue-args.ts";
import { carryDecision, clearParkedStops, openPark, parkLine, settled, moveRunState } from "./lib/run-queue-park.ts";
import { type RunMode, LocalMode, CloudMode, CLOUD_LOG_LINES, SlotEnd, RELOAD_EXIT, type StopScope } from "./lib/run-queue-modes.ts";
import { addUsd, loadTracking, startTracking, storyReport, trackingPath } from "./lib/run-usage.ts";

// ── Dependencies ──

/** Everything the loop does outside its own state, so a test can put fakes in its place. */
export type Deps = {
  /** The main checkout: the story files, the commits of them, and the store that holds the stories' records. */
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
  /** Runs phase `phase`'s owner as `launch` says (`conduct.ts`, `--agent phase-owner`). */
  phase(cwd: RunCheckout, id: string, phase: PhaseName, launch: PhaseLaunch): Promise<PhaseRun>;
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
  /** Told the step a story under way is in (rebase, gate, fix inside a phase; audit, retro, optimize, merge at its end); null when it leaves one. */
  step(id: string, step: RunStep | null): void;
  /** Told the runner files merge `id` changed with no reload at `parallel` above 1 (the lock's stale-code note). */
  staleCode(id: string, files: string[]): void;
  /** Told the `stopAfter` story once it is seen under way (the lock's fired mark, `stop-after`); null clears it. */
  stopAfter(id: string | null): void;
  /** This machine's leaf cap (scripts/lib/unit-cap.ts): the most leaves a phase owner runs at once. */
  unitCap: number;
  /** The subagents an agent's session started since `since`, for the log. */
  subagents(cwd: string, session: string, since: Date): SubagentSpan[];
  /** The runner's own code, as paths relative to `root` (`runnerCode` of run-queue-reload.ts), read once at launch. */
  runnerCode(): string[];
};

/** `n` stories, as the merged count of a log line: `1 story`, `2 stories`. */
const mergedWord = (n: number): string => `${n} ${n === 1 ? "story" : "stories"}`;

/**
 * A story under way in a slot: its id, its run read from the store (`QueueRun.get`) at each use; `seq`, the order it was
 * first taken up (`QueueRun.seqOf`, from its record's `takenUp`), which a held story keeps when it comes back and a
 * reload keeps too; and its `advance` settling to whether it merged or the error that ended it.
 */
export type Slot = { id: string; seq: number; done: Promise<{ slot: Slot; ok: boolean; error: unknown }> };

/** A story under way, in a slot or held off one, its run as the store held it when read, with the order it was first taken up (`Slot.seq`). */
export type UnderWay = { story: StoryRun; seq: number };

/** How often a git write in the main checkout is retried while another process holds its index.lock, and how far apart. */
export const INDEX_LOCK_RETRIES = 3;
export const INDEX_LOCK_PAUSE_MS = 2000;

// ── The loop ──

export class QueueRun {
  resume: boolean;
  /**
   * The stories parked in this process: a stop recorded beside one's park keeps under `--resume` (`clearParkedStops`)
   * until the next launch; a park waits on its answers.
   */
  readonly parkedNow = new Set<string>();
  /** The stories stopped in this process: `--resume` clears only a stop recorded before the launch (`resumable`). */
  readonly stoppedNow = new Set<string>();
  /** The story of the last story stop since the last merge, null when none: the next story stop is the runner's (`scopeOf`). */
  private storyStopped: string | null = null;
  /** Each stop `pickNext` has logged as passed over, by story id and when it was recorded, so it is logged once. */
  private readonly passedStops = new Set<string>();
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
  readonly open = new Map<string, { id: string; cwd: string; step: SpentStep; since: Date; before: Reading | null; costs: Map<string, number>; shared: boolean }>();
  /** The id of the story whose `advance` the running code belongs to, for the log's prefix with more than one slot. */
  readonly slot = new AsyncLocalStorage<string>();
  /** The one lock every write in the main checkout takes (`onMain`), so no two slots write there at once. */
  readonly mainLock = new Mutex();
  /** True inside `onMain`'s held section, so a write nested in it runs at once instead of waiting on itself. */
  readonly holding = new AsyncLocalStorage<boolean>();
  /** The runner's code as it stood at launch: a merge that changes one of these files leaves a stale-code note. */
  readonly runnerFiles: ReadonlySet<string>;
  /** The merged story whose record owes a reload before the next story, and why, whichever process merged it; null when none does. */
  get reloadAfter(): { id: string; reason: string } | null {
    return owedReload(this.deps.root);
  }
  /**
   * The stories under way but those whose records owe a reload: while a story's reload flag owes one, each ends at its
   * next phase, as a reload asked in the file ends it. None while a raised store version owes one (`storeRaised`):
   * the stories under way then finish and merge first, so the reloaded runner finds none under way and upgrades the
   * store.
   */
  get reloadSlots(): ReadonlySet<string> {
    if (storeRaised(this.deps.root, this.deps.git)) return new Set();
    const owing = new Set(owedReloads(this.deps.root).map((o) => o.id));
    return new Set(this.busy.map((s) => s.id).filter((id) => !owing.has(id)));
  }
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
  /** The log lines `copyLine` took for the cloud story's log file since its last write; the next `flush` writes them. */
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
   * time, so a long step shows what is running. Every checker, merger and retro launch, and the verify,
   * pass through here. An agent that started subagents then has them listed.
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
      phase: async (cwd, id, phase, launch) => {
        const since = base.now();
        const run = await base.phase(cwd, id, phase, launch);
        log(`run-queue: ${id} phase ${phase} owner${launch.fix ? " (handoff fix)" : ""} ${run.ok ? "finished" : "FAILED"}, ${elapsed(since)}`);
        return run;
      },
    };
    return out;
  }

  /**
   * Once the mode names a story to log to (`RunMode.logStory`, a cloud run's story once taken up), keeps `line` for
   * its log file, the last `CLOUD_LOG_LINES` at most; the next `flush` writes it there, so the landing can show it.
   */
  copyLine(line: string): void {
    if (this.mode.logStory() === null) return;
    this.cloudLines.push(line);
    if (this.cloudLines.length > CLOUD_LOG_LINES) this.cloudLines.splice(0, this.cloudLines.length - CLOUD_LOG_LINES);
  }

  /** Story `id`'s run: its story file, with its record in the backlog's store for the priority, `skipRetro` and the lifecycle (`todo` with no record). Throws a `RunError` when either does not read. */
  get(id: string): StoryRun {
    return runOf(this.deps.root, id);
  }

  /**
   * Sends `command` to the backlog's store as this run's `writer`. Returns the record, after it, of the story the
   * command names by `id` (null for one about a `subject`). Throws a `RunError` on a refusal, which changes nothing.
   */
  apply(command: Command): StoryRecord | null {
    return sendWithLog(this.deps.root, command, this.writer);
  }

  /** Adds the cloud story's log lines since its last write to its log file in the run tree, before each push and where the story ends its slot. */
  flush(id: string): void {
    if (id !== this.mode.logStory() || !this.cloudLines.length) return;
    addLogLines(runLogFile(this.deps.worktree(id), id), this.cloudLines, CLOUD_LOG_LINES);
    this.cloudLines.length = 0;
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

  /** The ceiling the ceiling check reads before each phase. */
  get limits(): { ceiling: number } {
    const s = this.refreshLimits();
    return { ceiling: s.ceiling ?? this.defaultCeiling };
  }

  /**
   * Runs stories until none is open, or `stories` reads 0 (the limit counted down, a stop on request, or a signal),
   * which ends each slot at its next step boundary or the run between stories, with no stop recorded (0); it stops
   * (3), no open story is ready (3, with no stop recorded), or a reload in the settings file ends it at a phase or story
   * boundary (RELOAD_EXIT). Up to `parallel` stories run at once, one per slot (`fill`); the loop waits for whichever
   * slot finishes first and handles its end (`settle`). Once a slot's end ends the run, no new story starts, and the
   * run returns when no slot is busy. A store at another version than this code ends the run where it is, with nothing
   * recorded (`endOnVersionClash`).
   */
  run(): Promise<number> {
    return endOnVersionClash(() => this.loop(), (line) => this.deps.log(line));
  }

  /** The loop of `run`. */
  async loop(): Promise<number> {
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
        if (ok || (error instanceof SlotEnd && (error.kind === "stop" || error.kind === "story-stop" || error.kind === "parked"))) this.usageReport(slot.id, this.busy.length + 1);
        if (ok) {
          this.merged++;
          // A merge shows the runner can still land a story, so the breaker counts story stops from here.
          this.storyStopped = null;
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
          case "story-stop":
            // The story waits for `backlog resume`; the freed slot asks for the next story, and the end logs the spend.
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
          case "skipped":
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
   * `checkStop`'s does; 0 when a stop holds the start, `stopsEnd`). A stopped story is never picked unless `--resume`
   * clears its stop (`pickNext`, `resumable`).
   */
  async fill(): Promise<number | null> {
    for (;;) {
      const busy = this.busy.length;
      if (busy) {
        const { stories, reload } = this.refreshLimits();
        const full = busy >= this.settings.parallel;
        if (full || (stories !== null && stories <= busy) || reload || this.reloadAfter) {
          if (!full) this.logHold(heldReason(reload, this.reloadAfter, stories, this.reloadAfter !== null && this.reloadSlots.size === 0));
          return null;
        }
      }
      const backlog = loadBacklog(this.deps.root, this.deps.now());
      if (this.resume) clearParkedStops(this, backlog);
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
      const { life } = this.get(id);
      const { status } = life;
      const stop = stopOf(life);
      // A park whose decisions are all answered: the story is taken up, and the park cleared before its phase goes on.
      const lifted = parkOf(life)?.lifted !== undefined;
      // A story parked mid-run: the run branch takes main in before the phase reruns, and the park is cleared once it has
      // (`carryDecision`), so a refused rebase leaves a stop beside the lifted park.
      const unblocked = lifted && status !== "todo";
      // A passed `stopAt` or a fired `stopAfter` holds a start; a story taken up goes on whatever holds.
      const hold = stopHold(this, backlog);
      if (hold !== null && !takenUp(status, stop, this.resume, parkOf(life))) {
        if (!busy) return stopsEnd(this, hold, id);
        this.logHold(hold);
        return null;
      }
      this.held = null;
      // `--resume` clears only the stop: a park goes with its last answer, and the take-up below.
      if (stop) {
        // `pickNext` passes over a stop this run may not clear, a stop beside a lifted park too.
        if (!this.resumable(id)) throw new Error(`${id} is stopped (${stop.reason}), and --resume does not clear it in this run`);
        this.deps.log(`run-queue: resuming ${id} at status ${status} (was: ${stop.reason})`);
        this.apply({ kind: "stop-cleared", id });
        resumed = true;
      }
      if (lifted) {
        this.deps.log(`run-queue: taking up ${id} at status ${status}: each decision of its park is answered`);
        // A story parked before it was taken up has no run branch to carry the decisions onto.
        if (!unblocked) this.apply({ kind: "park-cleared", id });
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
        if (unblocked) await carryDecision(this, id);
        await this.advance(id, resumed);
      })
      .then(
        () => ({ slot, ok: true, error: undefined }),
        (error: unknown) => ({ slot, ok: false, error }),
      );
  }

  /**
   * The story to run: one already under way (past `todo`, or stopped) and not in a slot first, so a stop or a reload
   * carries on where it was, and `--resume` takes up each of several; then a story parked mid-run whose park is lifted
   * (each decision answered), and with `--resume` also one parked before it was taken up; else `next`'s, after logging each item it passed over with its blocks. While a slot is busy, a story
   * `slotBlock` holds back is passed over with its reason: no story starts beside a refill story under way, and a refill
   * story waits while any story is under way, a held one that waits included. A global story is passed over while
   * `parallel` is above 1 (`parallelBlock`), whatever is busy. A story below the standing key `minSize` starts only when
 * no ready story reaches it or unblocks one that does (`sizedNext`). A parked story is never under way.
   * A held story that waits (`waitingStories`) is never taken up, and counts as under way for the slot checks; among
   * the stories under way, one with no hold comes first, so a held one finds the story it is held for in its slot.
   * A story held in the cloud (the `held` of its cloud entry in the store, not the story's own) counts as under way too, but never holds back a
   * story named in its own `by` (`exceptCloudHolders`), so a parked blocker it waits for can still be resumed.
   * Null when no story is ready. The local runner's `pick` (`LocalMode`). The carried and resumed stories are taken
   * up; any other, a refill story included, is a start, which `fill` holds back while a stop holds (`takenUp`).
   */
  pickNext(backlog: Backlog): string | null {
    const busy = this.busy.map((s) => storyOf(this.get(s.id)));
    const inSlot = new Set(busy.map((s) => s.id));
    // A story in the cloud is never taken up here, and counts as under way for the slot checks, a slot busy or not.
    const cloud = inCloud(backlog);
    // Each cloud launch that waits on the slot checks (its record's `cloud.held`, not its lifecycle's `held`): its `by`.
    const cloudHeld = cloudHeldBy(backlog);
    const runs = backlog.stories.filter((s) => s.status !== "done" && !inSlot.has(s.id)).map((s) => this.get(s.id));
    const stateOf = (s: Story) => saveParts(runs.find((r) => r.id === s.id) ?? this.get(s.id)).state;
    const waiting = waitingStories(backlog, inSlot, stateOf);
    // Each held story that waits keeps its place ahead of any story taken up after it (`earlier`).
    for (const id of waiting.keys()) this.seqOf(id);
    // The stories under way as the launch and `next --slots` count them (`underWayNow`), the busy slots' own runs first;
    // a parked story is not under way.
    const parkedRun = (s: Story) => parkOf((runs.find((r) => r.id === s.id) ?? this.get(s.id)).life) !== undefined;
    const others = allUnderWay(underWayNow(backlog, [...inSlot], stateOf, new Set(cloudIds(backlog)))).filter((s) => !inSlot.has(s.id) && !parkedRun(s));
    const underWay = [...busy, ...others];
    // A stopped story waits for `backlog resume`, or for `--resume` when its stop came before this launch.
    const stopped = runs.filter((r) => cloud(storyOf(r)) === null && this.waitsOnStop(r.id, r.life));
    this.logStopped(stopped);
    const carry = runs.filter((r) => carried(r.life.status, stopOf(r.life), parkOf(r.life)) && cloud(storyOf(r)) === null && !waiting.has(r.id) && !stopped.includes(r));
    const under = carry.find((r) => !heldOf(r.life)) ?? carry[0];
    if (under) return under.id;
    const parallel = this.settings.parallel;
    const held = (s: Story): string | null =>
      cloud(s) ?? parallelBlock(s, parallel) ?? (inSlot.has(s.id) ? "under way in another slot" : waiting.has(s.id) ? `held for ${waiting.get(s.id)}` : slotBlock(backlog, s, exceptCloudHolders(underWay, cloudHeld, s)));
    // A story parked mid-run comes back once each decision of its park is answered, in this launch or a later one,
    // `--resume` or not (a stop beside the park still waits for `--resume`, in `fill`); one parked before it was taken up
    // comes through `next`.
    const back = runs.find((r) => parkOf(r.life) !== undefined && (this.resume || r.life.status !== "todo") && !stopped.includes(r) && held(storyOf(r)) === null && settled(r));
    if (back) return back.id;
    // A story whose areas are free beside the stories under way first, then any (`areaFirst`, as `next --slots`).
    const { result, fallback } = areaFirst(backlog, underWay, held, (ex) => sizedNext(backlog, ex, this.settings.minSize));
    // With none ready and no slot busy, `noneReady` logs the whole explanation, the passed-over items included.
    if (result.story || busy.length) for (const line of passedOverLines(fallback?.firstPass ?? result, inSlot)) this.deps.log(`run-queue: ${line}`);
    if (fallback && result.story) this.deps.log(`run-queue: no ready story has its areas free; taking ${result.story.id}, which shares area ${fallback.shares.area} with ${fallback.shares.with} under way`);
    if (result.why) this.deps.log(`run-queue: ${result.why}`);
    return result.story?.id ?? null;
  }

  /** Logs each stopped story in `runs` that `pickNext` passes over, once per stop, with the command that resumes it. */
  private logStopped(runs: StoryRun[]): void {
    for (const r of runs) {
      const stop = stopOf(r.life)!;
      const key = `${r.id} ${stop.at}`;
      if (this.passedStops.has(key)) continue;
      this.passedStops.add(key);
      this.deps.log(`run-queue: ${r.id} is stopped (${stop.reason}); settle it, then npm run backlog -- resume ${r.id}`);
    }
  }

  /**
   * With no ready story: exits 3 printing each parked or stopped story and why each open story waits, or 0 when none is open or
   * each open one is in the cloud or, ready otherwise, held back beside one (`slotBlock`). A story held in the cloud (the
   * `held` of its cloud entry in the store) holds back each story beside it but those named in its own `by` (`exceptCloudHolders`), as in `pick`.
   */
  noneReady(backlog: Backlog): number {
    if (!backlog.stories.some((s) => s.status !== "done")) {
      this.deps.log("run-queue: the backlog is done, no open story");
      this.deps.log(`run-queue: the backlog used ${this.spentLine()} in all`);
      return 0;
    }
    const parked = backlog.stories.filter((s) => s.status !== "done").map((s) => this.get(s.id)).filter((r) => openPark(r.life));
    for (const r of parked) this.deps.log(`run-queue: ${r.id} is parked (${r.life.status}): ${parkLine(r.life)!}`);
    if (parked.length) this.deps.log('run-queue: a parked story goes on once each decision is answered with npm run backlog -- decide <id> <n> "<answer>"; launch again then (no --resume needed)');
    // As in `pick`: a story in the cloud, and one the slot checks hold back beside it, is passed over with its reason.
    const cloud = inCloud(backlog);
    // A stopped story in the cloud is its session's, and its landing reads the stop: only a local one waits here.
    const stopped = backlog.stories.filter((s) => s.status !== "done" && cloud(s) === null).map((s) => this.get(s.id)).filter((r) => stopOf(r.life) !== undefined && !openPark(r.life));
    for (const r of stopped) this.deps.log(`run-queue: ${r.id} is stopped (${r.life.status}): ${stopOf(r.life)!.reason}`);
    if (stopped.length) this.deps.log("run-queue: a stopped story goes on once it is settled and npm run backlog -- resume <id> clears its stop; launch again then, or launch with --resume");
    const inCloudNow = cloudIds(backlog).flatMap((id) => backlog.stories.filter((s) => s.id === id && s.status !== "done"));
    const cloudHeld = cloudHeldBy(backlog);
    const beside = (s: Story): string | null => {
      const around = exceptCloudHolders(inCloudNow, cloudHeld, s);
      return around.length ? slotBlock(backlog, s, around) : null;
    };
    const parallel = this.settings.parallel;
    const exclude = (s: Story): string | null => cloud(s) ?? parallelBlock(s, parallel) ?? beside(s);
    // A story in the cloud lands by itself: when every open story is there or waits only on one, nothing waits on the user.
    const cloudOnly = !parked.length && !stopped.length && backlog.stories.every((s) => s.status === "done" || cloud(s) !== null || (beside(s) !== null && readiness(backlog, s).ready));
    if (cloudOnly) this.deps.log("run-queue: open stories, but each is in the cloud or waits on one; launch again once it lands:");
    else this.deps.log("run-queue: open stories, but none ready; settle their blocks and launch again (no --resume needed):");
    for (const line of explainNext(next(backlog, { exclude })).split("\n")) this.deps.log(`run-queue:   ${line}`);
    return cloudOnly ? 0 : 3;
  }

  /** The usage over every story's record. */
  spentLine(): string {
    return backlogSpentLine(loadBacklog(this.deps.root, this.deps.now()).stories.map((s) => saveParts(this.get(s.id)).state));
  }

  /** The other stories' runs, for the `left:` line. */
  others(id: string): StoryRun[] {
    return loadBacklog(this.deps.root, this.deps.now())
      .stories.filter((s) => s.id !== id)
      .map((s) => this.get(s.id));
  }

  /** The open stories the runner would take after story `id`: those under way, then those ready. */
  after(id: string): StoryRun[] {
    const backlog = loadBacklog(this.deps.root, this.deps.now());
    return this.others(id).filter((r) => r.life.status !== "done" && !openPark(r.life) && (r.life.status !== "todo" || readiness(backlog, storyOf(r)).ready));
  }

  /**
   * Starts measuring the story's step usage from `before`, a reading already taken, or else from a new one. The labels
   * pair as `before <id>.md <step>` / `after <id>.md <step>`, so `usage-window --deltas` shows the step too.
   */
  begin(id: string, cwd: string, step: SpentStep, before?: Reading | null, since = this.deps.now()): void {
    this.open.set(id, { id, cwd, step, since, before: before === undefined ? this.deps.usage(cwd, `before ${id}.md ${step}`) : before, costs: this.deps.costs(cwd, id), shared: this.otherSlots(id).length > 0 });
  }

  /** Every slot busy with a story other than story `id`, in the order they started; empty when none is. */
  otherSlots(id: string): Slot[] {
    return this.busy.filter((s) => s.id !== id);
  }

  /** Story `id`'s record's part of its run, as the store reads it, for the slot checks. */
  stateOf(id: string): StoryState {
    return saveParts(this.get(id)).state;
  }

  // ── Held stories ──

  /**
   * The order story `id` was first taken up: its record's `takenUp`, in milliseconds, kept across a reload and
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
   * A new `takenUp`, in milliseconds: now, or just after the latest any open story's record holds, when that is
   * later (two stories taken up in one millisecond, or a clock that stands still).
   */
  private nextTakenUp(): number {
    if (this.lastTakenUp === null) {
      const { root } = this.deps;
      const open = loadBacklog(root, this.deps.now()).stories.filter((s) => s.status !== "done");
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
    const backlog = loadBacklog(this.deps.root, this.deps.now());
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
    const spec = loadBacklog(this.deps.root, this.deps.now()).stories.find((s) => s.id === by);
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
   * Ends the story's step being measured: takes the `after` reading, writes the step's readings to the story's `spent`
   * through the store (a failed reading left out) with its dollar cost, and logs the cost with the step's wall-clock time
   * and the window's reading. The cost is what the story's sessions in the step's checkout recorded during the step
   * (`stepCost`). A step during which another slot was busy, at its begin or now, is
   * marked `shared`. With `write` false the entry is only handed back, as `entry`, to go inside a later command.
   */
  spend(id: string, write = true): { after: Reading | null; entry: NewStepCost | null } {
    const o = this.open.get(id);
    if (!o) return { after: null, entry: null };
    this.open.delete(id);
    const after = this.deps.usage(o.cwd, `after ${o.id}.md ${o.step}`);
    try {
      const runId = `${o.id}@${this.get(o.id).life.takenUp ?? o.since.toISOString()}`;
      annotateStep({ ...o, after, runId, otherCwds: [...this.open.values()].map((e) => e.cwd), mainRoot: this.deps.root, now: this.deps.now() });
    } catch (e) {
      this.deps.log(`run-queue: ${o.id} ${o.step}: its lines were not annotated: ${e instanceof Error ? e.message : String(e)}`);
    }
    const measured = !!o.before && !!after && after.resetsAt === o.before.resetsAt;
    const cost = stepCost(o.costs, this.deps.costs(o.cwd, o.id));
    const readings = { ...(o.before ? { before: stepReading(o.before) } : {}), ...(after ? { after: stepReading(after) } : {}) };
    const entry = { step: o.step, ...readings, usd: cost, ...(o.shared || this.otherSlots(o.id).length > 0 ? { shared: true as const } : {}) };
    const took = duration(this.deps.now().getTime() - o.since.getTime());
    const window = measured ? `7d ${after!.used}%` : `7d not measured: ${o.before && after ? "the window reset during it" : "a usage reading failed"}`;
    this.deps.log(`run-queue: ${o.id} ${o.step} cost ${dollars(cost)} in ${took}; ${window}`);
    addUsd(this.deps.root, cost);
    if (write) this.apply({ kind: "spend-recorded", id, spent: entry });
    return { after, entry };
  }

  /**
   * After story `id` ended done, parked or stopped, with `busy` slots under way then (itself included): takes a reading
   * in the main checkout and logs the run's usage report (`storyReport`); a reading that fails skips the report.
   */
  usageReport(id: string, busy: number): void {
    const reading = this.deps.usage(this.deps.root, `after ${id}.md story`);
    if (!reading) {
      this.deps.log(`run-queue: ${id}: no usage report: the usage reading failed`);
      return;
    }
    try {
      const takenUp = this.get(id).life.takenUp;
      const report = storyReport(this.deps.root, { story: id, runId: `${id}@${takenUp ?? "unknown"}`, reading: stepReading(reading), busy, now: this.deps.now() });
      for (const line of report.lines) this.deps.log(`run-queue: ${line}`);
    } catch (e) {
      this.deps.log(`run-queue: ${id}: no usage report: ${e instanceof Error ? e.message : String(e)}`);
    }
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
   * Records a stop, moves a started run's state into git and ends the slot (docs/meta/procedures/queues.md#stops). A
   * `story` stop ends only this slot, and the runner goes on with the others and the next story; a `runner` stop ends the
   * loop, every other slot at its next boundary. The caller names the scope; `scopeOf` may widen a story stop. Either way
   * the story waits for `npm run backlog -- resume` or `--resume`. Nothing is committed on main for it. A blocking
   * decision parks instead (`park`).
   */
  async stop(id: string, reason: string, scope: StopScope): Promise<never> {
    // The step the stop ends still used the window: record it.
    if (this.open.has(id)) this.spend(id);
    // A finishing story is already consolidated, so its run state would land on main: only a running one moves.
    const unmoved = this.get(id).life.status === "running" ? moveRunState(this, id) : null;
    // A run state left uncommitted on the run branch needs the user: the stop's reason says so.
    if (unmoved !== null) reason = `${reason}; committing its run state on the run branch failed: ${unmoved}`;
    const { status } = this.apply({ kind: "stopped", id, reason })!.life;
    return this.stopped(id, status, reason, scope);
  }

  /**
   * How far story `id`'s stop reaches, `asked` being what its caller named: a story stop is the runner's in a run of one
   * story (`RunMode.storyStops`), for the `stopAfter` story, and when another story stop came since the last merge (the
   * breaker, so a fault every story shares stops the run after two stories). `why` says what widened it.
   */
  private scopeOf(id: string, asked: StopScope): { scope: StopScope; why: string | null } {
    if (asked === "runner" || !this.mode.storyStops) return { scope: "runner", why: null };
    if (this.fired === id) return { scope: "runner", why: `${id} is the stop-after story` };
    if (this.storyStopped !== null) return { scope: "runner", why: `a second story stop with no merge since ${this.storyStopped} stopped` };
    return { scope: "story", why: null };
  }

  /** Ends story `id`'s slot on its stop, recorded at `status`, as far as `scopeOf` says: its slot alone, or the loop. */
  private stopped(id: string, status: string, reason: string, asked: StopScope): never {
    const { scope, why } = this.scopeOf(id, asked);
    this.stoppedNow.add(id);
    // A cloud run's stop lives on its branch: the landing reads it there.
    this.mode.push(this, id, true);
    this.deps.log(`run-queue: STOPPED at ${id} (${status}): ${reason}`);
    if (scope === "story") {
      this.storyStopped = id;
      this.deps.log(`run-queue: ${id} waits for npm run backlog -- resume ${id}; the other stories go on`);
      throw new SlotEnd("story-stop", reason);
    }
    this.stopping = true;
    if (why !== null) this.deps.log(`run-queue: the runner stops: ${why}`);
    this.deps.log("run-queue: resume with npm run run-queue -- --resume");
    throw new SlotEnd("stop", reason);
  }

  /** Whether `--resume` clears story `id`'s stop: it was given, and the stop was recorded before this launch. */
  resumable(id: string): boolean {
    return this.resume && !this.stoppedNow.has(id);
  }

  /** Whether story `id`, whose record holds `life`, waits on a stop this run may not clear (`resumable`). */
  waitsOnStop(id: string, life: StoryRun["life"]): boolean {
    return stopOf(life) !== undefined && !this.resumable(id);
  }

  /**
   * Parks story `id` on `park`'s decisions in the backlog's store and ends its slot: the loop goes on with the next
   * story, which a pick takes up again once each decision is answered (`parkedNow` notes it). A started run's state moves into git first, as at a stop;
   * when that fails, a stop is recorded beside the park, which stays, and the runner stops as at any stop. With `epic`
   * (the epic's file name), the park goes on the epic's record instead, which keeps every story of the epic not ready
   * until its last decision is answered; the decisions are answered on the epic (`decide <epic file> <n>`).
   */
  async park(id: string, park: NewPark, epic?: string): Promise<never> {
    if (this.open.has(id)) this.spend(id);
    const { status } = this.get(id).life;
    const unmoved = status === "running" ? moveRunState(this, id) : null;
    this.apply({ kind: "parked", subject: epic === undefined ? { kind: "story", id } : { kind: "epic", id: epic }, park });
    this.parkedNow.add(id);
    const by = `${park.phase === undefined ? `the ${park.by}` : `phase ${park.phase}`}${epic === undefined ? "" : `, on its epic ${epic}`}`;
    if (unmoved !== null) {
      const reason = `parked by ${by}; committing its run state on the run branch failed: ${unmoved}`;
      this.apply({ kind: "stopped", id, reason });
      return this.stopped(id, status, reason, "story");
    }
    this.mode.push(this, id, true);
    this.deps.log(`run-queue: PARKED ${id} (${status}) by ${by}, on ${park.decisions.length === 1 ? "1 decision" : `${park.decisions.length} decisions`}:`);
    for (const d of park.decisions) this.deps.log(`run-queue:   ${d.n}. ${d.text.split("\n")[0]}`);
    this.deps.log(`run-queue: answer with npm run backlog -- decide ${epic ?? id} <n> "<answer>"; once each is answered, the next pick takes it up again (no --resume needed)`);
    this.deps.log("run-queue: going on with the next story");
    throw new SlotEnd("parked", `parked by ${by}`);
  }

  /**
   * Ends story `id`'s slot with no stop and no park, when it turns out not ready to plan (`reason`): its step is
   * measured and written, and `next` checks its readiness again at the next pick.
   */
  skip(id: string, reason: string): never {
    if (this.open.has(id)) this.spend(id);
    this.flush(id);
    this.deps.log(`run-queue: skipped ${id}: ${reason}; the slot is free for another story`);
    throw new SlotEnd("skipped", reason);
  }

  /**
   * The graceful stop: between steps, never inside one.
   * `stories` 0, whether the runner's count, the file or a signal (`refreshLimits`) set it, ends the slot at any step:
   * its step is measured, its record saved with it at `next`, and no stop recorded, so the next launch carries it
   * on from there; the end line says why (`storiesEnd`), and the run exits 0 once no slot is busy. 1 waits for the top
   * of the loop, after the merge has counted it down. A reload waits for a phase (`phase` true): the story's state
   * file already holds it at that phase, so the reloaded runner starts it, and so does a merge in another slot that
   * asks for one (`reloadSlots`). Once a stop in another slot ends the run, any step ends this slot, with no stop
   * recorded (`halt`).
   */
  async checkStop(id: string, next: string, phase = false): Promise<void> {
    if (this.stopping) return this.halt(id, next);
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
   * its record saved with it at `next`, and no stop recorded, so the next launch carries it on from there.
   */
  async halt(id: string, next: string): Promise<never> {
    if (this.open.has(id)) this.spend(id);
    this.flush(id);
    this.deps.log(`run-queue: the runner is stopping; ${id} goes on at ${next}, with no stop recorded`);
    throw new SlotEnd("halted");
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
          await startRun(this, id, resumed);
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

/**
 * Starts the run's usage tracking at a launch, from a fresh reading in the main checkout; a reloaded child
 * (`QUEUE_RELOAD_ENV` in `env`) and a `resume` that finds a tracking file continue it instead. A reading that fails
 * leaves no tracking, so the first story's report starts it.
 */
export function launchTracking(deps: Pick<Deps, "root" | "usage" | "now" | "log">, opts: { env: NodeJS.ProcessEnv; resume: boolean }): void {
  const tracking = loadTracking(deps.root);
  if (tracking && (opts.env[QUEUE_RELOAD_ENV] === "1" || opts.resume)) {
    deps.log(`run-queue: usage tracking continues from ${tracking.started} ($${tracking.usd.toFixed(2)} so far)`);
    return;
  }
  const reading = deps.usage(deps.root, "run tracking start");
  if (!reading) {
    rmSync(trackingPath(deps.root), { force: true });
    deps.log("run-queue: usage tracking not started: the usage reading failed; the first story's report starts it");
    return;
  }
  const started = startTracking(deps.root, stepReading(reading), deps.now());
  deps.log(`run-queue: usage tracking starts from 7d ${started.start.used}%`);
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
    const backlog = loadBacklog(checkoutAt(REPO_ROOT), new Date());
    for (const line of statusLines(backlog)) console.log(line);
    for (const line of settingsStatusLines(REPO_ROOT)) console.log(line);
    console.log(runnerLine(runnerStatus(checkoutAt(REPO_ROOT), process.env, process.ppid, { backlog })));
    return;
  }
  if (args.mode === "stop" && args.stopAfter !== undefined) {
    const marked = markStopAfter(REPO_ROOT, args.stopAfter, storyStanding(loadBacklog(checkoutAt(REPO_ROOT), new Date()), args.stopAfter) === "open");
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
  const flags: LaunchFlags = { ceiling: args.ceiling, stories: args.stories, skipRetro: args.skipRetro, parallel: args.parallel, owner: args.owner, checker: args.checker, fableOverride: args.fableOverride };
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
      await runReloadCommand(REPO_ROOT, emit);
      argv = [];
      env = { ...env, [QUEUE_RELOAD_ENV]: "1" };
    }
    await new Promise<void>((done) => out.end(done));
    process.stdout.write(`run-queue: ${name} exited ${code}\n${logLine}`);
    process.exit(code);
  }
  const lock = lockPath(REPO_ROOT);
  const checkout = mainCheckout(REPO_ROOT);
  const held = takeLock(REPO_ROOT, reloaded);
  // The clone's store is made from the story files, upgraded or left alone before anything below reads the backlog;
  // then the doctor compares it with the files and git, settling what it may and stopping on what it may not.
  const log = (line: string) => console.log(`run-queue: ${line}`);
  // A throw (git failing under the store's checks) ends the launch as a refusal does, so the lock is not left behind.
  let unready: string | null;
  try {
    unready = prepareStore(checkout, { log, migrate: migrateToStore }) ?? runDoctor(checkout, { log });
  } catch (e) {
    unready = e instanceof Error ? e.message : String(e);
  }
  if (unready) {
    console.error(`run-queue: ${unready}`);
    rmSync(lock, { force: true });
    process.exit(2);
  }
  // A runner just started is on the checkout's code, so no reload a merge owed is owed any longer.
  for (const id of clearOwedReloads(REPO_ROOT, "runner")) console.log(`run-queue: ${id}'s reload is done: this runner started on the current code`);
  const mergedBefore = held.lock.merged.length;
  // The launcher's reading at launch, so the default ceiling stays fixed across reloads.
  const runCeiling = Number(process.env[QUEUE_DEFAULT_CEILING_ENV]);
  const cleared = clearedStops(limits, { now: new Date(), reloaded, storyStatus: (id) => storyStanding(loadBacklog(checkout, new Date()), id) });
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
  const deps = queueDeps(checkout, { merged: held.merged, stories: held.stories, step: held.step, staleCode: held.staleCode, stopAfter: held.stopAfter, stopRequested: () => asked, unitCap: cap });
  let code = 1;
  // The machine's load every 30 s while this child runs, in the main checkout's log (scripts/lib/machine-load.ts).
  stopSampler = startSampler({ mainRoot: mainCheckoutRoot(REPO_ROOT) ?? REPO_ROOT, stories: () => readLock(REPO_ROOT)?.stories ?? [], slotsHeld: () => heldHeavySlots(REPO_ROOT) });
  try {
    launchTracking(deps, { env: process.env, resume: args.resume });
    code = await new QueueRun(deps, { resume: args.resume, merged: mergedBefore, defaultCeiling: runCeiling, fired: held.lock.stopAfter ?? null }).run();
  } finally {
    stopSampler();
    if (code === RELOAD_EXIT) {
      // The launcher holds the lock until the next child takes it, keeping the run's start and the stories merged so far.
      held.handOver(process.ppid);
    } else {
      // A store at another version ends the run while other slots may be busy: their agents and phase owners end with it.
      if (code === STORE_VERSION_EXIT) killActive();
      rmSync(lock, { force: true });
      for (const line of opportunitySummary()) console.log(line);
    }
  }
  process.exit(code);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) void main();
