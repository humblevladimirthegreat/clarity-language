// The runner's status as data, and the logs the runner UI shows: what `npm run run-queue -- --status` prints its lock
// line from and what the UI's server answers with (runner/docs/runner-ui.md#the-runner-ui). A log is read only by a name `listLogs`
// gives, so no name reaches another file.
import { closeSync, existsSync, openSync, readdirSync, readSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { assertNever } from "./assert.ts";
import { loadBacklog, shownStop, type Backlog, type Story, type StoryState, type StoryStatus } from "./backlog.ts";
import { blockers, type Blocker } from "./backlog-blockers.ts";
import type { Park } from "./backlog-schemas.ts";
import { backupBehind, type BackupLag, lagReported } from "./backlog-store-backup.ts";
import { storeFor } from "./backlog-store-for.ts";
import { REFILL_KIND } from "./backlog-standing.ts";
import { parkOf, saveParts, type StorySpec } from "./run-queue-life.ts";
import { worktreePath } from "./run-queue-procs.ts";
import { handoffProgress, type DoneProgress } from "./handoff-progress.ts";
import { phaseCapOf, type RunnerSettings } from "./run-queue-settings.ts";
import { pendingReload, type PendingReload, storedSettings } from "./runner-settings-store.ts";
import { workersLine } from "./run-queue-slots.ts";
import { stopNotes } from "./runner-stops.ts";
import { unitCap } from "./unit-cap.ts";
import { logStamp } from "./run-queue-args.ts";
import { isRunning, readLock, readLockChecked, runnerLogPath } from "./runner-lock.ts";
import { cloudCounted, cloudIds, cloudLines, cloudViews, type CloudView } from "./run-story-cloud.ts";
import { cloudHead } from "../runner-ui/cloud-view.ts";
import { claimIds, claimLines, claimViews, type ClaimReadOptions, type ClaimView } from "./run-story-claim.ts";
import { cloudLogPath } from "./run-story-record.ts";
import { nextEndStep, slotStage, type RunStep } from "./story-stage.ts";
import { basePlace, type Place } from "./story-states.ts";
import { guardLogBeside, heavyRunLogPath, mainCheckoutRoot } from "./heavy-lock.mjs";
import { guardWindow, readGuardRecords, recentGuardStops, stopsText } from "./mem-guard-log.ts";
import { latestSample, loadStatusLine, machineLoadLog, readHeavyRuns, readSamples } from "./machine-load.ts";
import { duration } from "./machine-load-report.ts";
import { type MachineRunner, machineRunnerText, type RunnerFacts } from "./machine-runner-text.ts";
import { otherRunners } from "./machine-runners.ts";
import { recentStops, stopText, type StopView } from "./machine-stops.ts";
import { parallelAdvice, type ParallelAdvice, type StoriesRow } from "./parallel-advice.ts";
import { readAdviceMark } from "./advice-mark.ts";
import { staleLine } from "./run-queue-reload.ts";
import { readReloadCommand, type ReloadCommand } from "./reload-command.ts";
import { waitingCommands, waitingLine, type WaitingCommand } from "./reload-commands.ts";
import { latestUsage, type RunnerUsage } from "./usage-latest.ts";
import { epicFile, formatPhase, storyId } from "./plan-paths.ts";
import { type Checkout, runCheckout } from "./checkouts.ts";
import { declaredAreas } from "./backlog-areas.ts";
import { type GitInputRun, type GitRun, gitInput } from "./git-run.ts";

/** A story's stop, as its state holds it: why a step failed. */
export type StoryStop = { reason: string };

/** A hold on a story's record, written by an older runner: the story it waited for (`by`) and the paths they shared. */
export type StoryHeld = { by: string; paths: string[] };

/** A park a story waits on, as the store holds it: on the story itself or on its epic. */
export type ParkView = { on: "story" | "epic"; park: Park };

/**
 * A story under way in one of the runner's slots: `epic` is the epic's file name, null for a lone story; `status` is
 * null when its story file does not parse; `phase` is null before the first phase; `size` is its forecast in phases,
 * null with none, and `cap` the settings' phase cap; `done` is how many of its Done items its handoff lists as
 * holding (`handoffProgress` in its run worktree), null with no handoff; `held` is null unless its state holds it; `step` is the step the lock says it
 * is in (an in-phase step: rebase, gate, fix; or an end step: audit, retro, optimize, merge), null with none; `reload` is whether its front
 * matter sets `"reload": true`, and `skipRetro` whether it sets `"skipRetro": true`; `since` is when it entered its
 * current stage (`stageSince`), null when nothing records it. For an idle story
 * (`RunnerStatus.idle`) `step` is the end step it goes on at (`nextEndStep` over its `spent`), null while it still has
 * phases. `park` is the park it waits on (`parkViewOf` over its `blockers`), null with none; a stop and a hold show beside
 * it. `--status` and the page show each slot by its stage (`storyStage`), built from these fields.
 */
export type RunnerSlot = {
  id: string;
  epic: string | null;
  status: StoryStatus | null;
  step: RunStep | null;
  phase: string | null;
  size: number | null;
  cap: number;
  done: DoneProgress | null;
  rest: boolean;
  stop: StoryStop | null;
  held: StoryHeld | null;
  park: ParkView | null;
  reload: boolean;
  global: boolean;
  /** Its areas, its own or its epic's (`declaredAreas`); empty with none. */
  areas: string[];
  skipRetro: boolean;
  /** The user paused it (`backlog pause`): the stage says it holds, or holds once its step ends (`storyStage`). */
  paused: boolean;
  /** Its pause has `now` (`backlog pause --now`), which ends the step under way (`storyStage`: `paused in P2 (now)`). */
  pauseNow: boolean;
  /**
   * Its `running` phase ended partway: it is at `cut-off` or `gate-owed` (`story-states.json`), as a lowering with
   * `now` leaves it (`storyStage`: `idle in P2 (now)`).
   */
  endedNow: boolean;
  since: string | null;
  /**
   * Why it waits in its slot before an agent launch, in the words after *waiting* (the lock's `wait` line:
   * `for the driver session`), null when it does not, or holds no slot.
   */
  wait: string | null;
};

/**
 * The runner's status. `pid`, `started`, `stories` and `merged` come from the lock, and only while the runner is
 * running (null and empty otherwise). `stories` holds the stories under way, one per slot, in the lock's order.
 * `settings` is the runner's settings in the backlog's store, null while it holds none; `reload` is the reload they
 * ask for, with who asked and why (`pendingReload`), null when none is pending. `lockError` is why the runner lock is not usable (its file and zod's issue paths, as
 * `readLockChecked` gives it), null when there is no lock or it reads; an unusable lock shows as not running. `stops` holds each open story whose state has a stop; `canResume` is true when there is one.
 * `parallel` is the settings' `parallel` (1 when unset); `workers` is the unit cap's line for it.
 * `cloud` holds each story in the cloud, as the store says (`cloudViews`), sorted by id, with whether its watcher is alive
 * and whether this run's runner launched it (`byRunner`: its id is in the lock's `cloudLaunched` while the runner runs).
 * `cloudCount` is how many of them the runner counts against `cloudCap` (`cloudCounted`: a done story's record left behind counts for nothing).
 * `cloudCap` is the settings' `cloudCap`, 0 when off; `cloudStop` is why the runner's cloud launches stopped (the
 * lock's `cloud-stop` reason) while the runner runs, null otherwise. A stop the runner will clear at its next poll, since
 * `cloudCap` was set after it, still shows: the lock is the runner's word.
 * `session` holds each story a session build has claimed (`claimViews`), sorted by id, with its last activity. `load` is the machine
 * load log's last sample (`at` its ISO time, `line` its `loadStatusLine`, `overloaded` the signals it tripped), null
 * with no sample. `usage` is the newest usage reading already on disk (`latestUsage`; no probe), null with none. `idle` holds each story the runner set down between steps with no stop recorded (a stop in another
 * slot, a reload): its file says `running` or `finishing`, yet no slot or hold has it and it is neither in the cloud nor claimed, so it goes on only
 * when a runner takes it up again, and its stage says where (`goes on at retro`, or its phase); it is listed whether or
 * not the runner runs. `staleCode` is the lock's stale-code
 * note while the runner runs (the first merge that changed the runner's code with no reload, the files changed so far,
 * and its `staleLine`), null otherwise; a reload clears it, as the new runner writes a fresh lock. `stopAfterFired` is
 * the lock's fired mark while the runner runs (the `stopAfter` story it has seen under way), null otherwise; a reload
 * keeps it. `backupBehind` is the events of the backlog's store's snapshot that `origin` lacks, by the clone's own
 * refs (`backupBehind`; no network), as after a backup whose push failed or was refused; null unless they are past the
 * backup's limits (`lagReported`). `otherRunners` holds the machine's other runners, whether or not this clone's runs.
 * `parked` holds each open story parked on its own decisions, by the backlog's order, then each parked epic by file
 * name (`id` the epic's file name, `on` `epic`); a story waiting only on its epic's park is not listed, nor idle.
 */
export type RunnerStatus = {
  running: boolean;
  pid: number | null;
  /** The machine the runner runs on, set only when it is another than this one (`isRunning`): its pid cannot be checked from here. */
  host?: string;
  started: string | null;
  stories: RunnerSlot[];
  idle: RunnerSlot[];
  settings: RunnerSettings | null;
  reload: PendingReload | null;
  lockError: string | null;
  merged: string[];
  parallel: number;
  workers: string;
  stops: ({ id: string } & StoryStop)[];
  parked: ({ id: string } & ParkView)[];
  canResume: boolean;
  cloud: (CloudView & { story: RunnerSlot | null; byRunner: boolean })[];
  cloudCount: number;
  cloudCap: number;
  cloudStop: string | null;
  sessionBuilds: (ClaimView & { story: RunnerSlot | null })[];
  load: RunnerLoad | null;
  otherRunners: MachineRunner[];
  usage: RunnerUsage | null;
  staleCode: StaleCode | null;
  stopAfterFired: string | null;
  /** Why a free slot starts no story while the runner runs (the lock's `hold` line, `logHold`), null otherwise. */
  slotHold: string | null;
  /** Why the runner idles with no story in its slots while it runs (the lock's `idle` line: `parallel 0 starts no story`), null otherwise. */
  idleReason: string | null;
  backupBehind: BackupLag | null;
  /** The command the launcher runs at the runner's next reload (runner/src/lib/reload-command.ts); null with none. */
  reloadCommand: ReloadCommand | null;
  /** The commands the runner's child runs at a reload, set with `run-queue --at-reload` (runner/src/lib/reload-commands.ts), in the order set. */
  waitingCommands: WaitingCommand[];
};

/** The runner's stale-code note: the merge `by` that first skipped a reload, the runner files changed since, its line. */
export type StaleCode = { by: string; files: string[]; line: string };

/**
 * The machine load in the runner's status: the last sample's ISO time, its status line and the signals it tripped;
 * `units`, the unit worktrees with a process running in them and those processes' memory in kB, null on a sample
 * taken before the sampler scanned the checkouts (runner/src/lib/machine-load-checkouts.ts); `advice`, whether to raise,
 * hold or lower `parallel`, from the last day of both logs or from the mark (`AdviceView`, runner/src/lib/parallel-advice.ts);
 * `guard`, the memory guard's stops in the last 24 hours, or from the mark when one is set (runner/src/lib/mem-guard-log.ts), null with none;
 * `machineStops`, the machine's or the runner's own stops with a story under way (`recentStops`, runner/src/lib/machine-stops.ts).
 */
export type RunnerLoad = {
  at: string;
  line: string;
  overloaded: string[];
  units: { running: number; kb: number } | null;
  advice: AdviceView;
  guard: { stops: number; reasons: string; last: string } | null;
  machineStops: StopView[];
};

/** What the runner card shows of one number of stories under way (`StoriesRow`): the other projects' stories beside them, its time, overload, heavy slots' busy share and waits. */
export type AdviceRowView = Pick<StoriesRow, "stories" | "others" | "seconds" | "overShare" | "memorySamples" | "guardStops" | "slotBusy" | "waitP90Ms" | "waitRuns">;

/**
 * The advice the runner card shows: the verdict, its line, a row per number of stories under way, the line of the
 * samples with no story under way, the heavy runs' line, and whether any failed.
 */
export type AdviceView = Pick<ParallelAdvice, "since" | "verdict" | "line" | "idleLine" | "heavyLine" | "failures"> & { rows: AdviceRowView[] };

/**
 * The last sample of the clone's load log (of `root` itself outside git) with the advice for `parallel`
 * at `now`, or null with no sample; `env` names the machine's folder and the heavy-run log, `run` runs git.
 */
function loadOf(root: string, parallel: number, now: Date, env: NodeJS.ProcessEnv, run?: GitRun): RunnerLoad | null {
  const main = mainCheckoutRoot(root, run) ?? root;
  const file = machineLoadLog(main, env);
  const sample = latestSample(file);
  if (!sample) return null;
  const unitKb = Object.entries(sample.checkoutKb ?? {}).reduce((sum, [label, kb]) => (label.startsWith("unit/") ? sum + kb : sum), 0);
  const units = typeof sample.units === "number" ? { running: sample.units, kb: unitKb } : null;
  const runsFile = heavyRunLogPath(main, env, run);
  const records = runsFile === null ? [] : cachedRead(guardLogBeside(runsFile, env), readGuardRecords);
  const mark = readAdviceMark(main);
  const samples = cachedRead(file, readSamples);
  const advice = parallelAdvice(samples, runsFile === null ? [] : cachedRead(runsFile, readHeavyRuns), parallel, now, mark, records);
  const { since, verdict, line, idleLine, heavyLine, failures } = advice;
  const guard = runsFile === null ? null : recentGuardStops(records, now, mark);
  const rows = advice.rows.map(({ stories, others, seconds, overShare, memorySamples, guardStops, slotBusy, waitP90Ms, waitRuns }) => ({ stories, others, seconds, overShare, memorySamples, guardStops, slotBusy, waitP90Ms, waitRuns }));
  return { at: sample.t, line: loadStatusLine(sample), overloaded: [...(sample.overload ?? [])], units, advice: { since, verdict, line, rows, idleLine, heavyLine, failures }, guard, machineStops: recentStops(samples, now) };
}

/** Each log's last read, kept while its size and modification time stand, so a poll of the status parses an unchanged log once. */
const logReads = new Map<string, { size: number; mtimeMs: number; value: unknown }>();

/** `read(file)`, or its last value while the file's size and modification time are as they were then; a missing file reads as `read` says. */
function cachedRead<T>(file: string, read: (file: string) => T[]): T[] {
  if (!existsSync(file)) return read(file);
  const { size, mtimeMs } = statSync(file);
  const kept = logReads.get(file);
  if (kept && kept.size === size && kept.mtimeMs === mtimeMs) return kept.value as T[];
  const value = read(file);
  logReads.set(file, { size, mtimeMs, value });
  return value;
}

/**
 * The store commands that leave a story's stage as it was: a step's cost or session noted, a refill's count, a
 * priority, the skip-retro mark. Every other command on a story moves it on (planned, a phase started or ended, held,
 * stopped, finishing, a merge step, a cloud run's progress).
 */
const SAME_STAGE: ReadonlySet<string> = new Set(["spend-recorded", "session-added", "refill-recorded", "priority-set", "priority-staged", "skip-retro-set", "resize", "decision-answered"]);

/**
 * When each story entered its current stage, from the store of `root`: the later of its last command that moves it on
 * (`SAME_STAGE`'s complement) and `stepAt`, when the lock's end step began; null when neither records a time.
 */
export function stageSince(root: string): (id: string, stepAt?: string) => string | null {
  const store = storeFor(root);
  return (id, stepAt) => {
    const events = store.events({ kind: "story", id: storyId(id) });
    let last: string | null = null;
    for (let i = events.length - 1; i >= 0; i--) {
      const command = events[i]!.command as { kind?: string };
      if (!SAME_STAGE.has(command.kind ?? "")) {
        last = events[i]!.at;
        break;
      }
    }
    if (stepAt === undefined) return last;
    return last === null || Date.parse(stepAt) > Date.parse(last) ? stepAt : last;
  };
}

function stopOf(state: StoryState): StoryStop | null {
  return state.stop ? { reason: state.stop.reason } : null;
}

/** No reader of a state looks at the story file, so a record's lifecycle is wrapped with this in its place. */
const NO_SPEC = Object.freeze({}) as unknown as StorySpec;


/**
 * What the status views read of the store, read in one go: `stateOf` gives a story's lifecycle by its id, flat and
 * without its status (`{}` for a story with no record); `placeUnder` the place of its run, under its stop and its park
 * (`waiting` with no record); `blockersOf` what blocks story `id` of epic `epic` (null for a
 * lone story), as `blockers` gives it, none for a story with no record; `epicPark` the park on an epic, null when it
 * has none or it is lifted; `epicParks` each epic's such park, by file name in order; `lifted` whether story `id`'s own
 * park is lifted (every decision answered), so the runner's next pick takes the story up.
 */
export type StoreReads = {
  stateOf: (id: string) => StoryState;
  placeUnder: (id: string) => Place;
  blockersOf: (id: string, epic: string | null) => Blocker[];
  epicPark: (file: string) => Park | null;
  epicParks: () => { file: string; park: Park }[];
  lifted: (id: string) => boolean;
};

/**
 * The store of `root` as the status views read it (`StoreReads`), read in one go. Throws the store's error, which
 * names the record, when a record does not parse, whether or not anyone asks for that story.
 */
export function storeReads(root: string): StoreReads {
  const { stories: records, epics } = storeFor(root).all();
  const states = new Map<string, StoryState>();
  const epicPark = (file: string): Park | null => {
    const park = Object.hasOwn(epics, epicFile(file)) ? epics[epicFile(file)]!.park : undefined;
    return park !== undefined && park.lifted === undefined ? park : null;
  };
  return {
    stateOf: (id) => {
      let state = states.get(id);
      if (!state) {
        state = Object.hasOwn(records, id) ? saveParts({ id, spec: NO_SPEC, life: records[storyId(id)]!.life }).state : {};
        states.set(id, state);
      }
      return state;
    },
    placeUnder: (id) => basePlace(Object.hasOwn(records, id) ? records[storyId(id)]!.life : { status: "todo" }),
    blockersOf: (id, epic) => {
      if (!Object.hasOwn(records, id)) return [];
      const file = epic === null ? null : epicFile(epic);
      return blockers(records[storyId(id)]!, file !== null && Object.hasOwn(epics, file) ? epics[file]! : null);
    },
    epicPark,
    epicParks: () =>
      Object.keys(epics)
        .sort()
        .flatMap((file) => {
          const park = epicPark(file);
          return park ? [{ file, park }] : [];
        }),
    lifted: (id) => Object.hasOwn(records, id) && parkOf(records[storyId(id)]!.life)?.lifted !== undefined,
  };
}

/** The first park among `found` (`blockers`' order: the story's own before its epic's), or null with none. */
export function parkViewOf(found: Blocker[]): ParkView | null {
  for (const b of found) if (b.kind === "parked") return { on: b.on, park: b.park };
  return null;
}

/** A park's head: `parked (<by>)`, or `parked (phase, phase <p>)` for one a phase raised. */
export function parkHead(park: Park): string {
  return `parked (${parkWhy(park)})`;
}

/** What raised a park: `<by>`, or `phase, phase <p>` for one a phase raised. */
function parkWhy(park: Park): string {
  return `${park.by}${park.phase !== undefined ? `, phase ${formatPhase(park.phase)}` : ""}`;
}

const firstLine = (text: string): string => text.trim().split("\n")[0]!.trim();

/**
 * A park's decisions, one line each after `indent`: `decision <n>: <its first line>`, then `; recommends <its first
 * line> (<confidence>)` when the write-up names a recommendation, then `; answered: <text>` once answered, the text
 * after `accepted` when the answer accepts the recommendation.
 */
export function decisionLines(park: Park, indent: string): string[] {
  return park.decisions.map((d) => {
    const confidence = d.confidence !== null ? ` (${d.confidence})` : "";
    const recommends = d.recommendation !== null ? `; recommends ${firstLine(d.recommendation)}${confidence}` : "";
    const a = d.answer;
    const said = a === undefined ? "" : a.accepted ? `accepted${firstLine(a.text) ? `: ${firstLine(a.text)}` : ""}` : firstLine(a.text);
    return `${indent}decision ${d.n}: ${firstLine(d.text)}${recommends}${a === undefined ? "" : `; answered: ${said}`}`;
  });
}

/**
 * The runner's status under `root`; `env` and `ppid` as `isRunning` takes them. `opts.backlog` is the backlog to read
 * the stories from, loaded from `root` when absent, so a caller that has loaded it already does not load it again.
 * Each story's state is read from the store of `root` once, so a record that does not parse throws the store's error.
 * `opts.backupBehind` gives the events `origin` lacks in place of the real ones, for a test; `opts.claims` is how
 * the claims are read (the clock, the transcripts' folder), and the clock the backup's limits are read with, for a test; `opts.git` runs the git of the main checkout's
 * root, of the claims and of the backup's refs and snapshots, and `opts.gitInput` the backup's git that reads stdin
 * (each callee's own default when absent), for a test.
 */
export function runnerStatus(root: Checkout, env: NodeJS.ProcessEnv = process.env, ppid = process.ppid, opts: { backlog?: Backlog; backupBehind?: (root: string) => BackupLag | null; claims?: ClaimReadOptions; git?: GitRun; gitInput?: GitInputRun } = {}): RunnerStatus {
  const { running, pid, host } = isRunning(root, env, ppid);
  const checked = readLockChecked(root);
  const lock = running && checked.ok ? checked.lock : null;
  const backlog = opts.backlog ?? loadBacklog(root, new Date());
  const reads = storeReads(root);
  const stateOf = reads.stateOf;
  const parkFor = (id: string, epic: string | null): ParkView | null => parkViewOf(reads.blockersOf(id, epic));
  const sinceOf = stageSince(root);
  const read = storedSettings(root, { readOnly: true });
  const phaseCap = phaseCapOf(read);
  const progressOf = (id: string): DoneProgress | null => handoffProgress(runCheckout(worktreePath(id, root)), id);
  // Every card's story, in a slot or not, reads the same facts from its file and the store; `parts` sets what differs.
  const slotOf = (spec: Story | undefined, id: string, parts: Pick<RunnerSlot, "step" | "stop" | "held" | "park" | "since" | "wait">): RunnerSlot => {
    const state = stateOf(id);
    const place = reads.placeUnder(id);
    return {
      id,
      epic: spec?.epic ?? null,
      status: spec?.status ?? null,
      phase: state.phase || null,
      size: spec?.size ?? null,
      cap: phaseCap,
      done: progressOf(id),
      rest: !!state.rest,
      reload: spec?.reload === true,
      global: spec?.global === true,
      areas: spec ? (declaredAreas(backlog, spec) ?? []) : [],
      skipRetro: spec?.skipRetro === true,
      paused: spec?.paused !== undefined,
      pauseNow: spec?.paused?.now === true,
      endedNow: place === "cut-off" || place === "gate-owed",
      ...parts,
    };
  };
  const specOf = (id: string): Story | undefined => backlog.stories.find((s) => s.id === id);
  const stories: RunnerSlot[] = (lock?.stories ?? []).map((id) => {
    const spec = specOf(id);
    const state = stateOf(id);
    const held = state.held ? { by: state.held.by, paths: [...state.held.paths] } : null;
    return slotOf(spec, id, { step: lock?.steps?.[id] ?? null, stop: stopOf(state), held, park: parkFor(id, spec?.epic ?? null), since: sinceOf(id, lock?.stepAt?.[id]), wait: lock?.waits?.[id] ?? null });
  });
  const inSlot = new Set(lock?.stories ?? []);
  const stops: RunnerStatus["stops"] = [];
  const parked: RunnerStatus["parked"] = [];
  for (const s of backlog.stories) {
    if (!open(s.status)) continue;
    const shown = shownStop(backlog, s, stateOf(s.id));
    const stop = shown ? stopOf({ stop: shown }) : null;
    if (stop) stops.push({ id: s.id, ...stop });
    const park = parkFor(s.id, s.epic ?? null);
    if (park?.on === "story") parked.push({ id: s.id, ...park });
  }
  for (const { file, park } of reads.epicParks()) parked.push({ id: file, on: "epic", park });
  const parallel = read?.parallel ?? 1;
  const skipRetro = !!read?.skipRetro;
  // A story in the cloud or claimed by a session build carries its file's and the store's facts too, so its card shows the badges a
  // slot's does. Its stop and hold are its record's or its claim's, which its card reads instead.
  const storyOf = (id: string): RunnerSlot | null => {
    const spec = specOf(id);
    return spec ? slotOf(spec, id, { step: null, stop: null, held: null, park: parkFor(id, spec.epic ?? null), since: sinceOf(id), wait: null }) : null;
  };
  const launched = new Set(lock?.cloudLaunched ?? []);
  const cloud = cloudViews(root).map((view) => ({ ...view, story: storyOf(view.id), byRunner: launched.has(view.id) }));
  const sessionBuilds = claimViews(root, opts.git ? { git: opts.git, ...opts.claims } : opts.claims).map((view) => ({ ...view, story: storyOf(view.id) }));
  // A story in the cloud or claimed by a session build is taken elsewhere, so it is not idle.
  const taken = new Set([...inSlot, ...cloud.map((c) => c.id), ...sessionBuilds.map((c) => c.id)]);
  const idle: RunnerSlot[] = idleStories(backlog, reads, taken).map((spec) => {
    // A `finishing` story goes on at the first end step its `spent` does not record; a `running` one at its phase.
    const step = spec.status === "finishing" ? nextEndStep(spec.kind === REFILL_KIND, stateOf(spec.id).spent ?? [], skipRetro) : null;
    return slotOf(spec, spec.id, { step, stop: null, held: null, park: null, since: sinceOf(spec.id), wait: null });
  });
  const load = loadOf(root, parallel, opts.claims?.now ?? new Date(), env, opts.git);
  const main = mainCheckoutRoot(root, opts.git) ?? root;
  return {
    running,
    pid: running ? pid : null,
    ...(host ? { host } : {}),
    started: lock?.started ?? null,
    stories,
    idle,
    settings: read,
    reload: pendingReload(root),
    lockError: checked.ok ? null : checked.why,
    merged: lock?.merged ?? [],
    parallel,
    workers: workersLine(parallel, cap(env)),
    stops,
    parked,
    canResume: stops.length > 0,
    cloud,
    cloudCount: cloudCounted(backlog).length,
    cloudCap: read?.cloudCap ?? 0,
    cloudStop: lock?.cloudStop?.why ?? null,
    sessionBuilds,
    load,
    otherRunners: otherRunners(main, { env }),
    usage: latestUsage(main, opts.claims?.now ?? new Date()),
    staleCode: lock?.stale ? { by: lock.stale.by, files: [...lock.stale.files], line: staleLine(lock.stale.by, lock.stale.files, read?.autoReload === true) } : null,
    stopAfterFired: lock?.stopAfter ?? null,
    slotHold: running ? (lock?.hold ?? null) : null,
    idleReason: running ? (lock?.idle ?? null) : null,
    backupBehind: reportedLag(opts.backupBehind ? opts.backupBehind(root) : backupBehind(root, opts.git ? { run: opts.git, input: opts.gitInput ?? gitInput } : undefined), opts.claims?.now ?? new Date()),
    reloadCommand: readReloadCommand(root),
    waitingCommands: waitingCommands(main),
  };
}

/**
 * What the runner under `root` is at, for the machine's other runners (`announceRunner`): each story in its slots with its
 * stage word (`slotStage`, without its size and the phase cap), and with none why it idles or holds its slots free. Read
 * from the lock and those stories' records alone, since the runner asks at each write of its file.
 */
export function runnerFacts(root: string): RunnerFacts {
  const lock = readLock(root);
  const store = storeFor(root);
  const stories = (lock?.stories ?? []).map((id) => {
    const record = store.story(storyId(id));
    // A story the lock names before the store has its record is one the runner is taking up.
    const { status, state } = saveParts({ id, spec: NO_SPEC, life: record?.life ?? { status: "todo" } });
    const facts = { status, step: lock?.steps?.[id] ?? null, phase: state.phase || null, rest: !!state.rest, stop: stopOf(state), park: (record && parkOf(record.life)) ?? null, held: state.held ?? null };
    return { id, stage: slotStage({ ...facts, paused: record?.paused !== undefined, pauseNow: record?.paused?.now === true }, false, true).word };
  });
  return { stories, idle: lock?.idle ?? lock?.hold ?? null };
}

/**
 * The stories the runner set down between steps with no stop recorded (`RunnerStatus.idle`), in the backlog's order:
 * each `running` or `finishing` one in none of `taken` (the lock's slots, the cloud's stories, the session builds'
 * claims), with no stop shown, since a stopped story waits for `--resume`, and no park on it or on its epic, which
 * keeps it from going on until it is lifted; one whose park is lifted goes on at its phase like any idle story.
 */
export function idleStories(backlog: Backlog, reads: StoreReads, taken: ReadonlySet<string>): Story[] {
  return backlog.stories.filter(
    (s) => underWay(s.status) && !taken.has(s.id) && !shownStop(backlog, s, reads.stateOf(s.id)) && parkViewOf(reads.blockersOf(s.id, s.epic ?? null)) === null,
  );
}

/**
 * The ids of `idleStories` while the runner of `backlog.root` runs, its lock's slots, the cloud's stories and the
 * session builds' claims taken: the stories under way that hold no slot now, which the runner carries on before it
 * starts any new story (`pickStory`). None while it does not run, since its next launch carries every story under way
 * on, so the `next` views count each as in a slot (`underWayNow`).
 */
export function runnerIdleIds(backlog: Backlog, reads: StoreReads, env: NodeJS.ProcessEnv = process.env, ppid = process.ppid): string[] {
  if (!isRunning(backlog.root, env, ppid).running) return [];
  const checked = readLockChecked(backlog.root);
  // fallback: a lock that does not read shows as not running, as in `runnerStatus`.
  if (!checked.ok || !checked.lock) return [];
  const taken = new Set([...checked.lock.stories, ...cloudIds(backlog), ...claimIds(backlog)]);
  return idleStories(backlog, reads, taken).map((s) => s.id);
}

/** Whether a story with `status` is open, so its stop shows: every status but `done`. */
function open(status: StoryStatus): boolean {
  switch (status) {
    case "todo":
    case "planned":
    case "running":
    case "finishing":
      return true;
    case "done":
      return false;
    default:
      return assertNever(status, "story status");
  }
}

/** Whether a story with `status` is under way, so it shows as idle when no slot holds it: `running` and `finishing`. */
function underWay(status: StoryStatus): boolean {
  switch (status) {
    case "running":
    case "finishing":
      return true;
    case "todo":
    case "planned":
    case "done":
      return false;
    default:
      return assertNever(status, "story status");
  }
}

/** The unit cap for the workers line; a bad `MAX_WORKERS` shows as its default 4 rather than failing the status. */
function cap(env: NodeJS.ProcessEnv): number {
  try {
    return unitCap(env);
  } catch { // fallback: user input: a bad MAX_WORKERS shows as the default here, and the runner and `unit-cap` report it
    return unitCap({}, {});
  }
}

/**
 * The runner's line in `--status`: whether it runs, its pid and start, `, at <id> (<stage>)` for each slot's story
 * (`storyStage`: `P2`, `retro`, `stopped at P2`; with `, parked (<by>)` on a parked one, `, held for <by>: <paths>`
 * on a held one and `, waiting for the driver session` on one that waits in its slot), `, idle with no slot: <id>
 * (<stage>)` for the idle stories (`goes on at retro`), `, parked: <id> (<by>)` for the parked stories and epics
 * (`RunnerStatus.parked`), the stories merged in this run, and, when `parallel` is above 1, the workers
 * line. No line shows the file's status beside the stage. Each stop of the machine or the runner with a story under way
 * (`RunnerLoad.machineStops`) follows on a line of its own (`stopLine`). While the runner idles, `idle: <reason>` follows on its own
 * line (`idle: parallel 0 starts no story`); the blocks of the stories it cannot start are in the backlog's lines
 * (`statusLines`). When the lock is not usable, `runner lock: unusable: <why>`
 * follows on its own line. One line per `stopNotes` follows (`stop at <time>`,
 * `stopping at <time>` once it has passed with the runner running, `stop after <id> (waiting)`, `stopping after <id>`), with
 * `now` the clock. The stale-code note follows on its own line when the lock has one (`runner code changed since launch …`), then
 * the backup's line when `origin` lacks events of the backlog's store past the limits (`backlog backup: origin lacks 52 events, the oldest from <time>`), then
 * the machine load (`load at HH:MM: …`, ending with the signals when overloaded), the advice on `parallel`
 * (`parallel: raise: …`) and the samples with no story under way (`no story under way: …`), then the memory guard's
 * stops of the last 24 hours (from the mark, `since HH:MM`, when one is set) when it made any (`memory guard: 2 stops (floor 2) in the last 24 h, the last at HH:MM`),
 * then a line for each other runner on the machine (`other runner: acme (/home/u/acme), running since <time>: at login-form (P2)`),
 * then, while `cloudCap` is above 0 or the cloud holds a story the runner launched or its cloud launches stopped,
 * the cloud's head as the runner UI shows it (`cloudHead`): its count against `cloudCap` (`cloud: 2 stories of cloudCap 3`) and the stop's reason
 * while it stands, then, when stories are in the cloud,
 * one line for each (`cloudLines`, ending `, launched by the runner` on one the runner launched), then, when session builds have claimed stories, the Session block, one line for
 * each claim (`claimLines`).
 */
export function runnerLine(status: RunnerStatus, now: Date = new Date()): string {
  const stops = status.settings
    ? stopNotes(status.settings, { running: status.running, underWay: status.stories.map((s) => s.id), fired: status.stopAfterFired, now, stamp: (iso) => logStamp(new Date(iso)) }).map((l) => `\n${l}`).join("")
    : "";
  const idle = status.idleReason ? `\nidle: ${status.idleReason}` : "";
  const lockError = status.lockError ? `\nrunner lock: unusable: ${status.lockError}` : "";
  const stale = status.staleCode ? `\n${status.staleCode.line}` : "";
  const backup = backupBehindText(status.backupBehind);
  const guard = status.load?.guard ? `\nmemory guard: ${stopsText(status.load.guard)} ${guardWindow(status.load.advice.since, clock)}, the last at ${clock(status.load.guard.last)}` : "";
  const stopped = (status.load?.machineStops ?? []).map((stop) => `\n${stopLine(stop, now)}`).join("");
  const load = status.load ? `\nload at ${clock(status.load.at)}: ${status.load.line}\nparallel: ${status.load.advice.line}\n${status.load.advice.idleLine}${guard}` : "";
  const others = status.otherRunners.map((r) => `\nother runner: ${machineRunnerText(r, r.started === null ? null : logStamp(new Date(r.started)))}`).join("");
  const head = cloudHead(status);
  const headLines = head ? [head.count, ...(head.stop ? [head.stop] : [])] : [];
  const cloud = [...headLines, ...(status.cloud.length ? cloudLines(status.cloud) : [])].map((l) => `\n${l}`).join("");
  const builds = status.sessionBuilds.length ? claimLines(status.sessionBuilds, now).map((l) => `\n${l}`).join("") : "";
  const command = status.reloadCommand ? `\ncommand at next reload: ${status.reloadCommand.command}` : "";
  const waiting = status.waitingCommands.map((c) => `\n${waitingLine(c)}`).join("");
  return `${lockLine(status)}${stopped}${idle}${lockError}${stops}${stale}${backup ? `\n${backup}` : ""}${load}${others}${command}${waiting}${cloud}${builds}`;
}

/**
 * A machine's or runner's stop as the runner's log and `--status` say it: `the machine or the runner stopped for 1h 59m
 * from 2026-12-23 05:25 ET, with a, b under way`, or `has been stopped for …, since …` while it is open at `now`.
 */
export function stopLine(stop: StopView, now: Date): string {
  const end = stop.to === null ? now : new Date(stop.to);
  return stopText(stop, logStamp(new Date(stop.from)), duration(end.getTime() - Date.parse(stop.from)));
}

/** `lag` when it is past the backup's limits at `now`, else null. */
const reportedLag = (lag: BackupLag | null, now: Date): BackupLag | null => (lag !== null && lagReported(lag, now) ? lag : null);

/** The backup's line for the events `origin` lacks, or null with none to report: `backlog backup: origin lacks 52 events, the oldest from <time>`. */
function backupBehindText(lag: BackupLag | null): string | null {
  if (lag === null) return null;
  return `backlog backup: origin lacks ${lag.events} ${lag.events === 1 ? "event" : "events"}, the oldest from ${logStamp(new Date(lag.oldest))}`;
}

/** An ISO time's `HH:MM` in the machine's local time zone, as the log stamp gives it. */
function clock(iso: string): string {
  return logStamp(new Date(iso)).split(" ")[1]!;
}

/**
 * A slot's stage word (`slotStage`): `idle` for an idle story, `running` whether the runner runs. Its park is left out,
 * since the line gives it after the stage (`slotPark`).
 */
function slotWord(s: RunnerSlot, idle: boolean, running: boolean): string {
  return slotStage({ ...s, park: null }, idle, running).word;
}

/** `, idle with no slot: <id> (<stage>), …` for the idle stories (`goes on at retro`), or empty with none. */
function idleText(status: RunnerStatus): string {
  if (status.idle.length === 0) return "";
  return `, idle with no slot: ${status.idle.map((s) => `${s.id} (${slotWord(s, true, status.running)})`).join(", ")}`;
}

/** `, parked (<by>[, phase <p>])` for a slot's park, with ` on its epic` for its epic's; empty with none. */
function slotPark(s: RunnerSlot): string {
  return s.park ? `, ${parkHead(s.park.park)}${s.park.on === "epic" ? " on its epic" : ""}` : "";
}

/**
 * `, parked: <id> (<by>[, phase <p>]), epic <file> (<by>), …` for the parked stories and epics, or empty with none.
 * Their decisions are in the backlog's lines (`statusLines`), which `--status` prints above this one.
 */
function parkedText(status: RunnerStatus): string {
  if (status.parked.length === 0) return "";
  return `, parked: ${status.parked.map((p) => `${p.on === "epic" ? "epic " : ""}${p.id} (${parkWhy(p.park)})`).join(", ")}`;
}

function lockLine(status: RunnerStatus): string {
  const workers = status.parallel > 1 ? `; ${status.workers}` : "";
  if (!status.running) return `not running${idleText(status)}${parkedText(status)}${workers}`;
  const since = status.started ? ` since ${logStamp(new Date(status.started))}` : "";
  const at = status.stories.map((s) => `, at ${s.id} (${slotWord(s, false, true)})${slotPark(s)}${s.held ? `, held for ${s.held.by}: ${s.held.paths.join(", ")}` : ""}${s.wait ? `, waiting ${s.wait}` : ""}`).join("");
  const host = status.host ? ` on host ${status.host} (not checked from here)` : "";
  return `running, pid ${status.pid}${host}${since}${at}${idleText(status)}${parkedText(status)}, ${status.merged.length} ${status.merged.length === 1 ? "story" : "stories"} merged in this run${workers}`;
}

// ── Logs ──

/**
 * A log the UI may show, one of four kinds: the runner's own (`runner`), a merge's optimize log in the main
 * checkout (`optimize/<id>`), a cloud story's watcher log (`cloud/<id>`), and a phase owner's log in an existing
 * run worktree (`phase/<id>/<phase>`).
 * `mtime` is an ISO time; `path` is the file, which the server never sends.
 */
export type LogEntry = { name: string; kind: "runner" | "optimize" | "cloud" | "phase"; label: string; size: number; mtime: string; path: string };

function entry(path: string, name: string, kind: LogEntry["kind"], label: string): LogEntry {
  const stat = statSync(path);
  return { name, kind, label, size: stat.size, mtime: stat.mtime.toISOString(), path };
}

function files(dir: string): string[] {
  return existsSync(dir) ? readdirSync(dir, { withFileTypes: true }).filter((d) => d.isFile()).map((d) => d.name).sort() : [];
}

/** The logs under `root`: the runner's own first when there is one, then the others, newest first. */
export function listLogs(root: string): LogEntry[] {
  const out: LogEntry[] = [];
  const runner = runnerLogPath(root);
  for (const file of files(dirname(runner))) {
    const m = file.match(/^optimize-(.+)\.log$/);
    // A story `optimize-x`'s watcher log `optimize-x-cloud.log` sits here too: it is listed once, as `cloud/optimize-x`.
    if (m && !file.endsWith("-cloud.log")) out.push(entry(join(dirname(runner), file), `optimize/${m[1]}`, "optimize", `optimize ${m[1]}`));
  }
  for (const file of files(dirname(cloudLogPath(root, "_")))) {
    const m = file.match(/^(.+)-cloud\.log$/);
    if (m) out.push(entry(cloudLogPath(root, m[1]!), `cloud/${m[1]}`, "cloud", `cloud ${m[1]}`));
  }
  const worktrees = dirname(worktreePath("_", root));
  const ids = existsSync(worktrees) ? readdirSync(worktrees, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name).sort() : [];
  for (const id of ids) {
    const logs = join(worktreePath(id, root), "tmp", "logs");
    const prefix = `conduct-${id}-phase-`;
    for (const file of files(logs)) {
      if (!file.startsWith(prefix) || !file.endsWith(".log") || file.length <= prefix.length + 4) continue;
      const phase = file.slice(prefix.length, -4);
      out.push(entry(join(logs, file), `phase/${id}/${phase}`, "phase", `${id} phase ${phase}`));
    }
  }
  out.sort((a, b) => b.mtime.localeCompare(a.mtime) || a.name.localeCompare(b.name));
  if (existsSync(runner)) out.unshift(entry(runner, "runner", "runner", "runner"));
  return out;
}

/**
 * The log named `name` (a name `listLogs` gives; null for any other) from byte `from` to its end, at most `max`
 * bytes: when there are more, the last `max`, with `from` moved to match. A `from` past the end (the log was
 * rewritten) starts again at 0. `size` is the log's size.
 */
export function readLog(root: string, name: string, from: number, max = 262144): { text: string; from: number; size: number } | null {
  const log = listLogs(root).find((e) => e.name === name);
  if (!log) return null;
  const size = statSync(log.path).size;
  let start = Number.isFinite(from) && from >= 0 && from <= size ? Math.floor(from) : 0;
  if (size - start > max) start = size - max;
  const buffer = Buffer.alloc(size - start);
  const fd = openSync(log.path, "r");
  try {
    let read = 0;
    while (read < buffer.length) {
      const n = readSync(fd, buffer, read, buffer.length - read, start + read);
      if (n === 0) break;
      read += n;
    }
    return { text: buffer.subarray(0, read).toString("utf8"), from: start, size };
  } finally {
    closeSync(fd);
  }
}
