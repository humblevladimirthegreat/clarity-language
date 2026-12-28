// The runner's lock (tmp/state/queues/runner.lock), its log paths, and the checks `npm run run-queue` makes before it
// launches, stops or reloads the runner, each returning the runner's message instead of printing it.
import { randomUUID } from "node:crypto";
import { existsSync, linkSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { z } from "zod";
import { REPO_ROOT } from "./repo-paths.ts";
import { tmpRel } from "./tmp-paths.ts";
import type { Who } from "./backlog-record.ts";
import { CloneStoreError } from "./backlog-store-clone.ts";
import { type Holder, holderOf, holderState, type Machine, realMachine, stillHeld } from "./live-process.mjs";
import { launchSettings, limitsLine, type LaunchFlags, type StopWhen } from "./run-queue-settings.ts";
import { MANUAL_RELOAD } from "./runner-settings-commands.ts";
import { inProjectForm } from "./runner-commands.ts";
import { sendSettings, settingsWriter, storedSettings } from "./runner-settings-store.ts";
import { RUN_STEPS, type RunStep } from "./story-stage.ts";

/**
 * What the lock holds: the runner child's pid on line 1, then one `key value` line each: `pid-start <ticks>`, `boot <id>`
 * and `host <name>`, the rest of its holder (`holderLines`), each left out where it cannot be read; `started <ISO time>`, the
 * run's start; `merged <id> <id> …`, the stories merged in this run, in order; `story <id> [<id>]`, the stories
 * under way, one per slot, while the runner works on any; `step <id> <step> [<ISO time>]`, the step a story under way
 * is in (`RunStep`: an in-phase step or an end step) and when it entered that step (`stepAt`; a line with no time leaves it out), one line per
 * such story; `phase-at <id> <ISO time>`, when story `id`'s current phase began (`phaseAt`; a rest phase keeps its
 * phase's), one line per such story; `merge-wait <id> <ISO time>`, since when story `id` has waited for the merge lock
 * (`mergeWait`), one line per waiting story; `stale <id> <file> <file> …`, the stale-code note: the first merge that changed the runner's code with no reload, and the runner
 * files changed since launch, sorted; `stop-after <id>`, the fired mark (`queues.md#stop-keys`): the
 * settings' `stopAfter` story, once the runner has seen it under way, so no new story starts; `hold <reason>`, why a
 * free slot beside the stories under way starts no story; `idle <reason>`, why the runner idles with no story in its
 * slots (`parallel 0 starts no story`, `no ready story`); `wait <id> <reason>`, why story `id` waits in its slot before
 * an agent launch, in the words after *waiting* (`DRIVER_WAIT`), one line per such story; `cloud-launched <id> <id> …`,
 * the stories this run's runner launched into the cloud (`cloudLaunched`), in the order of their first launch;
 * `cloud-stop <seq> <why>`, why the runner's cloud launches stopped (`cloudStop`) and the `seq` of the last settings
 * event that set `cloudCap` when they did (`cloudCapSetSeq`), so a later one starts them again. `started` is null
 * and `merged` and `stories` empty in a lock that has no such line; `steps`, `phaseAt`, `mergeWait`, `stale`, `stopAfter`, `hold`, `idle`, `waits`, `cloudLaunched` and `cloudStop` are left
 * out when there is no `step`, `phase-at`, `merge-wait`, `stale`, `stop-after`, `hold`, `idle`, `wait`, `cloud-launched` or `cloud-stop` line, and a reader takes a missing `stopAfter` as null. Its
 * `pid`, `start`, `boot` and `host` are a `Holder` (live-process.mjs). The file stays
 * text; the object built from its lines goes through `runnerLockSchema`.
 */
export type RunnerLock = z.infer<typeof runnerLockSchema>;

/**
 * The steps a story goes through once its phases are done, each its own stage in `--status` and the runner UI: a
 * refill's audit, the retro, the optimize, then the rebase and merge into main (`run-queue-phases.ts`). The story file
 * says `finishing` through all of them. Their home is `story-stage.ts`; the lock re-exports them for its importers.
 */
export { END_STEPS, type EndStep } from "./story-stage.ts";

/** The schema of the object built from the runner lock's lines (`RunnerLock`); its pid is 0 when it names none. */
const runnerLockSchema = z.object({
  pid: z.number().int().nonnegative(),
  start: z.number().int().nonnegative().optional(),
  boot: z.string().min(1).optional(),
  host: z.string().min(1).optional(),
  started: z.string().nullable(),
  merged: z.array(z.string()),
  stories: z.array(z.string()),
  steps: z.record(z.string(), z.enum(RUN_STEPS)).optional(),
  stepAt: z.record(z.string(), z.iso.datetime()).optional(),
  phaseAt: z.record(z.string(), z.iso.datetime()).optional(),
  mergeWait: z.record(z.string(), z.iso.datetime()).optional(),
  stale: z.object({ by: z.string(), files: z.array(z.string()) }).optional(),
  stopAfter: z.string().nullable().optional(),
  hold: z.string().optional(),
  idle: z.string().optional(),
  waits: z.record(z.string(), z.string()).optional(),
  cloudLaunched: z.array(z.string().min(1)).optional(),
  cloudStop: z.object({ seq: z.number().int().nonnegative(), why: z.string().min(1) }).optional(),
});

/** The words of a `wait` line for a story that waits in its slot for the driver session before an agent launch. */
export const DRIVER_WAIT = "for the driver session";

/** The runner's lock: its pid, then its `started`, `merged` and `story` lines (`RunnerLock`). */
export function lockPath(root = REPO_ROOT): string {
  return join(root, tmpRel("state", "queues", "runner.lock"));
}

/** Set in the environment of a child a reload started: the lock is its launcher's, and the settings' stop stands. */
export const QUEUE_RELOAD_ENV = "RUN_QUEUE_RELOADED";
/**
 * Set in the runner child's environment, so it runs the loop instead of starting another child; a launch from the UI
 * is a fresh launcher, so it is not passed on (runner-launch.ts).
 */
export const QUEUE_CHILD_ENV = "RUN_QUEUE_CHILD";

/** The runner's log, which a run's output goes to: tmp/logs/queue/runner.log. */
export function runnerLogPath(root = REPO_ROOT): string {
  return join(root, tmpRel("logs", "queue", "runner.log"));
}

/** The log of a merge's optimize for story `id`: tmp/logs/queue/optimize-<id>.log. */
export function optimizeLogPath(id: string, root = REPO_ROOT): string {
  return join(root, tmpRel("logs", "queue", `optimize-${id}.log`));
}

/** Why `file` failed its schema: the file, then each of zod's issues with its path (`(top)` for the whole value). */
export function unusable(file: string, error: z.ZodError): string {
  const issues = error.issues.map((i) => `${i.path.map(String).join(".") || "(top)"}: ${i.message}`);
  return `${file} is not usable: ${issues.join("; ")}`;
}

/**
 * The lines that name `holder` in a lock or pid file below its first line, the pid: `pid-start <ticks>`, `boot <id>` and
 * `host <name>`, one for each part it has, newlines included.
 */
export function holderLines({ start, boot, host }: Omit<Holder, "pid">): string {
  return (start === undefined ? "" : `pid-start ${start}\n`) + (boot === undefined ? "" : `boot ${boot}\n`) + (host === undefined ? "" : `host ${host}\n`);
}

/**
 * The holder that `text`, a lock or pid file, names: the pid on its first line, and its `holderLines`, wherever they
 * stand. A file an older version left has fewer of them. One whose first line is no pid names nobody: its pid is 0,
 * which is dead.
 */
export function holderIn(text: string): Holder {
  const pid = (text.split("\n", 1)[0] ?? "").trim();
  if (!/^[1-9]\d*$/.test(pid)) return { pid: 0 };
  const line = (key: string): string | undefined => new RegExp(`^${key} (\\S+)$`, "m").exec(text)?.[1];
  const [start, boot, host] = [line("pid-start"), line("boot"), line("host")];
  return { pid: Number(pid), ...(start !== undefined && /^\d+$/.test(start) ? { start: Number(start) } : {}), ...(boot === undefined ? {} : { boot }), ...(host === undefined ? {} : { host }) };
}

/** The text of `file`, or null when there is none. */
export function textIfThere(file: string): string | null {
  try {
    return readFileSync(file, "utf8");
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code !== "ENOENT") throw e;
    return null;
  }
}

/** Writes `text` whole to a temp file beside `file`, then gives it `file`'s name with `place`, so no reader sees `file` without its text. */
function placeWhole(file: string, text: string, place: (from: string, to: string) => void): void {
  const temp = `${file}.${randomUUID()}.tmp`;
  try {
    writeFileSync(temp, text, { flag: "wx" });
    place(temp, file);
  } finally {
    rmSync(temp, { force: true });
  }
}

/**
 * What a try at a lock file came to: taken, with the pid of the dead holder it was taken over from (`tookOver`: null when
 * it was free, 0 when it named none); or kept by `holder`, with the `file` that names it, whose text is `text`.
 */
export type LockTry = { taken: true; tookOver: number | null } | { taken: false; holder: Holder; file: string; text: string };

/**
 * Tries once, without waiting, to take the lock `file` with `text`, which names its holder as `read` reads it
 * (`holderIn`). The text is linked to the lock's name in one step, which fails while the file is there, so a lock is
 * never seen without its holder. A dead holder's lock (`stillHeld`) is taken over: replaced in one step, by the one that
 * holds its takeover guard, `<file>.takeover`, and has found it dead again under it. The guard is a lock file of the
 * same kind, with the same text, so a crashed taker's is taken over in the same way, under a guard of its own. A live
 * holder removes only its own lock, so nobody ever removes or replaces the lock that another has just taken. While
 * another holds the guard, that one is the holder. `onTakeover` is called with the dead holder's pid just before the
 * lock is replaced.
 */
export function tryLockFile(file: string, text: string, opts: { machine?: Machine | undefined; read?: (text: string) => Holder; onTakeover?: (dead: number) => void } = {}): LockTry {
  const { machine = realMachine, read = holderIn, onTakeover } = opts;
  mkdirSync(dirname(file), { recursive: true });
  for (;;) {
    const there = textIfThere(file);
    if (there === null) {
      try {
        placeWhole(file, text, linkSync);
        return { taken: true, tookOver: null };
      } catch (e) {
        if ((e as NodeJS.ErrnoException).code !== "EEXIST") throw e;
        continue;
      }
    }
    const holder = read(there);
    if (stillHeld(holder, machine)) return { taken: false, holder, file, text: there };
    const guard = `${file}.takeover`;
    const guarded = tryLockFile(guard, text, { machine, read });
    if (!guarded.taken) return guarded;
    try {
      const now = textIfThere(file);
      if (now === null) continue;
      const dead = read(now);
      if (stillHeld(dead, machine)) continue;
      onTakeover?.(dead.pid);
      placeWhole(file, text, renameSync);
      return { taken: true, tookOver: dead.pid };
    } finally {
      rmSync(guard, { force: true });
    }
  }
}

/**
 * The merge lock (`cloud-runs.md#the-merge-lock`): held for the length of a merge, by the
 * runner and by a watcher alike, so one merge runs at a time. It holds the holder's pid on line 1, then `since <ISO time>`,
 * then the rest of the holder (`holderLines`). A lock whose `host` names another machine counts as held whatever its
 * pid, since its pid cannot be checked from here: the user removes it on that machine's side if no process there holds it.
 */
export function mergeLockPath(root = REPO_ROOT): string {
  return join(root, tmpRel("state", "queues", "merge.lock"));
}

/** How long `withMergeLock` waits between looks at a held lock, in ms, when the caller passes no `pollMs`; tests lower it. */
export const mergeLockPoll = { ms: 2000 };

/** Wakes the waits of this process on the merge lock, so a slot waiting on another slot's merge goes on at once. */
const mergeLockWakers = new Set<() => void>();

/** Waits `ms`, or less when this process releases the merge lock meanwhile. */
function mergeLockWait(ms: number): Promise<void> {
  return new Promise((resolve) => {
    const wake = (): void => {
      clearTimeout(timer);
      mergeLockWakers.delete(wake);
      resolve();
    };
    const timer = setTimeout(wake, ms);
    mergeLockWakers.add(wake);
  });
}

/**
 * Runs `fn` holding the merge lock under `root` (`mergeLockPath`), for holder `pid` (default this process's). While
 * another holds the lock, it logs that once and waits, polling every `pollMs`: the slots of one process share a
 * pid, so each other slot waits too, and is woken as soon as the holder releases it. A dead holder's lock is logged
 * and taken over (`tryLockFile`), by one of the waiters alone; `onTakeover`, a test hook, runs just before. The lock
 * is removed after `fn` only while it still names `pid`. `fn` is given how long the call waited before it took the
 * lock, in whole ms rounded up by the monotonic clock: from the call to the take when it waited at least once (so at
 * least 1), else 0. `onWait` is called once, with the time,
 * when the call first waits on a holder.
 */
export async function withMergeLock<T>(root: string, fn: (waitedMs: number) => Promise<T>, opts: { log(line: string): void; pid?: number; pollMs?: number; onTakeover?: () => void; onWait?(since: Date): void; machine?: Machine }): Promise<T> {
  const file = mergeLockPath(root);
  const pid = opts.pid ?? process.pid;
  const { machine = realMachine } = opts;
  // The wait is timed by the monotonic clock: a synced wall clock steps back and forth by hundreds of ms (WSL2 under
  // load), so a wait timed by it can come out at or below 0 and go unrecorded, or seconds too long.
  const called = performance.now();
  const onTakeover = (dead: number): void => {
    opts.onTakeover?.();
    opts.log(`run-queue: merge lock ${relative(root, file)} names pid ${dead || "none"}, which is not alive; taking it over`);
  };
  let waited = false;
  for (;;) {
    const tried = tryLockFile(file, `${pid}\nsince ${new Date().toISOString()}\n${holderLines(holderOf(pid, machine))}`, { machine, onTakeover });
    if (tried.taken) break;
    if (!waited) {
      const { holder } = tried;
      opts.log(
        holderState(holder, machine) === "elsewhere"
          ? `run-queue: merge lock held by pid ${holder.pid} on host ${holder.host}, which this machine cannot check; waiting (remove ${relative(root, tried.file)} if no process there holds it)`
          : `run-queue: merge lock held by pid ${holder.pid}; waiting`,
      );
      opts.onWait?.(new Date());
    }
    waited = true;
    await mergeLockWait(opts.pollMs ?? mergeLockPoll.ms);
  }
  const waitedMs = waited ? Math.ceil(performance.now() - called) : 0;
  try {
    return await fn(waitedMs);
  } finally {
    if (holderIn(textIfThere(file) ?? "").pid === pid) rmSync(file, { force: true });
    for (const wake of [...mergeLockWakers]) wake();
  }
}

/**
 * The lock under `root`, read through its schema: the lock, null when there is none, or why it is not usable (its file
 * and zod's issue paths: a first line that is no pid). A `merged` line holding one number counts the plans merged
 * instead of naming them, and gives no ids; a `step` line naming no known step is passed over, and its time is kept only
 * when it is an ISO time; a `phase-at` or `merge-wait` line with no ISO time is passed over, and so is a `wait` line
 * with no reason after its id, and a `cloud-stop` line with no `seq` or no reason. A lock with no `stop-after` line leaves `stopAfter` out, so it reads as null through `?? null`.
 */
export function readLockChecked(root: string): { ok: true; lock: RunnerLock | null } | { ok: false; why: string } {
  const file = lockPath(root);
  if (!existsSync(file)) return { ok: true, lock: null };
  const [pidLine = "", ...rest] = readFileSync(file, "utf8").split("\n");
  const lock: Omit<RunnerLock, "steps"> & { steps?: Record<string, string> } = {
    pid: pidLine.trim() === "" ? 0 : Number(pidLine.trim()),
    started: null,
    merged: [],
    stories: [],
  };
  for (const line of rest) {
    const [key = "", ...values] = line.trim().split(/\s+/);
    if (key === "pid-start" && /^\d+$/.test(values[0] ?? "")) lock.start = Number(values[0]);
    else if (key === "boot" && values[0]) lock.boot = values[0];
    else if (key === "host" && values[0]) lock.host = values[0];
    else if (key === "started" && values[0]) lock.started = values[0];
    else if (key === "story" && values[0]) lock.stories = values;
    else if (key === "merged" && !(values.length === 1 && /^\d+$/.test(values[0]!))) lock.merged = values;
    else if (key === "step" && values[0] && (RUN_STEPS as readonly string[]).includes(values[1] ?? "")) {
      (lock.steps ??= {})[values[0]] = values[1]!;
      const at = values[2];
      if (at && z.iso.datetime().safeParse(at).success) (lock.stepAt ??= {})[values[0]] = at;
    } else if ((key === "phase-at" || key === "merge-wait") && values[0] && z.iso.datetime().safeParse(values[1] ?? "").success)
      (key === "phase-at" ? (lock.phaseAt ??= {}) : (lock.mergeWait ??= {}))[values[0]] = values[1]!;
    else if (key === "stale" && values[0]) lock.stale = { by: values[0], files: values.slice(1) };
    else if (key === "stop-after" && values[0]) lock.stopAfter = values[0];
    else if (key === "hold" && values.length) lock.hold = values.join(" ");
    else if (key === "idle" && values.length) lock.idle = values.join(" ");
    else if (key === "wait" && values.length > 1) (lock.waits ??= {})[values[0]!] = values.slice(1).join(" ");
    else if (key === "cloud-launched" && values[0]) lock.cloudLaunched = values;
    else if (key === "cloud-stop" && /^\d+$/.test(values[0] ?? "") && values.length > 1) lock.cloudStop = { seq: Number(values[0]), why: values.slice(1).join(" ") };
  }
  const parsed = runnerLockSchema.safeParse(lock);
  return parsed.success ? { ok: true, lock: parsed.data } : { ok: false, why: unusable(file, parsed.error) };
}

/** The lock under `root`; null when there is none or it is not usable (`readLockChecked` says why). */
export function readLock(root: string): RunnerLock | null {
  const read = readLockChecked(root);
  return read.ok ? read.lock : null;
}

/** The lock's text: the pid, then each line that has a value. */
export function lockText(lock: RunnerLock): string {
  const lines: string[] = [];
  if (lock.started) lines.push(`started ${lock.started}`);
  if (lock.merged.length) lines.push(`merged ${lock.merged.join(" ")}`);
  if (lock.stories.length) lines.push(`story ${lock.stories.join(" ")}`);
  for (const [id, step] of Object.entries(lock.steps ?? {})) lines.push(`step ${id} ${step}${lock.stepAt?.[id] ? ` ${lock.stepAt[id]}` : ""}`);
  for (const [id, at] of Object.entries(lock.phaseAt ?? {})) lines.push(`phase-at ${id} ${at}`);
  for (const [id, at] of Object.entries(lock.mergeWait ?? {})) lines.push(`merge-wait ${id} ${at}`);
  if (lock.stale) lines.push(`stale ${[lock.stale.by, ...lock.stale.files].join(" ")}`);
  if (lock.stopAfter) lines.push(`stop-after ${lock.stopAfter}`);
  if (lock.hold) lines.push(`hold ${lock.hold.replace(/\s+/g, " ")}`);
  if (lock.idle) lines.push(`idle ${lock.idle.replace(/\s+/g, " ")}`);
  for (const [id, why] of Object.entries(lock.waits ?? {})) lines.push(`wait ${id} ${why.replace(/\s+/g, " ")}`);
  if (lock.cloudLaunched?.length) lines.push(`cloud-launched ${lock.cloudLaunched.join(" ")}`);
  if (lock.cloudStop) lines.push(`cloud-stop ${lock.cloudStop.seq} ${lock.cloudStop.why.replace(/\s+/g, " ")}`);
  return `${lock.pid}\n${holderLines(lock)}${lines.map((line) => `${line}\n`).join("")}`;
}

/** Drops story `id`'s step and its time from `lock`, and the maps once empty. */
function clearStep(lock: RunnerLock, id: string): void {
  if (lock.steps) delete lock.steps[id];
  if (lock.stepAt) delete lock.stepAt[id];
  if (lock.steps && Object.keys(lock.steps).length === 0) delete lock.steps;
  if (lock.stepAt && Object.keys(lock.stepAt).length === 0) delete lock.stepAt;
}

/** Drops all story `id` has in `lock` as a story under way (its step, phase start, merge wait and wait in its slot), and the maps once empty. */
function clearStory(lock: RunnerLock, id: string): void {
  clearStep(lock, id);
  if (lock.phaseAt) delete lock.phaseAt[id];
  if (lock.mergeWait) delete lock.mergeWait[id];
  if (lock.phaseAt && Object.keys(lock.phaseAt).length === 0) delete lock.phaseAt;
  if (lock.mergeWait && Object.keys(lock.mergeWait).length === 0) delete lock.mergeWait;
  clearWait(lock, id);
}

/** Drops why story `id` waits in its slot from `lock`, and the map once empty. */
function clearWait(lock: RunnerLock, id: string): void {
  if (lock.waits) delete lock.waits[id];
  if (lock.waits && Object.keys(lock.waits).length === 0) delete lock.waits;
}

/** Writes the lock under `root`, through its schema: a lock a read would refuse throws, naming the issues. */
export function writeLock(root: string, lock: RunnerLock): void {
  const file = lockPath(root);
  const parsed = runnerLockSchema.safeParse(lock);
  if (!parsed.success) throw new Error(`refused to write ${unusable(file, parsed.error)}`);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, lockText(parsed.data));
}

/** The lock a runner child holds, and the hooks that rewrite it as the run goes. */
export type HeldLock = {
  lock: RunnerLock;
  /** Adds story `id` to the merged ids. */
  merged(id: string): void;
  /** Records the stories under way, one per slot; empty for none. A story no longer under way loses its step, phase start and merge wait. */
  stories(ids: string[]): void;
  /** Records the step story `id` is in (`RunStep`), and the time it entered a step it was not in already; null clears both. */
  step(id: string, step: RunStep | null): void;
  /**
   * Notes that merge `id` changed the runner's `files` with no reload (the lock's `stale` line): the first call names
   * the merge, and each call adds its files. A reload's child takes a fresh lock, which clears the note.
   */
  staleCode(id: string, files: string[]): void;
  /** Records now as the start of story `id`'s current phase (`phase-at`); with `keep`, an existing start stands (a rest phase goes on with its phase). */
  phaseStart(id: string, keep: boolean): void;
  /** Records since when story `id` waits for the merge lock (`merge-wait`); null clears it. */
  mergeWait(id: string, since: Date | null): void;
  /** Records the fired mark (the lock's `stop-after` line): the `stopAfter` story seen under way; null clears it. */
  stopAfter(id: string | null): void;
  /** Records why a free slot starts no story (the lock's `hold` line); null clears it. */
  hold(reason: string | null): void;
  /** Records why the runner idles with no story in its slots (the lock's `idle` line); null clears it. The same reason again writes nothing. */
  idle(reason: string | null): void;
  /**
   * Records why story `id` waits in its slot before an agent launch (the lock's `wait` line), in the words after
   * *waiting* (`DRIVER_WAIT`); null clears it, and so does the story leaving its slot (`stories`). The same reason again writes nothing.
   */
  wait(id: string, reason: string | null): void;
  /** Adds story `id` to the stories the runner launched into the cloud (the lock's `cloud-launched` line); a story already there writes nothing. */
  cloudLaunched(id: string): void;
  /**
   * Records why the runner's cloud launches stopped and the `cloudCapSetSeq` it read then (the lock's `cloud-stop`
   * line); null clears it. The same stop again writes nothing.
   */
  cloudStop(stop: { seq: number; why: string } | null): void;
  /** Leaves the lock to the launcher `ppid` on a reload, keeping the start, the merged ids, the fired mark, the cloud's launched stories and its stop. */
  handOver(ppid: number): void;
};

/** What a reload's child keeps of the lock its launcher holds besides the run's start and merged ids: the fired mark, the cloud-launched stories and the cloud stop. */
function carried(lock: RunnerLock): Pick<RunnerLock, "stopAfter" | "cloudLaunched" | "cloudStop"> {
  return {
    ...(lock.stopAfter ? { stopAfter: lock.stopAfter } : {}),
    ...(lock.cloudLaunched?.length ? { cloudLaunched: [...lock.cloudLaunched] } : {}),
    ...(lock.cloudStop ? { cloudStop: { ...lock.cloudStop } } : {}),
  };
}

/**
 * Takes the lock for the runner child `pid` and writes it. A child a reload started keeps the run's start, merged
 * ids, fired mark, cloud-launched stories and cloud stop from the lock its launcher holds (`carried`); any other child starts the run at `now` with none merged, no
 * mark, none launched into the cloud and no stop. Either starts with no stale-code note, so a reload clears it. The lock names its holder as
 * `holderOf` does: the child here, and the launcher on a hand-over.
 */
export function takeLock(root: string, reloaded: boolean, pid = process.pid, now = new Date(), machine: Machine = realMachine): HeldLock {
  const held = reloaded ? readLock(root) : null;
  const lock: RunnerLock = { ...holderOf(pid, machine), started: held?.started ?? now.toISOString(), merged: [...(held?.merged ?? [])], stories: [], ...(held ? carried(held) : {}) };
  writeLock(root, lock);
  return {
    lock,
    merged: (id) => {
      lock.merged.push(id);
      writeLock(root, lock);
    },
    stories: (ids) => {
      lock.stories = [...ids];
      const known = new Set([...Object.keys(lock.steps ?? {}), ...Object.keys(lock.phaseAt ?? {}), ...Object.keys(lock.mergeWait ?? {}), ...Object.keys(lock.waits ?? {})]);
      for (const id of known) if (!ids.includes(id)) clearStory(lock, id);
      writeLock(root, lock);
    },
    step: (id, step) => {
      if (step === null) clearStep(lock, id);
      else if (lock.steps?.[id] !== step) {
        (lock.steps ??= {})[id] = step;
        (lock.stepAt ??= {})[id] = new Date().toISOString();
      }
      writeLock(root, lock);
    },
    staleCode: (id, files) => {
      lock.stale ??= { by: id, files: [] };
      lock.stale.files = [...new Set([...lock.stale.files, ...files])].sort();
      writeLock(root, lock);
    },
    phaseStart: (id, keep) => {
      if (keep && lock.phaseAt?.[id]) return;
      (lock.phaseAt ??= {})[id] = new Date().toISOString();
      writeLock(root, lock);
    },
    mergeWait: (id, since) => {
      if (since === null) {
        if (!lock.mergeWait?.[id]) return;
        delete lock.mergeWait[id];
        if (Object.keys(lock.mergeWait).length === 0) delete lock.mergeWait;
      } else (lock.mergeWait ??= {})[id] = since.toISOString();
      writeLock(root, lock);
    },
    stopAfter: (id) => {
      if (id === null) delete lock.stopAfter;
      else lock.stopAfter = id;
      writeLock(root, lock);
    },
    hold: (reason) => {
      if (reason === null) delete lock.hold;
      else lock.hold = reason;
      writeLock(root, lock);
    },
    idle: (reason) => {
      if ((lock.idle ?? null) === reason) return;
      if (reason === null) delete lock.idle;
      else lock.idle = reason;
      writeLock(root, lock);
    },
    wait: (id, reason) => {
      if ((lock.waits?.[id] ?? null) === reason) return;
      if (reason === null) clearWait(lock, id);
      else (lock.waits ??= {})[id] = reason;
      writeLock(root, lock);
    },
    cloudLaunched: (id) => {
      if (lock.cloudLaunched?.includes(id)) return;
      (lock.cloudLaunched ??= []).push(id);
      writeLock(root, lock);
    },
    cloudStop: (stop) => {
      const next = stop === null ? null : { seq: stop.seq, why: stop.why.trim().replace(/\s+/g, " ") };
      if (next === null ? !lock.cloudStop : lock.cloudStop?.seq === next.seq && lock.cloudStop.why === next.why) return;
      if (next === null) delete lock.cloudStop;
      else lock.cloudStop = next;
      writeLock(root, lock);
    },
    handOver: (ppid) => writeLock(root, { ...holderOf(ppid, machine), started: lock.started, merged: lock.merged, stories: [], ...carried(lock) }),
  };
}

/**
 * Whether the runner is running, and the pid in its lock (0 when there is none). A child a reload started (`env`
 * has QUEUE_RELOAD_ENV) finds the lock still held by its launcher `ppid`, which waits on it: that is not running.
 * Otherwise it is running unless its holder is dead (`holderState`). A lock whose `host` names another machine reads as
 * running, with that `host`, since its pid cannot be checked from here: a devcontainer's runner seen from the WSL
 * install beside it, or the other way round.
 */
export function isRunning(root: string, env: NodeJS.ProcessEnv = process.env, ppid = process.ppid, machine: Machine = realMachine): { running: boolean; pid: number; host?: string } {
  const lock = readLock(root);
  if (lock === null || lock.pid === 0) return { running: false, pid: 0 };
  const { pid, host } = lock;
  if (env[QUEUE_RELOAD_ENV] === "1" && pid === ppid) return { running: false, pid };
  const state = holderState(lock, machine);
  return { running: state !== "dead", pid, ...(state === "elsewhere" && host !== undefined ? { host } : {}) };
}

/**
 * Why a launch with `flags` may not start, as the runner's message, or null when it may: the runner is already
 * running, a Claude Code session launched it (the store takes no setting from one), or there is no limit at all: no
 * flag gives one and the store holds no settings yet. A `stories` of 0 does not refuse: the launch takes it back
 * (`launchSettings`), and a reload's child keeps it and ends at its next step. The store at an older version than the
 * code is read from an upgraded copy (`storeFor`'s `readOnly`), since the runner upgrades it only once it has started.
 */
export function launchRefusal(root: string, flags: LaunchFlags, reloaded: boolean, env: NodeJS.ProcessEnv = process.env): string | null {
  const { running, pid, host } = isRunning(root);
  if (running) return `run-queue: the runner is already running, pid ${pid}${host ? ` on host ${host}` : ""}`;
  if (settingsWriter(env) === "agent") return "run-queue: a Claude Code session does not launch the runner or change its settings; the user launches it";
  let settings: ReturnType<typeof storedSettings>;
  try {
    settings = storedSettings(root, { readOnly: true });
  } catch (e) {
    if (!(e instanceof CloneStoreError)) throw e;
    // fallback: a clone with no store yet, say: its message names the command that settles it, and the launch is refused with it
    return inProjectForm(root, `run-queue: ${e.message}`);
  }
  if (!launchSettings(settings, flags, reloaded)) return "run-queue: set a limit: --stories N or --ceiling PERCENT (the store holds no runner settings to take them from; see npm run run-queue -- --help)";
  return null;
}

/**
 * Asks the running runner to stop `when`, with one settings command as `by` (`settings-stop`), and says so; `ok`
 * false when the store refuses it, as it refuses a Claude Code session's. With no settings in the store a stop is sent
 * as SIGTERM instead, and a clear has no stop to clear.
 */
export function askStop(root: string, when: StopWhen, by: Who = settingsWriter()): { ok: boolean; message: string } {
  const { running, pid, host } = isRunning(root);
  if (!running) return { ok: true, message: "run-queue: the runner is not running" };
  const clear = String(when) === "clear";
  if (by !== "agent" && storedSettings(root) === null) {
    if (clear) return { ok: true, message: `run-queue: the runner (pid ${pid}) has no settings in the store, so it has no stop to clear` };
    // Its pid names another machine's process, so no signal is sent from here.
    if (host) return { ok: false, message: `run-queue: the runner (pid ${pid}) runs on host ${host} and has no settings in the store; stop it from that machine` };
    // With no settings to write the stop to, a signal stops it instead.
    process.kill(pid, "SIGTERM");
    return { ok: true, message: `run-queue: the runner (pid ${pid}) has no settings in the store; sent SIGTERM, so it stops after its running step` };
  }
  // `after-story` lets each story under way merge: the lock lists one per slot.
  const underWay = readLock(root)?.stories.length ?? 0;
  const sent = sendSettings(root, { kind: "settings-stop", when, underWay }, by);
  if (!sent.ok) return { ok: false, message: `run-queue: ${sent.refusal}` };
  const asks = clear ? "clear its stop" : `stop ${when}`;
  return { ok: true, message: `run-queue: asked the runner (pid ${pid}) to ${asks}: ${limitsLine(sent.settings)}` };
}

/**
 * Asks the running runner to reload at its next phase or story, with one settings command as `by` and the reason
 * `manual`, or with `on` false takes the ask back; `ok` false when the store refuses it (no settings, or a Claude Code
 * session's).
 */
export function askReload(root: string, on = true, by: Who = settingsWriter()): { ok: boolean; message: string } {
  const { running, pid } = isRunning(root);
  if (!running) return { ok: true, message: "run-queue: the runner is not running" };
  const sent = sendSettings(root, on ? { kind: "settings-reload", on, reason: MANUAL_RELOAD } : { kind: "settings-reload", on }, by);
  if (!sent.ok) return { ok: false, message: `run-queue: ${sent.refusal}; the runner reloads only through its settings: stop the runner and start it again` };
  if (!on) return { ok: true, message: `run-queue: took back the runner's (pid ${pid}) reload` };
  return { ok: true, message: `run-queue: asked the runner (pid ${pid}) to reload at its next phase or story` };
}
