/**
 * The stories in the cloud, as the checkout's backlog store says: a story is in the cloud while its record has a
 * `cloud` part (`backlog-record.ts`), which the launch writes and the landing removes. This module only reads. Each
 * reader has a form for one story of a root, which reads that story's record, and one for a caller that holds the
 * backlog and asks about many stories, which reads the store once. `cloudViews` joins a record's `cloud`, its lifecycle
 * as the story's watcher last copied it from `run/<id>`, and the watcher's pid file into the view `--status` and the
 * runner UI show.
 */
import { readFileSync } from "node:fs";

import { cloudStep, effectiveStop } from "../runner-ui/cloud-view.ts";
import { type Backlog, parseStoryText, type Story } from "./backlog.ts";
import type { Cloud, CloudHeld, LandingStep, StoryRecord } from "./backlog-record.ts";
import { blockers } from "./backlog-blockers.ts";
import type { Park } from "./backlog-schemas.ts";
import { REFILL_KIND } from "./backlog-standing.ts";
import { recordsOf, StoreRecordError, storeFor } from "./backlog-store-for.ts";
import { storyFile, storyId } from "./plan-paths.ts";
import { parkOf, phaseOf } from "./run-queue-life.ts";
import { liveWatchers, watcherPid } from "./run-story-record.ts";
import { type EndStep, nextEndStep } from "./story-stage.ts";
import type { Checkout } from "./checkouts.ts";

/**
 * A story in the cloud as the views show it: its session's id and URL and when it was fired (each null for a launch
 * that has not fired), the pid its watcher's pid file names (`watcher`, null when there is no file) and whether that
 * watcher is alive (`watching`). `held` is set while the launch waits on the slot checks. `seen` is the story's run as
 * its watcher last copied it from the branch: the tip copied, the status, the phase and the stop of the lifecycle, the
 * end step a `finishing` story goes on at (`step`, null for any other status), and when it was copied; a story no
 * watcher has copied yet has none. `stop` is a stop the watcher met, and `landing` the landing's last step done.
 * `park` is the story's park in its record, lifted or not, with its decisions and their answers; a story with none
 * has no `park`.
 */
export type CloudView = {
  id: string;
  session: string | null;
  url: string | null;
  fired: string | null;
  watcher: number | null;
  watching: boolean;
  held?: CloudHeld | undefined;
  seen?: { tip: string; status: string; phase: string | null; stop: string | null; step?: EndStep | null | undefined; at: string } | undefined;
  stop?: string | undefined;
  landing?: LandingStep | undefined;
  park?: Park | undefined;
};

/** A record of a story in the cloud. */
type CloudRecord = StoryRecord & { cloud: Cloud };

/**
 * The story records of `root`'s store, by id. A record that does not parse is left out, so one bad record hides no
 * other story; an error that is not a record's is thrown.
 */
export function storyRecords(root: Checkout): Record<string, StoryRecord> {
  const store = storeFor(root);
  try {
    return store.all().stories;
  } catch (e) {
    if (!(e instanceof StoreRecordError)) throw e;
  }
  return recordsOf(root, Object.keys(store.dump().stories).map(storyId), []).records.stories;
}

/** The stories in the cloud under `root`, sorted by id, each with its record. */
function cloudRecords(root: Checkout): { id: string; record: CloudRecord }[] {
  const records = storyRecords(root);
  return Object.keys(records)
    .sort()
    .flatMap((id) => {
      const record = records[id]!;
      return record.cloud ? [{ id, record: { ...record, cloud: record.cloud } }] : [];
    });
}

/**
 * The `cloud` part of story `id`'s record in the store of `root`; null for a story that is not in the cloud. A record
 * that does not parse throws the store's `StoreRecordError`.
 */
export function cloudOf(root: Checkout, id: string): Cloud | null {
  return storeFor(root).story(storyId(id))?.cloud ?? null;
}

/**
 * Whether `cloud` is held and has not stopped: the launch waits on the slot checks and its watcher will fire it. This
 * is the launch's hold, not the lifecycle's `held` (a hold only an older runner wrote).
 */
export function isHeld(cloud: Pick<Cloud, "held" | "stop">): boolean {
  return cloud.held !== undefined && cloud.stop === undefined;
}

/** Whether story `id` is in the cloud, from its record in the store of `root`. */
export function inCloud(root: Checkout, id: string): boolean;
/** An exclusion for `next`, from one read of `backlog`'s store: `in cloud` for a story in the cloud, else null. */
export function inCloud(backlog: Backlog): (story: Story) => string | null;
export function inCloud(from: Checkout | Backlog, id?: string): boolean | ((story: Story) => string | null) {
  if (typeof from === "string") return id !== undefined && cloudOf(from, id) !== null;
  const ids = new Set(cloudIds(from));
  return (story) => (ids.has(story.id) ? "in cloud" : null);
}

/**
 * The ids story `id`'s held launch waits for (its `held.by`), from its record in the store of `root`; null for a story
 * that is not in the cloud or whose launch is not held.
 */
export function cloudHeldBy(root: Checkout, id: string): string[] | null;
/** Each story in the cloud whose launch is held, mapped to the ids it waits for, from one read of `backlog`'s store. */
export function cloudHeldBy(backlog: Backlog): Map<string, string[]>;
export function cloudHeldBy(from: Checkout | Backlog, id?: string): string[] | null | Map<string, string[]> {
  if (typeof from === "string") return (id === undefined ? null : cloudOf(from, id))?.held?.by ?? null;
  return new Map(cloudRecords(from.root).flatMap(({ id, record }) => (record.cloud.held ? [[id, record.cloud.held.by] as [string, string[]]] : [])));
}

/**
 * The ids of the stories in the cloud, sorted, from one read of the store of a root or of a backlog's root: every
 * record with a `cloud` part, a done story's and a story's with no file too.
 */
export function cloudIds(from: Checkout | Backlog): string[] {
  return cloudRecords(typeof from === "string" ? from : from.root).map((c) => c.id);
}

/**
 * Whether story `id`'s file under `root` says it is a refill story; false when there is no file (a done story's moved
 * away). A file that cannot be read for another reason, or does not parse, throws naming the file.
 */
function refillFile(root: Checkout, id: string): boolean {
  const file = storyFile(root, id);
  let text: string;
  try {
    text = readFileSync(file, "utf8");
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === "ENOENT") return false;
    throw e;
  }
  try {
    return parseStoryText(text).front["kind"] === REFILL_KIND;
  } catch (e) {
    throw new Error(`${file}: the story file does not parse: ${e instanceof Error ? e.message : String(e)}`, { cause: e });
  }
}

/**
 * What a view shows of the run copied from the branch; none until a watcher has copied a tip. Its stop is the stop
 * among the story's blockers; a park or a hold is not one. A stop older than the fire is the lost session's, which
 * `--again` resumes: it does not show. The end step counts the retro as owed whatever the local `skipRetro` says,
 * since a cloud run lands only with its retro recorded, and never the optimize, which the session leaves to its
 * watcher after the landing (`CloudMode.optimizes`).
 */
function seenOf(record: CloudRecord, refill: () => boolean): CloudView["seen"] {
  const { cloud, life } = record;
  if (cloud.tip === undefined || cloud.copied === undefined) return undefined;
  const recorded = blockers(record, null).flatMap((b) => (b.kind === "stopped" ? [b.stop] : []))[0] ?? null;
  const stop = recorded && !(cloud.fired !== null && recorded.at < cloud.fired) ? recorded : null;
  const step = life.status === "finishing" ? nextEndStep(refill(), life.spent ?? [], false, false) : null;
  return { tip: cloud.tip, status: life.status, step, phase: phaseOf(life) ?? null, stop: stop?.reason ?? null, at: cloud.copied };
}

/**
 * The stories in the cloud as views, sorted by id, from one read of the store and of the watchers' pid files. Given a
 * backlog, a story's kind (a refill's end steps start at its audit) is the backlog's; given a root, it is read from
 * the story's file, and only for a `finishing` story.
 */
export function cloudViews(from: Checkout | Backlog): CloudView[] {
  const root = typeof from === "string" ? from : from.root;
  const live = new Set(liveWatchers(root).map((w) => w.id));
  const refill = (id: string): boolean => (typeof from === "string" ? refillFile(root, id) : from.stories.find((s) => s.id === id)?.kind === REFILL_KIND);
  return cloudRecords(root).map(({ id, record }) => {
    const { cloud } = record;
    const view: CloudView = { id, session: cloud.session, url: cloud.url, fired: cloud.fired, watcher: watcherPid(root, id), watching: live.has(id) };
    const seen = seenOf(record, () => refill(id));
    const park = parkOf(record.life);
    if (cloud.held) view.held = cloud.held;
    if (seen) view.seen = seen;
    if (cloud.stop !== undefined) view.stop = cloud.stop;
    if (cloud.landing !== undefined) view.landing = cloud.landing;
    if (park !== undefined) view.park = park;
    return view;
  });
}

/**
 * The cloud's count against `cloudCap`, as `--status` and `next --explain` print it: every story in the cloud, held
 * launches and launches by hand included (`cloud: 2 stories of cloudCap 3`), with `, full` once they number `cap` or
 * more, so the runner launches no more, then `, launched by the runner: <id>, …` for `launched` when it names any.
 */
export function cloudCountLine(count: number, cap: number, launched: readonly string[] = []): string {
  const full = count >= cap ? ", full" : "";
  const by = launched.length ? `, launched by the runner: ${launched.join(", ")}` : "";
  return `cloud: ${count} ${count === 1 ? "story" : "stories"} of cloudCap ${cap}${full}${by}`;
}

/** Why the runner's cloud launches stopped, as `--status` and `next --explain` print it while the runner runs. */
export function cloudStopLine(why: string): string {
  return `cloud: the runner's launches stopped: ${why}; set cloudCap to start them again`;
}

/**
 * One line per view (`--status`), or `cloud: none`. A fired story's line gives the branch's stage as its watcher last
 * copied it (`branch retro`, `branch stopped at P2`, `branch parked at P2`), the word the runner UI's cloud card shows
 * (`cloudStep`), or `branch not seen` before the watcher has copied it. A story the runner launched (`byRunner`) ends
 * with `, launched by the runner`.
 */
export function cloudLines(views: (CloudView & { byRunner?: boolean })[]): string[] {
  if (!views.length) return ["cloud: none"];
  return views.map((v) => {
    const watcher = v.watching ? `watcher ${v.watcher}` : "watcher not watched";
    const reason = effectiveStop(v);
    const branch = v.seen ? `branch ${cloudStep(v).word}` : "branch not seen";
    const stop = reason ? `, stop: ${reason}` : "";
    const by = v.byRunner ? ", launched by the runner" : "";
    if (v.held) return `cloud: ${v.id} held for ${v.held.by.join(", ")} (${v.held.why}) since ${v.held.since}, ${watcher}${stop}${by}`;
    return `cloud: ${v.id} ${v.url}, fired ${v.fired}, ${watcher}, ${branch}${stop}${by}`;
  });
}

/**
 * The stories in the cloud as the runner counts them against `cloudCap` (cloud-runs.md): each open story whose record
 * in `backlog`'s store has a `cloud` part, a held launch's and a launch's by hand included. A done story's record left
 * behind counts for nothing, as for the slot checks (`underWayNow`).
 */
export function cloudCounted(backlog: Backlog): string[] {
  const ids = new Set(cloudIds(backlog));
  return backlog.stories.filter((s) => s.status !== "done" && ids.has(s.id)).map((s) => s.id);
}
