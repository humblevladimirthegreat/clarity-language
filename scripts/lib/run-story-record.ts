// The files that say a cloud story's local process is alive, under tmp/state/queues/cloud/: its watcher's pid file
// (<id>.watcher) and its landing lock (<id>.landing). What the story's cloud session is and where it stands lives in the
// story's record in the backlog store, not here. Also the path of the watcher's log under tmp/logs/.
import { existsSync, readdirSync, rmSync } from "node:fs";
import { join } from "node:path";
import { tmpRel } from "../../src/tmp-paths.ts";
import { type Holder, holderOf, holderState, type Machine, realMachine, stillHeld } from "./live-process.mjs";
import { holderIn, holderLines, textIfThere, tryLockFile } from "./runner-lock.ts";
import { writeAtomic } from "./write-atomic.ts";

/** The folder of the pid files and landing locks: tmp/state/queues/cloud. */
function cloudDir(root: string): string {
  return join(root, tmpRel("state", "queues", "cloud"));
}

/** The log of story `id`'s watcher: tmp/logs/queue/<id>-cloud.log. */
export function cloudLogPath(root: string, id: string): string {
  return join(root, tmpRel("logs", "queue", `${id}-cloud.log`));
}

/** Story `id`'s landing lock: tmp/state/queues/cloud/<id>.landing. */
export function landingLockPath(root: string, id: string): string {
  return join(root, tmpRel("state", "queues", "cloud", `${id}.landing`));
}

/** `pid` as the lines of a landing lock or pid file name it: its start and the machine's boot, and no host, which these files never held. */
function localLines(pid: number, machine: Machine): string {
  const { start, boot }: Holder = holderOf(pid, machine);
  return holderLines({ start, boot });
}

/** Whether story `id` has a landing under way: its landing lock is still held (`stillHeld`). A lock that names no pid is nobody's. */
export function landingLive(root: string, id: string, machine: Machine = realMachine): boolean {
  const text = textIfThere(landingLockPath(root, id));
  return text !== null && stillHeld(holderIn(text), machine);
}

/** A taken landing lock (with the dead pid it took over, if any), or the live holder that keeps it. */
export type LandingLock = { ok: true; release(): void; tookOver: number | null } | { ok: false; pid: number; since: string };

/**
 * Takes story `id`'s landing lock for `pid`, started at `since`: the file holds the pid, the start and the rest of the
 * holder from the moment it is there (`tryLockFile`), so two landings of one story never run at once. A dead holder's
 * lock is taken over, by one landing alone. `release` removes the lock only while it still names `pid`.
 */
export function takeLandingLock(root: string, id: string, pid: number, since: string, machine: Machine = realMachine): LandingLock {
  const file = landingLockPath(root, id);
  const tried = tryLockFile(file, `${pid}\nsince ${since}\n${localLines(pid, machine)}`, { machine });
  if (!tried.taken) return { ok: false, pid: tried.holder.pid, since: /^since (.*)$/m.exec(tried.text)?.[1]?.trim() ?? "" };
  const release = (): void => {
    if (holderIn(textIfThere(file) ?? "").pid === pid) rmSync(file, { force: true });
  };
  return { ok: true, tookOver: tried.tookOver, release };
}

/** The ending of a watcher's pid file's name. */
const WATCHER_EXT = ".watcher";

/** Story `id`'s watcher's pid file, beside its landing lock: tmp/state/queues/cloud/<id>.watcher. */
export function watcherPidPath(root: string, id: string): string {
  return join(root, tmpRel("state", "queues", "cloud", `${id}${WATCHER_EXT}`));
}

/**
 * The pid story `id`'s pid file names, alive or not; null when there is no file or its first line is no pid. Whether
 * that watcher is alive is `liveWatchers`'s to say.
 */
export function watcherPid(root: string, id: string): number | null {
  return holderIn(textIfThere(watcherPidPath(root, id)) ?? "").pid || null;
}

/**
 * Writes `pid` as story `id`'s watcher, then its start and the machine's boot where they can be read (`holderLines`), making
 * the folder and replacing any pid there; a reader never sees half a file.
 */
export function writeWatcherPid(root: string, id: string, pid: number, machine: Machine = realMachine): void {
  if (!Number.isInteger(pid) || pid <= 0) throw new Error(`refused to write ${watcherPidPath(root, id)}: ${pid} is no pid`);
  writeAtomic(watcherPidPath(root, id), `${pid}\n${localLines(pid, machine)}`);
}

/**
 * Removes story `id`'s pid file, if it has one. With `pid`, only while the file names that pid, so that a watcher
 * that ends leaves the file of the one started after it.
 */
export function removeWatcherPid(root: string, id: string, pid?: number): void {
  if (pid !== undefined && watcherPid(root, id) !== pid) return;
  rmSync(watcherPidPath(root, id), { force: true });
}

/**
 * The watchers alive under `root`, sorted by story id: each pid file whose holder is alive (`holderState`). A file that
 * names a dead one, or none, is not listed and is left where it is.
 */
export function liveWatchers(root: string, machine: Machine = realMachine): { id: string; pid: number }[] {
  const dir = cloudDir(root);
  if (!existsSync(dir)) return [];
  const out: { id: string; pid: number }[] = [];
  for (const name of readdirSync(dir).sort()) {
    if (!name.endsWith(WATCHER_EXT)) continue;
    const pid = liveWatcherOf(root, name.slice(0, -WATCHER_EXT.length), machine);
    if (pid !== null) out.push({ id: name.slice(0, -WATCHER_EXT.length), pid });
  }
  return out;
}

/**
 * The live watcher other than `pid` that story `id`'s pid file names, or null. A watcher that meets one has been
 * replaced (a watcher started after it, which wrote the file last) and ends, so two never watch one story.
 */
export function replacedBy(root: string, id: string, pid: number, machine: Machine = realMachine): number | null {
  const live = liveWatcherOf(root, id, machine);
  return live !== null && live !== pid ? live : null;
}

/** The live watcher story `id`'s pid file names, as `liveWatchers` judges it; null when there is none. */
export function liveWatcherOf(root: string, id: string, machine: Machine = realMachine): number | null {
  const holder = holderIn(textIfThere(watcherPidPath(root, id)) ?? "");
  return holderState(holder, machine) === "alive" ? holder.pid : null;
}
