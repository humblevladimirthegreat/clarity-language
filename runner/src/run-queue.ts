// Runs the stories of the product backlog one after another, unattended, one phase owner a phase
// (runner/docs/queues.md); or asks the running runner to stop or to reload, or prints the backlog's and the
// runner's status. The command line's spec, which the help prints, is in runner/src/lib/run-queue-args.ts.
//
// Every setting lives in the backlog's store, one row per key (runner/src/lib/run-queue-settings.ts,
// runner/src/lib/runner-settings-store.ts): the standing keys (`parallel`, `modelOverrides`, `haltOnPark`, `autoReload`, `phaseCap`,
// `contextThreshold`, `prioritize`; null is the default) and the run keys. Each change is one settings
// command, computed from the settings the store holds when it applies: a launch writes the run keys and each standing
// setting its flag gives, clears the reload and sets a `stories` of 0 to null (a launch a reload made keeps the 0), a
// stop request writes its `stories`, a reload request its reload, and the runner its count of merges. The running
// runner reads the settings again at each point that checks a limit or uses a standing setting, so a change takes
// effect there. A run needs a limit in the store or on the command line.
//
// Before each story the runner carries on a story already under way (a stopped one only on a resume), then a story parked mid-run whose decisions are settled, else asks
// `next`, logging each item passed over with its blocks; with none to start and no slot busy it idles, polling, and
// logs why once each time the reason changes, its blocks included (queues.md#idling). For each story: make the run worktree, run each phase through `conduct` (a phase owner)
// once the ceiling check passes (the 7-day window's reading below the ceiling), with the checks, until an owner reports DONE: after a HANDOFF the handoff check, one fix of a failed
// handoff, and the next phase on the handoff, up to `phaseCap` phases; rebasing onto main
// before each phase when main has moved, then rebase, merge into main, fold the run state and remove the worktree. Before the rebase, in that worktree: the retro,
// so the merge carries it; after the merge, and a retro that exits 0, the optimize in the main checkout, as the plain
// launcher with its own landing (output in tmp/logs/queue/optimize-<id>.log). Each status change writes the story's record in the store and commits nothing. Any stop records its
// reason in the story's record, commits nothing, and exits 3; a resume clears the stop and carries on from where the story stood. A blocking decision (a
// phase's `PARKED`, or the phase cap) parks the story instead: the park and its decisions go in the backlog's store, a
// started run's state moves on the run branch, nothing is written on main, and the runner goes on with the next story.
// A story parked before it was taken up comes back through `next` once each decision is answered (`npm run backlog --
// decide`); one parked mid-run, at the runner's next pick (on a resume or not): the runner rebases the run branch onto
// main, clears the park and reruns the rest of the phase. The status, and the runner when it exits, show the
// optimization ledger's open opportunities.
//
// Graceful stop: `stories` 0 ends each slot at its next step boundary (a phase, the retro, the merge) or the run
// between stories, and 1 after the next merge,
// exiting 0 with no stop recorded, so the next launch carries the story on without a resume (a stop `now` writes 0,
// one `after-story` lowers it to the stories under way, and the runner's own count reaches it at the last merge).
// The end line says which: `N stories merged, no story left in the stories limit`, or that the run was stopped on
// request. The first SIGINT or SIGTERM (`kill -TERM <pid>`) makes this process read `stories` as 0 from then on, without
// writing the settings. A second signal ends every child process group and exits at once. The settings' `stopAt` (a time)
// and `stopAfter` (a story) end no slot: from the time, or once the marked story is under way, no story starts that is
// not in a slot (one carried on included), and once no slot is busy the run exits, clearing a `stopAfter` that fired
// unless its story holds a recorded stop. The
// settings' `forceNext` (a story) is the story the next start takes first once it is ready, cleared once taken up. With the
// standing key `haltOnPark` on, a park holds new stories the same way, and the run exits 3 once no slot is busy.
//
// Reload: `reload` in the settings ends the child at the next phase boundary (before the next phase or the run's
// start), or between stories, never at the other step boundaries, with no stop recorded and the story's record saved; the child leaves the lock to the launcher (its pid, with the run's start and the stories merged so
// far, for the status; the stories left are in the settings), and the launcher starts a new child with no flags, which keeps the settings' `stories`.
// A merged story's `"reload": true` sets `reload` (the process that merged it does, with the reason `story flag: <id>`),
// so it reloads the same way; a merge that raises the store's version reloads once the stories under way have merged.
// With the standing key `autoReload` on, a commit on main that changes a file in the runner's import closure, whoever
// lands it, reloads it too (`QueueRun.codeChanged`), but before a new story starts or at a phase boundary where no other
// story runs, never holding one story up for another (`QueueRun.autoReloadDue`). Nothing else reloads it: with that key off, a merge that
// changes a file in the runner's import closure, at any `parallel`, only makes the runner log that it goes on with its
// launch code until a reload, and keep a stale-code note in the lock, which the status and the runner UI show as
// `runner code changed since launch (by <id>: <files>); reload to pick it up` until any reload, whose new child starts
// a fresh lock. The old child's last act is `beforeReload` (runner/src/lib/reload-commands.ts): the main checkout's packages
// brought in step, then the waiting commands of `--at-reload`; a sync that fails twice ends the run with exit 2. Between
// the two children the launcher runs the UI's command at reload.
import { AsyncLocalStorage } from "node:async_hooks";
import { type ChildProcess, spawn } from "node:child_process";
import { createWriteStream, mkdirSync, rmSync } from "node:fs";
import { constants as osConstants } from "node:os";
import { dirname, relative } from "node:path";
import { pathToFileURL } from "node:url";

import { REPO_ROOT } from "./lib/repo-paths.js";
import { assertNever } from "./lib/assert.ts";
import { migrateToStore } from "./lib/backlog-migration-views.ts";
import { exitOnClosedPipe } from "./lib/closed-pipe.ts";
import { prepareStore } from "./lib/backlog-store-startup.ts";
import { runDoctor } from "./lib/run-queue-doctor.ts";
import { setupRefusal } from "./lib/runner-setup.ts";
import { type PickContext, pickStory, type PickRead, roomBlock, roomOf, sharedAreasText } from "./lib/backlog-queue.ts";
import { checkoutAt, mainCheckout, type MainCheckout, type RunCheckout } from "./lib/checkouts.ts";
import { explainNext, loadBacklog, next, readiness, type Backlog, type Story, type StoryState } from "./lib/backlog.ts";
import { type PhaseName, runLogFile } from "./lib/plan-paths.ts";
import { queueDeps } from "./lib/run-queue-deps.ts";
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
import { cleanGit, type GitResult } from "./lib/git-run.ts";
import {
  DEFAULT_CEILING_HEADROOM,
  DEFAULT_CEILING_MAX,
  defaultCeiling,
  duration,
  backlogSpentLine,
  stepReading,
  type SessionUsd,
  validCeiling,
} from "./lib/run-queue-state.ts";
import { passedOverLines } from "./lib/run-queue-slots.ts";
import { parkOf, saveParts, stopOf, storyOf, type StoryRun } from "./lib/run-queue-life.ts";
import type { SpentStep } from "./lib/backlog-schemas.ts";
import { addLogLines, endOnVersionClash, runOf, sendWithLog, STORE_VERSION_EXIT } from "./lib/run-queue-store.ts";
import { type Command, eventOf, subjectOf } from "./lib/backlog-commands.ts";
import { autoReloadLine, changedSinceLaunch, storeRaised } from "./lib/run-queue-reload.ts";
import type { StoryRecord, Who } from "./lib/backlog-record.ts";
import { limitsLine, NO_RUN_KEYS, NO_STANDING, runKeys, standingKeys, standingLine, standingOf, storyStanding, type LaunchFlags, type StoryStanding, type QueueSettings, type RunnerSettings, type Transport } from "./lib/run-queue-settings.ts";
import { launchApplied, type SettingsCommand } from "./lib/runner-settings-commands.ts";
import { askCloudCap, askFocus, askParallel, pendingReload, reloadLine, sendSettings, type SettingsSent, settingsStatusLines, settingsWriter, storedSettings } from "./lib/runner-settings-store.ts";
import { forgetStore, pendingUpgradeLine, storeFor } from "./lib/backlog-store-for.ts";
import { nextTimeOfDay, startHold } from "./lib/runner-stops.ts";
import { Mutex, exceptCloudHolders, focusEpicOf, forceNextOf, forceNextTaken, heldReason, parallelBlock, slotBlock, clearFiredStop, stopHold, stopsEnd, workersLine } from "./lib/run-queue-slots.ts";
import { cloudHeldBy, cloudIds } from "./lib/run-story-cloud.ts";
import { claimIds, elsewhere, elsewhereIds } from "./lib/run-story-claim.ts";
import { opportunitySummary, statusLines } from "./lib/run-queue-status.ts";
import { unitCap } from "./lib/unit-cap.ts";
import { askReload, askStop, DRIVER_WAIT, isRunning, launchRefusal, lockPath, QUEUE_CHILD_ENV, QUEUE_RELOAD_ENV, readLock, runnerLogPath, takeLock } from "./lib/runner-lock.ts";
import type { RunStep } from "./lib/story-stage.ts";
import { heldHeavySlots, LOW_MEMORY, mainCheckoutRoot } from "./lib/heavy-lock.mjs";
import { startSampler } from "./lib/machine-load.ts";
import { announceRunner, otherStories } from "./lib/machine-runners.ts";
import { launchSync, realSetup, type SyncIo } from "./lib/setup-sync.ts";
import { CHECK_TIMED_OUT, type CheckRun, commandText, fillCommand } from "./lib/project-checks.ts";
import { type ProjectSettings, readProjectSettings, type RunSpec, settingsRefusal } from "./lib/project-settings.ts";
import { gcAtLaunch } from "./lib/worktree-gc.ts";
import { runReloadCommand } from "./lib/reload-command.ts";
import { askAtReload, beforeReload } from "./lib/reload-commands.ts";
import { runnerFacts, runnerLine, runnerStatus, stopLine } from "./lib/runner-status.ts";
import { countMerge, type PhaseLaunch } from "./lib/run-queue-phases.ts";
import { abortFailed, endOwedNow } from "./lib/run-queue-stop-now.ts";
import { readAbort } from "./lib/story-abort.ts";
import { type QueueArgs, QUEUE_SPEC, queueArgs, logStamp } from "./lib/run-queue-args.ts";
import { CliRefusal, defineCli } from "./lib/define-cli.mjs";
import { carryDecision, clearParkedStops, openPark, parkLine } from "./lib/run-queue-park.ts";
import { type RunMode, LocalMode, CloudMode, CLOUD_LOG_LINES, SlotEnd, RELOAD_EXIT } from "./lib/run-queue-modes.ts";
import { loadTracking, startTracking, trackingPath } from "./lib/run-usage.ts";
import { advance, impossible, optimizesCutOff, resumable, seqOf, usageReport } from "./lib/run-queue-taken-up.ts";
import { ImpossibleEvent, type Place, placeOf, rowOf, waitFrom, type WaitEvent } from "./lib/story-states.ts";
import { CloudFill, type CloudFillDeps } from "./lib/run-queue-cloud-fill.ts";
import { runnerLaunch } from "./lib/run-story-launch.ts";
import { MAIN_BRANCH } from "./lib/this-project.ts";
import { launchDeps } from "./run-story.ts";

// ── Dependencies ──

/** Everything the loop does outside its own state, so a test can put fakes in its place. */
export type Deps = {
  /** The main checkout: the story files, the commits of them, and the store that holds the stories' records. */
  root: MainCheckout;
  now(): Date;
  log(line: string): void;
  usage(cwd: string, label: string): Reading | null;
  /** The dollar cost each finished session of story `id` has recorded in checkout `cwd`, by session and by cell (`readCosts`). */
  costs(cwd: string, id: string): Map<string, SessionUsd>;
  /** Story `id`'s run worktree (in the cloud, the clone). */
  worktree(id: string): RunCheckout;
  makeWorktree(id: string): GitResult;
  agent(launch: AgentLaunch): Promise<AgentRun>;
  /** Runs phase `phase`'s owner as `launch` says (`conduct.ts`, `--agent phase-owner`). */
  phase(cwd: RunCheckout, id: string, phase: PhaseName, launch: PhaseLaunch): Promise<PhaseRun>;
  git(cwd: string, ...args: string[]): GitResult;
  /** `git` with its stdout whole, the newline that ends it too: the run for a reader of a file's bytes. */
  gitRaw(cwd: string, ...args: string[]): GitResult;
  /** The project's settings, read from the main checkout at each use, so that no branch changes the checks it must pass. */
  project(): ProjectSettings;
  /** Runs a command line as `spec` says (`runCheck`): its exit code, which tells a check that failed from one that found nothing out (`ranToEnd`). */
  check(command: readonly string[], spec: RunSpec, run: CheckRun): Promise<number>;
  /** What the command of `checks.failures` prints of a failed check's log; "" when it lists nothing. */
  failures(command: readonly string[], spec: RunSpec, run: CheckRun & { values: { log: string } }): Promise<string>;
  /** Runs the settings' `checks.setup` in a checkout, its output in a log (runner/src/lib/setup-sync.ts); false when it fails. */
  setup: SyncIo["setup"];
  /** Runs a process and waits for it, its output in `log`; its exit code, or null when it did not start. */
  runLogged(cwd: string, log: string, command: string, args: string[]): Promise<number | null>;
  /** Runs a process in `cwd` and waits for it: its exit code (null when it did not start), its stdout and its stderr. */
  capture(cwd: string, command: string, args: string[]): Promise<{ code: number | null; stdout: string; stderr: string }>;
  /** Waits `ms` before a retry. */
  pause(ms: number): void;
  /**
   * Settles after `ms`: the loop's wait between reads of a raised `parallel`, which keeps the process alive only when
   * `alive` (the idle runner's poll, and a story's wait in its slot, with no child process running).
   */
  tick(ms: number, alive?: boolean): Promise<void>;
  /** True once a graceful stop was asked for by a signal. */
  stopRequested(): boolean;
  /**
   * Ends story `id`'s step under way at once (`endStoryPhase` of run-queue-procs.ts), by `transport`, for a mark that
   * ends it (`StopNow` of run-queue-stop-now.ts: a cut `--now`, an abort, a pause now, an owed slot): the other slots'
   * stories run on. `ended` says whether it ended, `line` what happened.
   */
  endPhase(id: string, transport: Transport): Promise<{ ended: boolean; line: string }>;
  /** Settles after `STOP_POLL_MS` (run-queue-stop-now.ts) without keeping the process alive: the wait between reads of a running phase's marks. */
  stopPoll(): Promise<void>;
  /** The runner's settings as the store holds them, read at each check; null while it holds none. */
  settings(): RunnerSettings | null;
  /** Sends a settings command as this run's runner: its count of merges, its clearing of a mark. */
  setSettings(command: SettingsCommand): SettingsSent;
  /** Told the story's id each time this run merges a plan. */
  merged(id: string): void;
  /** Told the stories under way, one per slot, each time that list changes; empty once none is. */
  stories(ids: string[]): void;
  /** Told the step a story under way is in (rebase, gate, fix inside a phase; audit, retro, merge, optimize at its end); null when it leaves one. */
  step(id: string, step: RunStep | null): void;
  /** Told the runner files merge `id` changed with no reload at `parallel` above 1 (the lock's stale-code note). */
  staleCode(id: string, files: string[]): void;
  /** Told that story `id`'s phase starts (the lock's `phase-at` line); with `keep` (a rest phase), a start already recorded stands. */
  phaseStart(id: string, keep: boolean): void;
  /** Told since when story `id` waits for the merge lock (the lock's `merge-wait` line); null once it holds it. */
  mergeWait(id: string, since: Date | null): void;
  /** Told the `stopAfter` story once it is seen under way (the lock's fired mark, `stop-after`); null clears it. */
  stopAfter(id: string | null): void;
  /** Told why a free slot starts no story (`logHold`), for the lock's `hold` line; null once a slot may take one again. */
  hold(reason: string | null): void;
  /** Told why the runner idles with no story in its slots (`QueueRun.idle`), for the lock's `idle` line; null once it leaves idle. */
  idle(reason: string | null): void;
  /** Told what story `id` waits for in its slot before an agent launch (`QueueRun.waitInSlot`), for the lock's `wait` line; null once it launches. */
  wait(id: string, reason: string | null): void;
  /** This machine's leaf cap (runner/src/lib/unit-cap.ts): the most leaves a phase owner runs at once. */
  unitCap: number;
  /** The subagents an agent's session started since `since`, for the log. */
  subagents(cwd: string, session: string, since: Date): SubagentSpan[];
  /** The runner's own code, as paths relative to `root` (`runnerCode` of run-queue-reload.ts), read once at launch. */
  runnerCode(): string[];
  /**
   * The files changed on `main` since launch (`changedSinceLaunch` of run-queue-reload.ts), which `autoReload` reads.
   * Left out (a cloud run, a landing), no code change reloads the run.
   */
  changedSinceLaunch?(): string[];
  /**
   * Why no driver session is there now to take a launch request in `root` (`driverQuiet`), null while one is: read
   * under the session transport before each agent launch (driver-session.md#the-driver-session).
   */
  driver(): string | null;
  /**
   * The runner's cloud launches (`CloudFill`, slots.md#slots): the launch with the launch's own code, and the lock's
   * lines of the stories it fired and of why its launches stopped. Left out (a cloud run, a landing), no cloud fills.
   */
  cloud?: CloudFillDeps;
};

/** `n` stories, as the merged count of a log line: `1 story`, `2 stories`. */
const mergedWord = (n: number): string => `${n} ${n === 1 ? "story" : "stories"}`;

/**
 * A story under way in a slot: its id, its run read from the store (`QueueRun.get`) at each use; `seq`, the order it was
 * first taken up (`QueueRun.seqOf`, from its record's `takenUp`), which a story keeps when it comes back to a slot
 * and a reload keeps too; and its `advance` settling to whether it merged or the error that ended it.
 */
export type Slot = { id: string; seq: number; done: Promise<{ slot: Slot; ok: boolean; error: unknown }> };

/** How often the loop reads `parallel` again while every slot runs, so a raised value fills its new slots within this. */
export const PARALLEL_POLL_MS = 15_000;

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
  storyStopped: string | null = null;
  /** Each stop `pickNext` has logged as passed over, by story id and when it was recorded, so it is logged once. */
  private readonly passedStops = new Set<string>();
  /** The last settings read from the store (`refreshLimits`); every key its default until a read finds some. */
  current: RunnerSettings = { ...NO_STANDING, ...NO_RUN_KEYS };
  /**
   * Stories merged in this run, counting those merged by the processes a reload replaced, for the log and `--status`.
   * The stories limit counts down in the stored settings themselves (`countMerge`), so a reload carries it with no help.
   */
  merged: number;
  /** The settings the last read found, as JSON, so a read that finds the same logs nothing; undefined before the first. */
  readKey: string | undefined = undefined;
  readonly deps: Deps;
  /** The ceiling while the settings set none: fixed at launch, so it does not climb with the window. */
  readonly defaultCeiling: number;
  /** Each story's step being measured, from its `before` reading, by story id: closed by `spend`, or by a stop. */
  readonly open = new Map<string, { id: string; cwd: string; step: SpentStep; since: Date; before: Reading | null; costs: Map<string, SessionUsd>; shared: boolean }>();
  /** The id of the story whose `advance` the running code belongs to, for the log's prefix with more than one slot. */
  readonly slot = new AsyncLocalStorage<string>();
  /** The one lock every write in the main checkout takes (`onMain`), so no two slots write there at once. */
  readonly mainLock = new Mutex();
  /** True inside `onMain`'s held section, so a write nested in it runs at once instead of waiting on itself. */
  readonly holding = new AsyncLocalStorage<boolean>();
  /** The runner's code as it stood at launch: a merge that changes one of these files leaves a stale-code note. */
  readonly runnerFiles: ReadonlySet<string>;
  /**
   * Whether `main` holds a store version above the one this process loaded (`storeRaised`), as after a merge that
   * raised it: the runner then starts no new story and reloads once every story under way has merged, since the
   * reloaded runner upgrades the store only with none under way. No setting says so: `main` does. A version on `main`
   * that does not read is logged once for each reason, since the fill loop asks again and again.
   */
  storeRaised(): boolean {
    return storeRaised(this.deps.root, this.deps.git, (why) => {
      if (this.unreadStoreVersions.has(why)) return;
      this.unreadStoreVersions.add(why);
      this.deps.log(`run-queue: store version on ${MAIN_BRANCH} unread (${why}); no reload for a raised store version`);
    });
  }
  /** The reasons `storeRaised` has logged that `main`'s store version did not read, each logged once. */
  private readonly unreadStoreVersions = new Set<string>();
  /** The pending reload as the log shows it, with who asked for it and why (`pendingReload`). */
  reloadWhy(): string {
    const pending = pendingReload(this.deps.root);
    if (pending) return reloadLine(pending);
    const changed = this.codeChanged(this.current);
    return changed.length ? autoReloadLine(changed) : "reload asked in the settings";
  }
  /** The files of the runner's own code changed on `main` since launch, sorted, while `settings` has `autoReload` on; none while it is off. */
  private codeChanged(settings: RunnerSettings): string[] {
    if (settings.autoReload !== true || !this.deps.changedSinceLaunch) return [];
    return this.deps.changedSinceLaunch().filter((f) => this.runnerFiles.has(f)).sort();
  }
  /** The stories under way, one per slot, in the order they were first taken up (`seq`). */
  readonly busy: Slot[] = [];
  /** The stories in `busy` giving up their slot for a lowered `parallel` (`yieldOverParallel`, `takeOwedNow`), until the loop takes the slot out. */
  readonly leaving = new Set<string>();
  /**
   * The stories a lowering of `parallel` with `now` owes their slots at once (`takeOwedNow`), by id: each one's watch
   * ends its step (`stopNowOf`), and it gives up its slot at its next boundary (`owedHold`), or its slot ends first.
   */
  readonly owedNow = new Set<string>();
  /**
   * When each story in a slot began its current step, as the order of what this process told the lock: its step
   * (`deps.step`, the lock's `stepAt`) with its count, and its phase (`deps.phaseStart`, `phaseAt`; at first its take-up,
   * `start`). The larger count began later. `takeOwedNow` reads them; a slot's end drops its story's.
   */
  private readonly stepAt = new Map<string, { step: RunStep; n: number }>();
  private readonly phaseAt = new Map<string, number>();
  /** The count of starts `stepAt` and `phaseAt` were told, the order they keep. */
  private starts = 0;
  /** The order each story was first taken up, by id (`seqOf`): its `takenUp` in milliseconds; a story back in a slot keeps its place. */
  readonly seqs = new Map<string, number>();
  /** The latest `takenUp` known, in milliseconds, so a new one comes after it (`nextTakenUp`); null until first needed. */
  lastTakenUp: number | null = null;
  /** True once a stop in one slot ends the run: every other slot ends at its next boundary with no stop recorded. */
  stopping = false;
  /**
   * True while the settings' `stories` 0 is the runner's own count (`countMerge` brought it there), so the end line
   * says the limit ran out rather than that the run was stopped on request; a change the runner did not make clears it.
   */
  countedOut = false;
  /** The last line `logHold` wrote, so a hold is logged once; cleared once a free slot may take a story again. */
  held: string | null = null;
  /** The `stopAfter` story once seen under way in a slot (`stopHold`), as the lock records it; a reload's child reads it back. */
  fired: string | null;
  /** Each story this run took up as the settings' `forceNext` (`forceNextTaken`): its take-up needs no priority. */
  readonly forced = new Set<string>();
  /** The local runner's steps, or a cloud session's single-story run's (`RunMode`). */
  readonly mode: RunMode;
  /** The log lines `copyLine` took for the cloud story's log file since its last write; the next `flush` writes them. */
  private cloudLines: string[] = [];
  /** Who this run's commands are applied as (`apply`): the runner, or the watcher for its landing. */
  readonly writer: Who;
  /** The local runner's cloud fill, run before its slots fill (`fill`, `raised`). */
  readonly cloud: CloudFill;

  /**
   * The settings come from `base.settings()`, read again at each check; `resume` clears the stopped story's stop, and
   * each parked story's whose decision is settled;
   * `merged` is the stories this run merged before a reload; `defaultCeiling` is the ceiling while the settings set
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
    this.cloud = new CloudFill(base.cloud);
    this.refreshLimits();
  }

  /**
   * Reads the settings again. Changed limits and standing settings are logged and stand from here on; no settings in
   * the store are logged once and the last read settings stand. The workers line is logged when `parallel` becomes a
   * new value above 1: at launch (the constructor's first read, after `main()`'s settings lines) and on a change mid-run.
   * Once a signal asked for a graceful stop, `stories` reads 0 from then on, so every check, `fill` and the hold reasons
   * end the run as a `stories` 0 would; the store is not written, and `current` keeps what it holds. In the same way
   * `reload` reads true while `autoReload` is on, the runner's code has changed on `main` since launch
   * (`codeChanged`) and that reload is due (`autoReloadDue`), so every check that acts on a reload asked for acts on
   * it; the new child starts on that code. `id` is the story whose slot asks at a boundary, none when the loop does.
   */
  refreshLimits(id: string | null = null): RunnerSettings {
    const stored = this.readLimits();
    const read = !stored.reload && this.codeChanged(stored).length && this.autoReloadDue(stored, id) ? { ...stored, reload: true } : stored;
    return this.deps.stopRequested() ? { ...read, stories: 0 } : read;
  }

  /**
   * Whether a reload that only `autoReload` asks for acts now, read for story `id`'s slot, or for the loop with none: no
   * other story runs a step (one that waits in its slot, `waits`, runs none), so the reload holds nobody up; a slot is
   * free, whose next story waits for the reload; or a slot has ended for it already. Else each story under way starts
   * its next phase on the launch code. A reload somebody asked for never reads this.
   */
  private autoReloadDue(settings: RunnerSettings, id: string | null): boolean {
    if (this.reloading || !this.busy.some((s) => s.id !== id && !this.waits.has(s.id))) return true;
    return roomOf(standingOf(settings).parallel, this.busy.length, this.claims(loadBacklog(this.deps.root, this.deps.now()))) > 0;
  }
  /** Whether a slot has ended for a reload (`loop`): each other slot then ends at its next phase boundary, an automatic reload's too. */
  private reloading = false;

  /** `refreshLimits` without the signal's `stories` 0 and the automatic `reload`: the settings as the store, or the last read, holds them. */
  private readLimits(): RunnerSettings {
    const read = this.deps.settings();
    const key = JSON.stringify(read);
    if (key === this.readKey) return this.current;
    this.readKey = key;
    if (read === null) {
      this.deps.log(`run-queue: the store holds no runner settings; keeping ${limitsLine(this.current, this.defaultCeiling)}; ${standingLine(this.current)}`);
      return this.current;
    }
    if (JSON.stringify(runKeys(read)) !== JSON.stringify(runKeys(this.current))) this.deps.log(`run-queue: limits: ${limitsLine(read, this.defaultCeiling)}`);
    if (JSON.stringify(standingKeys(read)) !== JSON.stringify(standingKeys(this.current))) this.deps.log(`run-queue: settings: ${standingLine(read)}`);
    const parallel = standingOf(read).parallel;
    const was = standingOf(this.current).parallel;
    if (parallel > 1 && was !== parallel) this.deps.log(`run-queue: ${workersLine(parallel, this.deps.unitCap)}`);
    // A lowered `parallel` owes the slots it is below the stories in slots and the claims (`owedSlot`); with no slot
    // busy nothing is owed, since a story starts only while room is left.
    if (parallel < was && this.busy.length) {
      const staying = this.busy.filter((s) => !this.leaving.has(s.id)).length;
      this.owed = Math.max(0, staying + this.claims(loadBacklog(this.deps.root, this.deps.now())).length - parallel);
    }
    this.current = read;
    this.countedOut = false;
    // A lowering with `now` (`--parallel N --now`, **Pause all now**): the slots it owes end their steps at once.
    return read.parallelNow ? endOwedNow(this, read) : read;
  }

  /**
   * Why `stories` reads 0, for a slot's end line and how the slot ends: the runner's own count of merges
   * (`no-stories-left`), or a stop on request (`requested`): a signal, or a 0 the runner did not write.
   */
  storiesEnd(): { kind: "no-stories-left" | "requested"; why: string } {
    if (this.deps.stopRequested()) return { kind: "requested", why: `the run was stopped on request (a signal), ${mergedWord(this.merged)} merged` };
    if (this.countedOut) return { kind: "no-stories-left", why: `${mergedWord(this.merged)} merged, no story left in the stories limit` };
    return { kind: "requested", why: `the run was stopped on request (stories 0 in the settings), ${mergedWord(this.merged)} merged` };
  }

  /**
   * `base` with every agent and npm run announced when it starts and when it ends, with its log path and elapsed
   * time, so a long step shows what is running. Every checker, merger and retro launch, and the verify,
   * pass through here. An agent that started subagents then has them listed. Under the session transport an agent
   * launches only once a driver session is there: till then its story waits in its slot (`driverFor`). An agent whose
   * launch the driver session's side gave up (`AgentRun.driver`) is no fault of the story's and records nothing: the
   * story waits for a driver again, and the agent launches again from its start. A launch whose step has ended
   * (`AgentLaunch.ended`, a mark that ends its watched step) launches no more: it settles at once with exit 1 and no
   * result, as an ended agent does.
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
      step: (id, step) => {
        if (step === null) this.stepAt.delete(id);
        else if (this.stepAt.get(id)?.step !== step) this.stepAt.set(id, { step, n: ++this.starts });
        base.step(id, step);
      },
      phaseStart: (id, keep) => {
        if (!keep || !this.phaseAt.has(id)) this.phaseAt.set(id, ++this.starts);
        base.phaseStart(id, keep);
      },
      agent: async (launch) => {
        const what = `${launch.id} ${launch.role}${launch.tag ? `[${launch.tag}]` : ""}`;
        for (;;) {
          if (launch.transport === "session") await this.driverFor(launch.id, `the ${launch.role}`, launch.ended);
          if (launch.ended?.()) {
            log(`run-queue: ${what} does not start: its step has ended`);
            return { session: "", exit: 1, result: null, log: agentLogPath(launch, base.root) };
          }
          const since = base.now();
          log(`run-queue: ${what} starts (${launch.model}, ${launch.effort}), log ${relative(base.root, agentLogPath(launch, base.root))}`);
          const run = await base.agent(launch);
          log(`run-queue: ${what} finished, exit ${run.exit}${run.result === null ? ", no result file" : ""}, ${elapsed(since)}`);
          if (run.driver === undefined) {
            this.logSubagents(out, what, since, base.subagents(launch.cwd, run.session, since));
            return run;
          }
          // Every launch would fail the same way till a driver is back, so the story waits a poll, with no stop.
          await this.waitInSlot(launch.id, "driver-gone", DRIVER_WAIT, `the ${launch.role} was given up on the driver session's side (${run.driver}); it launches again from its start once a driver session is there`);
        }
      },
      check: async (command, spec, run) => {
        const what = commandText(fillCommand(command, { worktree: run.cwd, ...run.values }));
        const since = base.now();
        log(`run-queue: ${what} running in ${relative(base.root, run.cwd) || "the main checkout"}${run.log === undefined ? "" : `, log ${relative(base.root, run.log)}`}`);
        const exit = await base.check(command, spec, run);
        const how = exit === 0 ? "PASS" : exit === LOW_MEMORY ? "GAVE UP waiting for memory" : exit === CHECK_TIMED_OUT ? `STOPPED at its limit of ${spec.minutes} minutes` : "FAIL";
        log(`run-queue: ${what} ${how}, ${elapsed(since)}`);
        return exit;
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
   * command names by `id` (null for one about a `subject`). Throws an `ImpossibleEvent` for one that can't come where
   * the story is (`story-states.json`), and a `RunError` on any other refusal; neither changes anything.
   */
  apply(command: Command): StoryRecord | null {
    const subject = subjectOf(command);
    if (subject.kind === "story") {
      const life = storeFor(this.deps.root).story(subject.id)?.life ?? { status: "todo" as const };
      const event = eventOf(life, command);
      if (event !== null) rowOf(placeOf(life), event);
    }
    return sendWithLog(this.deps.root, command, this.writer);
  }

  /** Tells the store that story `id` moves on `event`, a step of its run that leaves nothing else on its record: sent just before the step. */
  moved(id: string, event: Extract<Command, { kind: "moved" }>["event"]): void {
    this.apply({ kind: "moved", id, event });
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

  /** The standing settings, defaults filled in, read again from the store at each use. */
  get settings(): QueueSettings {
    return standingOf(this.refreshLimits());
  }

  /** The ceiling the ceiling check reads before each phase. */
  get limits(): { ceiling: number } {
    const s = this.refreshLimits();
    return { ceiling: s.ceiling ?? this.defaultCeiling };
  }

  /**
   * Runs stories until `stories` reads 0 (the limit counted down, a stop on request, or a signal), which ends each slot
   * at its next step boundary or the run between stories, with no stop recorded (0); a passed `stopAt` or a fired
   * `stopAfter` ends it with no slot busy (0); it stops (3), or a reload in the settings or a raised store version ends
   * it at a phase or story boundary (RELOAD_EXIT). Up to `parallel` stories run at once, one per slot, less the session
   * builds' claims (`fill`, `roomOf`); the loop waits for whichever slot finishes first and handles its end, or for
   * `parallel` to rise (`raised`), when it fills again. With no slot busy and nothing that may start, the local runner
   * idles (queues.md#starting-stopping-resuming): it polls every `PARALLEL_POLL_MS`, starting a story once one may
   * and acting on what ends the run at once. Once a slot's end ends the run, no new story starts, and the run returns
   * when no slot is busy. A store at another version than this code ends the run where it is, with nothing recorded
   * (`endOnVersionClash`).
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
    optimizesCutOff(this);
    for (;;) {
      if (exit === null) exit = await this.fill();
      if (!this.busy.length && exit === null) {
        // Idle (`fill` said why): the next poll fills again, or ends the run on what came meanwhile.
        await this.deps.tick(PARALLEL_POLL_MS, true);
        continue;
      }
      if (!this.busy.length) {
        this.idle(null);
        clearFiredStop(this);
        if (spent) this.deps.log(`run-queue: the backlog has used ${this.spentLine()} so far`);
        return exit!;
      }
      // While new stories may start, a raised `parallel` wakes the loop too, so its new slots fill before any slot ends.
      const wake = exit === null ? this.raised() : null;
      const ended = await Promise.race([...this.busy.map((s) => s.done), ...(wake ? [wake.woke] : [])]);
      wake?.cancel();
      if (ended === null) continue;
      const { slot, ok, error } = ended;
      // Read while the ended story is still in its slot, so a `stopAfter` it carries fires whatever ended it.
      stopHold(this, null);
      this.busy.splice(this.busy.indexOf(slot), 1);
      this.leaving.delete(slot.id);
      this.owedNow.delete(slot.id);
      this.stepAt.delete(slot.id);
      this.phaseAt.delete(slot.id);
      this.waits.delete(slot.id);
      try {
        const ended = this.mode.exit(ok, error);
        if (ended !== null) return ended;
        if (ok || (error instanceof SlotEnd && (error.kind === "stop" || error.kind === "story-stop" || error.kind === "parked"))) usageReport(this, slot.id, this.busy.length + 1);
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
          case "yielded":
          case "skipped":
            break;
          case "reload":
            this.reloading = true;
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
   * Reads the settings every `PARALLEL_POLL_MS` until `parallel` rises above the lowest value read since `fill` last
   * ran with room left (`roomOf`, the session builds' claims counted), or a free slot could take a story
   * (`RunMode.mayStart`), then settles null; `cancel` ends the reads once a slot ends first. A slot left free for want
   * of a ready story or of room is asked again only once one is ready and there is room, so the reads log nothing
   * while none is.
   */
  raised(): { woke: Promise<null>; cancel(): void } {
    let floor: number = standingOf(this.current).parallel;
    let live = true;
    const woke = (async (): Promise<null> => {
      for (;;) {
        await this.deps.tick(PARALLEL_POLL_MS);
        if (!live) return null;
        // The cloud fills first, at the poll that reads `parallel`.
        await this.cloud.step(this);
        if (!live) return null;
        const parallel = this.settings.parallel;
        const backlog = loadBacklog(this.deps.root, this.deps.now());
        const claims = this.claims(backlog);
        this.clampOwed(claims.length);
        const room = roomOf(parallel, this.busy.length, claims) > 0;
        if (parallel > floor && room) return null;
        floor = Math.min(floor, parallel);
        if (room && this.mode.mayStart(this, backlog)) return null;
      }
    })();
    return {
      woke,
      cancel: () => {
        live = false;
      },
    };
  }

  /**
   * Starts stories while a slot is free and room is left (`roomOf`: `parallel`, read again here, less the stories in
   * slots and the session builds' claims), while `stories`, when set, is above the number busy (a signal reads it as
   * 0), and while the settings ask for no reload and no merge asked for one. A claim that leaves no room ends no slot:
   * the stories in slots run on, and the hold line says why none starts beside them. A passed `stopAt` or a fired
   * `stopAfter` holds every story not in a slot, one carried on or taken up again included (`stopHold`). Returns null
   * once no more may start now, or the run's exit code when it ends here with none busy (`emptyEnd`). With none busy
   * and none to start, the local runner idles, saying why (`RunMode.none`, `noneReady`), and the loop polls; a cloud
   * run's ends. A stopped story is never picked unless `--resume` clears its stop (`pickNext`, `resumable`).
   */
  async fill(): Promise<number | null> {
    // The cloud fills before the local slots (`CloudFill`): a story in the cloud takes no local room.
    await this.cloud.step(this);
    for (;;) {
      const busy = this.busy.length;
      const backlog = loadBacklog(this.deps.root, this.deps.now());
      const { parallel } = this.settings;
      // A cloud run is its one story, whatever `parallel` says: only the local runner counts room.
      const claims = this.mode.idles ? this.claims(backlog) : [];
      this.clampOwed(claims.length);
      const room = this.mode.idles ? roomOf(parallel, busy, claims) : 1;
      const block = this.mode.idles ? roomBlock(parallel, busy, claims) : null;
      if (busy) {
        const { stories, reload } = this.refreshLimits();
        const raised = this.storeRaised();
        if (room <= 0 || (stories !== null && stories <= busy) || reload || raised) {
          // The stories in slots filling `parallel` alone say nothing: that is the slots' own count.
          if (room > 0 || block !== null) this.logHold(room > 0 ? heldReason(reload ? this.reloadWhy() : null, raised, stories) : block!.reason);
          return null;
        }
      }
      if (this.resume) clearParkedStops(this, backlog);
      const id = block !== null ? null : this.mode.pick(this, backlog);
      if (!busy && (id !== null || this.mode.idles)) {
        const ended = this.emptyEnd(backlog, id);
        if (ended !== null) return ended;
      }
      if (!id) {
        if (!busy) return this.mode.none(this, backlog, block?.reason ?? null);
        this.logHold("no ready story");
        return null;
      }
      let resumed = false;
      const { life } = this.get(id);
      const { status } = life;
      // A story with an abort mark is taken up only to carry the abort out, which lifts its stop and its park itself.
      const aborting = readAbort(this.deps.root, id) !== null;
      const stop = aborting ? undefined : stopOf(life);
      // A park whose decisions are all answered: the story is taken up, and the park cleared before its phase goes on.
      const lifted = !aborting && parkOf(life)?.lifted !== undefined;
      // A story parked mid-run: the run branch takes main in before the phase reruns, and the park is cleared once it has
      // (`carryDecision`), so a refused rebase leaves a stop beside the lifted park.
      const unblocked = lifted && status !== "todo";
      // A passed `stopAt` or a fired `stopAfter` holds every story not in a slot, one carried on or taken up again
      // included: the stories in a slot go on to their merge, and the next launch carries the rest on.
      // With none busy, `emptyEnd` read the hold.
      const hold = busy ? stopHold(this, backlog) : null;
      if (hold !== null) {
        this.logHold(hold);
        return null;
      }
      if (this.held !== null) this.deps.hold(null);
      this.held = null;
      this.idle(null);
      // `--resume` clears only the stop: a park goes with its last answer, and the take-up below.
      if (stop) {
        // `pickNext` passes over a stop this run may not clear, a stop beside a lifted park too.
        if (!resumable(this, id)) throw new Error(`${id} is stopped (${stop.reason}), and --resume does not clear it in this run`);
        this.deps.log(`run-queue: resuming ${id} at status ${status} (was: ${stop.reason})`);
        this.apply({ kind: "stop-cleared", id });
        resumed = true;
      }
      if (lifted) {
        this.deps.log(`run-queue: taking up ${id} at status ${status}: each decision of its park is answered`);
        // A story parked before it was taken up has no run branch to carry the decisions onto.
        if (!unblocked) this.apply({ kind: "park-cleared", id });
      }
      forceNextTaken(this, id);
      this.start(id, resumed, unblocked);
    }
  }

  /**
   * What ends the run at a `fill` with no slot busy, `id` the story picked or null with none: `stories` 0 (0, its end
   * line saying why, as `checkStop`'s does); a pending reload or a store version `main` holds above this runner's
   * (RELOAD_EXIT), unless `id` is a stopped story `--resume` takes up, which the reloaded runner would not carry; a
   * passed `stopAt` or a fired `stopAfter` (0, `stopsEnd`). Null when none does. Read at each poll while the runner
   * idles too, so each is acted on at once.
   */
  emptyEnd(backlog: Backlog, id: string | null): number | null {
    // Between stories nothing is half done, so `stories` 0 ends the run here with no stop recorded. Checked before the
    // next story's stop too, so a stopped story is left as it is.
    const { stories, reload } = this.refreshLimits();
    if (stories === 0) {
      this.deps.log(`run-queue: ${this.storiesEnd().why}${id === null ? "" : `; ${id} is next`}`);
      this.deps.log(`run-queue: the backlog has used ${this.spentLine()} so far`);
      return 0;
    }
    // A stopped story waits for --resume, which the reloaded runner would not carry: it reloads at the next boundary.
    // A merged story's reload flag set `reload`, so the next story runs on its code; so does a raised store version.
    const raised = this.storeRaised();
    if ((reload || raised) && (id === null || !stopOf(this.get(id).life))) {
      const before = id === null ? "" : ` before ${id}`;
      if (raised) this.deps.log(`run-queue: ${MAIN_BRANCH} holds a store version above this runner's; starting again${before}`);
      if (reload) this.deps.log(`run-queue: ${this.reloadWhy()}; starting again${before}`);
      return RELOAD_EXIT;
    }
    // A passed `stopAt` or a fired `stopAfter` holds every story not in a slot: the next launch carries the rest on.
    const hold = stopHold(this, backlog);
    return hold === null ? null : stopsEnd(this, hold, id);
  }

  /**
   * Says why the runner idles with no story in its slots, `reason` as `--status` shows it after `idle: ` and `lines`
   * what the log adds: the log says both once each time either changes, and the lock (`deps.idle`) the reason once
   * each time it changes. A null `reason` ends the idle, as a story starts or the run ends. Null, for `RunMode.none`.
   */
  idle(reason: string | null, lines: string[] = []): null {
    if (reason === null) {
      if (this.idled !== null) this.deps.idle(null);
      this.idled = null;
      return null;
    }
    const text = lines.join("\n");
    if (this.idled?.reason === reason && this.idled.lines === text) return null;
    if (this.idled?.reason !== reason) this.deps.idle(reason);
    this.idled = { reason, lines: text };
    this.deps.log(`run-queue: idle: ${reason}`);
    for (const line of lines) this.deps.log(line);
    return null;
  }

  /** The idle reason and lines `idle` last logged, so each is logged once each time it changes; null while not idle. */
  private idled: { reason: string; lines: string } | null = null;

  /**
   * The stories a session build claimed (`UnderWay.sessionBuilds`: open, and not in the cloud), which count against
   * `parallel` as the stories in slots do (slots.md#slots).
   */
  claims(backlog: Backlog): Story[] {
    const claimed = new Set(claimIds(backlog));
    const cloud = new Set(cloudIds(backlog));
    return backlog.stories.filter((s) => s.status !== "done" && claimed.has(s.id) && !cloud.has(s.id));
  }

  /**
   * The slots a lowered `parallel` still owes (slots.md#slots): at the read that lowered it, the stories in slots not
   * already leaving plus the claims, less the new value; `owedSlot` takes them off as stories give their slots up.
   */
  private owed = 0;

  /**
   * Whether a story at its fresh phase gives up its slot for a lowered `parallel` (`yieldOverParallel`): while slots
   * are owed (`owed`, brought down first by `clampOwed`). Takes one off and says why; null when none is owed.
   */
  owedSlot(): string | null {
    if (this.owed <= 0) return null;
    const { parallel } = this.settings;
    const staying = this.busy.filter((s) => !this.leaving.has(s.id)).length;
    const claims = this.claims(loadBacklog(this.deps.root, this.deps.now())).length;
    this.clampOwed(claims);
    if (this.owed === 0) return null;
    this.owed--;
    return `parallel is ${parallel} and ${staying} stories are under way${claims ? ` beside ${claims} ${claims === 1 ? "session build" : "session builds"}` : ""}`;
  }

  /**
   * Takes the slots a lowered `parallel` still owes (`owed`, brought down first by `clampOwed`) as stories owed now
   * (`owedNow`), for a lowering with `now` (`endOwedNow`): those staying in slots whose current step began latest
   * (`stepAt`, else `phaseAt`), which have the least to lose. Each leaves its slot (`leaving`). Returns their ids.
   */
  takeOwedNow(): string[] {
    this.clampOwed(this.claims(loadBacklog(this.deps.root, this.deps.now())).length);
    const startOf = (id: string): number => this.stepAt.get(id)?.n ?? this.phaseAt.get(id) ?? 0;
    const staying = this.busy.filter((s) => !this.leaving.has(s.id)).map((s) => s.id);
    const owed = staying.sort((a, b) => startOf(b) - startOf(a)).slice(0, Math.max(0, this.owed));
    this.owed -= owed.length;
    for (const id of owed) {
      this.owedNow.add(id);
      this.leaving.add(id);
    }
    return owed;
  }

  /**
   * Brings the slots owed down to what the stories staying in slots and the `claims` are over `parallel` now, at each
   * read of the claims (`fill`, `raised`'s polls, `owedSlot`): a claim released meanwhile lowers what is owed, and a
   * claim made later adds nothing to it. The settings are read first, since a read may take owed slots (`takeOwedNow`).
   */
  private clampOwed(claims: number): void {
    const { parallel } = this.settings;
    if (this.owed <= 0) return;
    const staying = this.busy.filter((s) => !this.leaving.has(s.id)).length;
    this.owed = Math.max(0, Math.min(this.owed, staying + claims - parallel));
  }

  /** The wait each story in a slot is in before an agent launch, by id: its place, and its reason as `waitInSlot` last wrote it. */
  private readonly waits = new Map<string, { place: Place; reason: string }>();

  /**
   * The wait `event` leads story `id` to, by the table (`story-states.json`), any wait it is in over first; throws an
   * `ImpossibleEvent` where it can't come. A wait is in this runner's memory alone: the story's record keeps the place
   * the wait goes back to, so a new runner starts from there.
   */
  waitAfter(id: string, event: WaitEvent): Place {
    const held = this.waits.get(id);
    if (held !== undefined) rowOf(held.place, "wait-over");
    return waitFrom(placeOf(this.get(id).life), event);
  }

  /**
   * Story `id` waits in its slot for one poll, with nothing recorded, by `event`, for `reason`, the words after
   * *waiting* as `--status` shows them (`DRIVER_WAIT`, a ceiling, a usage reading): the lock's `wait` line and the log,
   * with `line` after the reason, say it once each time it changes. `waitOver` ends it.
   */
  async waitInSlot(id: string, event: WaitEvent, reason: string, line: string): Promise<void> {
    if (this.waits.get(id)?.reason !== reason) {
      this.waits.set(id, { place: this.waitAfter(id, event), reason });
      this.deps.wait(id, reason);
      this.deps.log(`run-queue: ${id} waits in its slot ${reason}: ${line}`);
    }
    await this.deps.tick(PARALLEL_POLL_MS, true);
  }

  /** Ends story `id`'s wait in its slot (`waitInSlot`), as its agent launches; nothing while it waits for none. */
  waitOver(id: string): void {
    const held = this.waits.get(id);
    if (held === undefined) return;
    rowOf(held.place, "wait-over");
    this.waits.delete(id);
    this.deps.wait(id, null);
  }

  /**
   * Waits in story `id`'s slot until a driver session is there to take `what`'s launch (`deps.driver`), with nothing
   * recorded (driver-session.md#the-driver-session); at once while one is. The caller asks under the session transport only.
   * A watched step's launch gives its `ended`: the wait ends too at the first poll after it is true, and the caller,
   * reading it again, launches nothing.
   */
  async driverFor(id: string, what: string, ended: () => boolean = () => false): Promise<void> {
    for (let quiet = this.deps.driver(); quiet !== null && !ended(); quiet = this.deps.driver()) await this.waitInSlot(id, "driver-gone", DRIVER_WAIT, `${quiet}; ${what} launches once its heartbeat is fresh`);
    this.waitOver(id);
  }

  /**
   * Logs why a free slot starts no story, naming the stories under way, once per reason: the same reason at the next
   * `fill` logs nothing, so the log does not stop silently after a merge and does not repeat itself either.
   */
  logHold(reason: string): void {
    const line = `run-queue: a slot is free, but no story starts beside ${this.busy.map((s) => s.id).join(", ")}: ${reason}`;
    if (line === this.held) return;
    this.held = line;
    this.deps.hold(reason);
    this.deps.log(line);
  }

  /**
   * Starts `story`'s `advance` in a new slot, its log lines prefixed with its id (`slotLine`). A held story coming back
   * keeps its first `seq`, so the slots stay in the order their stories were first taken up.
   */
  start(id: string, resumed: boolean, unblocked: boolean): void {
    const slot: Slot = { id, seq: seqOf(this, id), done: undefined as unknown as Slot["done"] };
    // In the list before any of its code runs, so its own first steps see it under way.
    const at = this.busy.findIndex((s) => s.seq > slot.seq);
    this.busy.splice(at < 0 ? this.busy.length : at, 0, slot);
    // Its take-up is its first step's start, for which slots a lowering with `now` takes (`takeOwedNow`).
    this.phaseAt.set(id, ++this.starts);
    this.deps.stories(this.busy.map((s) => s.id));
    slot.done = this.slot
      .run(id, async () => {
        try {
          if (unblocked) await carryDecision(this, id);
          await advance(this, id, resumed);
        } catch (e) {
          if (!(e instanceof ImpossibleEvent)) throw e;
          await impossible(this, id, e);
        }
      })
      .then(
        () => ({ slot, ok: true, error: undefined }),
        (error: unknown) => ({ slot, ok: false, error }),
      );
  }

  /**
   * The story to run, as `pickStory` picks it with the stories in this runner's slots busy, the settings' `parallel`,
   * `prioritize`, `forceNext` (`forceNextOf`) and `focusEpic` (`focusEpicOf`), and `--resume` clearing a stop from before this launch (`resumable`); null when no story is ready.
   * Besides the pick, it logs each stopped story passed over once, and logs the items `rankedNext` passed over and why `prioritize` took a story ahead of
   * priority order. The local runner's `pick` (`LocalMode`). While a stop holds, `fill` holds back every pick, a carried
   * or resumed story included (`stopHold`).
   */
  pickNext(backlog: Backlog): string | null {
    const busy = this.busy.map((s) => storyOf(this.get(s.id)));
    const { pick, stopped } = this.pickRead(backlog);
    this.logStopped(stopped.map((s) => this.get(s.id)));
    if (pick.kind === "carry" || pick.kind === "back") return pick.story.id;
    // With none ready and no slot busy, `noneReady` logs the whole explanation, the passed-over items included.
    const fallback = pick.kind === "start" ? pick.fallback : undefined;
    if (pick.kind === "start" || busy.length) for (const line of passedOverLines(fallback?.firstPass ?? pick.result, new Set(busy.map((s) => s.id)))) this.deps.log(`run-queue: ${line}`);
    if (pick.kind === "start" && fallback) this.deps.log(`run-queue: no ready story has its areas free; taking ${pick.story.id}, which shares the fewest: ${sharedAreasText(fallback.shares)} under way`);
    if (pick.result.why) this.deps.log(`run-queue: ${pick.result.why}`);
    return pick.kind === "start" ? pick.story.id : null;
  }

  /** `pickStory`'s read of `backlog` with this runner's slots, settings and `--resume`: what `pickNext` and `mayStart` both go by. */
  private pickRead(backlog: Backlog): PickRead {
    return pickStory(backlog, this.pickContext(backlog));
  }

  /**
   * What the slot pick (`pickRead`) and the cloud fill's (`cloudPick`) read besides `backlog`: this runner's slots,
   * with the cloud launches in flight counted as busy, its settings, `cloudCap` among them, and `--resume`.
   */
  pickContext(backlog: Backlog): PickContext {
    const { parallel, prioritize, cloudCap } = this.settings;
    return {
      busy: [...this.busy.map((s) => s.id), ...this.cloud.inFlight].map((id) => storyOf(this.get(id))),
      stateOf: (s) => this.stateOf(s.id),
      parallel,
      prioritize,
      forceNext: forceNextOf(this, backlog),
      focusEpic: focusEpicOf(this),
      cloudCap,
      resumable: (s) => resumable(this, s.id),
      resume: this.resume,
      // An abort that failed waits, stopped, for the user's resume, or it would fail again at each pick.
      aborted: (s) => readAbort(this.deps.root, s.id) !== null && (!stopOf(this.get(s.id).life)?.reason.startsWith(abortFailed(s.id)) || resumable(this, s.id)),
    };
  }

  /**
   * Whether a `fill` now would start a story in a free slot, read without logging a pick: room is left under
   * `parallel` (`roomOf`, the session builds' claims counted), no `stories` limit, reload, raised store version or
   * stop holds the start (`startHold`), and `pickStory` gives a story. The probe `raised` makes at each read, so a slot left free for want of a ready story fills once one
   * is ready: a refill or a session build landing, a cloud story ending, a priority set.
   */
  mayStart(backlog: Backlog): boolean {
    const busy = this.busy.length;
    const limits = this.refreshLimits();
    if (roomOf(this.settings.parallel, busy, this.claims(backlog)) <= 0 || (limits.stories !== null && limits.stories <= busy) || limits.reload || this.storeRaised()) return false;
    if (startHold(limits, { now: this.deps.now(), underWay: this.busy.map((s) => s.id), fired: this.fired }).hold !== null) return false;
    return this.pickRead(backlog).pick.kind !== "none";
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
   * With no slot busy and no story to start: idles (`idle`), saying why, with what `--status` lists where there is
   * any, logged once each time it changes. `block` is why no room is left (`roomBlock`) when that is why, and no pick
   * ran. Else `no open story`; `every story left is paused`; or `no ready story`, with each parked, stopped or paused
   * story and why each open story waits, or that each is in the cloud or waits on one. A story held in the cloud (the
   * `held` of its cloud entry in the store) holds back each story beside it but those named in its own `by`
   * (`exceptCloudHolders`), as in `pick`. Null: the local runner never ends for want of a story.
   */
  noneReady(backlog: Backlog, block: string | null): null {
    if (block !== null) return this.idle(block);
    const open = backlog.stories.filter((s) => s.status !== "done");
    if (!open.length) return this.idle("no open story", ["run-queue: the backlog is done, no open story", `run-queue: the backlog used ${this.spentLine()} in all`]);
    const lines: string[] = [];
    const parked = open.map((s) => this.get(s.id)).filter((r) => openPark(r.life));
    for (const r of parked) lines.push(`run-queue: ${r.id} is parked (${r.life.status}): ${parkLine(r.life)!}`);
    if (parked.length) lines.push('run-queue: a parked story goes on once each decision is answered with npm run backlog -- decide <id> <n> "<answer>"; the runner takes it up then');
    // As in `pick`: a story in the cloud or claimed by a session build, and one the slot checks hold back beside it, is passed over with its reason.
    const cloud = elsewhere(backlog);
    // A stopped story in the cloud is its session's, and its landing reads the stop: only a local one waits here.
    const stopped = open.filter((s) => cloud(s) === null).map((s) => this.get(s.id)).filter((r) => stopOf(r.life) !== undefined && !openPark(r.life));
    for (const r of stopped) lines.push(`run-queue: ${r.id} is stopped (${r.life.status}): ${stopOf(r.life)!.reason}`);
    if (stopped.length) lines.push("run-queue: a stopped story goes on once it is settled and npm run backlog -- resume <id> clears its stop; the runner takes it up then");
    const paused = open.filter((s) => s.paused !== undefined && cloud(s) === null);
    for (const s of paused) lines.push(`run-queue: ${s.id} is paused (${s.status}), by ${s.paused!.by} at ${s.paused!.at}`);
    if (paused.length) lines.push("run-queue: a paused story goes on once npm run backlog -- unpause <id> takes its pause off; the runner takes it up then");
    const inCloudNow = elsewhereIds(backlog).flatMap((id) => open.filter((s) => s.id === id));
    const cloudHeld = cloudHeldBy(backlog);
    const beside = (s: Story): string | null => {
      const around = exceptCloudHolders(inCloudNow, cloudHeld, s);
      return around.length ? slotBlock(backlog, s, around) : null;
    };
    const parallel = this.settings.parallel;
    const exclude = (s: Story): string | null => cloud(s) ?? parallelBlock(s, parallel) ?? beside(s);
    // A story in the cloud lands by itself: when every open story is there or waits only on one, nothing waits on the user.
    const cloudOnly = !parked.length && !stopped.length && !paused.length && open.every((s) => cloud(s) !== null || (beside(s) !== null && readiness(backlog, s).ready));
    lines.push(cloudOnly ? "run-queue: open stories, but each is in the cloud or waits on one; the runner starts one once it lands:" : "run-queue: open stories, but none ready; the runner starts one once their blocks are settled:");
    for (const line of explainNext(next(backlog, { exclude })).split("\n")) lines.push(`run-queue:   ${line}`);
    return this.idle(open.every((s) => s.paused !== undefined) ? "every story left is paused" : "no ready story", lines);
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
  // First: `--help` prints and exits here, and a bad argument is refused, before anything is read or written.
  const cli = defineCli(QUEUE_SPEC);
  const words = process.argv.slice(2);
  try {
    args = queueArgs(cli.parse(words), words);
  } catch (e) {
    if (e instanceof CliRefusal) return cli.refuse(e.message);
    throw e;
  }
  try {
    cap = unitCap();
  } catch (e) {
    console.error(`run-queue: ${(e as Error).message}`);
    process.exit(2);
  }
  const name = "the runner";
  const reloaded = process.env[QUEUE_RELOAD_ENV] === "1";
  if (args.mode === "status") {
    // Here alone: a runner whose reader goes away keeps running.
    exitOnClosedPipe();
    // Status only reads: a store older than this code, as after a merge that raised its version, reads from an upgraded copy.
    storeFor(REPO_ROOT, { readOnly: true });
    const pending = pendingUpgradeLine(REPO_ROOT);
    if (pending) console.log(`run-queue: ${pending}`);
    const backlog = loadBacklog(checkoutAt(REPO_ROOT), new Date());
    // The runner's state leads, so whether it runs is the first thing read.
    const runner = runnerStatus(checkoutAt(REPO_ROOT), process.env, process.ppid, { backlog });
    console.log(`runner: ${runnerLine(runner)}`);
    for (const line of statusLines(backlog, undefined, { running: runner.running, idle: runner.idle.map((s) => s.id) })) console.log(line);
    for (const line of settingsStatusLines(REPO_ROOT)) console.log(line);
    return;
  }
  if (args.mode === "stop" && args.stopAfter !== undefined) {
    if (storyStanding(loadBacklog(checkoutAt(REPO_ROOT), new Date()), args.stopAfter) !== "open") {
      console.error(`run-queue: no open story ${args.stopAfter}`);
      process.exit(2);
    }
    const marked = sendSettings(REPO_ROOT, { kind: "settings-mark", key: "stopAfter", id: args.stopAfter, on: true }, settingsWriter());
    if (!marked.ok) {
      console.error(`run-queue: ${marked.refusal}`);
      process.exit(2);
    }
    console.log(`run-queue: stop after ${args.stopAfter}: ${limitsLine(marked.settings)}`);
    return;
  }
  if (args.mode === "focus") {
    const asked = askFocus(REPO_ROOT, args.focusEpic ?? null, settingsWriter());
    (asked.ok ? console.log : console.error)(asked.message);
    if (!asked.ok) process.exit(2);
    return;
  }
  if (args.mode === "parallel") {
    // A settings command, never a launch: with no live runner no step is under way to end, so `now` goes only to a live one.
    const asked = askParallel(REPO_ROOT, args.parallel!, isRunning(REPO_ROOT).running, settingsWriter());
    (asked.ok ? console.log : console.error)(asked.message);
    if (!asked.ok) process.exit(2);
    return;
  }
  if (args.mode === "cloud-cap") {
    // A settings command, never a launch: a running runner reads it at its next poll.
    const asked = askCloudCap(REPO_ROOT, args.cloudCap, settingsWriter());
    (asked.ok ? console.log : console.error)(asked.message);
    if (!asked.ok) process.exit(2);
    return;
  }
  if (args.mode === "at-reload" || args.mode === "at-reload-remove") {
    const asked = await askAtReload(REPO_ROOT, args, { env: process.env, standing: (main, id) => storyStanding(loadBacklog(checkoutAt(main), new Date()), id) });
    (asked.ok ? console.log : console.error)(asked.message);
    if (!asked.ok) process.exit(2);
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
  const flags: LaunchFlags = { ceiling: args.ceiling, stories: args.stories, skipRetro: args.skipRetro, transport: args.transport, parallel: args.parallel, modelOverrides: args.modelOverrides };
  const refusal = launchRefusal(REPO_ROOT, flags, reloaded);
  if (refusal) {
    console.error(refusal);
    process.exit(2);
  }
  // Read by the launcher and again by each child it starts, so a reload onto settings that lack something ends the run too.
  const unusable = settingsRefusal(REPO_ROOT) ?? setupRefusal(REPO_ROOT);
  if (unusable !== null) {
    console.error(`run-queue: ${unusable}`);
    process.exit(2);
  }
  // The launch's settings command, but for where each marked story stands, which the child reads once the store is ready.
  const launch = (standings: Record<string, StoryStanding>, runCeiling: number | null): Extract<SettingsCommand, { kind: "settings-launch" }> => {
    const now = new Date();
    const given = Object.fromEntries(Object.entries(flags).filter(([, v]) => v !== undefined));
    const stopAt = args.stopAt === undefined ? null : nextTimeOfDay(args.stopAt, now)!.toISOString();
    return { kind: "settings-launch", flags: given, reloaded, resumed: args.resume, now: now.toISOString(), standings, stopAt, runCeiling };
  };
  if (process.env[QUEUE_CHILD_ENV] !== "1") {
    // The runner runs in the foreground, in a child whose output (its children's included) this process copies to the
    // terminal and to the runner's log; the checks above already ran here. A child that exits RELOAD_EXIT is started
    // again with no arguments, so it loads the code as it now stands and keeps the settings as they are.
    const log = runnerLogPath();
    mkdirSync(dirname(log), { recursive: true });
    const out = createWriteStream(log, { flags: "a" });
    const emit = (text: string | Buffer) => {
      process.stdout.write(text);
      out.write(text);
    };
    out.write(`\n${logStamp()} run-queue: launch: npm run run-queue -- ${process.argv.slice(2).join(" ")}\n`);
    // The main checkout is brought in step here at a launch or resume; at a reload the old child does it (`beforeReload`).
    const unsynced = await launchSync({ log: (line) => emit(`${logStamp()} ${line}\n`), project: () => readProjectSettings(REPO_ROOT), setup: realSetup }, REPO_ROOT);
    if (unsynced) {
      console.error(unsynced);
      await new Promise<void>((done) => out.end(`${unsynced}\n`, done));
      process.exit(2);
    }
    // Stale worktrees go at each launch, before any story takes a slot (`unit-worktree gc`); one that changed is only reported.
    try {
      for (const line of gcAtLaunch(REPO_ROOT, cleanGit.gitRaw)) emit(`${logStamp()} run-queue: worktree gc: ${line}\n`);
    } catch (error) {
      if (!(error instanceof Error)) throw error;
      emit(`${logStamp()} run-queue: worktree gc failed: ${error.message}\n`); // fallback: best-effort cleanup, the run goes on without it
    }
    const logLine = `run-queue: log ${relative(REPO_ROOT, log)}\n`;
    let child: ChildProcess | null = null;
    // Ctrl-C reaches the child through the terminal's process group, so this process only waits; a SIGTERM sent here is passed on.
    process.on("SIGINT", () => {});
    process.on("SIGTERM", () => child?.kill("SIGTERM"));
    let argv = process.argv.slice(2);
    // Read even when the file sets a ceiling, so a ceiling cleared mid-run falls back to this run's default.
    const fallback = launchCeiling();
    // launchRefusal passed, so there is a limit to run with.
    if (launchApplied(storedSettings(REPO_ROOT, { readOnly: true }), launch({}, null)).settings?.ceiling === null) emit(`${logStamp()} run-queue: default ceiling ${fallback.ceiling}% (${fallback.why})\n`);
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
  // Read before the store's checks, so a commit that lands during them counts as a change since launch.
  const changed = changedSinceLaunch(checkout, cleanGit.git, cleanGit.gitRaw, (line) => console.log(`${logStamp()} ${line}`));
  // The clone's store is made from the story files, upgraded or left alone before anything below reads the backlog;
  // then the doctor compares it with the files and git, settling what it may and stopping on what it may not.
  const log = (line: string) => console.log(`run-queue: ${line}`);
  // A throw (git failing under the store's checks) ends the launch as a refusal does, so the lock is not left behind.
  let unready: string | null;
  try {
    unready = prepareStore(checkout, { log, migrate: migrateToStore }) ?? runDoctor(checkout, { log });
    // fallback: the throw ends the launch below with its message and exit 2
  } catch (e) {
    unready = e instanceof Error ? e.message : String(e);
  }
  if (unready) {
    console.error(`run-queue: ${unready}`);
    rmSync(lock, { force: true });
    process.exit(2);
  }
  // The launch's checks read the store before it was ready, perhaps from an upgraded copy: read it again from here on.
  forgetStore(REPO_ROOT);
  const mergedBefore = held.lock.merged.length;
  // The launcher's reading at launch, so the default ceiling stays fixed across reloads.
  const runCeiling = Number(process.env[QUEUE_DEFAULT_CEILING_ENV]);
  const before = storedSettings(REPO_ROOT);
  const backlog = loadBacklog(checkout, new Date());
  const marked = [before?.stopAfter, before?.forceNext].filter((id): id is string => typeof id === "string");
  const command = launch(Object.fromEntries(marked.map((id) => [id, storyStanding(backlog, id)])), validCeiling(runCeiling) ? runCeiling : null);
  for (const note of launchApplied(before, command).notes) console.log(`run-queue: settings: ${note}`);
  // A launch from the terminal is the user's; a reload's child is the runner's own, which clears the reload.
  const sent = sendSettings(REPO_ROOT, command, reloaded ? "runner" : settingsWriter());
  if (!sent.ok) {
    console.error(`run-queue: ${sent.refusal}`);
    rmSync(lock, { force: true });
    process.exit(2);
  }
  console.log(`run-queue: settings: ${standingLine(sent.settings)}`);
  console.log(`run-queue: limits: ${limitsLine(sent.settings, runCeiling)}`);
  // Under the session transport the start needs no driver session: a story waits in its slot for one before each
  // agent launch (`QueueRun.driverFor`, driver-session.md#the-driver-session).
  let asked = false;
  // Set just before the run, once the machine's other runners hear of this one and the sampler starts.
  let leaveMachine: ReturnType<typeof startSampler> = () => {};
  const onSignal = (signal: NodeJS.Signals) => {
    if (asked) {
      console.log(`run-queue: second ${signal}, ending every running process now`);
      leaveMachine();
      killActive();
      rmSync(lock, { force: true });
      process.exit(130);
    }
    asked = true;
    console.log(`run-queue: ${signal}: stopping once the running step finishes (send it again to stop now)`);
  };
  process.on("SIGINT", onSignal);
  process.on("SIGTERM", onSignal);
  // The cloud fill launches with the launch's own deps, its lines in the runner's log; a reload's child keeps the stop.
  const cloud: CloudFillDeps = { launch: (id, ceiling, log) => runnerLaunch(checkout, id, ceiling, { ...launchDeps(REPO_ROOT), log }), launched: held.cloudLaunched, stop: held.cloudStop, carried: held.lock.cloudStop ?? null };
  const deps: Deps = { ...queueDeps(checkout, { merged: held.merged, stories: held.stories, step: held.step, staleCode: held.staleCode, phaseStart: held.phaseStart, mergeWait: held.mergeWait, stopAfter: held.stopAfter, hold: held.hold, idle: held.idle, wait: held.wait, stopRequested: () => asked, unitCap: cap }), changedSinceLaunch: changed, cloud };
  let code = 1;
  // True until the run returns: a throw leaves the samples with no asked end, so the next runner names the gap.
  let failed = true;
  // While this child runs, every 30 s: what it is at, for the machine's other runners (runner/src/lib/machine-runners.ts),
  // and the machine's load, in the clone's log there (runner/src/lib/machine-load.ts).
  const mainRoot = mainCheckoutRoot(REPO_ROOT) ?? REPO_ROOT;
  const withdraw = announceRunner({ mainRoot, started: held.lock.started, facts: () => runnerFacts(REPO_ROOT) });
  const stopSampler = startSampler({
    mainRoot,
    stories: () => readLock(REPO_ROOT)?.stories ?? [],
    others: () => otherStories(mainRoot),
    slotsHeld: () => heldHeavySlots(REPO_ROOT),
    onStop: (stop) => deps.log(`run-queue: ${stopLine(stop, new Date())}`),
  });
  leaveMachine = (failed) => {
    withdraw();
    stopSampler(failed);
  };
  try {
    launchTracking(deps, { env: process.env, resume: args.resume });
    const run = new QueueRun(deps, { resume: args.resume, merged: mergedBefore, defaultCeiling: runCeiling, fired: held.lock.stopAfter ?? null });
    code = await run.run();
    if (code === RELOAD_EXIT) {
      const ended = await beforeReload({
        root: checkout,
        log: deps.log,
        emit: (chunk) => void process.stdout.write(chunk),
        sync: deps,
        builds: () => run.claims(loadBacklog(checkout, new Date())).map((s) => s.id),
        standing: (id) => storyStanding(loadBacklog(checkout, new Date()), id),
        stopAsked: () => asked,
        doing: held.idle,
      });
      code = ended.code;
      if (ended.why !== null) console.error(`run-queue: ${ended.why}; the run ends here, so launch it again once the setup passes`);
    }
    failed = false;
  } finally {
    leaveMachine(failed);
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
