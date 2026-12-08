// A story's cloud record (tmp/state/queues/cloud/<id>.json): what `npm run run-story -- <id> --cloud` wrote when it fired
// the story's cloud session, and what the story's watcher last read from `run/<id>`. It lives under tmp/, never in git
// and never in the story's state file, which the cloud run changes on its branch. A story with a record is `in cloud`:
// `next` and `pick` pass it over, and `--status` lists it.
import { closeSync, existsSync, mkdirSync, openSync, readdirSync, readFileSync, rmSync, statSync, writeSync } from "node:fs";
import { dirname, join } from "node:path";
import { tmpRel } from "../../src/tmp-paths.ts";
import type { Story } from "./backlog.ts";
import { alive } from "./runner-lock.ts";
import { writeAtomic } from "./run-queue-settings.ts";

/**
 * A story's cloud record: the session's id and URL, when it was fired, and its watcher's pid (null when none was
 * started). `seen` is what the watcher last read from the branch: its tip, the state file's status, phase and stop, and
 * when. `stop` is a stop the watcher met: the branch's, or a failed landing's. `landing` is the landing's last step
 * done, of `merged`, `pushed` and `branch-deleted`.
 *
 * `held` is set while the launch waits on the slot checks (`cloud-launch-hold.md#spec`, point 1): `by` names the
 * stories it waits for, `why` the slot check's reason, `since` when it was held, and `ceiling` the `--ceiling` the later
 * fire uses. A held record has not fired, so its `session`, `url` and `fired` are null. This `held` is the cloud
 * record's, not the story state file's `held` (a story waiting on another's footprints).
 */
export type CloudRecord = {
  session: string | null;
  url: string | null;
  fired: string | null;
  watcher: number | null;
  held?: { by: string[]; why: string; since: string; ceiling: number | null };
  seen?: { tip: string; status: string; phase: string | null; stop: string | null; at: string };
  stop?: string;
  landing?: LandingStep;
};

/** The landing's last step done (`landStory`), so that a retry goes on after it; an older record has none. */
export type LandingStep = "merged" | "pushed" | "branch-deleted";

const LANDING_STEPS: readonly unknown[] = ["merged", "pushed", "branch-deleted"] satisfies LandingStep[];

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

/** Story `id`'s cloud record; null when there is none or it does not parse. */
export function readCloudRecord(root: string, id: string): CloudRecord | null {
  const file = cloudRecordPath(root, id);
  if (!existsSync(file)) return null;
  try {
    const data = JSON.parse(readFileSync(file, "utf8")) as unknown;
    return isRecord(data) ? data : null;
  } catch {
    return null;
  }
}

function isRecord(data: unknown): data is CloudRecord {
  if (!data || typeof data !== "object") return false;
  const r = data as Record<string, unknown>;
  const text = (v: unknown): boolean => v === null || typeof v === "string";
  return text(r.session) && text(r.url) && text(r.fired) && (r.watcher === null || typeof r.watcher === "number") && (r.held === undefined || isHeldField(r.held)) && (r.landing === undefined || LANDING_STEPS.includes(r.landing));
}

function isHeldField(data: unknown): boolean {
  if (!data || typeof data !== "object") return false;
  const h = data as Record<string, unknown>;
  return (
    Array.isArray(h.by) &&
    h.by.every((b) => typeof b === "string") &&
    typeof h.why === "string" &&
    typeof h.since === "string" &&
    (h.ceiling === null || typeof h.ceiling === "number")
  );
}

/**
 * Whether `record` is held and has not stopped: the launch waits on the slot checks and its watcher will fire it. This
 * is the cloud record's `held`, not the story state file's `held` (a story waiting on another's footprints).
 */
export function isHeld(record: CloudRecord): boolean {
  return record.held !== undefined && record.stop === undefined;
}

/** Writes story `id`'s cloud record, making the folder; a reader never sees half a file. */
export function writeCloudRecord(root: string, id: string, record: CloudRecord): void {
  writeAtomic(cloudRecordPath(root, id), `${JSON.stringify(record, null, 2)}\n`);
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

/** The landing lock's holder: its pid (0 when the file names none yet) and since when; null when there is no lock. */
function landingHolder(file: string): { pid: number; since: string } | null {
  try {
    const [pid, since] = readFileSync(file, "utf8").split("\n");
    return { pid: Number(pid!.trim()) || 0, since: (since ?? "").replace(/^since /, "").trim() };
  } catch {
    return null;
  }
}

/** Whether `holder` of the lock `file` is live: its pid alive, or a file naming none yet that is still being written. */
function holderLive(file: string, holder: { pid: number }): boolean {
  if (holder.pid > 0) return alive(holder.pid);
  return Date.now() - (statSync(file, { throwIfNoEntry: false })?.mtimeMs ?? 0) < LANDING_LOCK_WRITING_MS;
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

/** One line per view (`--status`), or `cloud: none`. */
export function cloudLines(views: CloudView[]): string[] {
  if (!views.length) return ["cloud: none"];
  return views.map((v) => {
    const watcher = v.watching ? `watcher ${v.watcher}` : "watcher not watched";
    const branch = v.seen ? `branch ${v.seen.status} phase ${v.seen.phase ?? "-"}` : "branch not seen";
    const reason = v.stop ?? v.seen?.stop ?? null;
    const stop = reason ? `, stop: ${reason}` : "";
    if (v.held) return `cloud: ${v.id} held for ${v.held.by.join(", ")} (${v.held.why}) since ${v.held.since}, ${watcher}${stop}`;
    return `cloud: ${v.id} ${v.url}, fired ${v.fired}, ${watcher}, ${branch}${stop}`;
  });
}
