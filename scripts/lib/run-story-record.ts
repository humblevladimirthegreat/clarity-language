// The files that say a cloud story's local process is alive, under tmp/state/queues/cloud/: its watcher's pid file
// (<id>.watcher) and its landing lock (<id>.landing). What the story's cloud session is and where it stands lives in the
// story's record in the backlog store, not here. Also the path of the watcher's log under tmp/logs/.
import { closeSync, existsSync, mkdirSync, openSync, readdirSync, readFileSync, rmSync, statSync, writeSync } from "node:fs";
import { dirname, join } from "node:path";
import { z } from "zod";
import { tmpRel } from "../../src/tmp-paths.ts";
import { alive } from "./runner-lock.ts";
import { writeAtomic } from "./run-queue-settings.ts";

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

/** How long a landing lock that names no pid yet counts as being written, and so held: 5 seconds. */
const LANDING_LOCK_WRITING_MS = 5000;

/** The schema of the object built from a landing lock's lines: its pid (0 when it names none yet) and since when. */
const landingLockSchema = z.object({ pid: z.number().int().nonnegative(), since: z.string() });

/**
 * The landing lock's holder: its pid (0 when the file names none yet) and since when; null when there is no lock. A
 * first line that is no pid counts as naming none, so the lock is taken over once it is older than a lock being written.
 */
function landingHolder(file: string): z.infer<typeof landingLockSchema> | null {
  let text: string;
  try {
    text = readFileSync(file, "utf8");
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === "ENOENT") return null;
    throw e;
  }
  const [pidLine = "", sinceLine = ""] = text.split("\n");
  const since = sinceLine.replace(/^since /, "").trim();
  const parsed = landingLockSchema.safeParse({ pid: pidLine.trim() === "" ? 0 : Number(pidLine.trim()), since });
  return parsed.success ? parsed.data : { pid: 0, since };
}

/**
 * Whether `holder` of the lock `file` is live: its pid alive and not reused since the file's last write (`alive`'s
 * `since`), or a file naming none yet that is still being written.
 */
function holderLive(file: string, holder: { pid: number }): boolean {
  const mtime = statSync(file, { throwIfNoEntry: false })?.mtimeMs;
  if (holder.pid > 0) return alive(holder.pid, mtime);
  return Date.now() - (mtime ?? 0) < LANDING_LOCK_WRITING_MS;
}

/** Whether story `id` has a landing under way: its landing lock names a live pid. */
export function landingLive(root: string, id: string): boolean {
  const file = landingLockPath(root, id);
  const holder = landingHolder(file);
  return holder !== null && holderLive(file, holder);
}

/** A taken landing lock (with the dead pid it took over, if any), or the live holder that keeps it. */
export type LandingLock = { ok: true; release(): void; tookOver: number | null } | { ok: false; pid: number; since: string };

/**
 * Takes story `id`'s landing lock for `pid`, started at `since`: the file is made exclusively (`openSync(…, "wx")`)
 * and holds the pid and the start, so two landings of one story never run at once. A lock whose pid is dead is taken
 * over. `release` removes the lock only while it still names `pid`.
 */
export function takeLandingLock(root: string, id: string, pid: number, since: string): LandingLock {
  const file = landingLockPath(root, id);
  mkdirSync(dirname(file), { recursive: true });
  let tookOver: number | null = null;
  for (;;) {
    try {
      const fd = openSync(file, "wx");
      try {
        writeSync(fd, `${pid}\nsince ${since}\n`);
      } finally {
        closeSync(fd);
      }
      const release = (): void => {
        if (landingHolder(file)?.pid === pid) rmSync(file, { force: true });
      };
      return { ok: true, tookOver, release };
    } catch (e) {
      if ((e as NodeJS.ErrnoException).code !== "EEXIST") throw e;
    }
    const holder = landingHolder(file);
    if (holder === null) continue;
    if (holderLive(file, holder)) return { ok: false, pid: holder.pid, since: holder.since };
    // Looked at again just before the removal, so a lock another landing took over meanwhile stands.
    if (landingHolder(file)?.pid !== holder.pid) continue;
    tookOver = holder.pid;
    rmSync(file, { force: true });
  }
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
  let text: string;
  try {
    text = readFileSync(watcherPidPath(root, id), "utf8");
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === "ENOENT") return null;
    throw e;
  }
  const line = (text.split("\n")[0] ?? "").trim();
  return /^[1-9]\d*$/.test(line) ? Number(line) : null;
}

/** Writes `pid` as story `id`'s watcher, making the folder and replacing any pid there; a reader never sees half a file. */
export function writeWatcherPid(root: string, id: string, pid: number): void {
  if (!Number.isInteger(pid) || pid <= 0) throw new Error(`refused to write ${watcherPidPath(root, id)}: ${pid} is no pid`);
  writeAtomic(watcherPidPath(root, id), `${pid}\n`);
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
 * The watchers alive under `root`, sorted by story id: each pid file whose pid is alive and not reused since the
 * file's last write (`alive`'s `since`). A file that names a dead pid, or none, is not listed and is left where it is.
 * `isAlive` is `alive` but in tests, so no real pid is read.
 */
export function liveWatchers(root: string, isAlive: (pid: number, since: number) => boolean = alive): { id: string; pid: number }[] {
  const dir = cloudDir(root);
  if (!existsSync(dir)) return [];
  const out: { id: string; pid: number }[] = [];
  for (const name of readdirSync(dir).sort()) {
    if (!name.endsWith(WATCHER_EXT)) continue;
    const id = name.slice(0, -WATCHER_EXT.length);
    const pid = watcherPid(root, id);
    const mtime = statSync(join(dir, name), { throwIfNoEntry: false })?.mtimeMs;
    if (pid !== null && mtime !== undefined && isAlive(pid, mtime)) out.push({ id, pid });
  }
  return out;
}
