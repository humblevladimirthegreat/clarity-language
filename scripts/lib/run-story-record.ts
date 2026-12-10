// A story's cloud record (tmp/state/queues/cloud/<id>.json): what `npm run run-story -- <id> --cloud` wrote when it fired
// the story's cloud session, and what the story's watcher last read from `run/<id>`. It lives under tmp/, never in git
// and never in the story's state file, which the cloud run changes on its branch. A story with a record is `in cloud`:
// `next` and `pick` pass it over, and `--status` lists it.
import { closeSync, existsSync, mkdirSync, openSync, readdirSync, readFileSync, rmSync, statSync, writeSync } from "node:fs";
import { dirname, join } from "node:path";
import { z } from "zod";
import { tmpRel } from "../../src/tmp-paths.ts";
import { cloudStep, effectiveStop } from "../runner-ui/cloud-view.ts";
import type { Story } from "./backlog.ts";
import { alive, unusable } from "./runner-lock.ts";
import { writeAtomic } from "./run-queue-settings.ts";
import { END_STEPS } from "./story-stage.ts";

/**
 * A story's cloud record: the session's id and URL, when it was fired, and its watcher's pid (null when none was
 * started). `seen` is what the watcher last read from the branch: its tip, the story file's status, the state file's
 * phase and stop, the end step a `finishing` story goes on at (`step`, null for any other status; a record written
 * before it has none), and when. `stop` is a stop the watcher met: the branch's, or a failed landing's. `landing` is the landing's last step
 * done, of `merged`, `pushed` and `branch-deleted`.
 *
 * `held` is set while the launch waits on the slot checks (`cloud-launch-hold.md#spec`, point 1): `by` names the
 * stories it waits for, `why` the slot check's reason, `since` when it was held, and `ceiling` the `--ceiling` the later
 * fire uses. A held record has not fired, so its `session`, `url` and `fired` are null. This `held` is the cloud
 * record's, not the story state file's `held` (a story waiting on another's footprints).
 */
export type CloudRecord = z.infer<typeof cloudRecordSchema>;

/** The landing's steps (`landStory`), in order; the record keeps the last one done, so that a retry goes on after it. */
const LANDING_STEPS = ["merged", "pushed", "branch-deleted"] as const;

/** The landing's last step done; an older record has none. */
export type LandingStep = (typeof LANDING_STEPS)[number];

/** The cloud record's schema (`CloudRecord`): every read and write of a record goes through it. */
const cloudRecordSchema = z.object({
  session: z.string().nullable(),
  url: z.string().nullable(),
  fired: z.string().nullable(),
  watcher: z.number().int().nullable(),
  held: z.object({ by: z.array(z.string()), why: z.string(), since: z.string(), ceiling: z.number().nullable() }).optional(),
  seen: z
    .object({
      tip: z.string(),
      status: z.string(),
      phase: z.string().nullable(),
      stop: z.string().nullable(),
      step: z.enum(END_STEPS).nullable().optional(),
      at: z.string(),
    })
    .optional(),
  stop: z.string().optional(),
  landing: z.enum(LANDING_STEPS).optional(),
});

/** A cloud record with its story's id, and whether its watcher is alive. */
export type CloudView = CloudRecord & { id: string; watching: boolean };

/** The folder of the cloud records: tmp/state/queues/cloud. */
function cloudDir(root: string): string {
  return join(root, tmpRel("state", "queues", "cloud"));
}

/** Story `id`'s cloud record: tmp/state/queues/cloud/<id>.json. */
export function cloudRecordPath(root: string, id: string): string {
  return join(root, tmpRel("state", "queues", "cloud", `${id}.json`));
}

/** The log of story `id`'s watcher: tmp/logs/queue/<id>-cloud.log. */
export function cloudLogPath(root: string, id: string): string {
  return join(root, tmpRel("logs", "queue", `${id}-cloud.log`));
}

/**
 * Story `id`'s cloud record, read through its schema: the record, null when there is none, or why it is not usable (its
 * file, and zod's issue paths when it is JSON of the wrong shape).
 */
export function readCloudRecordChecked(root: string, id: string): { ok: true; record: CloudRecord | null } | { ok: false; why: string } {
  const file = cloudRecordPath(root, id);
  if (!existsSync(file)) return { ok: true, record: null };
  let data: unknown;
  try {
    data = JSON.parse(readFileSync(file, "utf8"));
  } catch (e) {
    return { ok: false, why: `${file} is not usable: ${e instanceof Error ? e.message : String(e)}` };
  }
  const parsed = cloudRecordSchema.safeParse(data);
  return parsed.success ? { ok: true, record: parsed.data } : { ok: false, why: unusable(file, parsed.error) };
}

/** Story `id`'s cloud record; null when there is none or it is not usable (`readCloudRecordChecked` says why). */
export function readCloudRecord(root: string, id: string): CloudRecord | null {
  const read = readCloudRecordChecked(root, id);
  return read.ok ? read.record : null;
}

/**
 * Whether `record` is held and has not stopped: the launch waits on the slot checks and its watcher will fire it. This
 * is the cloud record's `held`, not the story state file's `held` (a story waiting on another's footprints).
 */
export function isHeld(record: CloudRecord): boolean {
  return record.held !== undefined && record.stop === undefined;
}

/**
 * Writes story `id`'s cloud record, making the folder; a reader never sees half a file. The record goes through its
 * schema first, so no record is written that a read would refuse: one that does not fit throws, naming the issues.
 */
export function writeCloudRecord(root: string, id: string, record: CloudRecord): void {
  const file = cloudRecordPath(root, id);
  const parsed = cloudRecordSchema.safeParse(record);
  if (!parsed.success) throw new Error(`refused to write ${unusable(file, parsed.error)}`);
  writeAtomic(file, `${JSON.stringify(parsed.data, null, 2)}\n`);
}

/** Removes story `id`'s cloud record, if it has one. */
export function removeCloudRecord(root: string, id: string): void {
  rmSync(cloudRecordPath(root, id), { force: true });
}

/** Story `id`'s landing lock, beside its cloud record: tmp/state/queues/cloud/<id>.landing. */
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
  } catch {
    return null;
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
  } catch {
    return null;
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
 */
export function liveWatchers(root: string): { id: string; pid: number }[] {
  const dir = cloudDir(root);
  if (!existsSync(dir)) return [];
  const out: { id: string; pid: number }[] = [];
  for (const name of readdirSync(dir).sort()) {
    if (!name.endsWith(WATCHER_EXT)) continue;
    const id = name.slice(0, -WATCHER_EXT.length);
    const pid = watcherPid(root, id);
    const mtime = statSync(join(dir, name), { throwIfNoEntry: false })?.mtimeMs;
    if (pid !== null && mtime !== undefined && alive(pid, mtime)) out.push({ id, pid });
  }
  return out;
}

/** Every cloud record under `root`, sorted by id; a file that does not parse is skipped. */
export function cloudRecords(root: string): { id: string; record: CloudRecord }[] {
  const dir = cloudDir(root);
  if (!existsSync(dir)) return [];
  const out: { id: string; record: CloudRecord }[] = [];
  for (const name of readdirSync(dir).sort()) {
    if (!name.endsWith(".json")) continue;
    const id = name.slice(0, -".json".length);
    const record = readCloudRecord(root, id);
    if (record) out.push({ id, record });
  }
  return out;
}

/** An exclusion for `next`: `in cloud` for a story with a cloud record. */
export function inCloud(root: string): (s: Story) => string | null {
  const ids = new Set(cloudRecords(root).map((r) => r.id));
  return (s) => (ids.has(s.id) ? "in cloud" : null);
}

/**
 * Each cloud record under `root` that has `held`, mapped to the ids it waits for (its `by`). This is the cloud record's
 * `held`, not the story state file's `held` (a story waiting on another's footprints).
 */
export function cloudHeldBy(root: string): Map<string, string[]> {
  return new Map(cloudRecords(root).flatMap(({ id, record }) => (record.held ? [[id, record.held.by] as [string, string[]]] : [])));
}

/** The cloud records under `root` as views, each with whether its watcher is alive. */
export function cloudViews(root: string): CloudView[] {
  return cloudRecords(root).map(({ id, record }) => ({ ...record, id, watching: record.watcher !== null && alive(record.watcher) }));
}

/**
 * One line per view (`--status`), or `cloud: none`. A fired record's line gives the branch's stage as its watcher last
 * read it (`branch retro`, `branch stopped at P2`, `branch parked at P2`), the word the runner UI's cloud card shows
 * (`cloudStep`), or `branch not seen` before the watcher has read it.
 */
export function cloudLines(views: CloudView[]): string[] {
  if (!views.length) return ["cloud: none"];
  return views.map((v) => {
    const watcher = v.watching ? `watcher ${v.watcher}` : "watcher not watched";
    const reason = effectiveStop(v);
    const branch = v.seen ? `branch ${cloudStep(v).word}` : "branch not seen";
    const stop = reason ? `, stop: ${reason}` : "";
    if (v.held) return `cloud: ${v.id} held for ${v.held.by.join(", ")} (${v.held.why}) since ${v.held.since}, ${watcher}${stop}`;
    return `cloud: ${v.id} ${v.url}, fired ${v.fired}, ${watcher}, ${branch}${stop}`;
  });
}

