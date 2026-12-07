// A story's cloud record (tmp/state/queues/cloud/<id>.json): what `npm run run-story -- <id> --cloud` wrote when it fired
// the story's cloud session, and what the story's watcher last read from `run/<id>`. It lives under tmp/, never in git
// and never in the story's state file, which the cloud run changes on its branch. A story with a record is `in cloud`:
// `next` and `pick` pass it over, and `--status` lists it.
import { existsSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { tmpRel } from "../../src/tmp-paths.ts";
import type { Story } from "./backlog.ts";
import { alive } from "./runner-lock.ts";
import { writeAtomic } from "./run-queue-settings.ts";

/**
 * A story's cloud record: the session's id and URL, when it was fired, and its watcher's pid (null when none was
 * started). `seen` is what the watcher last read from the branch: its tip, the state file's status, phase and stop, and
 * when. `stop` is a stop the watcher met: the branch's, or a failed landing's.
 */
export type CloudRecord = {
  session: string;
  url: string;
  fired: string;
  watcher: number | null;
  seen?: { tip: string; status: string; phase: string | null; stop: string | null; at: string };
  stop?: string;
};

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
  return typeof r.session === "string" && typeof r.url === "string" && typeof r.fired === "string" && (r.watcher === null || typeof r.watcher === "number");
}

/** Writes story `id`'s cloud record, making the folder; a reader never sees half a file. */
export function writeCloudRecord(root: string, id: string, record: CloudRecord): void {
  writeAtomic(cloudRecordPath(root, id), `${JSON.stringify(record, null, 2)}\n`);
}

/** Removes story `id`'s cloud record, if it has one. */
export function removeCloudRecord(root: string, id: string): void {
  rmSync(cloudRecordPath(root, id), { force: true });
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
    return `cloud: ${v.id} ${v.url}, fired ${v.fired}, ${watcher}, ${branch}${stop}`;
  });
}
